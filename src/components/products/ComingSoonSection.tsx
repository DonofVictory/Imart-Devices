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
    <section id="coming-soon" className="py-16 bg-purple-50/40 dark:bg-purple-950/20 border-y border-purple-100 dark:border-purple-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200 text-xs font-medium mb-3 border border-purple-200 dark:border-purple-800">
              <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Next Generation Arrival</span>
            </div>
            <h2 className="text-3xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
              Coming Soon to TWD Devices
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mt-1 font-normal">
              Google Pixel flagship smartphones and high-performance Laptops are joining our catalogue soon. Click "Notify Me" to get priority alerts.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-purple-100 dark:border-purple-900/60">
              <Smartphone className="w-4 h-4 text-purple-500" />
              Google Pixel Series
            </span>
            <span className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-purple-100 dark:border-purple-900/60">
              <Laptop className="w-4 h-4 text-purple-500" />
              MacBook & Premium Laptops
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {comingSoonItems.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelectProduct={() => {}}
              onNotifyMe={onNotifyMe}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
