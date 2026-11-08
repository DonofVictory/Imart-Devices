'use client';

import React, { useEffect } from "react";
import {
  ArrowLeft,
} from "lucide-react";
import { SwapEstimator } from "../components/swap/SwapEstimator";
import { SwapEstimatorSkeleton } from "../components/skeletons/PageSkeletons";
import { Button } from "../components/common/Button";
import { FaqAccordion } from "../components/common/FaqAccordion";

interface SwapPageProps {
  onBackToHome: () => void;
}

export const SwapPage: React.FC<SwapPageProps> = ({ onBackToHome }) => {
  useEffect(() => {
    // Scroll directly to the swap estimator module for immediate access, especially on mobile devices
    const timer = setTimeout(() => {
      const estimatorEl = document.getElementById('swap-estimator');
      if (estimatorEl) {
        estimatorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div id="swap-page" className="pt-24 pb-16 min-h-screen w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Breadcrumb / Navigation Back */}
        <div className="mb-6">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-900 dark:text-rose-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </button>
        </div>

        {/* Page Hero Header */}
        <div className="bg-rose-50/70 dark:bg-rose-950/50 rounded-2xl p-6 sm:p-12 mb-10 border border-rose-100 dark:border-rose-900 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 dark:bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-2xl relative z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold font-heading tracking-tight text-slate-900 dark:text-white mb-4">
              Upgrade Your Smartphone
            </h1>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-normal leading-relaxed mb-6">
              Use our instant device swap valuation tool below. Select your
              current phone condition and dream target device to get a
              transparent price quote before visiting our store.
            </p>
          </div>
        </div>

        {/* Dedicated Swap Estimator Module with scroll target */}
        <div id="swap-estimator" className="scroll-mt-24 sm:scroll-mt-28">
          <React.Suspense
            fallback={<SwapEstimatorSkeleton />}
          >
            <SwapEstimator />
          </React.Suspense>
        </div>

        {/* Swap Process FAQ Accordion Section */}
        <div className="mt-16 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800">
          <FaqAccordion
            title="Frequently Asked Swap Questions"
            subtitle="Clear answers about how device evaluations, physical store inspections, and cash-difference balances work."
          />

          <div className="mt-10 text-center">
            <Button variant="outline" size="md" onClick={onBackToHome}>
              Explore Available Catalogue Instead
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
