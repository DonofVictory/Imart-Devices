'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeroSection } from '@/components/hero/HeroSection';
import { RecentlyViewedSection } from '@/components/home/RecentlyViewedSection';
import { ProductSection } from '@/components/products/ProductSection';
import { SwapCTA } from '@/components/swap/SwapCTA';
import { TrustSection } from '@/components/trust/TrustSection';
import { NotifyModal } from '@/components/common/NotifyModal';
import { useProducts } from '@/hooks/useProducts';
import type { Product } from '@/types/product';

export function HomePageClient() {
  const router = useRouter();
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  const {
    products,
    loading,
    error,
    category,
    setCategory,
    search,
    setSearch,
    refetch,
  } = useProducts('all');

  const handleSelectProduct = (product: Product) => {
    router.push(`/products/${product.id}`);
  };

  const handleViewAllCollection = (collection: {
    title: string;
    subtitle?: string;
    products: Product[];
  }) => {
    const slug = encodeURIComponent(collection.title.toLowerCase().replace(/\s+/g, '-'));
    router.push(`/collections/${slug}?title=${encodeURIComponent(collection.title)}`);
  };

  const handleNotifyMe = (product: Product) => {
    setNotifyProduct(product);
  };

  return (
    <>
      {/* 1. HERO SECTION */}
      <HeroSection
        onExplore={() => {
          const el = document.getElementById('devices');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onSwap={() => router.push('/swap')}
      />

      {/* 2. PRODUCT SHOWCASE SECTION */}
      <ProductSection
        products={products}
        loading={loading}
        error={error}
        selectedCategory={category}
        onCategoryChange={setCategory}
        searchQuery={search}
        onSearchChange={setSearch}
        onSelectProduct={handleSelectProduct}
        onNotifyMe={handleNotifyMe}
        onRetry={refetch}
        onViewAllCollection={handleViewAllCollection}
      />
      <RecentlyViewedSection
        onSelectProduct={handleSelectProduct}
        onNotifyMe={handleNotifyMe}
      />

      {/* 3. DEVICE SWAP BANNER CTA */}
      <SwapCTA onSwapClick={() => router.push('/swap')} />

      {/* 4. WHY IMART DEVICES TRUST SECTION */}
      <TrustSection />

      {/* Out of Stock Notify Modal */}
      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />
    </>
  );
}
