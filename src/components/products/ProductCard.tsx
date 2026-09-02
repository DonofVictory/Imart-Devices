import React from 'react';
import { motion } from 'framer-motion';
import { Bell, ArrowRight, ShieldCheck, MessageSquare } from 'lucide-react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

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
  className,
}) => {
  const isComingSoon = product.status === 'coming-soon';

  const whatsappMessage = encodeURIComponent(
    `Hi, I want to purchase ${product.name} (${product.storage || ''} - ${
      product.conditionType || product.condition || 'Verified'
    }) for ${formatCurrency(product.price || 0)} from Imart Devices.`
  );
  const whatsappUrl = `https://wa.me/2348136344061?text=${whatsappMessage}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className={`group relative rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/80 p-4 sm:p-5 flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-purple-500/10 hover:border-purple-300 dark:hover:border-purple-800 transition-all overflow-hidden ${
        className || 'w-full'
      }`}
    >
      {/* Top Header Badge & Brand */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/80 px-2.5 py-1 rounded-md border border-purple-200/50 dark:border-purple-900/40">
            {product.brand}
          </span>
          <Badge status={product.status} />
        </div>

        {/* Product Image */}
        <div className="relative w-full h-44 mb-4 rounded-xl bg-purple-50/50 dark:bg-slate-800/40 flex items-center justify-center p-3 overflow-hidden">
          <img
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            loading="lazy"
            className="h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
          {product.conditionType && (
            <div className={`absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm text-white ${
              product.conditionType === 'Brand New'
                ? 'bg-emerald-600'
                : 'bg-purple-600'
            }`}>
              {product.conditionType}
            </div>
          )}
        </div>

        {/* Name & Storage */}
        <div className="mb-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white font-heading group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {product.storage && (
              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium text-slate-700 dark:text-slate-300">
                {product.storage}
              </span>
            )}
            {product.condition && (
              <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
                {product.condition}
              </span>
            )}
          </div>
        </div>

        {/* Highlights List */}
        {product.highlights && product.highlights.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.highlights.slice(0, 2).map((hl, i) => (
              <span
                key={i}
                className="text-[10px] font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 rounded border border-slate-200/50 dark:border-slate-800"
              >
                {hl}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Price & Action CTAs */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-2 mt-2">
        <div className="flex items-center justify-between">
          {isComingSoon ? (
            <div>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block">
                Price Status
              </span>
              <span className="text-sm font-bold text-purple-600 dark:text-purple-400 font-heading">
                Coming Soon
              </span>
            </div>
          ) : (
            <div>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 block">
                Selling Price
              </span>
              <span className="text-base font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
                {formatCurrency(product.price)}
              </span>
            </div>
          )}
          
          <button
            onClick={() => onSelectProduct(product)}
            className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Details
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* WhatsApp Direct Buy Button & Notify Me */}
        {isComingSoon ? (
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-center"
            leftIcon={<Bell className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
            onClick={() => onNotifyMe(product)}
          >
            Notify Me
          </Button>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Buy via WhatsApp</span>
          </a>
        )}
      </div>
    </motion.div>
  );
};
