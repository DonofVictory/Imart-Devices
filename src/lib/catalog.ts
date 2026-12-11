import { cache } from 'react';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import { isSupabaseConfigured } from '@/lib/supabase';
import { mapDbProductToProduct } from '@/services/productService';
import type { Product } from '@/types/product';

/** Cache tag cleared by /api/revalidate whenever the admin saves a change. */
export const PRODUCTS_TAG = 'products';

/**
 * The store's catalogue, read from Supabase on the server. Every public page
 * uses this, so admin changes reach customers.
 *
 * Cached until the admin saves something, or 60 seconds for edits made directly
 * in Supabase. The bundled list is a last resort so the store never goes blank.
 */
export const getCatalog = cache(async (): Promise<Product[]> => {
  if (!isSupabaseConfigured()) return MOCK_PRODUCTS;

  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc,id.asc`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { tags: [PRODUCTS_TAG], revalidate: 60 },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) throw new Error(`Supabase returned ${res.status}`);
    const rows: unknown[] = await res.json();
    if (rows.length > 0) return rows.map(mapDbProductToProduct);
    console.error('[catalog] Supabase returned no products; using the bundled list.');
  } catch (err) {
    console.error('[catalog] Could not load products; using the bundled list.', err);
  }
  return MOCK_PRODUCTS;
});

export async function getCatalogProduct(id: string): Promise<Product | undefined> {
  return (await getCatalog()).find((p) => p.id === id);
}
