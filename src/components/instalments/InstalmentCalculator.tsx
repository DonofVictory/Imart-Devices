'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { useCatalog } from '../../hooks/useCatalog';
import type { Product, ProductCategory } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { getProductFallbackImage, photoPosition } from '../../utils/imageUtils';
import { cardName } from '../../utils/listingGroups';
import {
  buildInstalmentWhatsAppMessage,
  calculateInstalmentPlan,
  formatPercent,
  frequencyLabel,
  frequencyUnit,
  getInstalmentRule,
  parseNumericPrice,
} from '../../utils/instalmentPlan';
import { AppImage } from '../common/AppImage';
import { PriceTicker } from '../common/PriceTicker';
import { conditionLabel } from '../products/ProductTile';

const WHATSAPP_NUMBER = '2349091735644';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

const fieldLabel = 'block text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-3';

const selectClass = `w-full h-12 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] px-4 text-[17px] cursor-pointer disabled:opacity-50 ${focusRing}`;

const tileClass = (selected: boolean) =>
  `rounded-2xl transition-colors cursor-pointer ${focusRing} ${
    selected
      ? 'border-2 border-[#7A0C2E] dark:border-[#FDA4AF] bg-white dark:bg-black'
      : 'border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black hover:border-[#86868B]'
  }`;

type CategoryFilter = 'all' | ProductCategory;

const CATEGORY_CHIPS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'iphone', label: 'iPhone' },
  { value: 'samsung', label: 'Samsung' },
  { value: 'pixel', label: 'Pixel' },
  { value: 'laptop', label: 'Mac' },
  { value: 'accessories', label: 'Accessories' },
];

interface PricedOption {
  index: number;
  storage: string;
  simType?: string;
  price: number;
}

function getPricedOptions(product: Product): PricedOption[] {
  const opts = product.storageOptions ?? [];
  if (opts.length > 0) {
    return opts.reduce<PricedOption[]>((acc, o, index) => {
      if (o.status === 'out-of-stock') return acc;
      const price = parseNumericPrice(o.price);
      if (!price) return acc;
      acc.push({
        index,
        storage: o.storage || product.storage || 'Standard',
        simType: o.simType,
        price,
      });
      return acc;
    }, []);
  }
  const ownPrice = parseNumericPrice(product.price);
  if (!ownPrice) return [];
  return [{ index: 0, storage: product.storage || 'Standard', price: ownPrice }];
}

function productOptionLabel(product: Product): string {
  const condition = conditionLabel(product.conditionType ?? product.condition);
  return condition ? `${product.name} — ${condition}` : product.name;
}

