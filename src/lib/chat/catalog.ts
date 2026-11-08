import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapDbProductToProduct } from '@/services/productService';
import type { Product } from '@/types/product';

const CACHE_TTL_MS = 60_000;

let cache: { products: Product[]; fetchedAt: number } | null = null;

/**
 * Read-only catalogue for the chat assistant.
 *
 * Deliberately avoids syncProductsFromSupabase, which seeds the table when it
 * is empty, and never falls back to mock data: returns null when live data is
 * unavailable so the assistant cannot quote a price that isn't real.
 */
export async function fetchLiveCatalog(): Promise<Product[] | null> {
  if (!isSupabaseConfigured()) return null;

  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.products;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      if (error) console.warn('[chat] Catalogue fetch failed:', error.message);
      return null;
    }

    const products = data.map(mapDbProductToProduct);
    cache = { products, fetchedAt: Date.now() };
    return products;
  } catch (err) {
    console.warn('[chat] Catalogue fetch threw:', err);
    return null;
  }
}
