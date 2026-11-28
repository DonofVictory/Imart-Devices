'use client';

import React, { useState } from 'react';
import { ProductDetailPage } from '@/views/ProductDetailPage';
import { NotifyModal } from '@/components/common/NotifyModal';
import type { Product } from '@/types/product';

export function ProductPageClient({ product }: { product: Product }) {
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  return (
    <>
      <ProductDetailPage key={product.id} product={product} onNotifyMe={setNotifyProduct} />
      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />
    </>
  );
}
