import type { Product } from '../types/product';
import { listingOptions, type CardProduct } from './listingGroups';

export type NavMenuKey = 'iphone' | 'samsung' | 'pixel' | 'mac' | 'hp';

export interface NavMenuItem {
  /** Model name with storage, colour and SIM variants stripped. */
  model: string;
  /** Product page the tile links to (the best representative of the model). */
  productId: string;
  image: string;
  /** Lowest known price across every variant of the model, if any. */
  fromPrice: number | null;
  /** Condition of the representative listing, e.g. "Brand New" or "UK Used". */
  condition?: string;
}

export interface NavMenuConfig {
  key: NavMenuKey;
  label: string;
  /** Text after "Explore all". */
  exploreLabel: string;
  href: string;
  /** Shown when the catalogue has nothing for this menu yet. */
  emptyMessage: string;
  matches: (product: Product) => boolean;
  /** Higher = newer. Used to rank models within the menu. */
  generation: (model: string) => number;
  /** Prefix removed from model names in the menu, e.g. "Samsung ". */
  stripPrefix?: RegExp;
}

const firstNumber = (re: RegExp, text: string): number | null => {
  const match = text.match(re);
  return match ? Number(match[1]) : null;
};

/** Rank inside a generation: Pro Max/Ultra above Pro above Air above Plus above base. */
function tierOf(model: string): number {
  const m = model.toLowerCase();
  if (/pro max|ultra|pro xl|\bfold\b/.test(m)) return 6;
  if (/\bpro\b/.test(m)) return 5;
  if (/\bair\b/.test(m)) return 4;
  if (/\bplus\b|\+/.test(m)) return 3;
  if (/\bfe\b|s\d+e\b|\bse\b|\d+e\b/.test(m)) return 1;
  return 2;
}

/** Samsung S/Note numbering jumped from 10 (2019) to 20 (2020). */
const samsungYear = (n: number) => (n >= 20 ? 2000 + n : 2009 + n);

export const NAV_MENUS: NavMenuConfig[] = [
  {
    key: 'iphone',
    label: 'iPhone',
    exploreLabel: 'iPhone',
    href: '/collections/iphone',
    emptyMessage: 'New iPhone stock is on the way.',
    matches: (p) => p.category === 'iphone',
    generation: (model) => {
      const m = model.toLowerCase();
      if (/iphone air/.test(m)) return 17;
      const se = firstNumber(/se\s*(\d)/, m);
      if (se !== null) return se === 3 ? 13 : 11;
      if (/iphone x/.test(m)) return 10;
      return firstNumber(/iphone\s+(\d+)/, m) ?? 0;
    },
  },
  {
    key: 'samsung',
    label: 'Samsung',
    exploreLabel: 'Samsung',
    href: '/collections/samsung',
    emptyMessage: 'New Samsung stock is on the way.',
    stripPrefix: /^samsung\s+/i,
    matches: (p) => p.category === 'samsung',
    generation: (model) => {
      const m = model.toLowerCase();
      const note = firstNumber(/note\s*(\d+)/, m);
      if (note !== null) return samsungYear(note);
      // Z Fold3 came out in 2021, a new one every year since.
      const fold = firstNumber(/fold\s*(\d+)/, m);
      if (fold !== null) return 2018 + fold;
      const s = firstNumber(/\bs(\d+)/, m);
      return s !== null ? samsungYear(s) : 0;
    },
  },
  {
    key: 'pixel',
    label: 'Google Pixel',
    exploreLabel: 'Pixel',
    href: '/collections/pixel',
    emptyMessage: 'New Pixel stock is on the way.',
    stripPrefix: /^google\s+/i,
    matches: (p) => p.category === 'pixel',
    generation: (model) => firstNumber(/pixel\s+(\d+)/i, model) ?? 0,
  },
  {
    key: 'mac',
    label: 'Mac',
    exploreLabel: 'Mac',
    href: '/collections/mac',
    emptyMessage: 'New Mac stock is on the way.',
    matches: (p) => p.category === 'laptop' && p.brand === 'Apple',
    generation: (model) => firstNumber(/\bm(\d+)\b/i, model) ?? 0,
  },
  {
    key: 'hp',
    label: 'HP',
    exploreLabel: 'HP',
    href: '/collections/hp',
    emptyMessage:
      "HP laptops are arriving soon. Tell us the model you need and we'll source it for you.",
    stripPrefix: /^hp\s+/i,
    matches: (p) => p.brand === 'HP',
    generation: (model) => firstNumber(/(\d+)/, model) ?? 0,
  },
];

