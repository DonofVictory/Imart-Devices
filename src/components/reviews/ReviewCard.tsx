'use client';

import React, { useState } from 'react';
import { Star, ThumbsUp, Play, Image as ImageIcon } from 'lucide-react';
import type { ProductReview, ReviewMedia } from '../../types/review';
import { voteHelpful, hasVotedHelpful } from '../../services/reviewService';
import { AppImage } from '../common/AppImage';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

/** Five stars, filled to the rating. Decorative: callers state the rating in text. */
export function ReviewStars({ rating, className = 'w-4 h-4' }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${
            i < Math.round(rating)
              ? 'fill-[#1D1D1F] text-[#1D1D1F] dark:fill-[#F5F5F7] dark:text-[#F5F5F7]'
              : 'fill-transparent text-[#C7C7CC] dark:text-[#48484A]'
          }`}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

interface ReviewCardProps {
  review: ProductReview;
  onOpenMedia: (media: ReviewMedia, review: ProductReview) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, onOpenMedia }) => {
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount);
  const [isVoted, setIsVoted] = useState(() => hasVotedHelpful(review.id));

  const handleHelpfulClick = () => {
    const res = voteHelpful(review.id);
    setIsVoted(res.voted);
    setHelpfulCount(res.count);
  };

  const date = new Date(review.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="py-7 border-b border-black/[0.08] dark:border-white/[0.12] last:border-b-0">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2">
          <ReviewStars rating={review.rating} />
          <span className="sr-only">Rated {review.rating} out of 5</span>
        </span>
        <time dateTime={review.createdAt} className="text-sm text-[#6E6E73] dark:text-[#86868B] shrink-0">
          {date}
        </time>
      </div>

      {review.title && (
        <h3 className="mt-3 text-[17px] font-semibold leading-snug text-[#1D1D1F] dark:text-[#F5F5F7]">{review.title}</h3>
      )}
      <p className="mt-1.5 text-[15px] leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-pre-wrap">
        {review.comment}
      </p>

      {review.media && review.media.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {review.media.map((item, idx) => (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => onOpenMedia(item, review)}
              aria-label={item.type === 'video' ? 'Play customer video' : 'View customer photo'}
              className={`group relative w-20 h-20 rounded-xl overflow-hidden bg-[#F5F5F7] dark:bg-[#1D1D1F] shrink-0 cursor-pointer ${focusRing}`}
            >
              {item.type === 'video' ? (
                <>
                  {item.thumbnail ? (
                    <AppImage src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-5 h-5 text-[#86868B]" />
                    </span>
                  )}
                  <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span className="w-8 h-8 rounded-full bg-white/90 text-[#1D1D1F] flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </span>
                  </span>
                </>
              ) : (
                <AppImage
                  src={item.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <p className="text-[#6E6E73] dark:text-[#86868B]">
          <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">{review.authorName}</span>
          {review.authorLocation && <>, {review.authorLocation}</>}
          {review.productName && <span className="block mt-0.5">Bought {review.productName}</span>}
        </p>
        <button
          type="button"
          onClick={handleHelpfulClick}
          aria-pressed={isVoted}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors cursor-pointer ${focusRing} ${
            isVoted
              ? 'text-[#7A0C2E] dark:text-[#FDA4AF]'
              : 'text-[#6E6E73] dark:text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${isVoted ? 'fill-current' : ''}`} strokeWidth={1.75} />
          Helpful ({helpfulCount})
        </button>
      </div>
    </article>
  );
};
