import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw, Smartphone, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '../common/Button';
import { formatCurrency } from '../../utils/currencyFormatter';

interface HeroSectionProps {
  onExplore: () => void;
  onSwap: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExplore, onSwap }) => {
  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-500/10 dark:bg-purple-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left"
          >
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100/80 dark:bg-purple-950/80 text-purple-900 dark:text-purple-200 text-xs font-medium border border-purple-200 dark:border-purple-800 self-center lg:self-start">
              <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Gear up with TWD Devices</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-slate-900 dark:text-white leading-[1.1] tracking-tight font-heading">
              We bring <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 dark:from-purple-400 dark:via-purple-300 dark:to-indigo-400">
                Computer Village
              </span>{' '}
              to you
            </h1>

            {/* Subtitle Copy */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed font-normal">
              Shop phones and gadgets without the Computer Village stress. Explore available devices, see transparent prices, and estimate your next device upgrade conveniently with TWD Devices.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2 justify-center lg:justify-start">
              <Button
                variant="gradient"
                size="lg"
                rightIcon={<ArrowRight className="w-5 h-5" />}
                onClick={onExplore}
                className="w-full sm:w-auto font-medium"
              >
                Explore Devices
              </Button>
              <Button
                variant="secondary"
                size="lg"
                leftIcon={<RefreshCw className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
                onClick={onSwap}
                className="w-full sm:w-auto font-medium"
              >
                Estimate Your Swap
              </Button>
            </div>

            {/* Trust Micro Badges */}
            <div className="pt-6 grid grid-cols-3 gap-3 border-t border-purple-100 dark:border-purple-950/60 text-xs font-medium text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Verified Stock</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Instant Estimates</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <Smartphone className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Zero CV Stress</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative flex justify-center"
          >
            {/* Main Floating Card Container */}
            <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl bg-gradient-to-b from-purple-500/10 via-purple-600/5 to-transparent p-6 border border-purple-200/60 dark:border-purple-900/40 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-2xl">
              
              {/* Decorative Glass Glow circle */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl" />

              {/* Floating Device Showcase 1: iPhone 16 Pro Max */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
                className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-4 shadow-xl border border-purple-100 dark:border-purple-900/60 flex items-center justify-between z-10 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600 dark:text-purple-400 font-semibold text-lg font-heading">
                    
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
                      iPhone 16 Pro Max
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">256GB • Desert Titanium</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-purple-600 dark:text-purple-400 block font-heading">
                    {formatCurrency(2150000)}
                  </span>
                  <span className="text-[10px] uppercase font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                    Available
                  </span>
                </div>
              </motion.div>

              {/* Central Visual Badge */}
              <div className="my-auto py-6 flex flex-col items-center justify-center text-center z-10">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/30 mb-3"
                >
                  <RefreshCw className="w-10 h-10 animate-spin-slow" />
                </motion.div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
                  Swap & Upgrade Effortlessly
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                  Turn your current iPhone or Samsung into instant store credit.
                </p>
              </div>

              {/* Floating Device Showcase 2: Samsung S24 Ultra */}
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
                className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-4 shadow-xl border border-purple-100 dark:border-purple-900/60 flex items-center justify-between z-10 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs font-heading">
                    SAMSUNG
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
                      Galaxy S24 Ultra
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">512GB • Titanium Grey</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-purple-600 dark:text-purple-400 block font-heading">
                    {formatCurrency(1950000)}
                  </span>
                  <span className="text-[10px] uppercase font-medium text-purple-600 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                    Top Trade-In
                  </span>
                </div>
              </motion.div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
