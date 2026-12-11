'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { HeroSlider } from './HeroSlider';
import { AppImage } from '../common/AppImage';
import { formatCurrency } from '../../utils/currencyFormatter';
import { lowestPrice } from '../../utils/navMenus';
import { conditionLabel } from '../products/ProductTile';
import type { HomeBlock, HomeImage } from '../../data/homeContent';
import type { Product } from '../../types/product';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

type PillSize = 'md' | 'sm';

const pillSize: Record<PillSize, string> = {
  md: 'px-[22px] py-[11px] text-[17px]',
  sm: 'px-4 py-2 text-sm',
};

export function PrimaryPill({
  href,
  size = 'md',
  inverted = false,
  children,
}: {
  href: string;
  size?: PillSize;
  /** White pill for use on the maroon swap block. */
  inverted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full font-normal tracking-[-0.01em] transition-colors ${pillSize[size]} ${focusRing} ${
        inverted
          ? 'bg-white text-[#7A0C2E] hover:bg-white/90'
          : 'bg-[#7A0C2E] text-white hover:bg-[#5E0923]'
      }`}
    >
      {children}
    </Link>
  );
}

export function SecondaryPill({
  href,
  size = 'md',
  children,
}: {
  href: string;
  size?: PillSize;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full font-normal tracking-[-0.01em] border transition-colors ${pillSize[size]} ${focusRing} border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black`}
    >
      {children}
    </Link>
  );
}

/** "UK used, from ₦1,060,000" or "Brand new" when the price isn't set yet. */
export function priceLabel(product: Product | undefined): string | null {
  if (!product) return null;
  const conditionText = conditionLabel(product.conditionType ?? product.condition);
  const price = lowestPrice([product]);
  if (price === null) return conditionText || null;
  return conditionText
    ? `${conditionText}, from ${formatCurrency(price)}`
    : `From ${formatCurrency(price)}`;
}

function BlockImage({
  image,
  alt,
  sizes,
  priority,
  className,
}: {
  image: HomeImage;
  alt: string;
  sizes: string;
  priority?: boolean;
  className: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AppImage
        src={image.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={image.fit === 'contain' ? 'object-contain' : 'object-cover'}
      />
    </div>
  );
}

export function SwapRibbon() {
  return (
    <div className="mt-12 border-b border-black/[0.06] dark:border-white/[0.08]">
      <p className="mx-auto max-w-[1024px] px-4 py-3.5 text-center text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
        Swap your old phone toward a new one.{' '}
        <Link
          href="/swap"
          className={`whitespace-nowrap text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}
        >
          Get an estimate ›
        </Link>
      </p>
    </div>
  );
}

export function HeroBlock({ block, product }: { block: HomeBlock; product?: Product }) {
  const reduceMotion = useReducedMotion();
  const price = priceLabel(product);
  const href = product ? `/products/${product.id}` : block.collection.href;

  return (
    <section id="hero" aria-labelledby="hero-title" className="pt-12 md:pt-14 pb-3 text-center">
      <div className="px-4">
        <h1
          id="hero-title"
          className="text-[40px] md:text-[56px] font-semibold leading-[1.07] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          {block.title}
        </h1>
        <p className="mt-2 text-[21px] md:text-[28px] leading-[1.15] tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
          {block.line}
        </p>
        {price && price !== 'Brand new' && (
          <p className="mt-2 text-[17px] text-[#6E6E73] dark:text-[#86868B]">{price}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3.5">
          <PrimaryPill href={href}>Buy</PrimaryPill>
          <SecondaryPill href={block.collection.href}>{block.collection.label}</SecondaryPill>
        </div>
      </div>

      {/* The single load-in moment on the page: the device rises into place. */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        className="mt-10 md:mt-12 px-3"
      >
        {block.slides?.length ? (
          <HeroSlider slides={block.slides} label={`${block.title} photos`} />
        ) : (
          <BlockImage
            image={block.image}
            alt={block.title}
            priority
            sizes="(max-width: 768px) 100vw, 1100px"
            className="mx-auto max-w-[1100px] aspect-[4/5] sm:aspect-[16/10] rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F]"
          />
        )}
      </motion.div>
    </section>
  );
}

export function SwapBlock() {
  const steps = ['Your phone', 'Its condition', 'Your upgrade', 'Your estimate'];
  return (
    <section
      aria-labelledby="swap-title"
      className="bg-[#7A0C2E] text-white px-6 py-16 md:py-24 text-center"
    >
      <h2
        id="swap-title"
        className="text-[32px] md:text-[48px] font-semibold leading-[1.08] tracking-[-0.015em]"
      >
        Swap your phone.
        <br />
        Pay only the difference.
      </h2>
      <p className="mt-4 mx-auto max-w-[34rem] text-[17px] md:text-[21px] leading-snug text-white/80">
        Tell us what you have and what you want. You&apos;ll see your top-up or cash back in about a
        minute.
      </p>
      <ol className="mt-10 mx-auto max-w-[720px] grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
        {steps.map((step, i) => (
          <li key={step} className="flex flex-col items-center gap-2">
            <span className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center text-sm tabular-nums">
              {i + 1}
            </span>
            <span className="text-sm text-white/90">{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-10">
        <PrimaryPill href="/swap" inverted>
          Get a swap estimate
        </PrimaryPill>
      </div>
    </section>
  );
}

export function TileBlock({ block, product }: { block: HomeBlock; product?: Product }) {
  const price = priceLabel(product);
  const href = product ? `/products/${product.id}` : block.collection.href;
  const headingId = `tile-${block.productId}`;

  return (
    <section
      aria-labelledby={headingId}
      className="bg-[#F5F5F7] dark:bg-[#1D1D1F] pt-12 md:pt-14 px-6 flex flex-col items-center text-center overflow-hidden"
    >
      <h2
        id={headingId}
        className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]"
      >
        {block.title}
      </h2>
      <p className="mt-2 max-w-[26rem] text-[17px] md:text-[19px] leading-snug text-[#1D1D1F] dark:text-[#F5F5F7]">
        {block.line}
      </p>
      {price && <p className="mt-1.5 text-sm text-[#6E6E73] dark:text-[#86868B]">{price}</p>}
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <PrimaryPill href={href} size="sm">
          Buy
        </PrimaryPill>
        <SecondaryPill href={block.collection.href} size="sm">
          {block.collection.label}
        </SecondaryPill>
      </div>
      <BlockImage
        image={block.image}
        alt={block.title}
        sizes="(max-width: 768px) 90vw, 440px"
        className="mt-10 w-full max-w-[440px] aspect-[5/4] rounded-t-[24px]"
      />
    </section>
  );
}
