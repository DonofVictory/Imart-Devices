'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Check } from 'lucide-react';

export interface TourStep {
  id: string;
  targetId: string;
  mobileTargetId?: string;
  title: string;
  description: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'hero',
    targetId: 'nav-link-hero',
    mobileTargetId: 'nav-brand-logo',
    title: 'Home',
    description: 'Explore our latest flagship device offers, quick search, and Computer Village deals.',
  },
  {
    id: 'devices',
    targetId: 'nav-link-devices',
    mobileTargetId: 'mobile-nav-toggle',
    title: 'Devices Catalogue',
    description: 'Browse Brand New & UK Used iPhones, Samsung, Pixels, iPads, and Laptops with transparent Naira pricing.',
  },
  {
    id: 'swap',
    targetId: 'nav-link-swap',
    mobileTargetId: 'nav-swap-btn',
    title: 'Swap Estimator',
    description: 'Trade in your old smartphone and calculate your instant top-up or cash-back quote in seconds.',
  },
  {
    id: 'contact',
    targetId: 'nav-link-contact',
    mobileTargetId: 'mobile-nav-toggle',
    title: 'Contact & Store Location',
    description: 'Find our physical store at 41B Adejoke Plaza, Computer Village Ikeja, or chat directly on WhatsApp.',
  },
  {
    id: 'swap-action',
    targetId: 'nav-swap-btn',
    mobileTargetId: 'mobile-nav-toggle',
    title: 'Quick Swap Access',
    description: 'Quickly access our instant device valuation tool at any time from anywhere on the website.',
  },
];

interface WalkthroughTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (targetId: string) => void;
}

export const WalkthroughTour: React.FC<WalkthroughTourProps> = ({ isOpen, onClose, onNavigate }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  // Always reset to first step whenever tour opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setCurrentStepIndex(0), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const currentStep = TOUR_STEPS[currentStepIndex];

  useEffect(() => {
    if (isOpen && currentStep && onNavigate) {
      if (currentStep.targetId.includes('swap')) {
        onNavigate('swap');
      }
    }
  }, [isOpen, currentStep, onNavigate]);

  const updateTargetRect = useCallback(() => {
    if (!isOpen || !currentStep) return;

    // Check primary target or mobile fallback
    let el = document.getElementById(currentStep.targetId);
    if (!el || el.offsetParent === null) {
      if (currentStep.mobileTargetId) {
        el = document.getElementById(currentStep.mobileTargetId);
      }
    }

    if (el) {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
    } else {
      setTargetRect(null);
    }
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (isOpen) {
      const initialTimer = setTimeout(updateTargetRect, 0);
      const settleTimer = setTimeout(updateTargetRect, 80);
      window.addEventListener('resize', updateTargetRect);
      window.addEventListener('scroll', updateTargetRect);
      return () => {
        clearTimeout(initialTimer);
        clearTimeout(settleTimer);
        window.removeEventListener('resize', updateTargetRect);
        window.removeEventListener('scroll', updateTargetRect);
      };
    }
  }, [isOpen, currentStepIndex, updateTargetRect]);

  const handleNext = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    localStorage.setItem('iMart_walkthrough_seen', 'true');
    onClose();
  };

  if (!isOpen || !currentStep) return null;

  // Tooltip positioning calculations
  const windowWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const tooltipWidth = Math.min(340, windowWidth - 32);

  let tooltipLeft = targetRect
    ? targetRect.left + targetRect.width / 2 - tooltipWidth / 2
    : windowWidth / 2 - tooltipWidth / 2;

  // Clamp within viewport
  tooltipLeft = Math.max(16, Math.min(tooltipLeft, windowWidth - tooltipWidth - 16));

  const tooltipTop = targetRect ? Math.max(72, targetRect.bottom + 14) : 90;

  // Arrow X position relative to tooltip box
  const arrowLeft = targetRect
    ? Math.max(20, Math.min(tooltipWidth - 20, targetRect.left + targetRect.width / 2 - tooltipLeft))
    : tooltipWidth / 2;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
        {/* Soft Dimmed Interactive Backdrop (tap backdrop to advance) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleNext}
          className="fixed inset-0 bg-slate-950/60 transition-opacity cursor-pointer pointer-events-auto"
        />

        {/* Spotlight Ring around active navbar element */}
        {targetRect && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: 1,
              scale: 1,
              top: targetRect.top - 4,
              left: targetRect.left - 4,
              width: targetRect.width + 8,
              height: targetRect.height + 8,
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed rounded-full border-2 border-rose-500/90 ring-4 ring-rose-500/30 pointer-events-none z-[70] animate-pulse"
          />
        )}

        {/* Anchored Tooltip Box with Upward Arrow */}
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, y: -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          style={{
            top: `${tooltipTop}px`,
            left: `${tooltipLeft}px`,
            width: `${tooltipWidth}px`,
          }}
          className="fixed z-[70] bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-5 border border-rose-200 dark:border-rose-900 pointer-events-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Pointing Arrow pointing directly UP to the navbar item */}
          <div
            style={{ left: `${arrowLeft}px` }}
            className="absolute -top-2.5 -translate-x-1/2 w-5 h-5 bg-white dark:bg-slate-900 border-t border-l border-rose-200 dark:border-rose-900 rotate-45 pointer-events-none"
          />

          {/* Header with Step Counter & Close */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-normal uppercase tracking-wider text-rose-900 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/80 px-2.5 py-0.5 rounded-full border border-rose-200/80 dark:border-rose-900/60">
                <span>Section {currentStepIndex + 1} of {TOUR_STEPS.length}</span>
              </span>
            </div>

            <button
              onClick={handleComplete}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Skip Tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content: Title & Short Explanation */}
          <h4 className="text-base font-normal font-heading text-slate-900 dark:text-white mb-1">
            {currentStep.title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal mb-4">
            {currentStep.description}
          </p>

          {/* Footer Controls: Dots & Point-and-Touch Next Action */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            {/* Step Indicator Dots */}
            <div className="flex items-center gap-1">
              {TOUR_STEPS.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentStepIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-200 ${idx === currentStepIndex
                    ? 'w-5 bg-rose-900 dark:bg-rose-600'
                    : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                    }`}
                />
              ))}
            </div>

            {/* Next / Got It Button */}
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white text-xs font-normal transition-all cursor-pointer"
            >
              {currentStepIndex === TOUR_STEPS.length - 1 ? (
                <>
                  <span>Got It</span>
                  <Check className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
