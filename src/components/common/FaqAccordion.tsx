'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  title?: string;
  subtitle?: string;
  items?: FaqItem[];
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    question: 'How does the device trade-in / swap process work?',
    answer:
      'Select your current device specifications and condition, then choose the phone you wish to upgrade to. Our instant estimator calculates the trade value and exact cash difference. Bring your phone to our store or arrange a pickup for quick physical verification, and swap immediately!',
  },
  {
    question: 'What factors determine the valuation of my current phone?',
    answer:
      'Valuation is calculated based on current market retail value, device model and storage, physical body condition, screen authenticity, battery health percentage, and functioning biometric sensors (Face ID/Fingerprint).',
  },
  {
    question: 'Can I swap for a cheaper phone and get cash back?',
    answer:
      'Yes! If your current device has a higher valuation than the device you are selecting, our system calculates the cash balance that will be paid directly back to you upon device handover.',
  },
  {
    question: 'Are all swap devices tested and covered by warranty?',
    answer:
      'Yes. Every device available at iMart Devices goes through a comprehensive multi-point diagnostic inspection and comes with our store warranty and receipt guarantee.',
  },
  {
    question: 'Do I need to come with original box or accessories?',
    answer:
      'While original boxes and accessories are welcomed, they are not mandatory for trade-in. Your device itself, verified clean and unlocked, is all that is required for evaluation.',
  },
];

export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  title = 'Frequently Asked Questions',
  subtitle = 'Find answers to common questions about buying, trading in, and upgrading devices.',
  items = DEFAULT_FAQS,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="w-full">
      {(title || subtitle) && (
        <div className="mb-8 text-center sm:text-left">
          {title && (
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              <HelpCircle className="w-5 h-5 text-rose-800 dark:text-rose-400" />
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-white">
                {title}
              </h2>
            </div>
          )}
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {items.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="border border-slate-200 dark:border-slate-800/80 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleIndex(index)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-medium text-slate-900 dark:text-white cursor-pointer hover:text-rose-800 dark:hover:text-rose-400 transition-colors"
              >
                <span className="text-sm sm:text-base font-semibold">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-rose-800 dark:text-rose-400' : ''
                    }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/40">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
