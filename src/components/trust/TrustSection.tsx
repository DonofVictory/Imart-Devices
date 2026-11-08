'use client';

import React from 'react';
import { ShieldCheck, RefreshCw, ShoppingBag } from 'lucide-react';

export const TrustSection: React.FC = () => {
  const pillars = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-rose-900 dark:text-rose-400" />,
      title: 'Transparent Pricing',
      description: 'Know exactly what you are paying with real-market Nigerian Naira pricing. Zero hidden fees or Computer Village markup stress.',
    },
    {
      icon: <RefreshCw className="w-8 h-8 text-rose-900 dark:text-rose-400" />,
      title: 'Easy Trade-In Swaps',
      description: 'Estimate your current phone’s valuation in seconds. Seamlessly upgrade to a newer model or receive cash back on a downgrade.',
    },
    {
      icon: <ShoppingBag className="w-8 h-8 text-rose-900 dark:text-rose-400" />,
      title: 'Convenient Shopping',
      description: 'Enjoy the wide gadget selection of Ikeja Computer Village with total convenience, certified quality checks, and doorstep speed.',
    },
  ];

  return (
    <section className="py-20 bg-rose-50/40 dark:bg-rose-950/20 border-y border-rose-100 dark:border-rose-900/40 relative overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold font-heading tracking-tight text-slate-900 dark:text-white">
            Why Shop with iMart devices.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-normal">
            The gadget retail experience designed to save you time, money, and hassle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((p, i) => (
            <div
              key={i}
              className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-rose-300 dark:hover:border-rose-900/60 transition-all flex flex-col gap-4 group"
            >
              <div className="w-14 h-14 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900/60 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                {p.icon}
              </div>
              <h3 className="text-xl font-normal font-heading text-slate-900 dark:text-white">{p.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
