'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { ProductReview } from '../../types/review';

export type ReviewFilter = 'all' | 'media' | '5' | '4' | 'low';
export type ReviewSort = 'helpful' | 'recent' | 'rating';

const hasMedia = (r: ProductReview) => Boolean(r.media && r.media.length > 0);

const MATCHERS: Record<ReviewFilter, (r: ProductReview) => boolean> = {
  all: () => true,
  media: hasMedia,
  '5': (r) => r.rating === 5,
  '4': (r) => r.rating === 4,
  low: (r) => r.rating <= 3,
};

const LABELS: Record<ReviewFilter, string> = {
  all: 'All',
  media: 'With photos',
  '5': '5 stars',
  '4': '4 stars',
  low: '3 stars or lower',
};

export function applyReviewFilter(reviews: ProductReview[], filter: ReviewFilter, sort: ReviewSort): ProductReview[] {
  const list = reviews.filter(MATCHERS[filter]);
  if (sort === 'helpful') list.sort((a, b) => b.helpfulCount - a.helpfulCount);
  else if (sort === 'recent') list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  else list.sort((a, b) => b.rating - a.rating);
  return list;
}

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

interface ReviewToolbarProps {
  reviews: ProductReview[];
  filter: ReviewFilter;
  sort: ReviewSort;
  onFilter: (f: ReviewFilter) => void;
  onSort: (s: ReviewSort) => void;
}

/** Filter chips (only the ones with matches) and a sort menu. */
export function ReviewToolbar({ reviews, filter, sort, onFilter, onSort }: ReviewToolbarProps) {
  // Explicit order: object keys like '5' and '4' would otherwise sort ahead of 'all'.
  const ORDER: ReviewFilter[] = ['all', 'media', '5', '4', 'low'];
  const filters = ORDER
    .map((key) => ({ key, count: reviews.filter(MATCHERS[key]).length }))
    .filter((f) => f.key === 'all' || f.count > 0);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div role="group" aria-label="Filter reviews" className="flex gap-2 overflow-x-auto scrollbar-none">
        {filters.map(({ key, count }) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => onFilter(key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors cursor-pointer ${focusRing} ${
              filter === key
                ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-black'
                : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
            }`}
          >
            {LABELS[key]} ({count})
          </button>
        ))}
      </div>
      <label className="relative shrink-0 self-start sm:self-auto">
        <span className="sr-only">Sort reviews</span>
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as ReviewSort)}
          className={`appearance-none rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F] pl-4 pr-9 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] cursor-pointer ${focusRing}`}
        >
          <option value="helpful">Most helpful</option>
          <option value="recent">Newest</option>
          <option value="rating">Highest rated</option>
        </select>
        <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E73] pointer-events-none" />
      </label>
    </div>
  );
}
