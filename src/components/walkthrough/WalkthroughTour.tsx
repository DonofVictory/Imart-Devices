import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, X, Check, Smartphone, RefreshCw, ShieldCheck, Tag } from 'lucide-react';

export interface TourStep {
  id: string;
  targetId: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  position: 'bottom' | 'top' | 'center';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    targetId: 'hero',
    title: 'Welcome to Imart Devices',
    description: 'We bring Computer Village right to your fingertips! Browse genuine UK Used & Brand New iPhones, Samsung Galaxys, Pixels, JBL speakers, and Laptops.',
    icon: <Smartphone className="w-5 h-5 text-purple-400" />,
    position: 'bottom',
  },
  {
    id: 'catalogue',
    targetId: 'devices',
    title: 'Categorized Store Showcase',
    description: 'Browse horizontal carousels by category (Brand New Non-Active iPhones, UK Used iPhones, Samsung, Pixels, JBL Speakers, and Laptops) with direct WhatsApp purchasing.',
    icon: <Tag className="w-5 h-5 text-purple-400" />,
    position: 'top',
  },
  {
    id: 'swap',
    targetId: 'swap',
    title: 'Condition-Based Swap Estimator',
    description: 'Swap your phone for Brand New (Sealed Box) or UK Used (Grade A+) target models with instant balance calculation.',
    icon: <RefreshCw className="w-5 h-5 text-purple-400" />,
    position: 'top',
  },
  {
    id: 'trust',
    targetId: 'trust',
    title: 'Physical Store & Warranty Guarantee',
    description: 'Located at 41B Adejoke Plaza, Computer Village Ikeja. Hardware verified, clean IMEI checked, with full warranty.',
    icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
    position: 'top',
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

  const currentStep = TOUR_STEPS[currentStepIndex];

  // Trigger page navigation if step target requires changing page view (e.g. swap page)
  useEffect(() => {
    if (isOpen && currentStep && onNavigate) {
      onNavigate(currentStep.targetId);
    }
  }, [isOpen, currentStepIndex, currentStep, onNavigate]);

  const updateTargetRect = useCallback(() => {
    if (!isOpen || !currentStep) return;

    const el = document.getElementById(currentStep.targetId);
    if (el) {
      // Smoothly scroll target into view
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Update position after a brief delay for scroll animation
      setTimeout(() => {
        const rect = el.getBoundingClientRect();
        setTargetRect(rect);
      }, 400);
    } else {
      setTargetRect(null);
    }
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (isOpen) {
      updateTargetRect();
      window.addEventListener('resize', updateTargetRect);
      window.addEventListener('scroll', updateTargetRect);
      return () => {
        window.removeEventListener('resize', updateTargetRect);
        window.removeEventListener('scroll', updateTargetRect);
      };
    }
  }, [isOpen, currentStepIndex, updateTargetRect]);

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('twd_walkthrough_seen', 'true');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden pointer-events-auto">
        
        {/* Semi-transparent dark overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-[3px] transition-opacity duration-300"
          onClick={handleComplete}
        />

        {/* Spotlight cutout border effect around target element if found */}
        {targetRect && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{
              opacity: 1,
              scale: 1,
              top: targetRect.top - 8 + window.scrollY,
              left: targetRect.left - 8,
              width: targetRect.width + 16,
              height: targetRect.height + 16,
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute rounded-3xl border-2 border-purple-500 shadow-[0_0_40px_rgba(168,85,247,0.35)] pointer-events-none z-50"
          />
        )}

        {/* Floating Tooltip Card */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md bg-slate-900 text-white rounded-3xl p-6 border border-purple-500/40 shadow-2xl pointer-events-auto relative overflow-hidden"
          >
            {/* Ambient Purple Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/20 rounded-full blur-2xl pointer-events-none" />

            {/* Header / Step Counter */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-950 text-purple-400 border border-purple-800 flex items-center justify-center">
                  {currentStep.icon}
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-400 font-heading">
                  Step {currentStepIndex + 1} of {TOUR_STEPS.length}
                </span>
              </div>
              <button
                onClick={handleComplete}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                title="Skip Tour"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-2 mb-6">
              <h3 className="text-xl font-semibold text-white font-heading">
                {currentStep.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {currentStep.description}
              </p>
            </div>

            {/* Progress Dots & Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              
              {/* Progress Dots */}
              <div className="flex items-center gap-1.5">
                {TOUR_STEPS.map((step, idx) => (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStepIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentStepIndex
                        ? 'w-6 bg-purple-500'
                        : 'w-1.5 bg-slate-700 hover:bg-slate-500'
                    }`}
                  />
                ))}
              </div>

              {/* Prev / Next Controls */}
              <div className="flex items-center gap-2">
                {currentStepIndex > 0 && (
                  <button
                    onClick={handlePrev}
                    className="px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                )}

                <button
                  onClick={handleNext}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-all shadow-md shadow-purple-600/30 flex items-center gap-1"
                >
                  {currentStepIndex === TOUR_STEPS.length - 1 ? (
                    <>
                      <span>Got It!</span>
                      <Check className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

            </div>

          </motion.div>
        </div>

      </div>
    </AnimatePresence>
  );
};
