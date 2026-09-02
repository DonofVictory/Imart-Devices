import React from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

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
  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product.name} maxWidth="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Image */}
        <div className="w-full h-64 rounded-2xl bg-purple-50/60 dark:bg-slate-800/60 flex items-center justify-center p-4">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-auto object-contain"
          />
        </div>

        {/* Product Specifications & Details */}
        <div className="flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {product.brand}
              </span>
              <Badge status={product.status} />
            </div>

            <h3 className="text-2xl font-semibold text-slate-900 dark:text-white font-heading">
              {product.name}
            </h3>

            <div className="flex items-center gap-3 my-2 text-xs">
              {product.storage && (
                <span className="bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 font-bold px-2.5 py-1 rounded-md">
                  {product.storage}
                </span>
              )}
              {product.condition && (
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                  <ShieldCheck className="w-4 h-4 text-purple-500" />
                  Condition: {product.condition}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed my-3">
              {product.description}
            </p>

            {product.highlights && product.highlights.length > 0 && (
              <div className="space-y-1 my-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Device Highlights
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.highlights.map((h, i) => (
                    <span
                      key={i}
                      className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg"
                    >
                      ✓ {h}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Direct Retail Price</span>
              <span className="text-2xl font-semibold text-purple-600 dark:text-purple-400 font-heading">
                {formatCurrency(product.price)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={`https://wa.me/2348136344061?text=${encodeURIComponent(
                  `Hi, I want to purchase ${product.name} (${product.storage || ''} - ${
                    product.conditionType || product.condition || 'Verified'
                  }) for ${formatCurrency(product.price || 0)} from Imart Devices.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
              >
                Buy Direct via WhatsApp
              </a>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="gradient"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => {
                    onSwapThisDevice(product);
                    onClose();
                  }}
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                >
                  Swap For This
                </Button>
                <Button variant="outline" size="md" className="w-full justify-center" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
