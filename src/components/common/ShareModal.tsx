'use client';

import React from 'react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { getProductFallbackImage } from '../../utils/imageUtils';
import { AppImage } from './AppImage';
import { ShareSheet } from './ShareSheet';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

/** Sentence case that keeps "UK": "UK Used" → "UK used". */
const conditionText = (c?: string) =>
  c ? c.split(' ').map((w, i) => (i === 0 || w === 'UK' ? w : w.toLowerCase())).join(' ') : '';

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, product }) => {
  if (!product) return null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://imart-devices.tech';
  const url = `${siteUrl}/products/${product.id}`;

  const price = formatCurrency(product.price);
  const hasPrice = price !== 'TBD';
  const condition = conditionText(product.conditionType ?? product.condition);
  const storage = product.storage ? `, ${product.storage}` : '';

  // Never share "TBD": leave the price out when it isn't set.
  const shareTitle = `${product.name}${storage} at iMart Devices`;
  const shareText = hasPrice
    ? `${product.name}${storage}${condition ? ` (${condition.toLowerCase()})` : ''} for ${price} at iMart Devices, Computer Village, Ikeja.`
    : `${product.name}${storage}${condition ? ` (${condition.toLowerCase()})` : ''} at iMart Devices, Computer Village, Ikeja.`;

  return (
    <ShareSheet
      isOpen={isOpen}
      onClose={onClose}
      heading="Share this phone"
      url={url}
      shareTitle={shareTitle}
      shareText={shareText}
      preview={
        <div className="flex items-center gap-4">
          <span className="relative w-16 h-16 shrink-0 overflow-hidden rounded-xl bg-white dark:bg-black">
            <AppImage
              src={product.image}
              fallbackSrc={getProductFallbackImage(product.category, product.brand)}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] font-semibold leading-snug text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
              {product.name}
            </span>
            <span className="block text-sm text-[#6E6E73] dark:text-[#86868B]">
              {[condition, product.storage, hasPrice ? price : 'Price on request'].filter(Boolean).join(', ')}
            </span>
            <span className="block text-xs text-[#86868B] truncate">imart-devices.tech</span>
          </span>
        </div>
      }
    />
  );
};
