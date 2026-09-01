import React from 'react';
import type { Product, ProductCategory } from '../../types/product';
import { ProductCard } from './ProductCard';
import { ProductFilters } from './ProductFilters';
import { SearchBar } from './SearchBar';
import { ProductSkeletonCard } from '../common/Skeleton';
import { Smartphone, RefreshCcw } from 'lucide-react';
import { Button } from '../common/Button';

interface ProductSectionProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  selectedCategory: ProductCategory | 'all';
  onCategoryChange: (cat: ProductCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
  onRetry: () => void;
}

export const ProductSection: React.FC<ProductSectionProps> = ({
  products,
  loading,
  error,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onNotifyMe,
  onRetry,
}) => {
  return (
    <section id="devices" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading Immediately Below Hero */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400 block mb-1">
              Available Catalogue
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
              Find your next device
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-lg">
              Explore our current stock of certified iPhones and Samsung Galaxy devices. Transparent Nigerian prices with zero hidden charges.
            </p>
          </div>

          {/* Search Bar */}
          <div className="w-full md:w-80">
            <SearchBar value={searchQuery} onChange={onSearchChange} />
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mb-8">
          <ProductFilters
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="my-10 p-8 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>
            <Button variant="outline" size="sm" onClick={onRetry} leftIcon={<RefreshCcw className="w-4 h-4" />}>
              Try Again
            </Button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty Search / Filter State */}
        {!loading && !error && products.length === 0 && (
          <div className="my-12 p-12 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/60 text-center flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Smartphone className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                No matching devices found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1">
                We couldn’t find any device matching "{searchQuery}". Try searching for "iPhone 13", "S24 Ultra", or clearing filters.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
            >
              Reset Search & Filters
            </Button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
