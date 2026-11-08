import { tool } from 'ai';
import { z } from 'zod';
import { buildSwapEstimate } from '@/services/productService';
import { saveSwapRequestToSupabase } from '@/services/swapService';
import { filterAndRankProducts, getSuggestedProducts } from '@/utils/searchUtils';
import { findConditionTier } from '@/data/swapConditions';
import type { SwapLeadData } from '@/utils/validationSchemas';
import type { Product, SwapEstimateInput } from '@/types/product';
import { fetchLiveCatalog } from './catalog';
import { findPriceList } from '@/utils/swapPricing';

const CATALOG_UNAVAILABLE = {
  available: false as const,
  message: 'Live store data is unavailable right now. Do not state any store price or stock level.',
};

const MAX_RESULTS = 5;

/** Only the fields the model and the product cards need, to keep token use low. */
function toChatProduct(product: Product) {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    condition: product.conditionType ?? product.condition ?? null,
    status: product.status,
    price: product.price ?? null,
    storage: product.storage ?? null,
    storageOptions: (product.storageOptions ?? []).map((option) => ({
      storage: option.storage,
      price: option.price,
      simType: option.simType ?? null,
      status: option.status ?? null,
    })),
    highlights: (product.highlights ?? []).slice(0, 4),
    image: product.image,
    url: `/products/${product.id}`,
  };
}

