'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  ShieldCheck,
  Camera,
  MessageSquarePlus,
  ArrowUpDown,
  ChevronRight,
} from 'lucide-react';
import type { Product } from '../../types/product';
import type { ProductReview, ReviewMedia, ReviewStats } from '../../types/review';
import { getApprovedReviewsForProduct, getReviewStats, syncReviewsFromSupabase } from '../../services/reviewService';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { ReviewCard } from './ReviewCard';
import { WriteReviewModal } from './WriteReviewModal';
import { AllReviewsModal } from './AllReviewsModal';
import { MediaLightboxModal } from './MediaLightboxModal';
import { Button } from '../common/Button';
import { AppImage } from '../common/AppImage';

interface ProductReviewsSectionProps {
  product: Product;
}

const MAX_INLINE_REVIEWS = 4;

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({ product }) => {
  const [reviews, setReviews] = useState<ProductReview[]>(() => getApprovedReviewsForProduct(product.id));
  const [stats, setStats] = useState<ReviewStats | null>(() => getReviewStats(product.id));
  const [activeFilter, setActiveFilter] = useState<'all' | 'media' | '5' | '4' | '3'>('all');
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'rating'>('helpful');
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isAllReviewsModalOpen, setIsAllReviewsModalOpen] = useState(false);

  // Lightbox state
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    mediaList: { media: ReviewMedia; review: ProductReview }[];
    initialIndex: number;
  }>({
    isOpen: false,
    mediaList: [],
    initialIndex: 0,
  });

  const loadReviewsData = async () => {
    if (!product?.id) return;
    setReviews(getApprovedReviewsForProduct(product.id));
    setStats(getReviewStats(product.id));

    try {
      const allRevs = await syncReviewsFromSupabase();
      if (allRevs) {
        setReviews(getApprovedReviewsForProduct(product.id));
        setStats(getReviewStats(product.id));
      }
    } catch (err) {
      console.warn('Could not sync live reviews:', err);
    }
  };

  useEffect(() => {
    loadReviewsData();

    const handleSync = () => {
      loadReviewsData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('twd-reviews-updated', handleSync);
    }

    let channel: any;
    if (isSupabaseConfigured()) {
      try {
        channel = supabase
          .channel(`reviews-product-${product.id}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'reviews' },
            () => {
              loadReviewsData();
            }
          )
          .subscribe();
      } catch (err) {
        console.warn('Supabase reviews realtime subscription notice:', err);
      }
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('twd-reviews-updated', handleSync);
      }
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [product.id]);

  // Aggregate all media across reviews for the top gallery strip
  const allMediaWithReviews = useMemo(() => {
    const list: { media: ReviewMedia; review: ProductReview }[] = [];
    reviews.forEach((r) => {
      if (r.media) {
        r.media.forEach((m) => {
          list.push({ media: m, review: r });
        });
      }
    });
    return list;
  }, [reviews]);

  // Filtered & Sorted Reviews
  const filteredReviews = useMemo(() => {
    let list = [...reviews];

    if (activeFilter === 'media') {
      list = list.filter((r) => r.media && r.media.length > 0);
    } else if (activeFilter === '5') {
      list = list.filter((r) => r.rating === 5);
    } else if (activeFilter === '4') {
      list = list.filter((r) => r.rating === 4);
    } else if (activeFilter === '3') {
      list = list.filter((r) => r.rating <= 3);
    }

    if (sortBy === 'helpful') {
      list.sort((a, b) => b.helpfulCount - a.helpfulCount);
    } else if (sortBy === 'recent') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [reviews, activeFilter, sortBy]);

  // Truncate to first 4 reviews for inline display
  const inlineReviews = useMemo(() => {
    return filteredReviews.slice(0, MAX_INLINE_REVIEWS);
  }, [filteredReviews]);

  const handleOpenMedia = (media: ReviewMedia, review: ProductReview) => {
    const idx = allMediaWithReviews.findIndex((item) => item.media.url === media.url);
    setLightboxState({
      isOpen: true,
      mediaList: allMediaWithReviews.length > 0 ? allMediaWithReviews : [{ media, review }],
      initialIndex: idx >= 0 ? idx : 0,
    });
  };

  if (!stats) return null;

  return (
    <section className="mt-14 mb-16 border-t border-slate-200 dark:border-slate-800/80 pt-10">
      <div className="w-full">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="mb-1">
              <span className="text-xs font-semibold text-rose-800 dark:text-rose-400">
                Customer reviews
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading">
                Customer feedback ({reviews.length})
              </h3>
              {stats.totalReviews > 0 && (
                <div className="flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>{stats.averageRating}</span>
                </div>
              )}
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsWriteModalOpen(true)}
            leftIcon={<MessageSquarePlus className="w-4 h-4" />}
            className="font-semibold text-xs self-start sm:self-auto"
          >
            Write a review
          </Button>
        </div>

        {/* Customer Photos & Videos Gallery Strip */}
        {allMediaWithReviews.length > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-800 dark:text-rose-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Customer gallery ({allMediaWithReviews.length})
                </h4>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click any thumbnail to preview
              </span>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
              {allMediaWithReviews.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleOpenMedia(item.media, item.review)}
                  className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 hover:border-rose-600 transition-all cursor-pointer"
                >
                  {item.media.type === 'video' ? (
                    <>
                      {item.media.thumbnail ? (
                        <AppImage
                          src={item.media.thumbnail}
                          alt="video thumbnail"
                          fill
                          sizes="96px"
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                          <Star className="w-5 h-5 text-slate-500" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                        <div className="w-7 h-7 rounded-full bg-rose-700 text-white flex items-center justify-center">
                          <span className="text-[10px] font-bold">▶</span>
                        </div>
                      </div>
                      <span className="absolute bottom-1 right-1 text-[8px] font-bold bg-black/80 text-white px-1 rounded">
                        Video
                      </span>
                    </>
                  ) : (
                    <AppImage
                      src={item.media.url}
                      alt="customer photo"
                      fill
                      sizes="96px"
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter Pills & Sort Bar (Only when reviews exist) */}
        {reviews.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 py-2 border-b border-slate-100 dark:border-slate-800/80">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-rose-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All ({reviews.length})
              </button>

              {stats.totalWithMedia > 0 && (
                <button
                  onClick={() => setActiveFilter('media')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeFilter === 'media'
                      ? 'bg-rose-900 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Camera className="w-3 h-3" />
                  <span>With photos/videos ({stats.totalWithMedia})</span>
                </button>
              )}

              {stats.starCounts[5] > 0 && (
                <button
                  onClick={() => setActiveFilter('5')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeFilter === '5'
                      ? 'bg-rose-900 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  5 stars ({stats.starCounts[5]})
                </button>
              )}

              {stats.starCounts[4] > 0 && (
                <button
                  onClick={() => setActiveFilter('4')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeFilter === '4'
                      ? 'bg-rose-900 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  4 stars ({stats.starCounts[4]})
                </button>
              )}

              {stats.starCounts[3] > 0 && (
                <button
                  onClick={() => setActiveFilter('3')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeFilter === '3'
                      ? 'bg-rose-900 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  3 stars ({stats.starCounts[3]})
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
              >
                <option value="helpful">Most helpful</option>
                <option value="recent">Most recent</option>
                <option value="rating">Highest rating</option>
              </select>
            </div>
          </div>
        )}

        {/* Reviews List - Flat Unbordered Entries */}
        {inlineReviews.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {inlineReviews.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                onOpenMedia={handleOpenMedia}
              />
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-slate-500 space-y-2">
            <p className="text-xs">No customer reviews matching this filter.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsWriteModalOpen(true)}
            >
              Write first review
            </Button>
          </div>
        )}

        {/* Truncation / "See More Reviews" Button */}
        {filteredReviews.length > MAX_INLINE_REVIEWS && (
          <div className="pt-6 text-center">
            <button
              onClick={() => setIsAllReviewsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span>See all {filteredReviews.length} reviews</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Write Review Modal */}
      <WriteReviewModal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        product={product}
        onSuccess={loadReviewsData}
      />

      {/* All Reviews Modal */}
      <AllReviewsModal
        isOpen={isAllReviewsModalOpen}
        onClose={() => setIsAllReviewsModalOpen(false)}
        productName={product.name}
        reviews={reviews}
        onOpenMedia={handleOpenMedia}
      />

      {/* Media Fullscreen Lightbox Modal */}
      <MediaLightboxModal
        isOpen={lightboxState.isOpen}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
        mediaList={lightboxState.mediaList}
        initialIndex={lightboxState.initialIndex}
      />
    </section>
  );
};
