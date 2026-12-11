'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '../types/product';

const CatalogContext = createContext<Product[]>([]);

/** Makes the server-loaded catalogue available to every client component. */
export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const router = useRouter();

  // After an admin save, reload server data so this tab isn't left with old prices.
  useEffect(() => {
    const refresh = () => router.refresh();
    window.addEventListener('imart-catalog-published', refresh);
    return () => window.removeEventListener('imart-catalog-published', refresh);
  }, [router]);

  return <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>;
}

export function useCatalogContext(): Product[] {
  return useContext(CatalogContext);
}
