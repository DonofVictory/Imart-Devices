import { useEffect, useState } from 'react';
import { getProducts } from '../services/productService';
import type { Product, ProductCategory } from '../types/product';

export function useProducts(initialCategory: ProductCategory | 'all' = 'all') {
  const [category, setCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [search, setSearch] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProducts({ category, search });
      setProducts(data);
    } catch (err) {
      setError('We couldn’t load the devices. Please check your internet and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, search]);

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
