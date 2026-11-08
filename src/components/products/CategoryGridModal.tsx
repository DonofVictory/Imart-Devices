'use client';

import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, Filter, X } from 'lucide-react';
import type { Product } from '../../types/product';
import { Modal } from '../common/Modal';
import { ProductCard } from './ProductCard';
import { matchProduct, filterAndRankProducts } from '../../utils/searchUtils';

interface CategoryGridModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
}

export const CategoryGridModal: React.FC<CategoryGridModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  products,
  onSelectProduct,
  onNotifyMe,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high'>('default');

  const filteredProducts = useMemo(() => {
    const matched = filterAndRankProducts(products, searchQuery);
    if (sortBy === 'default') return matched;
    return [...matched].sort((a, b) => {
      const getNum = (p: typeof a) => (typeof p.price === 'number' ? p.price : 0);
      if (sortBy === 'price-low') {
        return getNum(a) - getNum(b);
      }
      if (sortBy === 'price-high') {
        return getNum(b) - getNum(a);
      }
      return 0;
    });
  }, [products, searchQuery, sortBy]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="2xl">
      <div className="space-y-6">

        {/* Header Description & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-rose-50/60 dark:bg-slate-900/60 p-4 rounded-xl border border-rose-100 dark:border-rose-900/40">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
              All {title} ({filteredProducts.length})
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search model or storage..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'price-low' | 'price-high')}
                className="appearance-none bg-white dark:bg-slate-950 border border-rose-200/80 dark:border-rose-900/60 text-xs font-semibold text-slate-700 dark:text-slate-300 py-1.5 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
              >
                <option value="default">Default Sort</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Product Grid Layout */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[65vh] overflow-y-auto pr-1 items-stretch">
            {filteredProducts.map((product) => (
              <div key={product.id} className="w-full h-full flex">
                <ProductCard
                  product={product}
                  className="w-full h-full"
                  onSelectProduct={(p) => {
                    onSelectProduct(p);
                    onClose();
                  }}
                  onNotifyMe={(p) => {
                    onNotifyMe(p);
                    onClose();
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <Filter className="w-10 h-10 text-slate-400 mx-auto mb-3 opacity-60" />
            <h4 className="text-base font-semibold text-slate-900 dark:text-white font-heading">
              {searchQuery ? `No results found for "${searchQuery}"` : 'No matching products found'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1">
              {searchQuery ? 'Try searching by a different model name or storage capacity.' : 'Try adjusting your filters.'}
            </p>
          </div>
        )}

      </div>
    </Modal>
  );
};