export const InstalmentCalculator: React.FC = () => {
  const catalog = useCatalog();
  const searchParams = useSearchParams();
  const ids = { device: useId() };

  // Only show in-stock listings that actually have a numeric price.
  const eligibleProducts = useMemo(
    () =>
      catalog
        .filter((p) => p.status !== 'out-of-stock' && getPricedOptions(p).length > 0)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [catalog]
  );

  const [category, setCategory] = useState<CategoryFilter>('iphone');
  const [selectedId, setSelectedId] = useState<string>('');
  const [optionIndex, setOptionIndex] = useState<number>(0);
  const [termIndex, setTermIndex] = useState<number>(0);
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(true);
  const [prefilled, setPrefilled] = useState<boolean>(false);

  // Respect ?product=<id>&option=<idx>&term=<idx> when arriving from a product page.
  useEffect(() => {
    if (prefilled || eligibleProducts.length === 0) return;

    const paramId = searchParams?.get('product');
    const paramOption = Number(searchParams?.get('option'));
    const paramTerm = Number(searchParams?.get('term'));

    if (paramId) {
      const match = eligibleProducts.find((p) => p.id === paramId);
      if (match) {
        setCategory(match.category);
        setSelectedId(match.id);
        const priced = getPricedOptions(match);
        const exactOpt = priced.find((o) => o.index === paramOption) ?? priced[0];
        setOptionIndex(exactOpt.index);
        if (Number.isInteger(paramTerm) && paramTerm >= 0 && paramTerm <= 2) {
          setTermIndex(paramTerm);
        }
        setPrefilled(true);
        return;
      }
    }

    // Default to a popular in-stock iPhone so the calculator opens with live numbers.
    const defaultProduct =
      eligibleProducts.find((p) => p.category === 'iphone' && /iphone 15/i.test(p.name)) ??
      eligibleProducts.find((p) => p.category === 'iphone') ??
      eligibleProducts[0];

    if (defaultProduct) {
      setCategory(defaultProduct.category);
      setSelectedId(defaultProduct.id);
      setOptionIndex(getPricedOptions(defaultProduct)[0].index);
      setPrefilled(true);
    }
  }, [eligibleProducts, searchParams, prefilled]);

  const filteredProducts = useMemo(
    () =>
      category === 'all'
        ? eligibleProducts
        : eligibleProducts.filter((p) => p.category === category),
    [eligibleProducts, category]
  );

  const selectedProduct = useMemo(
    () =>
      eligibleProducts.find((p) => p.id === selectedId) ??
      filteredProducts[0] ??
      eligibleProducts[0] ??
      null,
    [eligibleProducts, filteredProducts, selectedId]
  );

  const pricedOptions = useMemo(
    () => (selectedProduct ? getPricedOptions(selectedProduct) : []),
    [selectedProduct]
  );

  const activeOption = useMemo(
    () => pricedOptions.find((o) => o.index === optionIndex) ?? pricedOptions[0] ?? null,
    [pricedOptions, optionIndex]
  );

  const rule = useMemo(
    () => (selectedProduct ? getInstalmentRule(selectedProduct) : null),
    [selectedProduct]
  );

  const breakdown = useMemo(
    () =>
      activeOption && rule
        ? calculateInstalmentPlan(activeOption.price, rule, termIndex)
        : null,
    [activeOption, rule, termIndex]
  );

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    const list = next === 'all' ? eligibleProducts : eligibleProducts.filter((p) => p.category === next);
    if (list.length > 0 && !list.some((p) => p.id === selectedId)) {
      const first = list[0];
      setSelectedId(first.id);
      setOptionIndex(getPricedOptions(first)[0]?.index ?? 0);
    }
  };

  const handleDeviceChange = (id: string) => {
    setSelectedId(id);
    const nextProduct = eligibleProducts.find((p) => p.id === id);
    if (nextProduct) {
      setOptionIndex(getPricedOptions(nextProduct)[0]?.index ?? 0);
    }
  };

  if (!selectedProduct || !activeOption || !rule || !breakdown) {
    return (
      <div className="rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-10 text-center text-[17px] text-[#6E6E73] dark:text-[#86868B]">
        No priced devices are currently available to calculate an instalment plan.
      </div>
    );
  }

  const condition = conditionLabel(selectedProduct.conditionType ?? selectedProduct.condition);
  const unit = frequencyUnit(rule.frequency);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildInstalmentWhatsAppMessage({
      deviceName: selectedProduct.name,
      storage: activeOption.storage,
      simType: activeOption.simType,
      condition,
      breakdown,
    })
  )}`;

  const productHref = `/products/${selectedProduct.id}?option=${activeOption.index}`;

  const pillPrimary = `inline-flex items-center justify-center gap-2 rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-[12px] text-[17px] transition-colors cursor-pointer ${focusRing}`;
  const pillSecondary = `inline-flex items-center justify-center gap-2 rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black px-[22px] py-[12px] text-[17px] transition-colors cursor-pointer ${focusRing}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-10 lg:gap-12 items-start">
      {/* Controls column */}
      <div className="space-y-8 min-w-0">
        {/* Category */}
        <div>
          <span className={fieldLabel} id="instalment-category-label">
            Device category
          </span>
          <div
            role="radiogroup"
            aria-labelledby="instalment-category-label"
            className="flex flex-wrap gap-2.5"
          >
            {CATEGORY_CHIPS.map((chip) => {
              const selected = category === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleCategoryChange(chip.value)}
                  className={`min-h-11 rounded-full text-[15px] font-medium transition-colors cursor-pointer ${focusRing} ${
                    selected
                      ? 'bg-[#7A0C2E] text-white dark:bg-[#FDA4AF] dark:text-black px-5'
                      : 'border border-[#D2D2D7] dark:border-[#424245] text-[#1D1D1F] dark:text-[#F5F5F7] hover:border-[#86868B] px-5'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Model dropdown */}
        <div>
          <label htmlFor={ids.device} className={fieldLabel}>
            Choose a device
          </label>
          <select
            id={ids.device}
            value={selectedProduct.id}
            onChange={(e) => handleDeviceChange(e.target.value)}
            className={selectClass}
          >
            {filteredProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {productOptionLabel(p)}
              </option>
            ))}
          </select>
        </div>

        {/* Storage / SIM options */}
        {pricedOptions.length > 1 && (
          <div>
            <span className={fieldLabel} id="instalment-storage-label">
              Storage &amp; option
            </span>
            <div
              role="radiogroup"
              aria-labelledby="instalment-storage-label"
              className="grid gap-3"
            >
              {pricedOptions.map((opt) => {
                const selected = opt.index === activeOption.index;
                return (
                  <button
                    key={opt.index}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setOptionIndex(opt.index)}
                    className={`${tileClass(selected)} w-full flex items-center justify-between gap-4 ${
                      selected ? 'px-[19px] py-[15px]' : 'px-5 py-4'
                    }`}
                  >
                    <span className="text-left min-w-0">
                      <span className="block text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {opt.storage}
                      </span>
                      {opt.simType && (
                        <span className="block text-sm text-[#6E6E73] dark:text-[#86868B] truncate">
                          {opt.simType}
                        </span>
                      )}
                    </span>
                    <span className="text-[15px] tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] shrink-0">
                      {formatCurrency(opt.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Detected tier & repayment duration */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <span className="text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]" id="instalment-term-label">
              Repayment period ({frequencyLabel(rule.frequency).toLowerCase()})
            </span>
            <span className="text-sm text-[#7A0C2E] dark:text-[#FDA4AF]">
              {rule.tierLabel} · {formatPercent(rule.depositRate)} upfront
            </span>
          </div>

          <div
            role="radiogroup"
            aria-labelledby="instalment-term-label"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {rule.terms.map((term, idx) => {
              const selected = idx === termIndex;
              const preview = calculateInstalmentPlan(activeOption.price, rule, idx);
              return (
                <button
                  key={term.count}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTermIndex(idx)}
                  className={`${tileClass(selected)} text-left ${selected ? 'p-[19px]' : 'p-5'}`}
                >
                  <span className="block text-[19px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {term.label}
                  </span>
                  <span className="mt-0.5 block text-sm text-[#6E6E73] dark:text-[#86868B] tabular-nums">
                    {formatPercent(term.interestRate)} interest on balance
                  </span>
                  {preview && (
                    <span className="mt-3 block text-[15px] font-semibold tabular-nums text-[#7A0C2E] dark:text-[#FDA4AF]">
                      {formatCurrency(preview.installmentAmount)}/{unit}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-sm text-[#6E6E73] dark:text-[#86868B]">
            {rule.frequency === 'weekly'
              ? 'iPhone 13 series and below are repaid weekly over 4, 8, or 12 weeks.'
              : 'iPhone 14 series upward and other devices are repaid monthly over 1, 2, or 3 months.'}
          </p>
        </div>

        {/* Payment schedule */}
        <div className="rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-5 sm:p-6">
          <button
            type="button"
            onClick={() => setScheduleOpen((v) => !v)}
            aria-expanded={scheduleOpen}
            className={`w-full flex items-center justify-between gap-4 text-left cursor-pointer rounded-sm ${focusRing}`}
          >
            <span className="text-[19px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Payment schedule ({breakdown.term.label})
            </span>
            <ChevronDown
              className={`w-5 h-5 text-[#6E6E73] transition-transform ${scheduleOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>

          {scheduleOpen && (
            <ol className="mt-4 divide-y divide-black/[0.08] dark:divide-white/[0.12]">
              <li className="flex items-center justify-between gap-4 py-3 text-[15px]">
                <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Upfront deposit ({formatPercent(rule.depositRate)})
                </span>
                <span className="font-semibold tabular-nums text-[#7A0C2E] dark:text-[#FDA4AF]">
                  {formatCurrency(breakdown.depositAmount)}
                </span>
              </li>
              {breakdown.schedule.map((row) => (
                <li
                  key={row.number}
                  className="flex items-center justify-between gap-4 py-3 text-[15px]"
                >
                  <span className="text-[#6E6E73] dark:text-[#86868B]">{row.label}</span>
                  <span className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {formatCurrency(row.amount)}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 pt-3 text-[15px] font-semibold">
                <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">Total payable</span>
                <span className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {formatCurrency(breakdown.totalPayable)}
                </span>
              </li>
            </ol>
          )}
        </div>
      </div>

      {/* Summary card */}
      <aside aria-label="Instalment summary" className="lg:sticky lg:top-20">
        <div className="rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-6 sm:p-7">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white dark:bg-black shrink-0">
              <AppImage
                src={selectedProduct.image}
                fallbackSrc={getProductFallbackImage(selectedProduct.category, selectedProduct.brand)}
                alt={selectedProduct.name}
                fill
                sizes="80px"
                className={`object-cover ${photoPosition(selectedProduct.image)}`}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#7A0C2E] dark:text-[#FDA4AF]">{condition}</p>
              <h2 className="text-[19px] font-semibold leading-snug text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                {cardName(selectedProduct.name)}
              </h2>
              <p className="text-sm text-[#6E6E73] dark:text-[#86868B] truncate">
                {[activeOption.storage, activeOption.simType].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-black/[0.08] dark:border-white/[0.12]">
            <p className="text-sm text-[#6E6E73] dark:text-[#86868B]">
              Pay upfront ({formatPercent(rule.depositRate)})
            </p>
            <div
              className="mt-1 text-[40px] sm:text-[44px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]"
              aria-live="polite"
            >
              <PriceTicker value={breakdown.depositAmount} />
            </div>
            <p className="mt-2.5 text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Then{' '}
              <span className="font-semibold tabular-nums">
                {formatCurrency(breakdown.installmentAmount)}
              </span>{' '}
              {breakdown.term.count === 1
                ? `after 1 ${unit}.`
                : `every ${unit} for ${breakdown.term.label}.`}
            </p>
            {breakdown.hasRoundingAdjustment && (
              <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#86868B]">
                Final {unit}: {formatCurrency(breakdown.finalInstallmentAmount)} (rounding adjustment).
              </p>
            )}
          </div>

          <dl className="mt-6 divide-y divide-black/[0.08] dark:divide-white/[0.12] text-[15px]">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#6E6E73] dark:text-[#86868B]">Cash price</dt>
              <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatCurrency(breakdown.cashPrice)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#6E6E73] dark:text-[#86868B]">
                Upfront ({formatPercent(rule.depositRate)})
              </dt>
              <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatCurrency(breakdown.depositAmount)}
              </dd>
            </div>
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
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#6E6E73] dark:text-[#86868B]">Balance to spread</dt>
              <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatCurrency(breakdown.totalBalanceWithInterest)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 pt-3 font-semibold text-[17px]">
              <dt className="text-[#1D1D1F] dark:text-[#F5F5F7]">Total payable</dt>
              <dd className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatCurrency(breakdown.totalPayable)}
              </dd>
            </div>
          </dl>

          <div className="mt-7 grid gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${pillPrimary} w-full`}
            >
              Request this plan on WhatsApp
            </a>
            <Link href={productHref} className={`${pillSecondary} w-full`}>
              View device page
            </Link>
          </div>

          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            Plans are finalised in store after verification. Bring a valid means of identification, passport photographs, and two guarantors.
          </p>
        </div>
      </aside>
    </div>
  );
};
