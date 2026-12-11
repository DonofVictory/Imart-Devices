'use client';

import { useCatalogContext } from '../context/CatalogContext';
import type { Product } from '../types/product';

/** The store's current catalogue, loaded from Supabase by the root layout. */
export function useCatalog(): Product[] {
  return useCatalogContext();
}
