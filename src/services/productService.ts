import { MOCK_PRODUCTS } from '../data/mockProducts';
import { TARGET_DEVICES } from '../data/swapOptions';
import type { Product, ProductCategory, SwapEstimateInput, SwapEstimateResult } from '../types/product';
import { matchProduct, getSuggestedProducts } from '../utils/searchUtils';

/**
 * Service abstraction simulating asynchronous backend API endpoints.
 * Ready to be swapped with real fetch/axios backend calls in the future.
 */
export async function getProducts(filters?: {
  category?: ProductCategory | 'all';
  search?: string;
  brand?: string;
}): Promise<Product[]> {
  // Simulate network latency
  await new Promise((res) => setTimeout(res, 200));

  let results = [...MOCK_PRODUCTS];

  if (filters?.category && filters.category !== 'all') {
    results = results.filter((p) => p.category === filters.category);
  }

  if (filters?.brand && filters.brand !== 'all') {
    results = results.filter((p) => p.brand.toLowerCase() === filters.brand?.toLowerCase());
  }

  if (filters?.search && filters.search.trim() !== '') {
    results = results.filter((p) => matchProduct(p, filters.search!));
  }

  return results;
}

export function getAllMockProducts(): Product[] {
  return [...MOCK_PRODUCTS];
}

export function getProductSuggestions(
  query?: string,
  category?: ProductCategory | 'all',
  limit: number = 8
): Product[] {
  return getSuggestedProducts(MOCK_PRODUCTS, query, category, limit);
}

export async function getProductById(id: string): Promise<Product | null> {
  await new Promise((res) => setTimeout(res, 150));
  return MOCK_PRODUCTS.find((p) => p.id === id) || null;
}

/**
 * 3-Tier Trade-in Valuation Algorithm:
 * 1. Find store product price matching the user's current device model & storage capacity.
 * 2. ALL FINE (35% OFF): Excellent condition, Flawless glass, Battery >85%, Biometrics 100% working.
 * 3. BAD (55% OFF): Needs Repair, Cracked glass, Battery service required, or Face ID/Sensors not working.
 * 4. AVERAGE GOOD (45% OFF): Good/Fair condition, micro scratches, or battery below 85%.
 * 5. Calculate required balance to swap to target device.
 */
export async function calculateSwapEstimate(input: SwapEstimateInput): Promise<SwapEstimateResult> {
  // Simulate network processing time
  await new Promise((res) => setTimeout(res, 400));

  // 1. Lookup matching original store price for current device
  let matchedProduct = MOCK_PRODUCTS.find((p) => {
    const matchesModel = p.model.toLowerCase() === input.currentDevice.toLowerCase() ||
                         p.name.toLowerCase().includes(input.currentDevice.toLowerCase());
    const matchesStorage = input.currentStorage ? p.storage === input.currentStorage : true;
    return matchesModel && matchesStorage;
  });

  if (!matchedProduct) {
    matchedProduct = MOCK_PRODUCTS.find((p) =>
      p.name.toLowerCase().includes(input.currentDevice.toLowerCase()) ||
      p.model.toLowerCase().includes(input.currentDevice.toLowerCase())
    );
  }

  // Check matching storageOption price if available
  let originalPrice = 0;
  if (matchedProduct) {
    if (input.currentStorage && matchedProduct.storageOptions) {
      const storageOpt = matchedProduct.storageOptions.find((o) => o.storage === input.currentStorage);
      if (storageOpt && typeof storageOpt.price === 'number') {
        originalPrice = storageOpt.price;
      }
    }
    if (!originalPrice && typeof matchedProduct.price === 'number') {
      originalPrice = matchedProduct.price;
    }
  }

  // Fallback to TARGET_DEVICES list if not found in MOCK_PRODUCTS catalog
  if (!originalPrice) {
    const targetMatch = TARGET_DEVICES.find((t) =>
      t.name.toLowerCase().includes(input.currentDevice.toLowerCase())
    );
    originalPrice = targetMatch?.price || 350000; // sensible fallback if completely unknown
  }

  // 2. Determine 3-Tier Condition Rating
  const isAllFine =
    input.currentCondition === 'Excellent' &&
    (!input.screenCondition || input.screenCondition === 'Flawless') &&
    (!input.batteryHealth || input.batteryHealth === 'Above 85%') &&
    (!input.biometricsStatus || input.biometricsStatus === 'Working 100%');

  const isBad =
    input.currentCondition === 'Needs Repair' ||
    input.screenCondition === 'Cracked Glass' ||
    input.screenCondition === 'Cracked / Damaged' ||
    input.batteryHealth === 'Service Required' ||
    input.biometricsStatus === 'Not Working';

  // 3. Discount Percentage:
  // - All Fine = 35% OFF (65% retained)
  // - Bad = 55% OFF (45% retained)
  // - Average Good = 45% OFF (55% retained)
  let discountRate = 0.45; // Average Good default
  if (isAllFine) {
    discountRate = 0.35;
  } else if (isBad) {
    discountRate = 0.55;
  }

  const valuationPercentage = 1 - discountRate;
  const finalTradeValuation = Math.round(originalPrice * valuationPercentage);

  // 4. Target device price lookup (Brand New vs UK Used)
  const targetItem = TARGET_DEVICES.find((t) => {
    const isNameMatch = t.name === input.targetDevice || t.name.includes(input.targetDevice);
    if (!isNameMatch) return false;
    if (input.targetConditionType) {
      return t.conditionType === input.targetConditionType;
    }
    return true;
  }) || TARGET_DEVICES.find((t) => t.name === input.targetDevice || t.name.includes(input.targetDevice));

  const targetPrice = targetItem ? targetItem.price : 1250000;
  const actualTargetCondition = targetItem?.conditionType || input.targetConditionType || 'Brand New';

  // 5. Additional charges for replaced screen or battery (+30k to estimated balance each)
  let additionalBalance = 0;
  if (input.screenChanged === 'Yes') {
    additionalBalance += 30000;
  }
  if (input.batteryChanged === 'Yes') {
    additionalBalance += 30000;
  }

  // 6. Balance payment or cashback calculation
  const diff = (targetPrice - finalTradeValuation) + additionalBalance;
  const isUpgrade = diff >= 0;

  return {
    currentDeviceName: input.currentDevice,
    currentDeviceStorage: input.currentStorage,
    currentDeviceCondition: input.currentCondition,
    estimatedTradeValue: finalTradeValuation,
    targetDeviceName: input.targetDevice,
    targetDeviceStorage: input.targetStorage,
    targetConditionType: actualTargetCondition,
    targetDeviceRetailPrice: targetPrice,
    isUpgrade,
    netDifference: Math.abs(diff),
    screenChanged: input.screenChanged,
    batteryChanged: input.batteryChanged,
    calculationId: `IMART-SWAP-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}
