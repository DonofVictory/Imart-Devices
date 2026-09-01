import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "../common/Button";

interface HeroSectionProps {
  onExplore: () => void;
  onSwap: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onSwap,
}) => {
  return (
    <section
      id="hero"
      className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden"
    >
      {/* Background Radial Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-500/10 dark:bg-purple-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Hero Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left"
          >
            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-slate-900 dark:text-white leading-[1.1] tracking-tight font-heading">
              We bring <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 dark:from-purple-400 dark:via-purple-300 dark:to-indigo-400">
                Computer Village
              </span>{" "}
              to you
            </h1>

            {/* Subtitle Copy */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed font-normal">
              Shop phones and gadgets without the Computer Village stress.
              Explore available devices, see transparent prices, and estimate
              your next device upgrade conveniently with TWD Devices.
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
                leftIcon={
                  <RefreshCw className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                }
                onClick={onSwap}
                className="w-full sm:w-auto font-medium"
              >
                Estimate Your Swap
              </Button>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual Graphic (Hidden on mobile/tablet screens < lg) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden lg:flex lg:col-span-5 relative justify-center"
          >
            {/* Main Floating Image Container */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative w-full max-w-md aspect-[4/5] rounded-3xl p-3 bg-gradient-to-b from-purple-500/20 via-purple-600/10 to-transparent border border-purple-200/60 dark:border-purple-900/50 backdrop-blur-xl shadow-2xl flex items-center justify-center overflow-hidden group"
            >
              {/* Decorative Glow Circles */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none" />

              {/* Smartphone Graphic Mockup */}
              <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-inner">
                <img
                  src="/images/hero_smartphones.png"
                  alt="TWD Devices Premium Flagship Smartphones"
                  className="w-full h-full object-cover rounded-2xl transform group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
