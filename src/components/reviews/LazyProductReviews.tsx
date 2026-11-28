'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Product } from '../../types/product';

// The reviews code (and its Supabase connection) only downloads when needed.
const ProductReviewsSection = dynamic(
  () => import('./ProductReviewsSection').then((m) => m.ProductReviewsSection),
  { ssr: false, loading: () => <div className="h-64" aria-hidden="true" /> }
);

/** Mounts the reviews section once it scrolls within ~600px of the viewport. */
export function LazyProductReviews({ product }: { product: Product }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [show]);

  return <div ref={ref}>{show ? <ProductReviewsSection product={product} /> : <div className="h-64" aria-hidden="true" />}</div>;
}
