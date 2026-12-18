import type { Product, ProductStatus, StorageOption } from '../types/product';

const STORAGE_ORDER = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];

/**
 * The plain device name shown on cards and product page titles:
 * "iPhone 16 (eSIM Unlocked - Black)" → "iPhone 16", "iPhone 7 32GB (Grade B)" → "iPhone 7".
 * SIM type, colour and storage are listed on the product page instead.
 */
export function cardName(name: string): string {
  const plain = name
    .replace(/\(.*?\)/g, '')
    .replace(/\b\d+\s?(gb|tb)\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain || name;
}

/** Listings that are the same device in the same condition, such as eSIM and Physical + eSIM versions. */
export function groupKey(p: Pick<Product, 'category' | 'conditionType' | 'condition' | 'name'>): string {
  return `${p.category}|${p.conditionType ?? p.condition ?? ''}|${cardName(p.name).toLowerCase()}`;
}

const tidy = (text: string) =>
  text
    .replace(/\beSIM Unlocked\b/i, 'eSIM only')
    .replace(/^eSIM(?=\s*(-|$))/i, 'eSIM only')
    .replace(/\bColors\b/i, 'Other colours')
    .replace(/\s+-\s+/g, ' · ');

/**
 * What sets one option apart, for the product page: "eSIM only · Black",
 * "Physical + eSIM", "Open box". Uses the option's SIM type, else the bracket
 * in the listing's name, plus a colour from that bracket if it isn't already said.
 */
export function optionDetail(listing: Pick<Product, 'name'>, option: Pick<StorageOption, 'simType'>): string {
  const parts: string[] = [];
  if (/^open box/i.test(listing.name)) parts.push('Open box');
  const sim = option.simType?.trim();
  const paren = listing.name.match(/\(([^)]+)\)/)?.[1]?.trim() ?? '';
  if (sim) {
    parts.push(sim);
    const colour = paren.split(/\s+-\s+/)[1];
    if (colour && !sim.toLowerCase().includes(colour.toLowerCase())) parts.push(tidy(colour));
  } else if (paren) {
    parts.push(tidy(paren));
  }
  return parts.join(' · ');
}

/** eSIM-only phones are listed and filtered apart from Physical + eSIM ones. */
export type SimClass = 'esim' | 'standard';

/** "eSIM only · Black", "eSIM Locked" → esim; "Physical + eSIM", "" → standard. */
export function simClassOf(detail: string): SimClass {
  return /esim/i.test(detail) && !/physical/i.test(detail) ? 'esim' : 'standard';
}

/** A card on the collection pages: one device, condition and SIM class. */
export type CardProduct = Product & { simClass?: SimClass };

/** One storage/SIM choice, with the listing it belongs to so it can be opened. */
export interface ListingOption extends StorageOption {
  listingId: string;
  /** Index of this option within its own listing's storageOptions. */
  listingIndex: number;
  /** "eSIM only · Black", or '' when nothing sets it apart. */
  detail: string;
  simClass: SimClass;
}

/** Every option of these listings, smallest storage first, Physical + eSIM before eSIM only. */
export function listingOptions(listings: Product[]): ListingOption[] {
  const all = listings.flatMap((l) => {
    const own: StorageOption[] = l.storageOptions?.length
      ? l.storageOptions
      : [{ storage: l.storage ?? '', price: l.price ?? 'TBD' }];
    return own.map((o, i) => {
      // Every iPhone Air is eSIM only, even when the listing doesn't say so.
      const airOnly = /\biphone air\b/i.test(l.name) && !/esim/i.test(optionDetail(l, o));
      const detail = airOnly ? ['eSIM only', optionDetail(l, o)].filter(Boolean).join(' · ') : optionDetail(l, o);
      return {
      ...o,
      // A listing marked sold out or coming soon overrides its options.
      status: (l.status !== 'available' ? l.status : o.status ?? 'available') as ProductStatus,
      listingId: l.id,
      listingIndex: i,
      detail,
      simClass: simClassOf(detail),
      };
    });
  });
  const rank = (s: string) => {
    const i = STORAGE_ORDER.indexOf(s);
    return i < 0 ? STORAGE_ORDER.length : i;
  };
  return all.sort(
    (a, b) =>
      rank(a.storage) - rank(b.storage) ||
      Number(/esim only/i.test(a.detail)) - Number(/esim only/i.test(b.detail))
  );
}

/**
 * Cards for the collection pages: one per device, condition and SIM class, so an
 * eSIM-only phone never shares a card (or a "From" price) with the Physical + eSIM
 * one. Each card's options are only its own class, each carrying the listing it
 * opens. These merged products are for display only and are never saved.
 */
export function groupListings(products: Product[]): CardProduct[] {
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const key = groupKey(p);
    const list = groups.get(key);
    if (list) list.push(p);
    else groups.set(key, [p]);
  }
  const cards: CardProduct[] = [];
  for (const members of groups.values()) {
    const options = listingOptions(members);
    for (const simClass of ['standard', 'esim'] as const) {
      const own = options.filter((o) => o.simClass === simClass);
      if (!own.length) continue;
      // The listing of the first option stands for the card (photo, badge, condition).
      const lead = members.find((m) => m.id === own[0].listingId) ?? members[0];
      const status: ProductStatus = own.some((o) => o.status === 'available')
        ? 'available'
        : own.some((o) => o.status === 'coming-soon')
          ? 'coming-soon'
          : 'out-of-stock';
      // The card's own price is its cheapest option, so it never carries the lead
      // listing's main price for a storage or SIM type this card doesn't show.
      const priced = own.map((o) => o.price).filter((v): v is number => typeof v === 'number' && v > 0);
      const price: Product['price'] = priced.length ? Math.min(...priced) : 'TBD';
      cards.push({ ...lead, name: cardName(lead.name), status, price, storageOptions: own, simClass });
    }
  }
  return cards;
}

/**
 * Highlights without lines that can contradict the selected option:
 * - "256GB Storage"-style lines, since a listing has several storage options and
 *   the selected one is shown next to the price;
 * - SIM lines ("Physical + eSIM"), when the options carry their own SIM type,
 *   since one listing can sell both Physical + eSIM and eSIM-only versions.
 */
export function displayHighlights(product: Pick<Product, 'highlights' | 'storageOptions'>): string[] {
  const simPerOption = (product.storageOptions ?? []).some((o) => o.simType?.trim());
  return (product.highlights ?? []).filter(
    (h) => !/\b\d+\s?(gb|tb)\b.*\bstorage\b/i.test(h) && !(simPerOption && /\be?sim\b/i.test(h))
  );
}
