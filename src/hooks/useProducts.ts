import { useEffect, useState, useMemo, useCallback } from 'react';
import { getMergedProducts, syncProductsFromSupabase } from '../services/productService';
import { filterAndRankProducts } from '../utils/searchUtils';
import type { Product, ProductCategory } from '../types/product';

export function useProducts(initialCategory: ProductCategory | 'all' = 'all') {
  const [category, setCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [search, setSearch] = useState<string>('');
  const [allMasterProducts, setAllMasterProducts] = useState<Product[]>(() => getMergedProducts());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronously compute filtered & ranked products on every search/category change (0ms latency!)
  const products = useMemo(() => {
    return filterAndRankProducts(allMasterProducts, search, category);
  }, [allMasterProducts, search, category]);

  const refreshFromSupabase = useCallback(async () => {
    try {
      const data = await syncProductsFromSupabase();
      if (data && data.length > 0) {
        setAllMasterProducts(data);
      }
    } catch {
      // Keep existing memory fallback on network error
    }
  }, []);

  useEffect(() => {
    // Background sync with Supabase
    refreshFromSupabase();

    const handleSync = () => {
      setAllMasterProducts(getMergedProducts());
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('twd-products-updated', handleSync);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('twd-products-updated', handleSync);
      }
    };
  }, [refreshFromSupabase]);

  return {
    products,
    loading,
    error,
    category,
    setCategory,
    search,
    setSearch,
    refetch: refreshFromSupabase,
  };
}
