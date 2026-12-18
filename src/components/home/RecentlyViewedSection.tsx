'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Trash2, ChevronLeft, ChevronRight, History } from 'lucide-react';
import type { Product } from '@/types/product';
import { getRecentlyViewedIds, clearRecentlyViewed } from '@/utils/recentlyViewedUtils';
import { useCatalog } from '@/hooks/useCatalog';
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
  const catalog = useCatalog();
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [isClient, setIsClient] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const loadRecentProducts = () => {
    const ids = getRecentlyViewedIds();
    // Exclude currently viewed product if on product detail page
    const filteredIds = currentProductId ? ids.filter((id) => id !== currentProductId) : ids;

    // Resolve from the live catalogue (not the bundled list) so prices are current, preserving recency order (most recently viewed first)
    const matched: Product[] = [];
    filteredIds.forEach((id) => {
      const found = catalog.find((p) => p.id === id);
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
  }, [currentProductId, catalog]);

  if (!isClient || recentProducts.length === 0) {
    return null;
  }

  const handleClear = () => {
    clearRecentlyViewed();
    setRecentProducts([]);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full py-8 md:py-10 bg-gradient-to-b from-rose-50/40 to-white dark:from-rose-950/20 dark:to-[#0B0914] border-y border-rose-100/70 dark:border-rose-900/30 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header with Title, Count, Navigation Controls & Clear History */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 border-b border-rose-100 dark:border-rose-950/60 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-950">
                <History className="w-3 h-3" />
                <span>History</span>
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                ({recentProducts.length} {recentProducts.length === 1 ? 'Item' : 'Items'})
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
              Recently Viewed Devices
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-normal">
              Quickly jump back into gadgets and deals you explored recently
            </p>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Horizontal Arrow Controls for Desktop/Tablet */}
            <div className="hidden sm:flex items-center gap-1 bg-rose-50/60 dark:bg-slate-900/60 p-1 rounded border border-rose-100 dark:border-rose-900/40">
              <button
                onClick={() => scroll('left')}
                className="p-2 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-rose-900 dark:hover:text-rose-400 transition-all cursor-pointer"
                title="Scroll left"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="p-2 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-rose-900 dark:hover:text-rose-400 transition-all cursor-pointer"
                title="Scroll right"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Clear History Button */}
            <button
              onClick={handleClear}
              className="text-xs text-slate-500 hover:text-rose-900 dark:text-slate-400 dark:hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer px-3 py-2 rounded hover:bg-rose-100/50 dark:hover:bg-rose-950/40 border border-slate-200/80 dark:border-slate-800"
              title="Clear recently viewed history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>

        {/* Horizontal Slider (Shows ~1.5 products on mobile to encourage scrolling, and full carousel on desktop) */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 px-1 max-w-full"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {recentProducts.map((product) => (
            <div
              key={`recent-${product.id}`}
              className="w-[68vw] sm:w-[280px] md:w-[300px] lg:w-[310px] shrink-0 flex flex-col self-stretch"
              style={{ scrollSnapAlign: 'start' }}
            >
              <ProductCard
                product={product}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                className="w-full h-full shadow-sm hover:shadow-md flex flex-col"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
