'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppImage } from '../common/AppImage';
import { formatCurrency } from '../../utils/currencyFormatter';
import { lowestPrice } from '../../utils/navMenus';
import { getProductFallbackImage, photoPosition } from '../../utils/imageUtils';
import type { Product, StorageOption } from '../../types/product';
import { cardName, type CardProduct, type ListingOption } from '../../utils/listingGroups';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

/** Sentence case that keeps "UK" intact: "UK Used" → "UK used", "Brand New" → "Brand new". */
export function conditionLabel(condition?: string): string {
  if (!condition) return '';
  return condition
    .split(' ')
    .map((word, i) => (i === 0 || word === 'UK' ? word : word.toLowerCase()))
    .join(' ');
}

export function productPriceText(product: Product): string {
  const price = lowestPrice([product]);
  if (price === null) return 'Price on request';
  const hasRange = (product.storageOptions?.length ?? 0) > 1;
  return hasRange ? `From ${formatCurrency(price)}` : formatCurrency(price);
}

interface ProductTileProps {
  product: Product;
  /** Load the image eagerly; use for the first row of a grid. */
  priority?: boolean;
  className?: string;
}

/**
 * The one product card used across the site. It shows the device name, storage
 * sizes and, for eSIM-only phones, an "eSIM only" tag: eSIM-only and Physical +
 * eSIM versions are separate cards with their own prices. Colours and the full
 * price list are on the product page.
 *
 * The name is the link, stretched over the whole card, so the storage chips can
 * be real buttons above it (a button can't sit inside a link). Picking a size
 * shows its price and opens the product page with that size selected.
 */
export function ProductTile({ product, priority, className = '' }: ProductTileProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const comingSoon = product.status === 'coming-soon';
  const outOfStock = product.status === 'out-of-stock';
  const options = (product.storageOptions ?? []) as (StorageOption & Partial<Pick<ListingOption, 'listingId' | 'listingIndex'>>)[];
  const storages = [...new Set(options.map((o) => o.storage).filter(Boolean))];
  // Physical + eSIM cards show just the name; eSIM-only cards say so, so the two can't be mistaken.
  const esimOnly = (product as CardProduct).simClass === 'esim';

  const ofSize = picked ? options.filter((o) => o.storage === picked) : [];
  const sizeSoldOut = ofSize.length > 0 && ofSize.every((o) => o.status === 'out-of-stock');
  // Price a picked size from its in-stock options only.
  const forSize = sizeSoldOut ? ofSize : ofSize.filter((o) => o.status !== 'out-of-stock');
  const sizePrices = forSize
    .map((o) => (typeof o.price === 'number' ? o.price : Number(String(o.price).replace(/[^0-9]/g, '')) || null))
    .filter((n): n is number => n !== null);
  const priceText = picked
    ? sizeSoldOut
      ? 'Sold out'
      : sizePrices.length === 0
      ? 'Price on request'
      : `${new Set(sizePrices).size > 1 ? 'From ' : ''}${formatCurrency(Math.min(...sizePrices))}`
    : productPriceText(product);

  // Open the cheapest listing that has the picked size, with that option selected.
  const inStock = options.filter((o) => o.status !== 'out-of-stock');
  const pool = forSize.length ? forSize : inStock.length ? inStock : options;
  const target = pool.reduce<(typeof forSize)[number] | undefined>(
    (best, o) => (!best || (typeof o.price === 'number' && typeof best.price === 'number' && o.price < best.price) ? o : best),
    undefined
  );
  // Grouped cards always open their own SIM type; a plain listing opens as it is until a size is picked.
  const href = target && (picked || target.listingId)
    ? `/products/${target.listingId ?? product.id}?option=${target.listingIndex ?? options.indexOf(target)}`
    : `/products/${product.id}`;

  return (
    <div
      className={`group relative flex flex-col rounded-[18px] sm:rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-3 sm:p-5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[#7A0C2E] dark:has-[a:focus-visible]:outline-[#FDA4AF] ${className}`}
    >
      <span className="relative block aspect-square w-full overflow-hidden rounded-xl sm:rounded-2xl bg-white dark:bg-black">
        <AppImage
          src={product.image}
          fallbackSrc={getProductFallbackImage(product.category, product.brand)}
          alt=""
          fill
          priority={priority}
          sizes="(max-width: 1024px) 45vw, 280px"
          className={`object-cover ${photoPosition(product.image)} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
        />
      </span>
      <span className="mt-3 sm:mt-4 text-xs text-[#7A0C2E] dark:text-[#FDA4AF]">
        {comingSoon
          ? 'Coming soon'
          : outOfStock
            ? 'Out of stock'
            : conditionLabel(product.conditionType ?? product.condition)}
        {esimOnly && <span className="font-semibold"> · eSIM only</span>}
      </span>
      <Link
        href={href}
        className="mt-1 text-[15px] sm:text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7] line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
      >
        {cardName(product.name)}
      </Link>

      {storages.length > 1 ? (
        <div role="group" aria-label="Storage" className="relative z-10 mt-2 flex flex-wrap gap-1.5">
          {storages.map((size) => {
            const selected = picked === size;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={selected}
                onClick={() => setPicked(selected ? null : size)}
                className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${focusRing} ${
                  selected
                    ? 'border-[#7A0C2E] bg-[#7A0C2E] text-white dark:border-[#FDA4AF] dark:bg-[#FDA4AF] dark:text-black'
                    : 'border-[#86868B] bg-white text-[#1D1D1F] hover:border-[#7A0C2E] hover:text-[#7A0C2E] dark:border-[#6E6E73] dark:bg-black dark:text-[#F5F5F7] dark:hover:border-[#FDA4AF] dark:hover:text-[#FDA4AF]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      ) : (
        (storages[0] || product.storage) && (
          <span className="mt-1 text-xs text-[#6E6E73] dark:text-[#86868B]">{storages[0] ?? product.storage}</span>
        )
      )}

      <span className="mt-auto pt-2 sm:pt-3 text-[13px] sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7]" aria-live="polite">
        {priceText}
      </span>
    </div>
  );
}
