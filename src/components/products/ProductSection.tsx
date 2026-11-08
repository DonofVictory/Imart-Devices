'use client';

import React, { useState } from 'react';
import type { Product, ProductCategory } from '../../types/product';
import { ProductCard } from './ProductCard';
import { ProductFilters } from './ProductFilters';
import { SearchBar } from './SearchBar';
import { ProductCarousel } from './ProductCarousel';
import { ProductSkeletonCard } from '../common/Skeleton';
import { Smartphone, RefreshCcw, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';
import { getProductSuggestions } from '../../services/productService';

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
  onViewAllCollection?: (collection: { title: string; subtitle?: string; products: Product[] }) => void;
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
  onViewAllCollection,
}) => {

  // Grouping helpers
  const goodDealProducts = products.filter(
    (p) => p.conditionType === 'Good Deal' || p.condition === 'Good Deal' || p.badge?.toLowerCase().includes('good deal')
  );

  const ukUsedIphones = products.filter(
    (p) =>
      p.category === 'iphone' &&
      p.conditionType !== 'Brand New' &&
      p.condition !== 'Brand New' &&
      p.conditionType !== 'Good Deal' &&
      p.condition !== 'Good Deal' &&
      !p.badge?.toLowerCase().includes('good deal')
  );

  const brandNewIphones = products.filter(
    (p) => p.category === 'iphone' && (p.conditionType === 'Brand New' || p.condition === 'Brand New')
  );

  const samsungDevices = products.filter((p) => p.category === 'samsung');

  const pixels = products.filter((p) => p.category === 'pixel');

  const accessories = products.filter((p) => p.category === 'accessories');

  const laptops = products.filter((p) => p.category === 'laptop');

  // Filtered view if search or category tab is active
  const isFiltered = (searchQuery.trim().length > 0 || selectedCategory !== 'all') && products.length > 0;

  // Suggested products when search returns zero results
  const suggestedProducts = products.length === 0 ? getProductSuggestions(searchQuery, selectedCategory, 8) : [];

  return (
    <section id="devices" className="py-8 md:py-16 scroll-mt-24 sm:scroll-mt-28">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-900 dark:text-rose-400 block mb-1">
              Store Catalogue
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
              Explore Our Device Showcase
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-lg">
              Browse Brand New & UK Used iPhones, Samsung Galaxys, Google Pixels, JBL Speakers, iPads, and Laptops. Transparent prices with direct WhatsApp order placement.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-80">
            <SearchBar value={searchQuery} onChange={onSearchChange} />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mb-10">
          <ProductFilters
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="my-10 p-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-semibold text-rose-900 dark:text-rose-400">{error}</p>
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

        {/* Empty State with Suggestions */}
        {!loading && !error && products.length === 0 && (
          <div className="space-y-10 my-8">
            <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/60 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
              <div className="w-16 h-16 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center">
                <Smartphone className="w-8 h-8" />
              </div>
              <div className="max-w-md">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
                  {searchQuery ? `No results found for "${searchQuery}"` : 'No matching devices found'}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                  {searchQuery
                    ? 'No exact match was found for your search query. You may like these top recommended devices below:'
                    : 'No devices found in this category. Try switching categories or clearing your filters.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('all');
                  }}
                >
                  Reset Search & Filters
                </Button>
              </div>
            </div>

            {/* Smart Suggestions Section */}
            {suggestedProducts.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
                      You May Like...
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Popular and recommended devices available right now
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
                  {suggestedProducts.map((product) => (
                    <div key={product.id} className="w-full h-full flex">
                      <ProductCard
                        product={product}
                        onSelectProduct={onSelectProduct}
                        onNotifyMe={onNotifyMe}
                        className="w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 1. FILTERED SEARCH / CATEGORY GRID VIEW */}
        {!loading && !error && isFiltered && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/40">
              <div>
                <span className="text-xs uppercase tracking-wider text-rose-900 dark:text-rose-400 font-medium">
                  {selectedCategory !== 'all' ? `Category: ${selectedCategory.toUpperCase()}` : 'Search Results'}
                </span>
                <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white font-heading mt-0.5">
                  Showing {products.length} {selectedCategory !== 'all' ? `${selectedCategory.toUpperCase()} Devices` : 'Matching Devices'}
                </h3>
              </div>
              <button
                onClick={() => {
                  onSearchChange('');
                  onCategoryChange('all');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-rose-900 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 transition-all cursor-pointer self-start sm:self-auto"
              >
                <span>Show All Categories (All Devices)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {products.map((product) => (
                <div key={product.id} className="w-full h-full flex">
                  <ProductCard
                    product={product}
                    onSelectProduct={onSelectProduct}
                    onNotifyMe={onNotifyMe}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. CATEGORIZED HORIZONTAL CAROUSEL SECTIONS VIEW (DEFAULT HOMEPAGE VIEW) */}
        {!loading && !error && !isFiltered && (
          <div className="space-y-6">

            {/* Section 1: Brand New iPhones & iPads */}
            {brandNewIphones.length > 0 && (
              <ProductCarousel
                title="Brand New iPhones & iPads"
                subtitle="100% Non-Active Factory Sealed • Dual SIM & eSIM Options"
                badge="Sealed Pack"
                products={brandNewIphones}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Brand New Non-Active iPhones & iPads',
                    subtitle: 'Factory Sealed Pack iPhones & iPads',
                    products: brandNewIphones,
                  })
                }
              />
            )}

            {/* Section 2: Good Deals */}
            {goodDealProducts.length > 0 && (
              <ProductCarousel
                title="Good Deals (Discounted & Value Offers)"
                subtitle="Fairly Cheaper Than Standard UK-Used Rates • Certified Tested & Clean"
                badge="Good Deal"
                products={goodDealProducts}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Good Deals',
                    subtitle: 'Fairly cheaper than UK used prices with full warranty and verified quality',
                    products: goodDealProducts,
                  })
                }
              />
            )}

            {/* Section 3: UK Used iPhones */}
            {ukUsedIphones.length > 0 && (
              <ProductCarousel
                title="UK Used iPhones (Good Battery Health)"
                subtitle="Direct UK Imports • Verified Battery Health & Clean IMEI Guaranteed"
                badge="UK Used"
                products={ukUsedIphones}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'UK Used iPhones',
                    subtitle: 'Grade A+ & Grade A Direct UK Imports with Good Battery Health',
                    products: ukUsedIphones,
                  })
                }
              />
            )}

            {/* Section 3: Samsung Galaxy Models */}
            {samsungDevices.length > 0 && (
              <ProductCarousel
                title="Samsung Galaxy Series"
                subtitle="All Physical SIM + eSIM Models • Galaxy S23, S22, S21, S20 & S10"
                badge="Physical + eSIM"
                products={samsungDevices}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Samsung Galaxy Series',
                    subtitle: 'Physical SIM + eSIM Samsung Models',
                    products: samsungDevices,
                  })
                }
              />
            )}

            {/* Section 4: Google Pixel Devices */}
            {pixels.length > 0 && (
              <ProductCarousel
                title="Google Pixel Devices"
                subtitle="Stock Android Experience & Professional Computational Cameras"
                badge="Pixel Cameras"
                products={pixels}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Google Pixel Devices',
                    subtitle: 'Pixel 9, Pixel 8, and Pixel 7 Series',
                    products: pixels,
                  })
                }
              />
            )}

            {/* Section 5: Brand New Audio & Speakers */}
            {accessories.length > 0 && (
              <ProductCarousel
                title="Brand New JBL & Onyx Speakers & iPads"
                subtitle="100% Brand New Audio Gadgets • JBL Flip 7, Charge 5/6, Onyx Studio 9 & iPad"
                badge="Brand New Audio"
                products={accessories}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Speakers, iPads & Audio Accessories',
                    subtitle: 'Brand New JBL Speakers, Onyx Studio & iPads',
                    products: accessories,
                  })
                }
              />
            )}

            {/* Section 6: MacBooks & Laptops */}
            {laptops.length > 0 && (
              <ProductCarousel
                title="MacBooks & Workstation Laptops"
                subtitle="Apple MacBook Pro & MacBook Air M-Series"
                badge="Laptops"
                products={laptops}
                onSelectProduct={onSelectProduct}
                onNotifyMe={onNotifyMe}
                onViewAll={() =>
                  onViewAllCollection?.({
                    title: 'Laptops & MacBooks',
                    subtitle: 'Apple MacBook Pro & MacBook Air M2 / M3 Series',
                    products: laptops,
                  })
                }
              />
            )}

          </div>
        )}

      </div>
    </section>
  );
};
