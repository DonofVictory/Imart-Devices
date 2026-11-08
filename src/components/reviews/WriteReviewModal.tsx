'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Star,
  Image as ImageIcon,
  Video,
  Trash2,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { Button } from '../common/Button';
import { AppImage } from '../common/AppImage';
import { submitGuestReview } from '../../services/reviewService';
import type { Product } from '../../types/product';

interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onSuccess: () => void;
}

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

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  // Lock background body scroll completely when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!authorName.trim()) {
      setErrorMessage('Please enter your name or nickname.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 10) {
      setErrorMessage('Please provide a review comment with at least 10 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      submitGuestReview(product.id, {
        productName: product.name,
        authorName,
        authorLocation,
        rating,
        title: title.trim() || `${rating} star review for ${product.name}`,
        comment,
        verifiedBuyer,
        media: mediaItems,
      });

      setIsSubmitting(false);
      setIsSuccessSubmitted(true);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      setErrorMessage('Failed to submit review. Please try again.');
    }
  };

  const handleCloseSuccess = () => {
    setIsSuccessSubmitted(false);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overscroll-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div>
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-400 block mb-0.5">
              Guest feedback
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-heading">
              Write a review for {product.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success State */}
        {isSuccessSubmitted ? (
          <div className="p-6 sm:p-8 text-center space-y-4 overflow-y-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
              Review submitted for verification
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
              Thank you for sharing your experience. To protect store integrity and prevent spam, your review will appear publicly once verified by the admin team.
            </p>
            <div className="pt-2">
              <Button variant="primary" className="w-full font-semibold" onClick={handleCloseSuccess}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto overscroll-contain">
            {/* Rating Stars Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Overall rating <span className="text-rose-600">*</span>
              </label>
              <div className="flex items-center gap-2 pt-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 sm:w-7 sm:h-7 ${
                        star <= (hoverRating || rating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 dark:text-slate-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 ml-2">
                  {rating === 5 ? 'Excellent' : rating === 4 ? 'Very good' : rating === 3 ? 'Average' : rating === 2 ? 'Below average' : 'Poor'}
                </span>
              </div>
            </div>

            {/* Author Name & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Your name / nickname <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Victor O."
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-rose-800"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  City / Location (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lagos, Nigeria"
                  value={authorLocation}
                  onChange={(e) => setAuthorLocation(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-rose-800"
                />
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Headline / review title
              </label>
              <input
                type="text"
                placeholder="e.g. Battery health is 100% and screen is mint!"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-rose-800"
              />
            </div>

            {/* Review Body */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Detailed feedback <span className="text-rose-600">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="Share your experience with device condition, delivery speed, battery performance, swap ease..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-rose-800 leading-relaxed"
              />
            </div>

            {/* Photos & Videos Upload */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Upload photos &amp; videos (Max 5)
                </label>
                <span className="text-[11px] text-slate-400">
                  {mediaItems.length}/5 files
                </span>
              </div>

              {/* Upload Action Buttons */}
              <div className="flex flex-wrap gap-2.5 mb-2.5">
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

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={mediaItems.length >= 5}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
                  <span>Add photos</span>
                </button>

                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={mediaItems.length >= 5}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Video className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Add video clip</span>
                </button>
              </div>

              {/* Uploaded Media Thumbnails List */}
              {mediaItems.length > 0 && (
                <div className="flex flex-wrap gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  {mediaItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 shrink-0 bg-black"
                    >
                      {item.type === 'video' ? (
                        <div className="w-full h-full relative">
                          <video src={item.url} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-full h-full">
                          <AppImage src={item.url} alt="upload preview" fill sizes="64px" className="object-cover" />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                        title="Remove file"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>



            {/* Verification Notice */}
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                Guest reviews are verified by the iMart Devices admin team prior to public display to ensure store authenticity.
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <Button
                variant="primary"
                size="md"
                type="submit"
                isLoading={isSubmitting}
                className="font-semibold text-xs px-5"
              >
                Submit review for verification
              </Button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