/** "iPhone 17 Pro (eSIM Unlocked)" → "iPhone 17 Pro"; "MacBook Pro M2 16GB / SSD" → "MacBook Pro M2". */
export function baseModelName(name: string): string {
  return name
    .replace(/\(.*?\)/g, '')
    .replace(/^open box\s+/i, '')
    .replace(/\b\d+\s?(gb|tb)\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function numericPrice(value: Product['price']): number | null {
  if (typeof value === 'number' && value > 0) return value;
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/[^0-9.]/g, ''));
    return parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * Prices a customer can actually choose. Storage options are what the product
 * page sells, so when any has a price the main price is ignored: it can be left
 * behind after an option is repriced and would show an old "From" price.
 */
export function sellingPrices(p: Product): number[] {
  // Sold-out options don't set the "From" price while anything else is in stock.
  const all = p.storageOptions ?? [];
  const inStock = all.filter((o) => o.status !== 'out-of-stock');
  const options = (inStock.length ? inStock : all).map((o) => numericPrice(o.price)).filter((n): n is number => n !== null);
  if (options.length) return options;
  // Options with no price ("TBD") mean "Price on request". Never fall back to the
  // main price then: it belongs to another storage, e.g. 1TB showing the 256GB price.
  if (all.length) return [];
  const own = numericPrice(p.price);
  return own !== null ? [own] : [];
}

export function lowestPrice(products: Product[]): number | null {
  const prices = products.flatMap(sellingPrices);
  return prices.length ? Math.min(...prices) : null;
}

/** Ranking score for "newest first": generation, then Pro Max > Pro > Air > Plus > base. */
export function modelScore(menu: NavMenuConfig, name: string): number {
  const model = baseModelName(name);
  return menu.generation(model) * 10 + tierOf(model);
}

/** The newest `limit` distinct models for a menu, newest first. */
export function latestModels(
  products: Product[],
  menu: NavMenuConfig,
  limit = 4
): NavMenuItem[] {
  const groups = new Map<string, Product[]>();
  for (const product of products) {
    if (!menu.matches(product) || product.status === 'out-of-stock') continue;
    const model = baseModelName(product.name);
    const key = model.toLowerCase();
    const group = groups.get(key);
    if (group) group.push(product);
    else groups.set(key, [product]);
  }

  return [...groups.values()]
    .map((group) => {
      const model = baseModelName(group[0].name);
      // Prefer a brand-new listing as the tile's link and photo.
      const representative =
        group.find((p) => p.conditionType === 'Brand New') ?? group[0];
      const newestCreatedAt = Math.max(
        0,
        ...group.map((p) => (p.createdAt ? Date.parse(p.createdAt) || 0 : 0))
      );
      return {
        score: menu.generation(model) * 10 + tierOf(model),
        newestCreatedAt,
        item: {
          model: menu.stripPrefix ? model.replace(menu.stripPrefix, '') : model,
          productId: representative.id,
          image: representative.image,
          fromPrice: lowestPrice(group),
          condition: representative.conditionType ?? representative.condition,
        },
      };
    })
    .sort((a, b) => b.score - a.score || b.newestCreatedAt - a.newestCreatedAt)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export type ConditionGroup = 'brand-new' | 'brand-new-esim' | 'uk-used' | 'uk-used-esim' | 'good-deal';

export const CONDITION_GROUPS: { key: ConditionGroup; label: string }[] = [
  { key: 'brand-new', label: 'Brand new' },
  { key: 'brand-new-esim', label: 'Brand new eSIM' },
  { key: 'uk-used', label: 'UK used' },
  { key: 'uk-used-esim', label: 'UK used eSIM' },
  { key: 'good-deal', label: 'Good deals' },
];

/** True when every option is eSIM only (no physical SIM slot). */
function isEsimOnly(product: CardProduct): boolean {
  if (product.simClass) return product.simClass === 'esim';
  const options = listingOptions([product]);
  return options.length > 0 && options.every((o) => o.simClass === 'esim');
}

/**
 * Which condition filter a card falls under on the collection pages. eSIM-only
 * phones get their own brand new / UK used filters; good deals stay together.
 */
export function conditionGroupOf(product: CardProduct): ConditionGroup {
  if (product.conditionType === 'Brand New' || product.condition === 'Brand New') {
    return isEsimOnly(product) ? 'brand-new-esim' : 'brand-new';
  }
  if (
    product.conditionType === 'Good Deal' ||
    product.condition === 'Good Deal' ||
    product.badge?.toLowerCase().includes('good deal')
  ) {
    return 'good-deal';
  }
  return isEsimOnly(product) ? 'uk-used-esim' : 'uk-used';
}

/** Condition filters that actually have stock for this menu, in display order. */
export function conditionsInStock(products: Product[], menu: NavMenuConfig): typeof CONDITION_GROUPS {
  const present = new Set(
    products.filter((p) => menu.matches(p) && p.status !== 'out-of-stock').map(conditionGroupOf)
  );
  return CONDITION_GROUPS.filter((c) => present.has(c.key));
}
