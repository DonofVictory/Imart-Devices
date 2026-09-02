import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  badge?: string;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
  onViewAll: () => void;
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  subtitle,
  badge,
  products,
  onSelectProduct,
  onNotifyMe,
  onViewAll,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="mb-14 relative">
      
      {/* Section Header with Title, Badge, and View All CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3 border-b border-purple-100 dark:border-purple-950/60 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                {badge}
              </span>
            )}
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              ({products.length} Items)
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-normal">
              {subtitle}
            </p>
          )}
        </div>

        {/* View All Button & Horizontal Carousel Arrow Controls */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Scroll Nav Buttons */}
          <div className="hidden sm:flex items-center gap-1 bg-purple-50/60 dark:bg-slate-900/60 p-1 rounded-xl border border-purple-100 dark:border-purple-900/40">
            <button
              onClick={() => scroll('left')}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400 transition-all cursor-pointer shadow-sm"
              title="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400 transition-all cursor-pointer shadow-sm"
              title="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* View All Link (Jumia & Apple Style) */}
          <button
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 text-xs font-semibold border border-purple-200/60 dark:border-purple-800 transition-all cursor-pointer shadow-sm group"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel Scroll Track */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 px-1 max-w-full"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {products.map((product) => (
          <div key={product.id} className="scroll-snap-align-start shrink-0">
            <ProductCard
              product={product}
              onSelectProduct={onSelectProduct}
              onNotifyMe={onNotifyMe}
              className="w-[260px] sm:w-80 shrink-0"
            />
          </div>
        ))}
      </div>

    </div>
  );
};
