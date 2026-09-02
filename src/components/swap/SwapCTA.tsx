import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, ArrowRight, Zap } from 'lucide-react';
import { Button } from '../common/Button';

interface SwapCTAProps {
  onSwapClick: () => void;
}

export const SwapCTA: React.FC<SwapCTAProps> = ({ onSwapClick }) => {
  return (
    <section className="py-12 my-8">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.2 }}
          className="relative rounded-3xl bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-700 text-white p-8 sm:p-12 overflow-hidden shadow-2xl shadow-purple-600/20 flex flex-col md:flex-row items-center justify-between gap-8 border border-purple-400/30"
        >
          {/* Background Decorative Circles */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

          {/* Left Content */}
          <div className="relative z-10 text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-medium mb-4 backdrop-blur-md">
              <Zap className="w-3.5 h-3.5 text-purple-200" />
              <span>Instant Trade-In Calculator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold font-heading tracking-tight leading-tight mb-3">
              Want to swap your device for something higher or lower?
            </h2>
            <p className="text-purple-100 text-sm sm:text-base leading-relaxed font-normal">
              Get a transparent, instant trade-in estimate before you make the move. Trade your iPhone or Samsung for an upgrade or unlock cash back on a downgrade.
            </p>
          </div>

          {/* Right Action CTA Button */}
          <div className="relative z-10 shrink-0">
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<RefreshCw className="w-5 h-5 text-purple-700" />}
              rightIcon={<ArrowRight className="w-5 h-5 text-purple-700" />}
              onClick={onSwapClick}
              className="bg-white text-purple-950 hover:bg-purple-50 shadow-xl font-semibold px-8 py-4 text-base"
            >
              Get a Swap Estimate
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
