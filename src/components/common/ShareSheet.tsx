'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Link2, Check, MessageCircle, Share } from 'lucide-react';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

interface ShareSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Heading, e.g. "Share this phone". */
  heading: string;
  /** What's being shared, shown as a small card. */
  preview: React.ReactNode;
  url: string;
  /** Title and message passed to the share targets. */
  shareTitle: string;
  shareText: string;
}

/** X (Twitter) mark, drawn inline so no brand asset is needed. */
function XMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2H21.5l-7.5 8.57L22.75 22h-6.86l-5.37-6.77L4.3 22H1.04l8.02-9.17L.75 2h7.03l4.85 6.2L18.24 2Zm-1.2 18h1.8L6.98 3.9H5.05L17.04 20Z" />
    </svg>
  );
}

/**
 * One share window for the whole site: a sheet from the bottom on phones,
 * a centred panel on larger screens. Shows the phone's own share menu when
 * the browser has one, plus WhatsApp, X and copy link.
 */
export function ShareSheet({ isOpen, onClose, heading, preview, url, shareTitle, shareText }: ShareSheetProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();

  // Callers pass a fresh onClose each render; keep the latest without re-running the open effect.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  if (!isOpen) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: select a hidden field and copy from it.
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: shareTitle, text: shareText, url });
    } catch {
      // Cancelled by the user; nothing to do.
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${url}`)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;

  const target = `flex flex-col items-center gap-2 rounded-2xl py-4 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer ${focusRing}`;
  const iconCircle = 'w-12 h-12 rounded-full flex items-center justify-center';

  return (
    <div className="apple-type fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-sheet-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1D1D1F] rounded-t-[28px] sm:rounded-[28px] px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="share-sheet-title" className="text-[24px] font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {heading}
          </h2>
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

        <div className="mt-5 rounded-[18px] bg-[#F5F5F7] dark:bg-[#2C2C2E] p-4">{preview}</div>

        <div className="mt-5 grid grid-cols-3 gap-1">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={target}>
            <span className={`${iconCircle} bg-[#25D366] text-white`}>
              <MessageCircle className="w-6 h-6" />
            </span>
            WhatsApp
          </a>
          <a href={xUrl} target="_blank" rel="noopener noreferrer" className={target}>
            <span className={`${iconCircle} bg-black text-white dark:bg-white dark:text-black`}>
              <XMark className="w-5 h-5" />
            </span>
            X
          </a>
          <button type="button" onClick={copyLink} className={target}>
            <span className={`${iconCircle} bg-[#E8E8ED] dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7]`}>
              {copied ? <Check className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
            </span>
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>

        <p className="sr-only" aria-live="polite">
          {copied ? 'Link copied' : ''}
        </p>

        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white py-3 text-[17px] transition-colors cursor-pointer ${focusRing}`}
          >
            <Share className="w-4 h-4" />
            More ways to share
          </button>
        )}
      </motion.div>
    </div>
  );
}
