'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { photoPosition } from '../../utils/imageUtils';
import { AppImage } from '../common/AppImage';
import { conditionLabel } from '../products/ProductTile';
import { formatCurrency } from '../../utils/currencyFormatter';
import { NAV_MENUS, latestModels, type NavMenuItem } from '../../utils/navMenus';
import type { Product } from '../../types/product';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

/** Newest two models from each brand, interleaved so the row mixes brands. */
function pickLatest(products: Product[]): NavMenuItem[] {
  const perBrand = NAV_MENUS.map((menu) => latestModels(products, menu, 2)).filter((l) => l.length);
  const result: NavMenuItem[] = [];
  for (let i = 0; i < 2; i++) for (const list of perBrand) if (list[i]) result.push(list[i]);
  return result;
}


export function LatestRow({ products }: { products: Product[] }) {
  const items = useMemo(() => pickLatest(products), [products]);
  const scroller = useRef<HTMLUListElement | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges, items.length]);

  const page = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (!items.length) return null;

  return (
    <section id="devices" aria-labelledby="latest-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex items-end justify-between gap-6">
        <div>
          <h2
            id="latest-title"
            className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            Latest in stock
          </h2>
          <p className="mt-2 text-[17px] text-[#6E6E73] dark:text-[#86868B]">
            The newest iPhone, Samsung, Pixel and Mac models on our shelves.
          </p>
        </div>
        <div className="hidden md:flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={edges.start}
            aria-label="Scroll to previous devices"
            className={`w-9 h-9 rounded-full flex items-center justify-center bg-[#F5F5F7] dark:bg-[#1D1D1F] text-[#1D1D1F] dark:text-[#F5F5F7] disabled:opacity-35 enabled:hover:bg-[#E8E8ED] dark:enabled:hover:bg-[#2C2C2E] transition-colors cursor-pointer disabled:cursor-default ${focusRing}`}
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={edges.end}
            aria-label="Scroll to more devices"
            className={`w-9 h-9 rounded-full flex items-center justify-center bg-[#F5F5F7] dark:bg-[#1D1D1F] text-[#1D1D1F] dark:text-[#F5F5F7] disabled:opacity-35 enabled:hover:bg-[#E8E8ED] dark:enabled:hover:bg-[#2C2C2E] transition-colors cursor-pointer disabled:cursor-default ${focusRing}`}
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <ul
        ref={scroller}
        onScroll={updateEdges}
        className="mt-8 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none px-4 sm:px-6 xl:px-[max(1.5rem,calc((100vw_-_1200px)/2_+_1.5rem))] scroll-px-4 sm:scroll-px-6 xl:scroll-px-[max(1.5rem,calc((100vw_-_1200px)/2_+_1.5rem))] pb-2"
      >
        {items.map((item) => (
          <li key={item.productId} className="snap-start shrink-0 w-[260px] sm:w-[300px]">
            <Link
              href={`/products/${item.productId}`}
              className={`group flex flex-col h-full rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-6 ${focusRing}`}
            >
              {item.condition && (
                <span className="text-xs text-[#7A0C2E] dark:text-[#FDA4AF]">
                  {conditionLabel(item.condition)}
                </span>
              )}
              <span className="mt-1 text-[21px] font-semibold leading-tight tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                {item.model}
              </span>
              <span className="mt-1 text-sm text-[#6E6E73] dark:text-[#86868B]">
                {item.fromPrice !== null ? `From ${formatCurrency(item.fromPrice)}` : 'Price on request'}
              </span>
              <span className="relative mt-6 block aspect-square w-full overflow-hidden rounded-2xl">
                <AppImage
                  src={item.image}
                  alt=""
                  fill
                  sizes="300px"
                  className={`object-cover ${photoPosition(item.image)} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
