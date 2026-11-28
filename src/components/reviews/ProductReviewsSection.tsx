'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type { Product } from '../../types/product';
import type { ProductReview, ReviewMedia } from '../../types/review';
import {
  getApprovedReviewsForModel,
  getReviewStatsFor,
  syncReviewsFromSupabase,
} from '../../services/reviewService';
import { baseModelName } from '../../utils/navMenus';
import { AppImage } from '../common/AppImage';
import { ReviewCard, ReviewStars } from './ReviewCard';
import { ReviewToolbar, applyReviewFilter, type ReviewFilter, type ReviewSort } from './ReviewToolbar';
import { WriteReviewModal } from './WriteReviewModal';
import { AllReviewsModal } from './AllReviewsModal';
import { MediaLightboxModal } from './MediaLightboxModal';

interface ProductReviewsSectionProps {
  product: Product;
}

const INLINE_REVIEWS = 3;

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

const pillSecondary = `inline-flex items-center justify-center rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer ${focusRing}`;
const pillPrimary = `inline-flex items-center justify-center rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer ${focusRing}`;

/**
 * Reviews belong to the model, not the listing: every iPhone 17 Pro listing
 * (brand new, UK used, eSIM, Silver…) shows the same iPhone 17 Pro reviews.
 */
export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({ product }) => {
  const modelName = useMemo(() => baseModelName(product.name), [product.name]);
  const [reviews, setReviews] = useState<ProductReview[]>(() => getApprovedReviewsForModel(modelName));
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [sort, setSort] = useState<ReviewSort>('helpful');
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isAllOpen, setIsAllOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    mediaList: { media: ReviewMedia; review: ProductReview }[];
    initialIndex: number;
  }>({ isOpen: false, mediaList: [], initialIndex: 0 });

  const refresh = useCallback(() => setReviews(getApprovedReviewsForModel(modelName)), [modelName]);

  // Load once from Supabase when the section opens; local submissions refresh it too.
  useEffect(() => {
    refresh();
    let cancelled = false;
    syncReviewsFromSupabase()
      .then(() => !cancelled && refresh())
      .catch((err) => console.warn('Could not load reviews:', err));
    window.addEventListener('twd-reviews-updated', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('twd-reviews-updated', refresh);
    };
  }, [refresh]);

  const stats = useMemo(() => getReviewStatsFor(reviews), [reviews]);
  const shown = useMemo(() => applyReviewFilter(reviews, filter, sort), [reviews, filter, sort]);

  const allMedia = useMemo(
    () => reviews.flatMap((review) => (review.media ?? []).map((media) => ({ media, review }))),
    [reviews]
  );

  const openMedia = (media: ReviewMedia, review: ProductReview) => {
    const idx = allMedia.findIndex((item) => item.media.url === media.url);
    setLightbox({
      isOpen: true,
      mediaList: allMedia.length ? allMedia : [{ media, review }],
      initialIndex: Math.max(0, idx),
    });
  };

  const total = stats.totalReviews;

  return (
    <section aria-labelledby="reviews-title" className="apple-type">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="reviews-title"
          className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]"
        >
          {modelName} reviews
        </h2>
        {total > 0 && (
          <button type="button" onClick={() => setIsWriteOpen(true)} className={pillSecondary}>
            Write a review
          </button>
        )}
      </div>

      {total === 0 ? (
        <div className="mt-8 rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] px-8 py-14 text-center">
          <p className="text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">No reviews for {modelName} yet.</p>
          <p className="mt-2 text-[17px] text-[#6E6E73] dark:text-[#86868B]">
            Bought one from us? Tell other shoppers how it went.
          </p>
          <button type="button" onClick={() => setIsWriteOpen(true)} className={`mt-6 ${pillPrimary}`}>
            Write a review
          </button>
        </div>
      ) : (
        <div className="mt-10 grid lg:grid-cols-[280px_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
          {/* Rating summary */}
          <div className="lg:sticky lg:top-20">
            <p className="text-[64px] font-semibold leading-none tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {stats.averageRating.toFixed(1)}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <ReviewStars rating={stats.averageRating} className="w-5 h-5" />
              <span className="sr-only">Average rating {stats.averageRating} out of 5</span>
            </div>
            <p className="mt-2 text-[15px] text-[#6E6E73] dark:text-[#86868B]">
              Based on {total} {total === 1 ? 'review' : 'reviews'}
            </p>

            <dl className="mt-6 grid gap-2">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = stats.starCounts[star];
                return (
                  <div key={star} className="grid grid-cols-[3.25rem_1fr_1.5rem] items-center gap-3 text-sm">
                    <dt className="text-[#6E6E73] dark:text-[#86868B]">{star} {star === 1 ? 'star' : 'stars'}</dt>
                    <dd className="h-1.5 rounded-full bg-[#E8E8ED] dark:bg-[#2C2C2E] overflow-hidden">
                      <span
                        className="block h-full rounded-full bg-[#1D1D1F] dark:bg-[#F5F5F7]"
                        style={{ width: `${(count / total) * 100}%` }}
                      />
                    </dd>
                    <dd className="text-right tabular-nums text-[#6E6E73] dark:text-[#86868B]">{count}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Photos, filters and reviews */}
          <div className="min-w-0">
            {allMedia.length > 0 && (
              <div className="mb-8">
                <h3 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">Customer photos</h3>
                <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
                  {allMedia.map((item, idx) => (
                    <button
                      key={item.media.id || idx}
                      type="button"
                      onClick={() => openMedia(item.media, item.review)}
                      aria-label={item.media.type === 'video' ? 'Play customer video' : 'View customer photo'}
                      className={`group relative w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1D1D1F] cursor-pointer ${focusRing}`}
                    >
                      <AppImage
                        src={item.media.type === 'video' ? item.media.thumbnail || item.media.url : item.media.url}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {item.media.type === 'video' && (
                        <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <span className="w-8 h-8 rounded-full bg-white/90 text-[#1D1D1F] flex items-center justify-center">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Filters only earn their place once there are more reviews than fit inline. */}
            {reviews.length > INLINE_REVIEWS && (
              <ReviewToolbar reviews={reviews} filter={filter} sort={sort} onFilter={setFilter} onSort={setSort} />
            )}

            <div className="mt-2">
              {shown.length > 0 ? (
                shown.slice(0, INLINE_REVIEWS).map((r) => <ReviewCard key={r.id} review={r} onOpenMedia={openMedia} />)
              ) : (
                <p className="py-10 text-[15px] text-[#6E6E73] dark:text-[#86868B]">No reviews match this filter.</p>
              )}
            </div>

            {reviews.length > INLINE_REVIEWS && (
              <button type="button" onClick={() => setIsAllOpen(true)} className={`mt-6 ${pillSecondary}`}>
                Show all {reviews.length} reviews
              </button>
            )}
          </div>
        </div>
      )}

      <WriteReviewModal isOpen={isWriteOpen} onClose={() => setIsWriteOpen(false)} product={product} onSuccess={refresh} />
      <AllReviewsModal
        isOpen={isAllOpen}
        onClose={() => setIsAllOpen(false)}
        productName={modelName}
        reviews={reviews}
        onOpenMedia={openMedia}
      />
      <MediaLightboxModal
        isOpen={lightbox.isOpen}
        onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
        mediaList={lightbox.mediaList}
        initialIndex={lightbox.initialIndex}
      />
    </section>
  );
};
