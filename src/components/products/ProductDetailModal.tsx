'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle,
  RefreshCw,
  MessageSquare,
  Phone,
  Share2,
} from 'lucide-react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ShareModal } from '../common/ShareModal';
import { AppImage } from '../common/AppImage';
import { getProductFallbackImage } from '../../utils/imageUtils';

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSwapThisDevice: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  isOpen,
  onClose,
  product,
  onSwapThisDevice,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);

  if (!isOpen || !product) return null;

  const generateOrderUrl = () => {
    const text = `Hello iMart Devices, I am interested in purchasing:%0A%0A📱 *Device:* ${product.name}%0A🏷️ *Price:* ${product.price ? formatCurrency(product.price) : 'N/A'}%0A📦 *Condition:* ${product.conditionType || product.condition || 'UK Used'}%0A💾 *Storage:* ${product.storage || 'Standard'}%0A%0AIs this currently available at your store?`;
    return `https://wa.me/2349091735644?text=${text}`;
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
          />

          {/* Modal Window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 my-8"
          >
            {/* Top Action Buttons (Share & Close) */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
              <button
                onClick={() => setIsShareOpen(true)}
                className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-800 dark:hover:text-rose-300 transition-colors cursor-pointer"
                title="Share device link"
                aria-label="Share device link"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center mb-6">
                {/* Image Preview */}
                <div className="w-full h-64 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 flex items-center justify-center">
                  <div className="relative w-full h-full">
                    <AppImage
                      src={product.image}
                      fallbackSrc={getProductFallbackImage(product.category, product.brand)}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="object-contain"
                    />
                  </div>
                </div>

                {/* Header & Specs */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="rose" size="sm" className="font-normal">
                      {product.conditionType || product.condition || 'UK Used'}
                    </Badge>
                    {product.badge && (
                      <Badge variant="warning" size="sm" className="font-normal">
                        {product.badge}
                      </Badge>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-normal font-heading text-slate-900 dark:text-white leading-tight">
                    {product.name}
                  </h2>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal">
                    Brand: <span className="font-normal text-slate-700 dark:text-slate-200">{product.brand}</span>
                    {product.storage && ` • Storage: ${product.storage}`}
                  </p>

                  <div className="mt-4">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block font-normal">
                      Store Price
                    </span>
                    <div className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white font-heading">
                      {formatCurrency(product.price)}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed font-normal">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Highlights List */}
              {product.highlights && product.highlights.length > 0 && (
                <div className="mb-6 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-normal uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Key Specifications & Highlights
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-normal">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 w-full">
                <a
                  href={generateOrderUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex"
                >
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-normal justify-center px-3"
                    leftIcon={<MessageSquare className="w-4 h-4 shrink-0" />}
                  >
                    Place Order
                  </Button>
                </a>

                <div className="w-full flex">
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full h-11 font-normal justify-center px-3 border-rose-900 dark:border-rose-700 text-rose-900 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    leftIcon={<RefreshCw className="w-4 h-4 shrink-0" />}
                    onClick={() => {
                      onClose();
                      onSwapThisDevice(product);
                    }}
                  >
                    Swap
                  </Button>
                </div>

                <a href="tel:08136344061" className="w-full flex">
                  <Button
                    variant="secondary"
                    size="md"
                    className="w-full h-11 font-normal justify-center px-3"
                    leftIcon={<Phone className="w-4 h-4 shrink-0" />}
                  >
                    Call Store
                  </Button>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        product={product}
      />
    </>
  );
};
