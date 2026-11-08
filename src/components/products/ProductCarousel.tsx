'use client';

import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import type { Product } from '../../types/product';
import { ProductCard } from './ProductCard';

/**
 * Cards rendered up front per carousel. More are added as the user nears the
 * end of the track, so the home page no longer builds every card on arrival.
 */
const INITIAL_CARDS = 6;
const CARDS_PER_BATCH = 6;
const LOAD_MORE_DISTANCE_PX = 700;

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
  const [visibleCount, setVisibleCount] = useState(INITIAL_CARDS);
  const hasMoreCards = visibleCount < products.length;

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let lastScrollLeft = container.scrollLeft;
    let timeout: ReturnType<typeof setTimeout>;

    const handleScroll = () => {
      const currentScrollLeft = container.scrollLeft;

      const distanceToEnd = container.scrollWidth - (currentScrollLeft + container.clientWidth);
      if (distanceToEnd < LOAD_MORE_DISTANCE_PX) {
        setVisibleCount((count) => count + CARDS_PER_BATCH);
      }
      const delta = currentScrollLeft - lastScrollLeft;
      lastScrollLeft = currentScrollLeft;

      // Calculate velocity and clamp skew between -5 and 5 degrees
      const velocity = Math.max(Math.min(delta * 0.15, 5), -5);

      const items = container.querySelectorAll('.carousel-item-card');
      if (items.length > 0) {
        gsap.to(items, {
          skewX: velocity,
          duration: 0.2,
          ease: 'power1.out',
          overwrite: 'auto',
        });
      }

      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (items.length > 0) {
          gsap.to(items, {
            skewX: 0,
            duration: 0.6,
            ease: 'elastic.out(1.2, 0.4)',
          });
        }
      }, 100);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      clearTimeout(timeout);
    };
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (direction === 'right' && hasMoreCards) {
      setVisibleCount((count) => count + CARDS_PER_BATCH);
    }
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="mb-14 relative defer-offscreen">

      {/* Section Header with Title, Badge, and View All CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3 border-b border-rose-100 dark:border-rose-950/60 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-950">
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
          <div className="hidden sm:flex items-center gap-1 bg-rose-50/60 dark:bg-slate-900/60 p-1 rounded-lg border border-rose-100 dark:border-rose-900/40">
            <button
              onClick={() => scroll('left')}
              className="p-2 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-rose-900 dark:hover:text-rose-400 transition-all cursor-pointer"
              title="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-rose-900 dark:hover:text-rose-400 transition-all cursor-pointer"
              title="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* View All Link (Jumia & Apple Style) */}
          <button
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-950 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 text-xs font-semibold border border-rose-200/60 dark:border-rose-950 transition-all cursor-pointer group"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel Scroll Track */}
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 px-1 max-w-full"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {products.slice(0, visibleCount).map((product) => (
          <div key={product.id} className="carousel-item-card scroll-snap-align-start shrink-0 flex self-stretch will-change-transform">
            <ProductCard
              product={product}
              onSelectProduct={onSelectProduct}
              onNotifyMe={onNotifyMe}
              className="w-[260px] sm:w-80 shrink-0 h-full flex flex-col"
            />
          </div>
        ))}
      </div>

    </div>
  );
};
