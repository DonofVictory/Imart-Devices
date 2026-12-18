import type { Product, StorageOption } from '../types/product';

/**
 * Keeps a listing's main price and its storage options in step. Customers see
 * the option's price, so changing only the main one would have no visible effect.
 */
export function withMainPrice(
  product: Pick<Product, 'storage' | 'storageOptions'>,
  price: number | string
): Pick<Product, 'price' | 'storageOptions'> {
  const options = product.storageOptions ?? [];
  const match = options.findIndex((o) => o.storage === product.storage);
  const target = match >= 0 ? match : options.length === 1 ? 0 : -1;
  return { price, storageOptions: options.map((o, i) => (i === target ? { ...o, price } : o)) };
}

/** "256GB · eSIM unlocked", or just "256GB" when no SIM type is set. */
export function optionLabel(option: Pick<StorageOption, 'storage' | 'simType'>): string {
  const sim = option.simType?.trim();
  return sim ? `${option.storage} · ${sim}` : option.storage;
}

/**
 * Reprices one storage/SIM option. The main price follows only when this is the
 * option the main price stands for, so another SIM type's price is left alone.
 */
export function withOptionPrice(
  product: Pick<Product, 'storage' | 'storageOptions' | 'price'>,
  index: number,
  price: number
): Pick<Product, 'price' | 'storageOptions'> {
  const options = product.storageOptions ?? [];
  const match = options.findIndex((o) => o.storage === product.storage);
  const mainIndex = match >= 0 ? match : options.length === 1 ? 0 : -1;
  return {
    price: index === mainIndex ? price : product.price,
    storageOptions: options.map((o, i) => (i === index ? { ...o, price } : o)),
  };
}
