'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Star, Image as ImageIcon, Video, AlertCircle, Play } from 'lucide-react';
import { AppImage } from '../common/AppImage';
import { submitGuestReview } from '../../services/reviewService';
import type { Product } from '../../types/product';

interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onSuccess: () => void;
}

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';
const labelClass = 'block mb-2 text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]';
const inputClass = `w-full h-12 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black px-4 text-[17px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] ${focusRing}`;
const pillPrimary = `inline-flex items-center justify-center rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-3 text-[17px] transition-colors cursor-pointer ${focusRing}`;

interface UploadedMediaState {
  type: 'image' | 'video';
  url: string;
  name: string;
  thumbnail?: string;
  duration?: number;
}

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  isOpen,
  onClose,
  product,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [authorName, setAuthorName] = useState('');
  const [authorLocation, setAuthorLocation] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [verifiedBuyer, setVerifiedBuyer] = useState(true);
  const [mediaItems, setMediaItems] = useState<UploadedMediaState[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccessSubmitted, setIsSuccessSubmitted] = useState(false);

  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  // Lock page scroll, focus the close button and close on Escape while open.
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

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (mediaItems.length + files.length > 5) {
      setErrorMessage('You can upload up to 5 photos and video clips per review.');
      return;
    }

    Array.from(files).forEach((file) => {
      const maxSize = type === 'video' ? 15 * 1024 * 1024 : 6 * 1024 * 1024;
      if (file.size > maxSize) {
        setErrorMessage(`File "${file.name}" exceeds the allowed size limit (${type === 'video' ? '15MB' : '6MB'}).`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          if (type === 'video') {
            const videoEl = document.createElement('video');
            videoEl.src = result;
            videoEl.preload = 'metadata';
            videoEl.onloadedmetadata = () => {
              setMediaItems((prev) => [
                ...prev,
                {
                  type: 'video',
                  url: result,
                  name: file.name,
                  duration: Math.round(videoEl.duration) || 10,
                },
              ]);
            };
          } else {
            setMediaItems((prev) => [
              ...prev,
              {
                type: 'image',
                url: result,
                name: file.name,
              },
            ]);
          }
          setErrorMessage(null);
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleRemoveMedia = (index: number) => {
    setMediaItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!authorName.trim()) {
      setErrorMessage('Enter your name or a nickname.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 10) {
      setErrorMessage('Write at least 10 characters about your experience.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Wait for the save (and any photo uploads) before saying it worked.
      await submitGuestReview(product.id, {
        productName: product.name,
        authorName,
        authorLocation,
        rating,
        title: title.trim() || `${rating} star review for ${product.name}`,
        comment,
        verifiedBuyer,
        media: mediaItems,
      });
      setIsSuccessSubmitted(true);
    } catch (err) {
      console.error(err);
      setErrorMessage("Your review didn't send. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseSuccess = () => {
    setIsSuccessSubmitted(false);
    onSuccess();
    onClose();
  };

  const ratingWords = ['', 'Poor', 'Below average', 'Average', 'Very good', 'Excellent'];

  return (
    <div className="apple-type fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 overscroll-none">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="write-review-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        className="relative w-full sm:max-w-xl max-h-[92vh] flex flex-col bg-white dark:bg-[#1D1D1F] rounded-t-[28px] sm:rounded-[28px] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-2 sm:px-8 sm:pt-8 shrink-0">
          <div>
            <h2 id="write-review-title" className="text-[24px] sm:text-[28px] font-semibold leading-tight tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {isSuccessSubmitted ? 'Thanks for your review.' : 'Write a review'}
            </h2>
            {!isSuccessSubmitted && (
              <p className="mt-1 text-[15px] text-[#6E6E73] dark:text-[#86868B]">{product.name}</p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`shrink-0 w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] cursor-pointer ${focusRing}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccessSubmitted ? (
          <div className="px-6 pb-8 sm:px-8 overflow-y-auto">
            <p className="text-[17px] leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7]">
              We check every review before it goes live, so yours will appear on the page once it&apos;s approved.
            </p>
            <button type="button" onClick={handleCloseSuccess} className={`mt-8 w-full ${pillPrimary}`}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="px-6 pb-6 pt-4 sm:px-8 sm:pb-8 space-y-6 flex-1 overflow-y-auto overscroll-contain">
            <fieldset>
              <legend className={labelClass}>Your rating</legend>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className={`p-1 rounded-md cursor-pointer ${focusRing}`}
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= (hoverRating || rating)
                          ? 'fill-[#1D1D1F] text-[#1D1D1F] dark:fill-[#F5F5F7] dark:text-[#F5F5F7]'
                          : 'fill-transparent text-[#C7C7CC] dark:text-[#48484A]'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
                <span className="ml-3 text-[15px] text-[#6E6E73] dark:text-[#86868B]">{ratingWords[hoverRating || rating]}</span>
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="review-name" className={labelClass}>Your name</label>
                <input
                  id="review-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Victor O."
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="review-city" className={labelClass}>
                  City <span className="font-normal text-[#6E6E73] dark:text-[#86868B]">(optional)</span>
                </label>
                <input
                  id="review-city"
                  type="text"
                  placeholder="Lagos"
                  value={authorLocation}
                  onChange={(e) => setAuthorLocation(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="review-title" className={labelClass}>
                Headline <span className="font-normal text-[#6E6E73] dark:text-[#86868B]">(optional)</span>
              </label>
              <input
                id="review-title"
                type="text"
                placeholder="Battery health was 100%, screen was perfect"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="review-body" className={labelClass}>Your review</label>
              <textarea
                id="review-body"
                rows={4}
                placeholder="How was the phone's condition, the battery, delivery or the swap?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={`${inputClass} h-auto py-3 leading-relaxed`}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <span className={labelClass}>Photos and videos</span>
                <span className="text-sm text-[#6E6E73] dark:text-[#86868B]">{mediaItems.length} of 5</span>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/webp, image/jpg"
                multiple
                onChange={(e) => handleFileUpload(e, 'image')}
                className="hidden"
              />
              <input
                type="file"
                ref={videoInputRef}
                accept="video/mp4, video/webm, video/quicktime"
                onChange={(e) => handleFileUpload(e, 'video')}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                {mediaItems.map((item, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden bg-black shrink-0">
                    {item.type === 'video' ? (
                      <>
                        <video src={item.url} className="w-full h-full object-cover" />
                        <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-white" />
                        </span>
                      </>
                    ) : (
                      <AppImage src={item.url} alt="" fill sizes="80px" className="object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(idx)}
                      aria-label={`Remove ${item.name}`}
                      className={`absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer ${focusRing}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {mediaItems.length < 5 && (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-20 h-20 rounded-xl border border-dashed border-[#C7C7CC] dark:border-[#48484A] text-[#6E6E73] dark:text-[#86868B] hover:border-[#86868B] flex flex-col items-center justify-center gap-1 text-xs cursor-pointer ${focusRing}`}
                    >
                      <ImageIcon className="w-5 h-5" strokeWidth={1.5} />
                      Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className={`w-20 h-20 rounded-xl border border-dashed border-[#C7C7CC] dark:border-[#48484A] text-[#6E6E73] dark:text-[#86868B] hover:border-[#86868B] flex flex-col items-center justify-center gap-1 text-xs cursor-pointer ${focusRing}`}
                    >
                      <Video className="w-5 h-5" strokeWidth={1.5} />
                      Video
                    </button>
                  </>
                )}
              </div>
              <p className="mt-2 text-sm text-[#6E6E73] dark:text-[#86868B]">Photos up to 6MB, videos up to 15MB.</p>
            </div>

            {errorMessage && (
              <p role="alert" className="flex items-start gap-2 text-[15px] text-[#B00020] dark:text-[#FF6B81]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                {errorMessage}
              </p>
            )}

            <p className="text-sm text-[#6E6E73] dark:text-[#86868B]">
              We check every review before it appears on the site.
            </p>

            <button type="submit" disabled={isSubmitting} className={`w-full ${pillPrimary} disabled:opacity-50 disabled:cursor-wait`}>
              {isSubmitting ? 'Sending…' : 'Submit review'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
