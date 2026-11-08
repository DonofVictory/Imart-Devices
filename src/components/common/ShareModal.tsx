'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  ExternalLink,
} from 'lucide-react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { AppImage } from './AppImage';
import { getProductFallbackImage } from '../../utils/imageUtils';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !product) return null;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://imart-devices.tech';

  const productUrl = `${siteUrl}/products/${product.id}`;
  const priceDisplay = formatCurrency(product.price);
  const shareTitle = `${product.name} (${product.storage || 'Standard'}) - ${priceDisplay} at iMart Devices`;
  const shareText = `Check out the ${product.name} (${product.storage || 'Standard'}) on iMart Devices for ${priceDisplay}! Available with warranty.`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(productUrl);
      } else {
        const input = document.createElement('input');
        input.value = productUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: productUrl,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText}\n\n👉 View Device: ${productUrl}`
  )}`;

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(productUrl)}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-300 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                Share Device
              </h3>
            </div>
          </div>

          {/* Live Link Preview Card */}
          <div className="mb-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3.5 overflow-hidden">
            <div className="flex gap-3 items-center">
              <div className="w-16 h-16 rounded-lg bg-white dark:bg-slate-900 p-1.5 border border-slate-200/60 dark:border-slate-800 flex items-center justify-center shrink-0">
                <div className="relative w-full h-full">
                  <AppImage
                    src={product.image}
                    fallbackSrc={getProductFallbackImage(product.category, product.brand)}
                    alt={product.name}
                    fill
                    sizes="64px"
                    className="object-contain"
                  />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-slate-400 block truncate">
                  imart-devices.tech
                </span>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate font-heading">
                  {product.name}
                </h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-bold text-rose-900 dark:text-rose-300">
                    {priceDisplay}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {product.conditionType || product.condition || 'UK Used'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Twitter / X</span>
            </a>
          </div>

          {/* Copy Link Input Bar */}
          <div className="relative flex items-center">
            <input
              type="text"
              readOnly
              value={productUrl}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-xs text-slate-600 dark:text-slate-300 font-mono pr-24 focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className={`absolute right-1 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${copied
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-900 hover:bg-rose-800 text-white'
                }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Native Share button for Mobile */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <div className="mt-3">
              <button
                onClick={handleNativeShare}
                className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                <span>More Share Options...</span>
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
