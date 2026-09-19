'use client';

import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import type { Product } from '@/types/product';
import { getRecentlyViewedIds, clearRecentlyViewed } from '@/utils/recentlyViewedUtils';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import { ProductCard } from '@/components/products/ProductCard';

interface RecentlyViewedSectionProps {
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
  currentProductId?: string;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
  onSelectProduct,
  onNotifyMe,
  currentProductId,
}) => {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [isClient, setIsClient] = useState(false);

  const loadRecentProducts = () => {
    const ids = getRecentlyViewedIds();
    // Exclude currently viewed product if on product detail page
    const filteredIds = currentProductId ? ids.filter((id) => id !== currentProductId) : ids;

    // Resolve products from catalog preserving recency order
    const matched: Product[] = [];
    filteredIds.forEach((id) => {
      const found = MOCK_PRODUCTS.find((p) => p.id === id);
      if (found) matched.push(found);
    });

    setRecentProducts(matched);
  };

  useEffect(() => {
    setIsClient(true);
    loadRecentProducts();

    const handleUpdate = () => {
      loadRecentProducts();
    };

    window.addEventListener('imart_recently_viewed_updated', handleUpdate);
    return () => {
      window.removeEventListener('imart_recently_viewed_updated', handleUpdate);
    };
  }, [currentProductId]);

  if (!isClient || recentProducts.length === 0) {
    return null;
  }

  const handleClear = () => {
    clearRecentlyViewed();
    setRecentProducts([]);
  };

  return (
    <section className="w-full py-5 bg-gradient-to-b from-rose-50/40 to-white dark:from-rose-950/20 dark:to-[#0B0914] border-y border-rose-100/70 dark:border-rose-900/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header with Welcome Back Badge & Clear History */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-medium text-slate-900 dark:text-white font-heading mt-0.5">
                Recently Viewed Devices
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button
              onClick={handleClear}
              className="text-xs text-slate-500 hover:text-rose-900 dark:text-slate-400 dark:hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer px-3 py-1.5 rounded-xl hover:bg-rose-100/50 dark:hover:bg-rose-950/40"
              title="Clear recently viewed history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {recentProducts.slice(0, 4).map((product) => (
            <div key={`recent-${product.id}`} className="w-full h-full flex">
              <ProductCard
                product={product}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                className="w-full h-full shadow-sm hover:shadow-md"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