function lowestPrice(product: Product): number | null {
  const prices = [product.price, ...(product.storageOptions ?? []).map((option) => option.price)]
    .filter((price): price is number => typeof price === 'number' && price > 0);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/**
 * Tools are read-only apart from saving a swap lead, which only inserts.
 * Admin functions such as updateProduct must never be exposed, because users
 * can try to talk the model into calling them.
 *
 * `lead` comes from the request body (the widget's saved email), never from
 * the model, so the model can't invent or change it.
 */
export function createChatTools({ lead }: { lead: SwapLeadData | null }) {
  return {
  searchProducts: tool({
    description:
      'Search the store catalogue for devices, live prices (in Naira) and stock. Use for any question about what the store sells or what something costs. Keep "query" to device words, such as "iphone 15 pro", and use maxPrice for budgets.',
    inputSchema: z.object({
      query: z.string().max(100).optional().describe('Device words only, such as "iphone 15 pro"'),
      category: z.enum(['iphone', 'samsung', 'pixel', 'laptop', 'accessories']).optional(),
      maxPrice: z.number().positive().optional().describe('Budget in Naira'),
    }),
    execute: async ({ query, category, maxPrice }) => {
      const catalog = await fetchLiveCatalog();
      if (!catalog) return CATALOG_UNAVAILABLE;

      const withinBudget = (product: Product) => {
        if (maxPrice === undefined) return true;
        const price = lowestPrice(product);
        return price !== null && price <= maxPrice;
      };

      const matches = filterAndRankProducts(catalog, query, category).filter(withinBudget);
      // With a budget and no specific device, show the closest to budget first
      // rather than whichever products happen to come first in the catalogue.
      if (maxPrice !== undefined && !query) {
        matches.sort((a, b) => (lowestPrice(b) ?? 0) - (lowestPrice(a) ?? 0));
      }
      if (matches.length > 0) {
        return {
          available: true as const,
          exactMatch: true,
          products: matches.slice(0, MAX_RESULTS).map(toChatProduct),
        };
      }

      const similar = getSuggestedProducts(catalog, query, category, 20).filter(withinBudget);
      return {
        available: true as const,
        exactMatch: false,
        note: 'Nothing matched exactly. These are only similar items, so say so.',
        products: similar.slice(0, MAX_RESULTS).map(toChatProduct),
      };
    },
  }),

  getProductDetails: tool({
    description: 'Get full store details for one product by its id.',
    inputSchema: z.object({ productId: z.string().max(120) }),
    execute: async ({ productId }) => {
      const catalog = await fetchLiveCatalog();
      if (!catalog) return CATALOG_UNAVAILABLE;

      const product = catalog.find((item) => item.id === productId);
      if (!product) return { available: true as const, found: false as const };

      return {
        available: true as const,
        found: true as const,
        product: { ...toChatProduct(product), description: product.description },
      };
    },
  }),

  estimateSwap: tool({
    description:
      'Estimate a trade-in. Ask the user for any missing detail before calling. Device names are bare models, such as "iPhone 13 Pro" or "Galaxy S22 Ultra". Condition levels: Excellent (no scratches, battery 85%+, Face ID works, original parts), Good (light scratches, battery 80%+, Face ID works, original parts), Fair (visible scratches, battery below 80%, or a replaced screen/battery), Needs Repair (cracked glass, battery needs service, or Face ID broken). The result is an estimate, never a guaranteed offer.',
    inputSchema: z.object({
      currentDevice: z.string().max(60),
      currentStorage: z.string().max(10).describe('Such as 128GB'),
      currentCondition: z.enum(['Excellent', 'Good', 'Fair', 'Needs Repair']),
      targetDevice: z.string().max(60),
      targetStorage: z.string().max(10).describe('Such as 256GB'),
      targetCondition: z.enum(['UK Used', 'Brand New']),
    }),
    execute: async (input) => {
      const benchmarks = findPriceList(input.currentDevice, input.currentStorage, 'UK Used');
      if (benchmarks.length === 0) {
        return {
          found: false as const,
          reason: `No price on file for the user's ${input.currentDevice} ${input.currentStorage}. Do not guess a value. Send them to /swap or /contact.`,
        };
      }

      const targets = findPriceList(input.targetDevice, input.targetStorage, input.targetCondition);
      if (targets.length === 0) {
        return {
          found: false as const,
          reason: `No ${input.targetCondition} price on file for ${input.targetDevice} ${input.targetStorage}. Do not guess a price. Send them to /swap or /contact.`,
        };
      }

      // Same rule as the swap page: no figures until the visitor has given an
      // email. The email itself never reaches the AI; the widget sends it to
      // the server separately, and the model only learns that one is on file.
      if (!lead) {
        return {
          needsEmail: true as const,
          message:
            'An email is needed before sharing this estimate. Tell the user, in one short sentence, that a form has appeared below for their email and that the estimate shows once they submit it. Do not ask them to type their email in the chat, and do not give any figures yet.',
        };
      }

      const tier = findConditionTier(input.currentCondition);
      if (!tier) return { found: false as const, reason: 'Unknown condition.' };

      // Variants (such as eSIM or physical SIM) have different prices, so
      // report a range instead of silently picking one of them.
      const benchmarkPrices = benchmarks.map((option) => option.price);
      const low = (prices: number[]) => Math.min(...prices);
      const high = (prices: number[]) => Math.max(...prices);

      const inputFor = (target: (typeof targets)[number]): SwapEstimateInput => ({
        currentBrand: benchmarks[0].brand,
        currentDevice: input.currentDevice,
        currentStorage: input.currentStorage,
        currentCondition: tier.value,
        ...tier.input,
        targetBrand: target.brand,
        targetDevice: target.name,
        targetStorage: target.storage,
        targetConditionType: target.conditionType,
      });

      const estimateFor = (benchmark: number, target: (typeof targets)[number]) =>
        buildSwapEstimate(inputFor(target), benchmark, target.price, target.conditionType);

      // Save the lead with the same conservative figure the swap page uses
      // (lowest trade-in variant, first target option).
      const savedEstimate = estimateFor(low(benchmarkPrices), targets[0]);
      const saved = await saveSwapRequestToSupabase({
        estimate: savedEstimate,
        input: inputFor(targets[0]),
        customerEmail: lead.email,
        customerPhone: lead.phone || undefined,
      });
      if (!saved.success) console.warn('[chat] Could not save swap lead:', saved.error);

      const tradeValues = benchmarkPrices.map(
        (price) => estimateFor(price, targets[0]).estimatedTradeValue
      );

      return {
        found: true as const,
        isEstimate: true,
        // A single figure when every variant is priced the same, so replies
        // don't say "between ₦323,900 and ₦323,900".
        estimatedTradeValue:
          low(tradeValues) === high(tradeValues)
            ? low(tradeValues)
            : { low: low(tradeValues), high: high(tradeValues) },
        targetOptions: targets.map((target) => {
          const worst = estimateFor(low(benchmarkPrices), target);
          const best = estimateFor(high(benchmarkPrices), target);
          return {
            name: target.name,
            condition: target.conditionType,
            price: target.price,
            // Signed: positive means the customer pays, negative means cash back.
            customerPays: {
              low: best.isUpgrade ? best.netDifference : -best.netDifference,
              high: worst.isUpgrade ? worst.netDifference : -worst.netDifference,
            },
          };
        }),
        quoteRef: savedEstimate.calculationId,
        note: "The customer's email is already on file, so give these figures now and don't mention any email form. Say the final value depends on physical inspection, give the quote ref, mention the store will follow up by email, and point to /swap to confirm.",
      };
    },
  }),
  };
}
