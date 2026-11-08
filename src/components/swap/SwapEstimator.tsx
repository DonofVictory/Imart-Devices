'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  MessageSquare,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { BRANDS, findMatchingTargetDevice, type TargetDeviceOption } from '../../data/swapOptions';
import { MOCK_PRODUCTS } from '../../data/mockProducts';
import { useSwapEstimator } from '../../hooks/useSwapEstimator';
import { formatCurrency } from '../../utils/currencyFormatter';
import { getProductFallbackImage } from '../../utils/imageUtils';
import {
  findTargetByName,
  getTargetModels,
  getTargetOptions,
  getTradeInModels,
  getTradeInStorages,
  targetModelKeyOf,
  variantOf,
  displayModelOf,
} from '../../utils/swapPricing';
import { Button } from '../common/Button';
import { AppImage } from '../common/AppImage';
import { PriceTicker } from '../common/PriceTicker';
import { SwapShareModal } from './SwapShareModal';
import { saveSwapRequestToSupabase } from '@/services/swapService';
import { swapLeadSchema, type SwapLeadData } from '@/utils/validationSchemas';
import { clearSavedLead, LEAD_USE_NOTICE, readSavedLead, saveLead } from '@/utils/swapLead';
import { SWAP_CONDITION_TIERS } from '@/data/swapConditions';
import type { ConditionType, ProductBrand, ProductCondition, SwapEstimateInput } from '../../types/product';

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const WHATSAPP_NUMBER = '2349091735644';

type StepId = 'phone' | 'condition' | 'target' | 'estimate';

const STEPS: { id: StepId; label: string }[] = [
  { id: 'phone', label: 'Your phone' },
  { id: 'condition', label: 'Condition' },
  { id: 'target', label: 'Upgrade to' },
  { id: 'estimate', label: 'Your estimate' },
];

const CONDITION_TIERS = SWAP_CONDITION_TIERS;

const TARGET_BRANDS: (ProductBrand | 'all')[] = ['all', 'Apple', 'Samsung', 'Google'];

function imageForTarget(target: TargetDeviceOption): string {
  const wanted = displayModelOf(target).toLowerCase().replace(/[^a-z0-9]/g, '');
  const match = MOCK_PRODUCTS.find((p) => {
    const name = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    return name === wanted || name.startsWith(wanted);
  });
  return match?.image || getProductFallbackImage(undefined, target.brand);
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const fieldLabel = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2';

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`min-h-11 px-4 rounded-lg text-sm font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
        selected
          ? 'bg-rose-900 border-rose-900 text-white'
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-800'
      }`}
    >
      {children}
    </button>
  );
}

function StepHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export const SwapEstimator: React.FC = () => {
  const { state, result, errorMessage, runEstimate, resetEstimator } = useSwapEstimator();
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();

  const [step, setStep] = useState<StepId>('phone');

  // Step 1: the phone being traded in
  const [currentBrand, setCurrentBrand] = useState<ProductBrand | ''>('');
  const [currentModel, setCurrentModel] = useState('');
  const [currentStorage, setCurrentStorage] = useState('');

  // Step 2: its condition
  const [condition, setCondition] = useState<ProductCondition | ''>('');

  // Step 3: the phone they want
  const [targetCondition, setTargetCondition] = useState<ConditionType>('UK Used');
  const [targetBrand, setTargetBrand] = useState<ProductBrand | 'all'>('all');
  const [targetModelKey, setTargetModelKey] = useState('');
  const [targetName, setTargetName] = useState('');

  // Step 4: email gate, remembered in this browser
  const [savedLead, setSavedLead] = useState<SwapLeadData | null>(null);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadError, setLeadError] = useState<string | null>(null);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const ids = { model: useId(), email: useId(), phone: useId(), targetModel: useId() };

  useEffect(() => setSavedLead(readSavedLead()), []);

  const tradeInModels = useMemo(() => (currentBrand ? getTradeInModels(currentBrand) : []), [currentBrand]);
  const tradeInStorages = useMemo(() => (currentModel ? getTradeInStorages(currentModel) : []), [currentModel]);
  const targetModels = useMemo(() => getTargetModels(targetCondition, targetBrand), [targetCondition, targetBrand]);
  const targetOptions = useMemo(
    () => (targetModelKey ? getTargetOptions(targetModelKey, targetCondition) : []),
    [targetModelKey, targetCondition]
  );
  const selectedTarget = targetName ? findTargetByName(targetName, targetCondition) : undefined;
  const selectedTier = CONDITION_TIERS.find((tier) => tier.value === condition);

  const stepComplete: Record<StepId, boolean> = {
    phone: Boolean(currentBrand && currentModel && currentStorage),
    condition: Boolean(selectedTier),
    target: Boolean(selectedTarget),
    estimate: state === 'result',
  };
  const stepIndex = STEPS.findIndex((s) => s.id === step);

  // Prefill the target from "Swap this device" links on product pages.
  useEffect(() => {
    if (!searchParams) return;
    const match = findMatchingTargetDevice(
      searchParams.get('targetBrand') || undefined,
      searchParams.get('targetDevice') || undefined,
      searchParams.get('targetStorage') || undefined,
      searchParams.get('targetCondition') || undefined
    );
    if (!match) return;
    setTargetCondition(match.conditionType);
    setTargetBrand(match.brand);
    setTargetModelKey(targetModelKeyOf(match));
    setTargetName(match.name);
    const timer = setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 150);
    return () => clearTimeout(timer);
  }, [searchParams, reduceMotion]);

  // Keep the card in view when moving between steps.
  const goTo = (next: StepId) => {
    setStep(next);
    const top = containerRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) containerRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const goNext = () => {
    if (!stepComplete[step]) return;
    const next = STEPS[stepIndex + 1];
    if (next) goTo(next.id);
  };

  const buildInput = (): SwapEstimateInput | null => {
    if (!currentBrand || !selectedTier || !selectedTarget) return null;
    return {
      currentBrand,
      currentDevice: currentModel,
      currentStorage,
      currentCondition: selectedTier.value,
      ...selectedTier.input,
      targetBrand: selectedTarget.brand,
      targetDevice: selectedTarget.name,
      targetStorage: selectedTarget.storage,
      targetConditionType: selectedTarget.conditionType,
    };
  };

  const calculateAndSave = async (lead: SwapLeadData) => {
    const input = buildInput();
    if (!input) return;
    const estimate = await runEstimate(input);
    if (!estimate) return;
    saveSwapRequestToSupabase({
      estimate,
      input,
      customerEmail: lead.email,
      customerPhone: lead.phone || undefined,
    }).catch((err) => console.warn('Supabase swap estimate log error:', err));
  };

  const handleLeadSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = swapLeadSchema.safeParse({ email: leadEmail, phone: leadPhone });
    if (!parsed.success) {
      setLeadError(parsed.error.issues[0]?.message ?? 'Check your details and try again.');
      return;
    }
    setLeadError(null);
    saveLead(parsed.data);
    setSavedLead(parsed.data);
    void calculateAndSave(parsed.data);
  };

  const forgetSavedLead = () => {
    clearSavedLead();
    setLeadEmail(savedLead?.email ?? '');
    setLeadPhone(savedLead?.phone ?? '');
    setSavedLead(null);
  };

  const startOver = () => {
    setCurrentBrand('');
    setCurrentModel('');
    setCurrentStorage('');
    setCondition('');
    setTargetCondition('UK Used');
    setTargetBrand('all');
    setTargetModelKey('');
    setTargetName('');
    setLeadError(null);
    resetEstimator();
    goTo('phone');
  };

  const editStep = (id: StepId) => {
    if (state === 'result') resetEstimator();
    goTo(id);
  };

  const whatsappUrl = (() => {
    if (!result) return `https://wa.me/${WHATSAPP_NUMBER}`;
    const balance = result.isUpgrade ? 'Estimated top-up' : 'Estimated cash back';
    const message = [
      'Hello iMart Devices, I would like to lock in this swap:',
      '',
      `My phone: ${result.currentDeviceName} ${result.currentDeviceStorage}, ${result.currentDeviceCondition} condition`,
      `I want: ${result.targetDeviceName} (${result.targetConditionType || 'Standard'})`,
      `${balance}: ${formatCurrency(result.netDifference)}`,
      `Quote ref: ${result.calculationId}`,
      '',
      'When can I bring it in for inspection?',
    ].join('\n');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  })();

  const stepMotion = reduceMotion
    ? {}
    : { initial: { opacity: 0, x: 12 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -12 }, transition: { duration: 0.18 } };

  /* ---------------------------------------------------------------- */

  const renderPhoneStep = () => (
    <>
      <StepHeading title="Which phone are you trading in?" hint="Pick the brand, model and storage of the phone you'll hand over." />

      <div className="space-y-6">
        <div>
          <span className={fieldLabel} id="trade-brand-label">Brand</span>
          <div role="radiogroup" aria-labelledby="trade-brand-label" className="flex flex-wrap gap-2">
            {BRANDS.map((brand) => (
              <Chip
                key={brand}
                selected={currentBrand === brand}
                onClick={() => {
                  setCurrentBrand(brand);
                  setCurrentModel('');
                  setCurrentStorage('');
                }}
              >
                {brand}
              </Chip>
            ))}
          </div>
        </div>

        {currentBrand && (
          <div>
            <label htmlFor={ids.model} className={fieldLabel}>Model</label>
            <select
              id={ids.model}
              value={currentModel}
              onChange={(e) => {
                setCurrentModel(e.target.value);
                setCurrentStorage('');
              }}
              className="w-full sm:max-w-sm min-h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800 cursor-pointer"
            >
              <option value="" disabled>Choose your model</option>
              {tradeInModels.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Phone not listed?{' '}
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="font-medium text-rose-900 dark:text-rose-400 underline underline-offset-2">
                Ask us on WhatsApp
              </a>
            </p>
          </div>
        )}

        {currentModel && (
          <div>
            <span className={fieldLabel} id="trade-storage-label">Storage</span>
            <div role="radiogroup" aria-labelledby="trade-storage-label" className="flex flex-wrap gap-2">
              {tradeInStorages.map((storage) => (
                <Chip key={storage} selected={currentStorage === storage} onClick={() => setCurrentStorage(storage)}>
                  {storage}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );

  const renderConditionStep = () => (
    <>
      <StepHeading title="What condition is it in?" hint="Choose the closest match. We confirm the final value when we inspect it." />
      <div role="radiogroup" aria-label="Phone condition" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CONDITION_TIERS.map((tier) => {
          const selected = condition === tier.value;
          return (
            <button
              key={tier.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setCondition(tier.value)}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                selected
                  ? 'border-rose-900 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-rose-300 dark:hover:border-rose-800'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="text-base font-semibold text-slate-900 dark:text-white">{tier.title}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    selected ? 'bg-rose-900 border-rose-900 text-white' : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </span>
              <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                {tier.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </>
  );

  const renderTargetStep = () => (
    <>
      <StepHeading title="Which phone do you want?" hint="Prices shown are our current store prices." />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div>
            <span className={fieldLabel} id="target-condition-label">Condition</span>
            <div role="radiogroup" aria-labelledby="target-condition-label" className="flex flex-wrap gap-2">
              {(['UK Used', 'Brand New'] as ConditionType[]).map((value) => (
                <Chip
                  key={value}
                  selected={targetCondition === value}
                  onClick={() => {
                    setTargetCondition(value);
                    setTargetModelKey('');
                    setTargetName('');
                  }}
                >
                  {value}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <span className={fieldLabel} id="target-brand-label">Brand</span>
            <div role="radiogroup" aria-labelledby="target-brand-label" className="flex flex-wrap gap-2">
              {TARGET_BRANDS.map((brand) => (
                <Chip
                  key={brand}
                  selected={targetBrand === brand}
                  onClick={() => {
                    setTargetBrand(brand);
                    setTargetModelKey('');
                    setTargetName('');
                  }}
                >
                  {brand === 'all' ? 'All' : brand}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor={ids.targetModel} className={fieldLabel}>Model</label>
          <select
            id={ids.targetModel}
            value={targetModelKey}
            onChange={(e) => {
              setTargetModelKey(e.target.value);
              setTargetName('');
            }}
            disabled={targetModels.length === 0}
            className="w-full sm:max-w-sm min-h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800 cursor-pointer disabled:opacity-50"
          >
            <option value="" disabled>
              {targetModels.length ? 'Choose a model' : `No ${targetCondition} phones for this brand`}
            </option>
            {targetModels.map((model) => (
              <option key={model.key} value={model.key}>{model.label}</option>
            ))}
          </select>
        </div>

        {targetOptions.length > 0 && (
          <div>
            <span className={fieldLabel} id="target-option-label">Storage and version</span>
            <div role="radiogroup" aria-labelledby="target-option-label" className="divide-y divide-slate-200 dark:divide-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {targetOptions.map((option) => {
                const selected = targetName === option.name;
                const variant = variantOf(option);
                return (
                  <button
                    key={option.name}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTargetName(option.name)}
                    className={`w-full flex items-center justify-between gap-4 px-4 py-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-800 ${
                      selected ? 'bg-rose-50 dark:bg-rose-950/40' : 'bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          selected ? 'border-rose-900 bg-rose-900 shadow-[inset_0_0_0_2px_white] dark:shadow-[inset_0_0_0_2px_#1e293b]' : 'border-slate-300 dark:border-slate-600'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900 dark:text-white">{option.storage}</span>
                        {variant && <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">{variant}</span>}
                      </span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{formatCurrency(option.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );

  const renderEstimateStep = () => (
    <>
      <StepHeading
        title={savedLead ? 'Ready for your estimate' : 'Where should we save your quote?'}
        hint={
          savedLead
            ? 'Your quote will be saved so the store can find it when you visit.'
            : "Enter your email to see your estimate. We'll keep your quote on file for when you visit."
        }
      />

      {savedLead ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Saving to <span className="font-medium text-slate-900 dark:text-white">{savedLead.email}</span>.{' '}
          <button type="button" onClick={forgetSavedLead} className="font-medium text-rose-900 dark:text-rose-400 underline underline-offset-2 cursor-pointer">
            Use a different email
          </button>
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div>
            <label htmlFor={ids.email} className={fieldLabel}>Email address</label>
            <input
              id={ids.email}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={leadEmail}
              onChange={(e) => {
                setLeadEmail(e.target.value);
                setLeadError(null);
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(leadError)}
              className="w-full min-h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800"
            />
          </div>
          <div>
            <label htmlFor={ids.phone} className={fieldLabel}>
              WhatsApp number <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
            </label>
            <input
              id={ids.phone}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={leadPhone}
              onChange={(e) => {
                setLeadPhone(e.target.value);
                setLeadError(null);
              }}
              placeholder="0801 234 5678"
              className="w-full min-h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800"
            />
          </div>
        </div>
      )}

      {leadError && (
        <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-rose-800 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {leadError}
        </p>
      )}

      {!savedLead && (
        <p className="mt-5 flex gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-xl">
          <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          {LEAD_USE_NOTICE}
        </p>
      )}
    </>
  );

  /* ---------------------------------------------------------------- */

  const summaryRows: { label: string; value: string | null; step: StepId }[] = [
    {
      label: 'Trading in',
      value: currentModel ? `${currentModel}${currentStorage ? `, ${currentStorage}` : ''}` : null,
      step: 'phone',
    },
    { label: 'Condition', value: selectedTier?.title ?? null, step: 'condition' },
    {
      label: 'Upgrading to',
      value: selectedTarget ? `${displayModelOf(selectedTarget)}, ${selectedTarget.storage} (${selectedTarget.conditionType})` : null,
      step: 'target',
    },
  ];

  const showResult = state === 'result' && result;

  return (
    <div
      ref={containerRef}
      id="swap-estimator-card"
      className="w-full scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between px-5 pt-6 pb-5 sm:px-8 sm:pt-8 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Swap estimator</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-xl">
            Tell us about your phone and the one you want. We&apos;ll work out what you top up or get back.
          </p>
        </div>
        {showResult && (
          <Button variant="outline" size="sm" onClick={startOver} leftIcon={<RotateCcw className="h-4 w-4" />}>
            Start over
          </Button>
        )}
      </div>

      {showResult ? (
        /* ------------------------- RESULT ------------------------- */
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <div
            className={`rounded-xl p-6 sm:p-8 text-white ${
              result.isUpgrade ? 'bg-[#7B1123] dark:bg-[#4A0812]' : 'bg-emerald-900 dark:bg-emerald-950'
            }`}
          >
            <p className="text-sm text-white/80">{result.isUpgrade ? 'You top up' : 'You get back'}</p>
            <div className="mt-1 text-4xl sm:text-6xl font-semibold tracking-tight tabular-nums">
              <PriceTicker value={result.netDifference} />
            </div>
            <p className="mt-3 text-sm text-white/80 max-w-lg">
              {result.isUpgrade
                ? 'Your phone covers part of the price. Pay the rest when you swap in store.'
                : 'Your phone is worth more than the one you want. We pay you the difference on handover.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 text-sm font-semibold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MessageSquare className="h-4 w-4" />
                Lock in this deal on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 px-5 text-sm font-medium text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Share2 className="h-4 w-4" />
                Share estimate
              </button>
            </div>

            <p className="mt-6 pt-4 border-t border-white/20 flex items-start gap-2 text-xs text-white/80">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
              This is an estimate. We confirm the final value after a quick inspection in store. Quote ref {result.calculationId}.
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Your phone</dt>
              <dd className="mt-1">
                <span className="block text-lg font-semibold text-slate-900 dark:text-white">{result.currentDeviceName}</span>
                <span className="block text-sm text-slate-600 dark:text-slate-400">
                  {result.currentDeviceStorage}, {String(result.currentDeviceCondition).toLowerCase()} condition
                </span>
                <span className="mt-3 block text-sm text-slate-600 dark:text-slate-400">
                  Trade-in value <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{formatCurrency(result.estimatedTradeValue)}</span>
                </span>
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Phone you want</dt>
              <dd className="mt-1">
                <span className="block text-lg font-semibold text-slate-900 dark:text-white">{result.targetDeviceName}</span>
                <span className="block text-sm text-slate-600 dark:text-slate-400">{result.targetConditionType}</span>
                <span className="mt-3 block text-sm text-slate-600 dark:text-slate-400">
                  Store price <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{formatCurrency(result.targetDeviceRetailPrice)}</span>
                </span>
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        /* ------------------------- WIZARD ------------------------- */
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          {/* Step tracker */}
          <ol className="grid grid-cols-4 gap-2 mb-8" aria-label="Swap estimate steps">
            {STEPS.map((s, i) => {
              const isCurrent = s.id === step;
              const isDone = i < stepIndex;
              const canJump = isDone;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => canJump && editStep(s.id)}
                    disabled={!canJump}
                    aria-current={isCurrent ? 'step' : undefined}
                    className="group w-full text-left disabled:cursor-default cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-800 rounded"
                  >
                    <span
                      className={`block h-1 rounded-full transition-colors ${
                        isCurrent || isDone ? 'bg-rose-900 dark:bg-rose-500' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                    <span
                      className={`mt-2 flex items-center gap-1.5 text-xs sm:text-sm ${
                        isCurrent ? 'font-semibold text-slate-900 dark:text-white' : isDone ? 'text-slate-600 dark:text-slate-300 group-hover:text-rose-900 dark:group-hover:text-rose-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <span className="tabular-nums">{i + 1}</span>
                      <span className="hidden sm:inline">{s.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="sm:hidden -mt-5 mb-6 text-sm font-medium text-slate-900 dark:text-white">
            Step {stepIndex + 1} of {STEPS.length}: {STEPS[stepIndex].label}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <form
              className="lg:col-span-8 min-w-0"
              noValidate
              onSubmit={(e) => {
                if (step === 'estimate') {
                  if (savedLead) {
                    e.preventDefault();
                    void calculateAndSave(savedLead);
                  } else {
                    handleLeadSubmit(e);
                  }
                } else {
                  e.preventDefault();
                  goNext();
                }
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} {...stepMotion}>
                  {step === 'phone' && renderPhoneStep()}
                  {step === 'condition' && renderConditionStep()}
                  {step === 'target' && renderTargetStep()}
                  {step === 'estimate' && renderEstimateStep()}
                </motion.div>
              </AnimatePresence>

              {errorMessage && step === 'estimate' && (
                <p role="alert" className="mt-5 flex items-center gap-2 text-sm text-rose-800 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </p>
              )}

              {/* Navigation: Back on the left, the next action on the right at its natural width */}
              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                {stepIndex > 0 ? (
                  <Button type="button" variant="ghost" size="md" onClick={() => goTo(STEPS[stepIndex - 1].id)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
                    Back
                  </Button>
                ) : (
                  <span className="hidden sm:block" />
                )}
                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full sm:w-auto sm:min-w-56 font-semibold"
                  disabled={step !== 'estimate' && !stepComplete[step]}
                  isLoading={state === 'calculating'}
                >
                  {step === 'estimate' ? 'See my estimate' : 'Continue'}
                </Button>
              </div>
            </form>

            {/* Running summary, so each step shows what's been chosen so far */}
            <aside className="hidden lg:block lg:col-span-4" aria-label="Your trade so far">
              <div className="sticky top-28 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Your trade</h3>
                <dl className="mt-4 space-y-4">
                  {summaryRows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">{row.label}</dt>
                      <dd className="mt-0.5 flex items-start justify-between gap-3">
                        <span className={`text-sm ${row.value ? 'font-medium text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                          {row.value ?? 'Not chosen yet'}
                        </span>
                        {row.value && STEPS.findIndex((s) => s.id === row.step) < stepIndex && (
                          <button
                            type="button"
                            onClick={() => editStep(row.step)}
                            className="shrink-0 text-xs font-medium text-rose-900 dark:text-rose-400 underline underline-offset-2 cursor-pointer"
                          >
                            Change
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                {selectedTarget && (
                  <div className="mt-5 relative h-36 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <AppImage
                      src={imageForTarget(selectedTarget)}
                      fallbackSrc={getProductFallbackImage(undefined, selectedTarget.brand)}
                      alt={selectedTarget.name}
                      fill
                      sizes="280px"
                      className="object-contain p-3"
                    />
                  </div>
                )}
                {!selectedTarget && (
                  <div className="mt-5 flex h-36 items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600">
                    <Smartphone className="h-8 w-8" strokeWidth={1.25} />
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      <SwapShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} result={result} />
    </div>
  );
};
