import React from 'react';
import { ShieldCheck, RefreshCw, ShoppingBag } from 'lucide-react';

export const TrustSection: React.FC = () => {
  const pillars = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-purple-600 dark:text-purple-400" />,
      title: 'Transparent Pricing',
      description: 'Know exactly what you are paying with real-market Nigerian Naira pricing. Zero hidden fees or Computer Village markup stress.',
    },
    {
      icon: <RefreshCw className="w-8 h-8 text-purple-600 dark:text-purple-400" />,
      title: 'Easy Trade-In Swaps',
      description: 'Estimate your current phone’s valuation in seconds. Seamlessly upgrade to a newer model or receive cash back on a downgrade.',
    },
    {
      icon: <ShoppingBag className="w-8 h-8 text-purple-600 dark:text-purple-400" />,
      title: 'Convenient Shopping',
      description: 'Enjoy the wide gadget selection of Ikeja Computer Village with total convenience, certified quality checks, and doorstep speed.',
    },
  ];

  return (
    <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400 block mb-2 font-heading">
            Built For Nigerian Tech Enthusiasts
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold font-heading tracking-tight">
            Why Shop with Imart Devices
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            The gadget retail experience designed to save you time, money, and hassle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((p, i) => (
            <div
              key={i}
              className="p-8 rounded-3xl bg-slate-800/60 border border-slate-700/80 hover:border-purple-500/50 transition-all flex flex-col gap-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-800/60 flex items-center justify-center mb-2">
                {p.icon}
              </div>
              <h3 className="text-xl font-bold font-heading text-white">{p.title}</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
