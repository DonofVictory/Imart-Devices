import { useEffect, useState, useCallback } from 'react';
import { getProducts } from '../services/productService';
import type { Product, ProductCategory } from '../types/product';

export function useProducts(initialCategory: ProductCategory | 'all' = 'all') {
  const [category, setCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [search, setSearch] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts({ category, search });
      setProducts(data);
    } catch {
      setError('We couldn’t load the devices. Please check your internet and try again.');
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    let ignore = false;
    getProducts({ category, search })
      .then((data) => {
        if (!ignore) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError('We couldn’t load the devices. Please check your internet and try again.');
          setLoading(false);
        }
      });

    const handleSync = () => {
      fetchProducts();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('twd-products-updated', handleSync);
    }

    return () => {
      ignore = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('twd-products-updated', handleSync);
      }
    };
  }, [category, search, fetchProducts]);

  return {
    products,
    loading,
    error,
    category,
    setCategory,
    search,
    setSearch,
    refetch: fetchProducts,
  };
}
