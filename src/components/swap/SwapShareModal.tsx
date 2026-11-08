'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  ExternalLink,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import type { SwapEstimateResult } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';

interface SwapShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: SwapEstimateResult | null;
}

export const SwapShareModal: React.FC<SwapShareModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !result) return null;

  const siteUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || 'https://imart-devices.tech';

  const swapUrl = `${siteUrl}/swap?targetDevice=${encodeURIComponent(
    result.targetDeviceName
  )}&targetStorage=${encodeURIComponent(
    result.targetDeviceStorage
  )}&targetCondition=${encodeURIComponent(result.targetConditionType || '')}`;

  const balanceText = result.isUpgrade
    ? `Pay balance of ${formatCurrency(result.netDifference)}`
    : `Receive cashback of ${formatCurrency(result.netDifference)}`;

  const shareTitle = `Swap ${result.currentDeviceName} to ${result.targetDeviceName} at iMart Devices`;
  const shareText = `I just estimated a device swap on iMart Devices! 🔄\n\nTrade-in: ${result.currentDeviceName} (${result.currentDeviceStorage})\nTarget: ${result.targetDeviceName} (${result.targetDeviceStorage})\nTrade Value: ${formatCurrency(result.estimatedTradeValue)}\nDifference: ${balanceText}\n\nEstimate yours now:`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(swapUrl);
      } else {
        const input = document.createElement('input');
        input.value = swapUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: swapUrl,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText}\n${swapUrl}`
  )}`;

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(swapUrl)}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-300 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                Share Swap Estimate
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Share your personalized trade-in estimate with others
              </p>
            </div>
          </div>

          {/* Estimate Preview Card */}
          <div className="mb-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-4">
            <div className="flex items-center justify-between text-xs mb-3 pb-3 border-b border-slate-200 dark:border-slate-700/60">
              <div className="min-w-0 pr-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Your Device
                </span>
                <span className="font-semibold text-slate-900 dark:text-white truncate block">
                  {result.currentDeviceName}
                </span>
                <span className="text-[11px] text-slate-500">
                  {result.currentDeviceStorage} • {result.currentDeviceCondition}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0 pl-2 text-right">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Target Device
                </span>
                <span className="font-semibold text-slate-900 dark:text-white truncate block">
                  {result.targetDeviceName}
                </span>
                <span className="text-[11px] text-slate-500">
                  {result.targetDeviceStorage} • {result.targetConditionType || 'Available'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Estimated Difference
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {result.isUpgrade ? (
                    <TrendingUp className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatCurrency(result.netDifference)}
                  </span>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  result.isUpgrade
                    ? 'bg-rose-100 text-rose-900 dark:bg-rose-950/80 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300'
                }`}
              >
                {result.isUpgrade ? 'Top-up Balance' : 'Cash Back'}
              </span>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Twitter / X</span>
            </a>
          </div>

          {/* Copy Link Input Bar */}
          <div className="relative flex items-center">
            <input
              type="text"
              readOnly
              value={swapUrl}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-xs text-slate-600 dark:text-slate-300 font-mono pr-24 focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className={`absolute right-1 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-rose-900 hover:bg-rose-800 text-white'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Native Share button for Mobile */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <div className="mt-3">
              <button
                onClick={handleNativeShare}
                className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                <span>More Share Options...</span>
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
