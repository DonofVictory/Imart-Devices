'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Star, Camera, ArrowUpDown, ShieldCheck } from 'lucide-react';
import type { ProductReview, ReviewMedia } from '../../types/review';
import { ReviewCard } from './ReviewCard';

interface AllReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  reviews: ProductReview[];
  onOpenMedia: (media: ReviewMedia, review: ProductReview) => void;
}

export const AllReviewsModal: React.FC<AllReviewsModalProps> = ({
  isOpen,
  onClose,
  productName,
  reviews,
  onOpenMedia,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'media' | '5' | '4' | '3'>('all');
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'rating'>('helpful');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overscroll-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div>
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-400 block mb-0.5">
              Customer reviews
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-heading">
              All reviews for {productName} ({reviews.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-rose-900 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              All ({reviews.length})
            </button>
            {reviews.some((r) => r.media && r.media.length > 0) && (
              <button
                onClick={() => setActiveFilter('media')}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === 'media'
                    ? 'bg-rose-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Camera className="w-3 h-3" />
                <span>With photos/videos ({reviews.filter((r) => r.media && r.media.length > 0).length})</span>
              </button>
            )}
            {reviews.some((r) => r.rating === 5) && (
              <button
                onClick={() => setActiveFilter('5')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === '5'
                    ? 'bg-rose-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                5 stars ({reviews.filter((r) => r.rating === 5).length})
              </button>
            )}
            {reviews.some((r) => r.rating === 4) && (
              <button
                onClick={() => setActiveFilter('4')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === '4'
                    ? 'bg-rose-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                4 stars ({reviews.filter((r) => r.rating === 4).length})
              </button>
            )}
            {reviews.some((r) => r.rating <= 3) && (
              <button
                onClick={() => setActiveFilter('3')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === '3'
                    ? 'bg-rose-900 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                3 stars ({reviews.filter((r) => r.rating <= 3).length})
              </button>
            )}
          </div>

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

        {/* Scrollable Reviews List */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 overscroll-contain divide-y divide-slate-100 dark:divide-slate-800">
          {filteredReviews.length > 0 ? (
            filteredReviews.map((r) => (
              <ReviewCard key={r.id} review={r} onOpenMedia={onOpenMedia} />
            ))
          ) : (
            <div className="p-8 text-center text-slate-400">
              <p className="text-xs">No reviews matching the selected filter.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
