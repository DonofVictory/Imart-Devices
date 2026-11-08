'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Play, Star, CheckCircle } from 'lucide-react';
import type { ReviewMedia, ProductReview } from '../../types/review';
import { AppImage } from '../common/AppImage';

interface MediaLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaList: { media: ReviewMedia; review: ProductReview }[];
  initialIndex?: number;
}

export const MediaLightboxModal: React.FC<MediaLightboxModalProps> = ({
  isOpen,
  onClose,
  mediaList,
  initialIndex = 0,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, mediaList.length]);

  if (!isOpen || mediaList.length === 0) return null;

  const currentItem = mediaList[currentIndex] || mediaList[0];
  const { media, review } = currentItem;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % mediaList.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-md overscroll-none">
        {/* Top Control Bar */}
        <div className="absolute top-0 inset-x-0 p-4 sm:p-6 flex items-center justify-between z-20 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3 text-white">
            <span className="text-sm font-semibold">
              Customer gallery ({currentIndex + 1} of {mediaList.length})
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="relative w-full h-full flex flex-col lg:flex-row items-center justify-between p-4 sm:p-12 gap-6 overflow-hidden">
          {/* Left: Media Player / Image Display */}
          <div className="relative flex-1 w-full h-[55vh] lg:h-full flex items-center justify-center">
            {media.type === 'video' ? (
              <video
                key={media.url}
                src={media.url}
                controls
                autoPlay
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            ) : (
              <div className="relative w-full h-full">
                <AppImage
                  key={media.url}
                  src={media.url}
                  alt={media.name || 'Customer review photo'}
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-contain rounded-xl select-none"
                />
              </div>
            )}

            {/* Previous Arrow */}
            {mediaList.length > 1 && (
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer"
                aria-label="Previous media"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Next Arrow */}
            {mediaList.length > 1 && (
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer"
                aria-label="Next media"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Right: Review Sidebar Caption */}
          <div className="w-full lg:w-96 bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shrink-0 max-h-[35vh] lg:max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-900 text-white font-bold flex items-center justify-center text-xs">
                  {review.authorName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{review.authorName}</h4>
                  {review.authorLocation && (
                    <span className="text-[11px] text-slate-400">{review.authorLocation}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Star Rating */}
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                  }`}
                />
              ))}
              <span className="text-xs text-slate-400 ml-2">
                {new Date(review.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>

            {/* Title & Comment */}
            {review.title && (
              <h5 className="text-sm font-semibold text-slate-100 mb-1.5">{review.title}</h5>
            )}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {review.comment}
            </p>

            {/* Thumbnails of other media in this review */}
            {review.media && review.media.length > 1 && (
              <div className="mt-4 pt-3 border-t border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-2 font-medium">
                  Attached to this review:
                </span>
                <div className="flex gap-2">
                  {review.media.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className={`relative w-12 h-12 rounded-lg overflow-hidden border cursor-pointer ${
                        m.url === media.url ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {m.type === 'video' ? (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-white" />
                        </div>
                      ) : (
                        <div className="relative w-full h-full">
                          <AppImage src={m.url} alt="thumbnail" fill sizes="48px" className="object-cover" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AnimatePresence>
  );
};
