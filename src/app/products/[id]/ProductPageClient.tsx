'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProductDetailPage as ProductDetailPageComponent } from '@/views/ProductDetailPage';
import { NotifyModal } from '@/components/common/NotifyModal';
import type { Product } from '@/types/product';

interface ProductPageClientProps {
  product: Product;
  allProducts: Product[];
}

export function ProductPageClient({
  product,
  allProducts,
}: ProductPageClientProps) {
  const router = useRouter();
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  const handleSelectProduct = (selected: Product) => {
    router.push(`/products/${selected.id}`);
  };

  const handleSwapThisDevice = () => {
    router.push('/swap');
  };

  return (
    <>
      <ProductDetailPageComponent
        product={product}
        allProducts={allProducts}
        onBack={() => router.push('/#devices')}
        onSelectProduct={handleSelectProduct}
        onSwapThisDevice={handleSwapThisDevice}
        onNotifyMe={(prod) => setNotifyProduct(prod)}
      />

      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />
    </>
  );
}
