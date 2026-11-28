'use client';

import { useEffect, useState } from 'react';
import { getMergedProducts } from '../services/productService';
import type { Product } from '../types/product';

/** The current catalogue, kept in sync when products are refreshed from Supabase. */
export function useCatalog(): Product[] {
  const [products, setProducts] = useState<Product[]>(() => getMergedProducts());
  useEffect(() => {
    const sync = () => setProducts(getMergedProducts());
    window.addEventListener('twd-products-updated', sync);
    return () => window.removeEventListener('twd-products-updated', sync);
  }, []);
  return products;
}
