import React from 'react';
import Link from 'next/link';
import { AppImage } from '../common/AppImage';
import { formatCurrency } from '../../utils/currencyFormatter';
import { lowestPrice } from '../../utils/navMenus';
import { getProductFallbackImage, photoPosition } from '../../utils/imageUtils';
import type { Product } from '../../types/product';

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
 * The one product card used across the site: a real link (so Next.js prefetches
 * the page), no hover animation work, and a single lazy image.
 */
export function ProductTile({ product, priority, className = '' }: ProductTileProps) {
  const comingSoon = product.status === 'coming-soon';
  const outOfStock = product.status === 'out-of-stock';
  const storages = product.storageOptions?.map((o) => o.storage).join(', ') || product.storage;

  return (
    <Link
      href={`/products/${product.id}`}
      className={`group flex flex-col rounded-[18px] sm:rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-3 sm:p-5 ${focusRing} ${className}`}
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
      </span>
      <span className="mt-1 text-[15px] sm:text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7] line-clamp-2">
        {product.name}
      </span>
      {storages && (
        <span className="mt-1 text-xs text-[#6E6E73] dark:text-[#86868B]">{storages}</span>
      )}
      <span className="mt-auto pt-2 sm:pt-3 text-[13px] sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
        {productPriceText(product)}
      </span>
    </Link>
  );
}
