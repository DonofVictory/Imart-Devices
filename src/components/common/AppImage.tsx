'use client';

import React, { useState, useEffect } from 'react';
import Image, { ImageProps } from 'next/image';
import { DEFAULT_FALLBACK_IMAGE } from '@/utils/imageUtils';

export interface AppImageProps extends Omit<ImageProps, 'src' | 'onError'> {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}

/**
 * Enhanced Next.js Image component with:
 * - Automatic WebP/AVIF format optimization
 * - Responsive srcset generation & layout stability
 * - Smart fallback handling for missing / 404 images
 * - Auto-detection of base64 data URLs & SVGs (unoptimized mode)
 */
export const AppImage: React.FC<AppImageProps> = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  alt,
  className = '',
  fill,
  sizes,
  priority,
  unoptimized,
  ...rest
}) => {
  const initialSrc = src || fallbackSrc;
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setHasError(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setCurrentSrc(fallbackSrc);
    } else if (currentSrc !== DEFAULT_FALLBACK_IMAGE) {
      setCurrentSrc(DEFAULT_FALLBACK_IMAGE);
    }
  };

  const isDataOrBlob =
    typeof currentSrc === 'string' &&
    (currentSrc.startsWith('data:') || currentSrc.startsWith('blob:'));
  const isSvg = typeof currentSrc === 'string' && currentSrc.includes('.svg');
  const shouldBypassOptimization = unoptimized || isDataOrBlob || isSvg;

  return (
    <Image
      src={currentSrc}
      alt={alt}
      fill={fill}
      sizes={sizes || (fill ? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw' : undefined)}
      priority={priority}
      unoptimized={shouldBypassOptimization}
      onError={handleError}
      className={className}
      {...rest}
    />
  );
};

