import React from 'react';
import { Clock, Laptop, Smartphone } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductCard } from './ProductCard';

interface ComingSoonSectionProps {
  products: Product[];
  onNotifyMe: (product: Product) => void;
}

export const ComingSoonSection: React.FC<ComingSoonSectionProps> = ({
  products,
  onNotifyMe,
}) => {
  const comingSoonItems = products.filter((p) => p.status === 'coming-soon');

  if (comingSoonItems.length === 0) return null;

  return (
    <section id="coming-soon" className="py-16 bg-rose-50/40 dark:bg-rose-950/20 border-y border-rose-100 dark:border-rose-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-900 dark:text-rose-200 text-xs font-medium mb-3 border border-rose-200 dark:border-rose-950">
              <Clock className="w-3.5 h-3.5 text-rose-900 dark:text-rose-400" />
              <span>Next Generation Arrival</span>
            </div>
            <h2 className="text-3xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
              Coming Soon to iMart devices.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mt-1 font-normal">
              Google Pixel flagship smartphones and high-performance Laptops are joining our catalogue soon. Click "Notify Me" to get priority alerts.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-rose-100 dark:border-rose-900/60">
              <Smartphone className="w-4 h-4 text-rose-800" />
              Google Pixel Series
            </span>
            <span className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-rose-100 dark:border-rose-900/60">
              <Laptop className="w-4 h-4 text-rose-800" />
              MacBook & Premium Laptops
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {comingSoonItems.map((product) => (
            <div key={product.id} className="w-full h-full flex">
              <ProductCard
                product={product}
                onSelectProduct={() => { }}
                onNotifyMe={onNotifyMe}
                className="w-full h-full"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
