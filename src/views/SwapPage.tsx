'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { SwapEstimator } from '../components/swap/SwapEstimator';
import { SwapEstimatorSkeleton } from '../components/skeletons/PageSkeletons';
import { DEFAULT_FAQS } from '../components/common/FaqAccordion';

const STEPS = [
  { title: 'Get your estimate', text: 'Answer four questions on this page. It takes about a minute.' },
  { title: 'Bring your phone in', text: 'Visit our store in Computer Village, Ikeja, with your quote reference.' },
  { title: 'We inspect it', text: 'We check the screen, battery and Face ID or fingerprint, then confirm the value.' },
  { title: 'Swap and go', text: 'Pay the top-up or take your cash back, and leave with your new phone.' },
];

export const SwapPage: React.FC = () => {
  return (
    <div id="swap-page" className="apple-type pt-12 pb-24 min-h-screen w-full bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <header className="px-4 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
        <h1 className="text-[40px] md:text-[56px] font-semibold leading-[1.07] tracking-[-0.015em]">
          Swap your phone.
          <br />
          Pay only the difference.
        </h1>
        <p className="mt-4 mx-auto max-w-[36rem] text-[19px] md:text-[21px] leading-snug text-[#6E6E73] dark:text-[#86868B]">
          Tell us what you have and what you want. You&apos;ll see your top-up or cash back in about a minute.
        </p>
      </header>

      <div id="swap-estimator" className="mx-auto max-w-[1100px] px-4 sm:px-6 scroll-mt-16">
        <React.Suspense fallback={<SwapEstimatorSkeleton />}>
          <SwapEstimator />
        </React.Suspense>
      </div>

      {/* How it works: a real sequence, so the steps are numbered */}
      <section aria-labelledby="how-title" className="mt-24 md:mt-32 px-3">
        <div className="mx-auto max-w-[1200px] rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F] px-6 py-14 md:px-14 md:py-20">
          <h2 id="how-title" className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-center">
            How swap works.
          </h2>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="w-9 h-9 rounded-full border border-[#1D1D1F]/30 dark:border-white/30 flex items-center justify-center text-sm tabular-nums">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-[19px] font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="faq-title" className="mt-24 md:mt-32 mx-auto max-w-[820px] px-4 sm:px-6">
        <h2 id="faq-title" className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em]">
          Questions about swapping.
        </h2>
        <div className="mt-8 border-t border-black/[0.1] dark:border-white/[0.15]">
          {DEFAULT_FAQS.map((faq) => (
            <details key={faq.question} className="group border-b border-black/[0.1] dark:border-white/[0.15]">
              <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[17px] md:text-[19px] font-semibold rounded-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]">
                {faq.question}
                <ChevronDown className="w-5 h-5 shrink-0 text-[#6E6E73] transition-transform group-open:rotate-180" strokeWidth={1.75} />
              </summary>
              <p className="pb-6 -mt-1 text-[17px] leading-relaxed text-[#6E6E73] dark:text-[#86868B] max-w-[42rem]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
