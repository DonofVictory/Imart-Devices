import type { Product } from '../types/product';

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
