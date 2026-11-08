'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Search, ArrowUpDown, Filter, X, RotateCcw } from 'lucide-react';
import type { Product } from '../types/product';
import { ProductCard } from '../components/products/ProductCard';
import { Button } from '../components/common/Button';
import { matchProduct, getSuggestedProducts, filterAndRankProducts } from '../utils/searchUtils';

interface CategoryCollectionPageProps {
  title: string;
  subtitle?: string;
  products: Product[];
  onBackToHome: () => void;
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
}

export const CategoryCollectionPage: React.FC<CategoryCollectionPageProps> = ({
  title,
  subtitle,
  products,
  onBackToHome,
  onSelectProduct,
  onNotifyMe,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high'>('default');
  const [conditionFilter, setConditionFilter] = useState<'all' | 'Brand New' | 'UK Used' | 'Good Deal'>('all');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [title]);

  const filteredProducts = useMemo(() => {
    const matched = filterAndRankProducts(products, searchQuery);

    return matched
      .filter((p) => {
        if (conditionFilter === 'all') return true;
        if (conditionFilter === 'Brand New') {
          return p.conditionType === 'Brand New' || p.condition === 'Brand New';
        }
        if (conditionFilter === 'Good Deal') {
          return (
            p.conditionType === 'Good Deal' ||
            p.condition === 'Good Deal' ||
            p.badge?.toLowerCase().includes('good deal')
          );
        }
        if (conditionFilter === 'UK Used') {
          return (
            p.conditionType !== 'Brand New' &&
            p.condition !== 'Brand New' &&
            p.conditionType !== 'Good Deal' &&
            p.condition !== 'Good Deal' &&
            !p.badge?.toLowerCase().includes('good deal')
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'default') return 0;
        const getNum = (p: typeof a) => (typeof p.price === 'number' ? p.price : 0);
        if (sortBy === 'price-low') {
          return getNum(a) - getNum(b);
        }
        if (sortBy === 'price-high') {
          return getNum(b) - getNum(a);
        }
        return 0;
      });
  }, [products, searchQuery, conditionFilter, sortBy]);

  const suggestedProducts = filteredProducts.length === 0 ? getSuggestedProducts(products, searchQuery, undefined, 4) : [];

  return (
    <div className="pt-24 pb-20 min-h-screen w-full bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Navigation Breadcrumb & Back Button */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-normal text-rose-900 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Catalog</span>
          </button>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-xs font-normal text-slate-800 dark:text-slate-200 truncate">
            {title}
          </span>
        </div>

        {/* Page Hero Header Banner */}
        <div className="bg-rose-50/70 dark:bg-rose-950/50 rounded-2xl p-6 sm:p-10 mb-8 border border-rose-100 dark:border-rose-900 relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-normal font-heading tracking-tight mb-3 text-slate-900 dark:text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-normal leading-relaxed max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Condition Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setConditionFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shrink-0 cursor-pointer ${conditionFilter === 'all'
                ? 'bg-rose-900 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              All Devices ({products.length})
            </button>
            <button
              onClick={() => setConditionFilter('Brand New')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shrink-0 cursor-pointer ${conditionFilter === 'Brand New'
                ? 'bg-rose-900 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              Brand New
            </button>
            <button
              onClick={() => setConditionFilter('Good Deal')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shrink-0 cursor-pointer ${conditionFilter === 'Good Deal'
                ? 'bg-rose-900 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              Good Deals
            </button>
            <button
              onClick={() => setConditionFilter('UK Used')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shrink-0 cursor-pointer ${conditionFilter === 'UK Used'
                ? 'bg-rose-900 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              UK Used
            </button>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search within this list..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-normal focus:outline-none focus:ring-2 focus:ring-rose-800"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price-low' | 'price-high')
                }
                className="appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-normal text-slate-700 dark:text-slate-300 py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
              >
                <option value="default">Default Sorting</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Product Grid Layout */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredProducts.map((product) => (
              <div key={product.id} className="w-full h-full flex">
                <ProductCard
                  product={product}
                  className="w-full h-full"
                  onSelectProduct={onSelectProduct}
                  onNotifyMe={onNotifyMe}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
              <Filter className="w-12 h-12 text-rose-800 dark:text-rose-400 mx-auto mb-3 opacity-80" />
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white font-heading">
                {searchQuery ? `No results found for "${searchQuery}"` : 'No devices found'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-6 font-normal">
                {searchQuery
                  ? 'No matching devices found for your search. You may like these available devices below:'
                  : 'Try changing the condition filter to view available items.'}
              </p>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSearchQuery('');
                  setConditionFilter('all');
                }}
              >
                Reset Filters
              </Button>
            </div>

            {/* Suggestions */}
            {suggestedProducts.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <div>
                    <h3 className="text-xl font-medium text-slate-900 dark:text-white font-heading">
                      You May Like...
                    </h3>
                    <p className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      Popular options from our catalogue
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                  {suggestedProducts.map((product) => (
                    <div key={product.id} className="w-full h-full flex">
                      <ProductCard
                        product={product}
                        className="w-full h-full"
                        onSelectProduct={onSelectProduct}
                        onNotifyMe={onNotifyMe}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
