import { DEVICE_MODELS_BY_BRAND, TARGET_DEVICES, type TargetDeviceOption } from '@/data/swapOptions';
import type { ConditionType, ProductBrand } from '@/types/product';

/**
 * Swap price lookups shared by the swap page and the AI chat.
 *
 * Matching is exact on model and storage: "iPhone 13" never matches
 * "iPhone 13 Pro". The old "name contains model" matching valued base
 * models as their Pro/Max/Ultra siblings and inflated trade-in quotes.
 */

const STORAGE_ORDER = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/^(apple|samsung|google)\s+/, '')
    .replace(/\b\d+\s*(gb|tb)\b/g, '') // Callers sometimes include storage in the model name.
    .replace(/\+/g, ' plus')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "Samsung Galaxy S23 256GB (Physical + eSIM)" -> "Samsung Galaxy S23" */
export function displayModelOf(option: TargetDeviceOption): string {
  const withoutVariant = option.name.split('(')[0];
  const storageIndex = withoutVariant.toLowerCase().lastIndexOf(option.storage.toLowerCase());
  return (storageIndex >= 0 ? withoutVariant.slice(0, storageIndex) : withoutVariant).trim();
}

/** The variant in brackets, such as "Physical + eSIM", or null. */
export function variantOf(option: TargetDeviceOption): string | null {
  return option.name.match(/\(([^)]+)\)/)?.[1] ?? null;
}

function modelKeyOf(option: TargetDeviceOption): string {
  return normalize(displayModelOf(option));
}

function sortStorages(storages: string[]): string[] {
  return [...new Set(storages)].sort((a, b) => STORAGE_ORDER.indexOf(a) - STORAGE_ORDER.indexOf(b));
}

/** Every price-list entry for this exact model, storage and condition. */
export function findPriceList(
  device: string,
  storage: string,
  conditionType: ConditionType
): TargetDeviceOption[] {
  const wantedModel = normalize(device);
  const wantedStorage = storage.trim().toLowerCase();
  return TARGET_DEVICES.filter(
    (option) =>
      option.conditionType === conditionType &&
      option.storage.toLowerCase() === wantedStorage &&
      modelKeyOf(option) === wantedModel
  );
}

/* ---------- Trade-in side (the phone the customer hands over) ---------- */

/** Models of this brand that have at least one UK Used price, so a quote is possible. */
export function getTradeInModels(brand: ProductBrand): string[] {
  const priced = new Set(
    TARGET_DEVICES.filter((t) => t.conditionType === 'UK Used').map(modelKeyOf)
  );
  return (DEVICE_MODELS_BY_BRAND[brand] ?? []).filter((model) => priced.has(normalize(model)));
}

/** Storage sizes with a UK Used price for this model. */
export function getTradeInStorages(model: string): string[] {
  const key = normalize(model);
  return sortStorages(
    TARGET_DEVICES.filter((t) => t.conditionType === 'UK Used' && modelKeyOf(t) === key).map((t) => t.storage)
  );
}

/**
 * UK Used benchmark for a trade-in. When several variants exist (such as
 * eSIM-only vs physical SIM), the lowest is used so the quote never
 * over-promises; the final value is set at inspection.
 */
export function getTradeInBenchmark(model: string, storage: string): number | null {
  const prices = findPriceList(model, storage, 'UK Used').map((t) => t.price);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/* ---------- Target side (the phone the customer wants) ---------- */

export interface TargetModel {
  key: string;
  label: string;
  brand: ProductBrand;
}

/** Distinct models available to swap into, in price-list order. */
export function getTargetModels(conditionType: ConditionType, brand: ProductBrand | 'all'): TargetModel[] {
  const seen = new Map<string, TargetModel>();
  for (const option of TARGET_DEVICES) {
    if (option.conditionType !== conditionType) continue;
    if (brand !== 'all' && option.brand !== brand) continue;
    const key = modelKeyOf(option);
    if (!seen.has(key)) seen.set(key, { key, label: displayModelOf(option), brand: option.brand });
  }
  return [...seen.values()];
}

/** Every storage/variant option for one target model, cheapest storage first. */
export function getTargetOptions(modelKey: string, conditionType: ConditionType): TargetDeviceOption[] {
  return TARGET_DEVICES.filter((t) => t.conditionType === conditionType && modelKeyOf(t) === modelKey).sort(
    (a, b) => STORAGE_ORDER.indexOf(a.storage) - STORAGE_ORDER.indexOf(b.storage) || b.price - a.price
  );
}

export function targetModelKeyOf(option: TargetDeviceOption): string {
  return modelKeyOf(option);
}

export function findTargetByName(name: string, conditionType?: ConditionType): TargetDeviceOption | undefined {
  return TARGET_DEVICES.find((t) => t.name === name && (!conditionType || t.conditionType === conditionType));
}
