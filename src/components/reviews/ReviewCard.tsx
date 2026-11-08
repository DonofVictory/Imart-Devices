'use client';

import React, { useState } from 'react';
import { Star, CheckCircle, ThumbsUp, Play, Image as ImageIcon } from 'lucide-react';
import type { ProductReview, ReviewMedia } from '../../types/review';
import { voteHelpful, hasVotedHelpful } from '../../services/reviewService';
import { AppImage } from '../common/AppImage';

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

  return (
    <div className="py-6 border-b border-slate-200 dark:border-slate-800/80 last:border-b-0 flex flex-col justify-between">
      <div>
        {/* Header: Author + Verified Badge + Date */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-rose-900 text-white font-bold flex items-center justify-center text-xs">
              {review.authorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="font-semibold text-sm text-slate-900 dark:text-white">
                {review.authorName}
              </span>
              {review.authorLocation && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  {review.authorLocation}
                </span>
              )}
            </div>
          </div>

          <span className="text-xs text-slate-400 shrink-0">
            {new Date(review.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>

        {/* Rating Stars */}
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${
                i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Title */}
        {review.title && (
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
            {review.title}
          </h4>
        )}

        {/* Comment */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap mb-3.5">
          {review.comment}
        </p>

        {/* Media Thumbnails (Photos & Videos) */}
        {review.media && review.media.length > 0 && (
          <div className="flex flex-wrap gap-2.5 mb-3.5">
            {review.media.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => onOpenMedia(item, review)}
                className="group relative w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-600 transition-all cursor-pointer shrink-0"
              >
                {item.type === 'video' ? (
                  <>
                    {item.thumbnail ? (
                      <AppImage
                        src={item.thumbnail}
                        alt="video thumbnail"
                        fill
                        sizes="80px"
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-slate-500" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-rose-700 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                      </div>
                    </div>
                    {item.duration && (
                      <span className="absolute bottom-1 right-1 text-[8px] font-semibold bg-black/80 text-white px-1 py-0.2 rounded">
                        0:{item.duration < 10 ? `0${item.duration}` : item.duration}
                      </span>
                    )}
                  </>
                ) : (
                  <AppImage
                    src={item.url}
                    alt={item.name || 'review photo'}
                    fill
                    sizes="80px"
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Helpful Vote */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
        <span className="text-[11px]">Genuine customer feedback</span>
        <button
          onClick={handleHelpfulClick}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
            isVoted
              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 font-semibold'
              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Mark as helpful"
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${isVoted ? 'fill-rose-700 dark:fill-rose-300 text-rose-700 dark:text-rose-300' : ''}`} />
          <span>Helpful ({helpfulCount})</span>
        </button>
      </div>
    </div>
  );
};
