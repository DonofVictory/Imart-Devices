import React from 'react';
import { Skeleton, ProductSkeletonCard } from '../common/Skeleton';

/**
 * Page-shaped loading states. Each mirrors the real page's containers so the
 * layout doesn't jump when content arrives. The navbar and footer stay real
 * because they live in the root layout.
 */

function LoadingLabel() {
  return <span className="sr-only">Loading…</span>;
}

/** Shared top of the swap and contact pages: back link plus a rose header card. */
function HeaderCardSkeleton() {
  return (
    <>
      <Skeleton className="h-4 w-32 mb-6" />
      <div className="rounded-2xl p-6 sm:p-12 mb-10 border border-rose-100 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/50">
        <div className="max-w-2xl space-y-4">
          <Skeleton className="h-9 sm:h-11 lg:h-12 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </>
  );
}

function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-24 pb-16 min-h-screen w-full" role="status" aria-live="polite">
      <LoadingLabel />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">{children}</div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="min-h-screen w-full" role="status" aria-live="polite">
      <LoadingLabel />
      {/* Hero */}
      <section className="pt-32 pb-10 md:pt-40 md:pb-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6 items-center lg:items-start">
            <Skeleton className="h-7 w-64 rounded-full" />
            <div className="w-full space-y-3 flex flex-col items-center lg:items-start">
              <Skeleton className="h-10 sm:h-12 lg:h-14 w-11/12" />
              <Skeleton className="h-10 sm:h-12 lg:h-14 w-2/3" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <Skeleton className="h-14 w-full sm:w-56 rounded-xl" />
              <Skeleton className="h-14 w-full sm:w-56 rounded-xl" />
            </div>
          </div>
          <div className="hidden lg:block lg:col-span-5">
            <Skeleton className="w-full max-w-md aspect-[4/5] rounded-2xl mx-auto" />
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="py-8 md:py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 w-full max-w-lg">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="h-11 w-full md:w-80 rounded-xl" />
          </div>
          <div className="flex gap-2 mb-10 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-24 rounded-full shrink-0" />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductSkeletonCard key={i} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function SwapSkeleton() {
  return (
    <PageFrame>
      <HeaderCardSkeleton />
      <SwapEstimatorSkeleton />
    </PageFrame>
  );
}

/** The estimator card on its own: two device panels and a result bar. */
export function SwapEstimatorSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8" role="status" aria-live="polite">
      <LoadingLabel />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {[0, 1].map((col) => (
          <div key={col} className="space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <div className="grid grid-cols-3 gap-3">
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-10 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-14 w-full sm:w-64 rounded-xl mt-8" />
    </div>
  );
}

export function ContactSkeleton() {
  return (
    <PageFrame>
      <HeaderCardSkeleton />
      <Skeleton className="block md:hidden w-full aspect-[3/4] rounded-2xl mb-10" />
      <div className="hidden md:grid grid-cols-2 gap-6 mb-10">
        <Skeleton className="aspect-[4/3] rounded-2xl" />
        <Skeleton className="aspect-[4/3] rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-12 w-40 rounded-xl" />
        </div>
      </div>
    </PageFrame>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="pt-24 pb-20 min-h-screen w-full" role="status" aria-live="polite">
      <LoadingLabel />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between gap-3 mb-8">
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <Skeleton className="w-full h-80 sm:h-96 rounded-xl" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex gap-2 pt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-20 rounded-md" />
                ))}
              </div>
              <Skeleton className="h-10 w-48" />
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Skeleton className="h-12 w-full sm:w-56 rounded-xl" />
                <Skeleton className="h-12 w-full sm:w-44 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CollectionSkeleton() {
  return (
    <div className="pt-24 pb-20 min-h-screen w-full" role="status" aria-live="polite">
      <LoadingLabel />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <Skeleton className="h-8 w-40 rounded-lg mb-6" />
        <div className="space-y-3 mb-8">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductSkeletonCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
