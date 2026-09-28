'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ShoppingCart, Bell, Eye, Share2 } from 'lucide-react';
import gsap from 'gsap';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ShareModal } from '../common/ShareModal';
import { PriceTicker } from '../common/PriceTicker';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onNotifyMe,
  className = '',
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedStorageIndex, setSelectedStorageIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (!card || !sheen) return;

    // Set 3D transform style
    gsap.set(card, { transformPerspective: 1000, transformStyle: 'preserve-3d' });

    const rotateX = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
    const rotateY = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });
    const sheenX = gsap.quickTo(sheen, 'x', { duration: 0.35, ease: 'power2.out' });
    const sheenY = gsap.quickTo(sheen, 'y', { duration: 0.35, ease: 'power2.out' });
    const sheenOpacity = gsap.quickTo(sheen, 'opacity', { duration: 0.25, ease: 'power2.out' });

    const onMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Subtle tilt max 8deg
      const rotX = -((y - centerY) / centerY) * 7;
      const rotY = ((x - centerX) / centerX) * 7;

      rotateX(rotX);
      rotateY(rotY);
      sheenX(x - 120);
      sheenY(y - 120);
      sheenOpacity(0.4);
    };

    const onMouseLeave = () => {
      rotateX(0);
      rotateY(0);
      sheenOpacity(0);
    };

    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('mouseleave', onMouseLeave);

    return () => {
      card.removeEventListener('mousemove', onMouseMove);
      card.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  const hasStorageOptions = Boolean(product.storageOptions && product.storageOptions.length > 0);
  const activeOption = hasStorageOptions && product.storageOptions ? product.storageOptions[selectedStorageIndex] : null;
  const activePrice = activeOption?.price ?? product.price;
  const activeStorage = activeOption?.storage ?? product.storage;
  const activeStatus = activeOption?.status ?? product.status;
  const activeBadge = activeOption?.badge ?? product.badge;

  const currentConfiguredProduct: Product = {
    ...product,
    storage: activeStorage,
    price: activePrice,
    status: activeStatus,
    badge: activeBadge,
  };

  const isAvailable = activeStatus === 'available';
  const isComingSoon = activeStatus === 'coming-soon';
  const isOutOfStock = activeStatus === 'out-of-stock';

  const conditionBadgeVariant =
    product.conditionType === 'Brand New' || product.condition === 'Brand New'
      ? 'rose'
      : product.conditionType === 'Good Deal' || product.condition === 'Good Deal'
        ? 'success'
        : 'secondary';

  return (
    <>
      <div
        ref={cardRef}
        className={`group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 flex flex-col justify-between hover:border-rose-300 dark:hover:border-rose-900 transition-[border-color,box-shadow] duration-200 h-full overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-rose-950/20 ${className}`}
      >
        {/* Specular Glare Overlay */}
        <div
          ref={sheenRef}
          className="pointer-events-none absolute top-0 left-0 w-60 h-60 rounded-full bg-gradient-to-tr from-white/30 dark:from-rose-500/20 to-transparent blur-2xl opacity-0 z-10"
          aria-hidden="true"
        />

        {/* Top Badges & Share button */}
        <div className="flex items-center justify-between gap-2 mb-3 min-h-[26px]">
          <Badge variant={conditionBadgeVariant} size="sm" className="font-normal">
            {product.conditionType || product.condition || 'UK Used'}
          </Badge>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeBadge && (
              <span className="text-[10px] font-normal uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300">
                {activeBadge}
              </span>
            )}

            {isComingSoon && (
              <Badge variant="warning" size="sm" className="font-normal">
                Coming Soon
              </Badge>
            )}
            {isOutOfStock && (
              <Badge variant="neutral" size="sm" className="font-normal">
                Sold Out
              </Badge>
            )}

            {/* Quick Share Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsShareOpen(true);
              }}
              className="p-1 rounded text-slate-400 hover:text-rose-800 dark:hover:text-rose-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Share device link"
              aria-label="Share device link"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Product Image Container */}
        <div
          onClick={() => onSelectProduct(currentConfiguredProduct)}
          className="relative w-full h-48 sm:h-52 rounded-lg bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center p-3 mb-4 overflow-hidden cursor-pointer shrink-0"
        >
          <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-slate-950/20 dark:bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-xs font-normal text-slate-900 dark:text-white flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              View Specs
            </span>
          </div>
        </div>

        {/* Details Section */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1 min-h-[1.25rem]">
              <span>{product.brand}</span>
              {activeStorage && (
                <>
                  <span>•</span>
                  <span className="font-normal text-slate-700 dark:text-slate-300">{activeStorage}</span>
                </>
              )}
            </div>

            <h3
              onClick={() => onSelectProduct(currentConfiguredProduct)}
              className="text-sm sm:text-base font-normal text-slate-900 dark:text-white font-heading tracking-tight line-clamp-2 min-h-[2.5rem] sm:min-h-[2.75rem] hover:text-rose-800 dark:hover:text-rose-400 cursor-pointer"
            >
              {product.name}
            </h3>

            {/* Dynamic Storage Selector Pills */}
            {hasStorageOptions && product.storageOptions && product.storageOptions.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/60">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-normal">
                    Select Storage:
                  </span>
                  <span className="text-[10px] text-rose-800 dark:text-rose-400 font-medium">
                    {activeStorage}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {product.storageOptions.map((opt, idx) => {
                    const isSelected = idx === selectedStorageIndex;
                    return (
                      <button
                        key={opt.storage + '-' + idx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStorageIndex(idx);
                        }}
                        className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-rose-900 text-white shadow-sm ring-1 ring-rose-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {opt.storage}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Price & Action */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-normal">
                Price
              </span>
              <span className="text-base sm:text-lg font-normal text-slate-900 dark:text-white font-heading">
                <PriceTicker value={activePrice} />
              </span>
            </div>

            <div>
              {isAvailable ? (
                <Button
                  variant="primary"
                  size="sm"
                  className="font-normal"
                  onClick={() => onSelectProduct(currentConfiguredProduct)}
                  leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}
                >
                  Order
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="font-normal"
                  onClick={() => onNotifyMe(currentConfiguredProduct)}
                  leftIcon={<Bell className="w-3.5 h-3.5" />}
                >
                  Notify
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        product={currentConfiguredProduct}
      />
    </>
  );
};
