import React, { useEffect } from 'react';
import { RefreshCw, ArrowLeft, ShieldCheck, Zap, HelpCircle } from 'lucide-react';
import { SwapEstimator } from '../components/swap/SwapEstimator';
import { Button } from '../components/common/Button';

interface SwapPageProps {
  onBackToHome: () => void;
}

export const SwapPage: React.FC<SwapPageProps> = ({ onBackToHome }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div id="swap" className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb / Navigation Back */}
        <div className="mb-6">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </button>
        </div>

        {/* Page Hero Header */}
        <div className="bg-gradient-to-br from-purple-900 via-purple-950 to-slate-950 text-white rounded-3xl p-8 sm:p-12 mb-10 border border-purple-800/60 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-800/60 text-purple-200 text-xs font-semibold mb-4 border border-purple-700">
              <RefreshCw className="w-3.5 h-3.5 text-purple-300" />
              <span>Computer Village Swap Hub</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold font-heading tracking-tight text-white mb-4">
              Trade In & Upgrade Your Smartphone
            </h1>
            
            <p className="text-sm sm:text-base text-purple-200 font-normal leading-relaxed mb-6">
              Use our instant device swap valuation tool below. Select your current phone condition and dream target device to get a transparent price quote before visiting our store.
            </p>

            <div className="flex flex-wrap gap-4 text-xs font-medium text-purple-200">
              <div className="flex items-center gap-1.5 bg-purple-900/80 px-3 py-1.5 rounded-xl border border-purple-800">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Instant Market Appraisal</span>
              </div>
              <div className="flex items-center gap-1.5 bg-purple-900/80 px-3 py-1.5 rounded-xl border border-purple-800">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Same-Day Inspection & Cash Swap</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Swap Estimator Module */}
        <SwapEstimator />

        {/* Swap Process FAQ Section */}
        <div className="mt-16 bg-white dark:bg-slate-900 rounded-3xl p-8 border border-purple-100 dark:border-purple-900/60 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white font-heading">
              Frequently Asked Swap Questions
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading mb-1">
                How does the physical swap work?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
                Bring your current device to our Computer Village store at 41b Adejoke Plaza, Ikeja. Our technicians test your device on the spot and finalize your trade-in value within 15 minutes.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading mb-1">
                Can I swap a phone with minor screen scratches?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
                Yes! We accept phones in Fair, Good, and Excellent conditions. Simply select the screen condition in the estimator form to get an accurate estimate.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading mb-1">
                What if I am swapping to a cheaper device?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
                If your trade-in device is worth more than your target phone, we pay you the remaining cash balance balance instantly via bank transfer!
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Button variant="outline" size="md" onClick={onBackToHome}>
              Explore Available Catalogue Instead
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};
