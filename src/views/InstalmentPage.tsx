'use client';

import React from 'react';
import { Camera, ChevronDown, IdCard, Users } from 'lucide-react';
import { InstalmentCalculator } from '../components/instalments/InstalmentCalculator';
import {
  INSTALMENT_TIER_LIST,
  formatPercent,
  frequencyLabel,
} from '../utils/instalmentPlan';

const STEPS = [
  {
    title: 'Pick your device',
    text: 'Select any in-stock smartphone, laptop or accessory to see its exact deposit and repayment plan.',
  },
  {
    title: 'Pay the deposit',
    text: 'Make the upfront payment based on the device series — 40% to 70% depending on the model.',
  },
  {
    title: 'Choose your duration',
    text: 'iPhone 13 series and below pay weekly (4, 8 or 12 weeks). Newer series and other devices pay monthly (1, 2 or 3 months).',
  },
  {
    title: 'Clear the balance',
    text: 'Pay the remaining balance plus flat interest of 12%, 14% or 16% on your chosen schedule.',
  },
];

const REQUIREMENTS = [
  {
    icon: IdCard,
    title: 'Valid means of identification',
    text: 'Bring an official government-issued ID (such as a national ID/NIN, driver’s licence, voter’s card, or international passport).',
  },
  {
    icon: Camera,
    title: 'Passport photographs',
    text: 'Bring recent passport photographs for your instalment agreement file.',
  },
  {
    icon: Users,
    title: 'Two guarantors',
    text: 'Come with two guarantors to verify and support your instalment plan.',
  },
];

const FAQS = [
  {
    question: 'What do I need to bring to start an instalment plan?',
    answer:
      'You need to visit the store with a valid means of identification, passport photographs, and two guarantors to complete verification and pick up your device.',
  },
  {
    question: 'How is the interest calculated?',
    answer:
      'Interest is a flat percentage applied to your remaining balance after the upfront deposit is deducted — 12%, 14%, or 16% depending on the duration you choose.',
  },
  {
    question: 'Why are iPhone 13 series and below weekly only?',
    answer:
      'For iPhone 13 series and older models (including iPhone 12, 11, XR, SE, 8 and 7), the balance can only be spread across 4, 8, or 12 weekly payments.',
  },
  {
    question: 'What about iPhone 14 series upward and other brands?',
    answer:
      'iPhone 14–16 (50% upfront), iPhone 17 & Air (60% upfront), iPhone 18 (70% upfront), and non-iPhone devices (50% upfront) are repaid monthly over 1, 2, or 3 months at the same 12%, 14%, and 16% interest rates.',
  },
  {
    question: 'How do I start an instalment plan?',
    answer:
      'Use the calculator above to pick your device and repayment period, then tap "Request this plan on WhatsApp". Visit our store at Computer Village, Ikeja with your valid ID, passport photographs, and two guarantors to complete verification.',
  },
];

export const InstalmentPage: React.FC = () => {
  return (
    <div
      id="instalment-page"
      className="apple-type pt-12 pb-24 min-h-screen w-full bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]"
    >
      <header className="px-4 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
        <h1 className="text-[40px] md:text-[56px] font-semibold leading-[1.07] tracking-[-0.015em]">
          Spread the cost.
          <br />
          Own it today.
        </h1>
        <p className="mt-4 mx-auto max-w-[38rem] text-[19px] md:text-[21px] leading-snug text-[#6E6E73] dark:text-[#86868B]">
          Pay an upfront deposit and split the balance weekly or monthly with clear, fixed interest rates.
        </p>
      </header>

      <div id="instalment-calculator" className="mx-auto max-w-[1140px] px-4 sm:px-6 scroll-mt-16">
        <React.Suspense
          fallback={
            <div className="h-[460px] rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F] animate-pulse" />
          }
        >
          <InstalmentCalculator />
        </React.Suspense>
      </div>

      {/* Plan breakdown table */}
      <section aria-labelledby="tiers-title" className="mt-24 md:mt-28 mx-auto max-w-[1000px] px-4 sm:px-6">
        <h2
          id="tiers-title"
          className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-center"
        >
          Instalment tiers at a glance.
        </h2>
        <p className="mt-3 text-center text-[17px] text-[#6E6E73] dark:text-[#86868B]">
          Rates apply to the remaining balance after your upfront deposit.
        </p>

        <div className="mt-10 overflow-x-auto rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F]">
          <table className="w-full min-w-[600px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-black/[0.08] dark:border-white/[0.12] text-sm text-[#6E6E73] dark:text-[#86868B]">
                <th scope="col" className="py-4 px-6 font-medium">
                  Device series
                </th>
                <th scope="col" className="py-4 px-6 font-medium">
                  Upfront deposit
                </th>
                <th scope="col" className="py-4 px-6 font-medium">
                  Payment cycle
                </th>
                <th scope="col" className="py-4 px-6 font-medium">
                  Duration &amp; interest
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.08] dark:divide-white/[0.12]">
              {INSTALMENT_TIER_LIST.map((tier) => (
                <tr key={tier.tierId}>
                  <td className="py-4 px-6 font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {tier.tierLabel}
                  </td>
                  <td className="py-4 px-6 tabular-nums text-[#7A0C2E] dark:text-[#FDA4AF] font-semibold">
                    {formatPercent(tier.depositRate)}
                  </td>
                  <td className="py-4 px-6 text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {frequencyLabel(tier.frequency)}
                    {tier.frequency === 'weekly' ? ' only' : ''}
                  </td>
                  <td className="py-4 px-6 tabular-nums text-[#6E6E73] dark:text-[#86868B]">
                    {tier.terms
                      .map((t) => `${t.label} (${formatPercent(t.interestRate)})`)
                      .join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* What to bring */}
      <section aria-labelledby="requirements-title" className="mt-24 md:mt-28 mx-auto max-w-[1000px] px-4 sm:px-6">
        <h2
          id="requirements-title"
          className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-center"
        >
          What to bring.
        </h2>
        <p className="mt-3 text-center text-[17px] text-[#6E6E73] dark:text-[#86868B]">
          Please come along with the following when finalizing your plan in store.
        </p>

        <ul className="mt-10 grid sm:grid-cols-3 gap-4">
          {REQUIREMENTS.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-6 sm:p-7"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-black text-[#7A0C2E] dark:text-[#FDA4AF]">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-[19px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {title}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
                {text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-title" className="mt-24 md:mt-28 px-3">
        <div className="mx-auto max-w-[1200px] rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F] px-6 py-14 md:px-14 md:py-20">
          <h2
            id="how-title"
            className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-center"
          >
            How instalments work.
          </h2>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="w-9 h-9 rounded-full border border-[#1D1D1F]/30 dark:border-white/30 flex items-center justify-center text-sm tabular-nums">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-[19px] font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="mt-24 md:mt-28 mx-auto max-w-[820px] px-4 sm:px-6">
        <h2
          id="faq-title"
          className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em]"
        >
          Questions about instalments.
        </h2>
        <div className="mt-8 border-t border-black/[0.1] dark:border-white/[0.15]">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group border-b border-black/[0.1] dark:border-white/[0.15]"
            >
              <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[17px] md:text-[19px] font-semibold rounded-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]">
                {faq.question}
                <ChevronDown
                  className="w-5 h-5 shrink-0 text-[#6E6E73] transition-transform group-open:rotate-180"
                  strokeWidth={1.75}
                />
              </summary>
              <p className="pb-6 -mt-1 text-[17px] leading-relaxed text-[#6E6E73] dark:text-[#86868B] max-w-[42rem]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
