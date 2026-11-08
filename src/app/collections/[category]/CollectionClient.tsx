'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CategoryCollectionPage as CategoryCollectionPageComponent } from '@/views/CategoryCollectionPage';
import { NotifyModal } from '@/components/common/NotifyModal';
import type { Product } from '@/types/product';

interface CollectionClientProps {
  title: string;
  subtitle?: string;
  products: Product[];
}

export function CollectionClient({
  title,
  subtitle,
  products,
}: CollectionClientProps) {
  const router = useRouter();
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  return (
    <>
      <CategoryCollectionPageComponent
        title={title}
        subtitle={subtitle}
        products={products}
        onBackToHome={() => router.push('/#devices')}
        onSelectProduct={(product) => router.push(`/products/${product.id}`)}
        onNotifyMe={(product) => setNotifyProduct(product)}
      />

      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />
    </>
  );
}
