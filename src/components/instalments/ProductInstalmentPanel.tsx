'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import {
  buildInstalmentWhatsAppMessage,
  calculateInstalmentPlan,
  formatPercent,
  frequencyLabel,
  frequencyUnit,
  getInstalmentRule,
  parseNumericPrice,
} from '../../utils/instalmentPlan';

const WHATSAPP_NUMBER = '2349091735644';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

interface ProductInstalmentPanelProps {
  product: Pick<Product, 'id' | 'name' | 'category'>;
  optionIndex: number;
  storage?: string;
  simType?: string;
  condition?: string;
  price?: number | string;
}

export const ProductInstalmentPanel: React.FC<ProductInstalmentPanelProps> = ({
  product,
  optionIndex,
  storage,
  simType,
  condition,
  price,
}) => {
  const [termIndex, setTermIndex] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  const numericPrice = parseNumericPrice(price);
  const rule = useMemo(() => getInstalmentRule(product), [product]);
  const breakdown = useMemo(
    () => (numericPrice ? calculateInstalmentPlan(numericPrice, rule, termIndex) : null),
    [numericPrice, rule, termIndex]
  );

  if (!breakdown) return null;

  const unit = frequencyUnit(rule.frequency);
  const calculatorHref = `/instalments?${new URLSearchParams({
    product: product.id,
    option: String(optionIndex),
    term: String(termIndex),
  }).toString()}`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildInstalmentWhatsAppMessage({
      deviceName: product.name,
      storage,
      simType,
      condition,
      breakdown,
    })
  )}`;

  return (
    <section
      id="instalment-plan"
      aria-labelledby="instalment-panel-title"
      className="mt-8 rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-5 sm:p-6 scroll-mt-20"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="instalment-panel-title"
            className="text-[19px] font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            Pay in instalments
          </h2>
          <p className="mt-0.5 text-sm text-[#6E6E73] dark:text-[#86868B]">
            {rule.tierLabel} · {formatPercent(rule.depositRate)} upfront ·{' '}
            {frequencyLabel(rule.frequency)} payments
          </p>
        </div>
      </div>

      {/* Term selector */}
      <div
        role="radiogroup"
        aria-label={`${frequencyLabel(rule.frequency)} repayment period`}
        className="mt-4 grid grid-cols-3 gap-2"
      >
        {rule.terms.map((term, idx) => {
          const selected = idx === termIndex;
          return (
            <button
              key={term.count}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTermIndex(idx)}
              className={`rounded-2xl py-2.5 px-2 text-center transition-colors cursor-pointer ${focusRing} ${
                selected
                  ? 'border-2 border-[#7A0C2E] dark:border-[#FDA4AF] bg-white dark:bg-black px-[7px] py-[9px]'
                  : 'border border-[#D2D2D7] dark:border-[#424245] bg-white/60 dark:bg-black/40 hover:border-[#86868B]'
              }`}
            >
              <span className="block text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {term.shortLabel}
              </span>
              <span className="block text-xs text-[#6E6E73] dark:text-[#86868B] tabular-nums">
                {formatPercent(term.interestRate)} interest
              </span>
            </button>
          );
        })}
      </div>

      {/* Headline numbers */}
      <div className="mt-5 grid grid-cols-2 gap-3" aria-live="polite">
        <div className="rounded-2xl bg-white dark:bg-black p-4">
          <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">
            Pay upfront ({formatPercent(rule.depositRate)})
          </p>
          <p className="mt-1 text-[19px] sm:text-[21px] font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatCurrency(breakdown.depositAmount)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-black p-4">
          <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">
            {breakdown.term.count === 1 ? `Due in 1 ${unit}` : `Then per ${unit}`}
          </p>
          <p className="mt-1 text-[19px] sm:text-[21px] font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatCurrency(breakdown.installmentAmount)}
          </p>
        </div>
      </div>

      {/* Compact breakdown */}
      <dl className="mt-4 divide-y divide-black/[0.08] dark:divide-white/[0.12] text-sm">
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="text-[#6E6E73] dark:text-[#86868B]">Remaining balance</dt>
          <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatCurrency(breakdown.principalBalance)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="text-[#6E6E73] dark:text-[#86868B]">
            Interest ({formatPercent(breakdown.term.interestRate)})
          </dt>
          <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatCurrency(breakdown.interestAmount)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-2.5 font-semibold">
          <dt className="text-[#1D1D1F] dark:text-[#F5F5F7]">Total payable</dt>
          <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            {formatCurrency(breakdown.totalPayable)}
          </dd>
        </div>
      </dl>

      {breakdown.hasRoundingAdjustment && (
        <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#86868B]">
          Final {unit}: {formatCurrency(breakdown.finalInstallmentAmount)} (adjusted for rounding).
        </p>
      )}

      {/* Optional inline schedule */}
      {breakdown.term.count > 1 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowSchedule((prev) => !prev)}
            aria-expanded={showSchedule}
            className={`inline-flex items-center gap-1 text-sm text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}
          >
            {showSchedule ? 'Hide' : 'Show'} repayment schedule
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showSchedule ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>
          {showSchedule && (
            <ol className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {breakdown.schedule.map((row) => (
                <li
                  key={row.number}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-black px-3 py-2 text-xs"
                >
                  <span className="text-[#6E6E73] dark:text-[#86868B]">{row.label}</span>
                  <span className="font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {formatCurrency(row.amount)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black px-5 py-2.5 text-sm font-medium transition-colors ${focusRing}`}
        >
          Ask about this plan on WhatsApp
        </a>
        <Link
          href={calculatorHref}
          className={`inline-flex items-center justify-center gap-1 text-sm text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}
        >
          Full calculator
          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>
    </section>
  );
};
