'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ProductReview, ReviewMedia } from '../../types/review';
import { ReviewCard } from './ReviewCard';
import { ReviewToolbar, applyReviewFilter, type ReviewFilter, type ReviewSort } from './ReviewToolbar';

interface AllReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  reviews: ProductReview[];
  onOpenMedia: (media: ReviewMedia, review: ProductReview) => void;
}

export const AllReviewsModal: React.FC<AllReviewsModalProps> = ({ isOpen, onClose, productName, reviews, onOpenMedia }) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [sort, setSort] = useState<ReviewSort>('helpful');
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const shown = useMemo(() => applyReviewFilter(reviews, filter, sort), [reviews, filter, sort]);

  if (!isOpen) return null;

  return (
    <div className="apple-type fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-reviews-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        className="relative w-full sm:max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#1D1D1F] rounded-t-[28px] sm:rounded-[28px] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <div>
            <h2 id="all-reviews-title" className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {productName} reviews
            </h2>
            <p className="mt-1 text-[15px] text-[#6E6E73] dark:text-[#86868B]">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} across every listing of this model
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close reviews"
            className="shrink-0 w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pb-4 sm:px-8 border-b border-black/[0.08] dark:border-white/[0.12]">
          <ReviewToolbar reviews={reviews} filter={filter} sort={sort} onFilter={setFilter} onSort={setSort} />
        </div>

        <div className="px-6 sm:px-8 overflow-y-auto overscroll-contain flex-1">
          {shown.length > 0 ? (
            shown.map((r) => <ReviewCard key={r.id} review={r} onOpenMedia={onOpenMedia} />)
          ) : (
            <p className="py-12 text-center text-[15px] text-[#6E6E73] dark:text-[#86868B]">No reviews match this filter.</p>
          )}
        </div>
      </motion.div>
    </div>
  );
};
