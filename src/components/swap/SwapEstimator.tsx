'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ChevronLeft, Lock, RotateCcw, Share2, ShieldCheck } from 'lucide-react';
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
import { conditionLabel } from '../products/ProductTile';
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

const fieldLabel = 'block text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-3';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

/** Selected tiles get a 2px maroon border; padding shrinks by 1px so nothing shifts. */
const tileClass = (selected: boolean) =>
  `rounded-2xl transition-colors cursor-pointer ${focusRing} ${
    selected
      ? 'border-2 border-[#7A0C2E] dark:border-[#FDA4AF]'
      : 'border border-[#D2D2D7] dark:border-[#424245] hover:border-[#86868B]'
  }`;

const selectClass = `w-full sm:max-w-md h-12 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] px-4 text-[17px] cursor-pointer disabled:opacity-50 ${focusRing}`;

const inputClass = `w-full h-12 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] px-4 text-[17px] placeholder:text-[#86868B] ${focusRing}`;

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
      className={`${tileClass(selected)} min-h-12 text-center text-[17px] ${selected ? 'px-[19px]' : 'px-5'} text-[#1D1D1F] dark:text-[#F5F5F7]`}
    >
      {children}
    </button>
  );
}

function StepHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-[28px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
        {title}
      </h2>
      <p className="mt-2 text-[17px] text-[#6E6E73] dark:text-[#86868B]">{hint}</p>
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

      <div className="space-y-8">
        <div>
          <span className={fieldLabel} id="trade-brand-label">Brand</span>
          <div role="radiogroup" aria-labelledby="trade-brand-label" className="grid grid-cols-3 gap-3 sm:max-w-md">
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
              className={selectClass}
            >
              <option value="" disabled>Choose your model</option>
              {tradeInModels.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
            <p className="mt-3 text-sm text-[#6E6E73] dark:text-[#86868B]">
              Phone not listed?{' '}
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className={`text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}>
                Ask us on WhatsApp
              </a>
            </p>
          </div>
        )}

        {currentModel && (
          <div>
            <span className={fieldLabel} id="trade-storage-label">Storage</span>
            <div role="radiogroup" aria-labelledby="trade-storage-label" className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:max-w-xl">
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
              className={`${tileClass(selected)} text-left ${selected ? 'p-[19px]' : 'p-5'}`}
            >
              <span className="block text-[19px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{tier.title}</span>
              <ul className="mt-2 space-y-1 text-[15px] text-[#6E6E73] dark:text-[#86868B]">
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
      <StepHeading title="Which phone do you want?" hint="Prices are our current store prices." />
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row gap-8">
          <div>
            <span className={fieldLabel} id="target-condition-label">Condition</span>
            <div role="radiogroup" aria-labelledby="target-condition-label" className="grid grid-cols-2 gap-3">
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
                  {conditionLabel(value)}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <span className={fieldLabel} id="target-brand-label">Brand</span>
            <div role="radiogroup" aria-labelledby="target-brand-label" className="flex flex-wrap gap-3">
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
            className={selectClass}
          >
            <option value="" disabled>
              {targetModels.length ? 'Choose a model' : `No ${conditionLabel(targetCondition)} phones for this brand`}
            </option>
            {targetModels.map((model) => (
              <option key={model.key} value={model.key}>{model.label}</option>
            ))}
          </select>
        </div>

        {targetOptions.length > 0 && (
          <div>
            <span className={fieldLabel} id="target-option-label">Storage and version</span>
            <div role="radiogroup" aria-labelledby="target-option-label" className="grid gap-3">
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
                    className={`${tileClass(selected)} w-full flex items-center justify-between gap-4 ${selected ? 'px-[19px] py-[15px]' : 'px-5 py-4'}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{option.storage}</span>
                      {variant && <span className="block text-sm text-[#6E6E73] dark:text-[#86868B] truncate">{variant}</span>}
                    </span>
                    <span className="text-[15px] tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] shrink-0">{formatCurrency(option.price)}</span>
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
        title={savedLead ? 'Ready for your estimate.' : 'Where should we save your quote?'}
        hint={
          savedLead
            ? 'Your quote will be saved so the store can find it when you visit.'
            : "Enter your email to see your estimate. We'll keep your quote on file for when you visit."
        }
      />

      {savedLead ? (
        <p className="text-[17px] text-[#6E6E73] dark:text-[#86868B]">
          Saving to <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">{savedLead.email}</span>.{' '}
          <button type="button" onClick={forgetSavedLead} className={`text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}>
            Use a different email
          </button>
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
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
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={ids.phone} className={fieldLabel}>
              WhatsApp number <span className="font-normal text-[#6E6E73] dark:text-[#86868B]">(optional)</span>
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
              className={inputClass}
            />
          </div>
        </div>
      )}

      {leadError && (
        <p role="alert" className="mt-4 flex items-center gap-2 text-[15px] text-[#B00020] dark:text-[#FF6B81]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {leadError}
        </p>
      )}

      {!savedLead && (
        <p className="mt-6 flex gap-2 text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B] max-w-xl">
          <Lock className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.75} />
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
      value: selectedTarget
        ? `${displayModelOf(selectedTarget)}, ${selectedTarget.storage}, ${conditionLabel(selectedTarget.conditionType)}`
        : null,
      step: 'target',
    },
  ];

  const showResult = state === 'result' && result;
  const nextLabel = step === 'estimate' ? 'See my estimate' : 'Continue';
  const nextDisabled = step !== 'estimate' && !stepComplete[step];

  const pillPrimary = `inline-flex items-center justify-center gap-2 rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#7A0C2E] ${focusRing}`;
  const pillSecondary = `inline-flex items-center justify-center gap-2 rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer ${focusRing}`;

  return (
    <div ref={containerRef} id="swap-estimator-card" className="w-full scroll-mt-20">
      {showResult ? (
        /* ------------------------- RESULT ------------------------- */
        <div className="text-center">
          <p className="text-[21px] text-[#6E6E73] dark:text-[#86868B]">
            {result.isUpgrade ? 'You top up' : 'You get back'}
          </p>
          <div className="mt-2 text-[56px] md:text-[80px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
            <PriceTicker value={result.netDifference} />
          </div>
          <p className="mt-5 mx-auto max-w-[34rem] text-[17px] md:text-[19px] leading-snug text-[#1D1D1F] dark:text-[#F5F5F7]">
            {result.isUpgrade
              ? 'Your phone covers part of the price. Pay the rest when you swap in store.'
              : 'Your phone is worth more than the one you want. We pay you the difference on handover.'}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={pillPrimary}>
              Lock in this deal on WhatsApp
            </a>
            <button type="button" onClick={() => setIsShareModalOpen(true)} className={pillSecondary}>
              <Share2 className="h-4 w-4" strokeWidth={1.75} />
              Share estimate
            </button>
          </div>
          <button
            type="button"
            onClick={startOver}
            className={`mt-5 inline-flex items-center gap-1.5 text-[15px] text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Start over
          </button>

          <dl className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
            <div className="rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-7">
              <dt className="text-sm text-[#6E6E73] dark:text-[#86868B]">Your phone</dt>
              <dd className="mt-1">
                <span className="block text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{result.currentDeviceName}</span>
                <span className="block text-[15px] text-[#6E6E73] dark:text-[#86868B]">
                  {result.currentDeviceStorage}, {String(result.currentDeviceCondition).toLowerCase()} condition
                </span>
                <span className="mt-4 flex justify-between text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <span>Trade-in value</span>
                  <span className="tabular-nums font-semibold">{formatCurrency(result.estimatedTradeValue)}</span>
                </span>
              </dd>
            </div>
            <div className="rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-7">
              <dt className="text-sm text-[#6E6E73] dark:text-[#86868B]">Phone you want</dt>
              <dd className="mt-1">
                <span className="block text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{result.targetDeviceName}</span>
                <span className="block text-[15px] text-[#6E6E73] dark:text-[#86868B]">{conditionLabel(result.targetConditionType)}</span>
                <span className="mt-4 flex justify-between text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <span>Store price</span>
                  <span className="tabular-nums font-semibold">{formatCurrency(result.targetDeviceRetailPrice)}</span>
                </span>
              </dd>
            </div>
          </dl>

          <p className="mt-6 mx-auto max-w-[40rem] flex items-start justify-center gap-2 text-sm text-[#6E6E73] dark:text-[#86868B]">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            This is an estimate. We confirm the final value after a quick inspection in store. Quote ref {result.calculationId}.
          </p>
        </div>
      ) : (
        /* ------------------------- WIZARD ------------------------- */
        <div>
          {/* Progress: done steps can be revisited */}
          <div className="mb-10">
            <p className="text-sm text-[#6E6E73] dark:text-[#86868B]" aria-live="polite">
              Step {stepIndex + 1} of {STEPS.length}: <span className="text-[#1D1D1F] dark:text-[#F5F5F7]">{STEPS[stepIndex].label}</span>
            </p>
            <ol className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Swap estimate steps">
              {STEPS.map((s, i) => {
                const isDone = i < stepIndex;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => isDone && editStep(s.id)}
                      disabled={!isDone}
                      aria-current={s.id === step ? 'step' : undefined}
                      aria-label={isDone ? `Go back to ${s.label}` : s.label}
                      className={`block w-full h-1 rounded-full transition-colors disabled:cursor-default cursor-pointer ${focusRing} ${
                        i <= stepIndex ? 'bg-[#7A0C2E] dark:bg-[#FDA4AF]' : 'bg-[#E8E8ED] dark:bg-[#2C2C2E]'
                      }`}
                    />
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 lg:gap-14">
            <form
              className="min-w-0"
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
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => goTo(STEPS[stepIndex - 1].id)}
                  className={`mb-5 -ml-1 inline-flex items-center gap-1 text-[15px] text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                  Back
                </button>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} {...stepMotion}>
                  {step === 'phone' && renderPhoneStep()}
                  {step === 'condition' && renderConditionStep()}
                  {step === 'target' && renderTargetStep()}
                  {step === 'estimate' && renderEstimateStep()}
                </motion.div>
              </AnimatePresence>

              {errorMessage && step === 'estimate' && (
                <p role="alert" className="mt-5 flex items-center gap-2 text-[15px] text-[#B00020] dark:text-[#FF6B81]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </p>
              )}

              {/* Desktop: the next action sits under the step */}
              <div className="hidden sm:flex mt-10">
                <button type="submit" disabled={nextDisabled || state === 'calculating'} className={`${pillPrimary} min-w-56`}>
                  {state === 'calculating' ? 'Working it out…' : nextLabel}
                </button>
              </div>

              {/* Phones: the next action stays on screen, clear of the chat button */}
              <div className="sm:hidden sticky bottom-0 z-30 -mx-4 mt-10 px-4 pr-[84px] py-3 bg-white/90 dark:bg-black/85 backdrop-blur-xl border-t border-black/[0.08] dark:border-white/[0.12]">
                <button type="submit" disabled={nextDisabled || state === 'calculating'} className={`${pillPrimary} w-full`}>
                  {state === 'calculating' ? 'Working it out…' : nextLabel}
                </button>
              </div>
            </form>

            {/* Running summary */}
            <aside className="hidden lg:block" aria-label="Your swap so far">
              <div className="sticky top-20 rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] p-6">
                <h2 className="text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">Your swap</h2>
                <dl className="mt-4 divide-y divide-black/[0.08] dark:divide-white/[0.12]">
                  {summaryRows.map((row) => (
                    <div key={row.label} className="py-3">
                      <dt className="text-sm text-[#6E6E73] dark:text-[#86868B]">{row.label}</dt>
                      <dd className="mt-0.5 flex items-start justify-between gap-3">
                        <span className={`text-[15px] ${row.value ? 'text-[#1D1D1F] dark:text-[#F5F5F7]' : 'text-[#86868B]'}`}>
                          {row.value ?? 'Not chosen yet'}
                        </span>
                        {row.value && STEPS.findIndex((s) => s.id === row.step) < stepIndex && (
                          <button
                            type="button"
                            onClick={() => editStep(row.step)}
                            className={`shrink-0 text-sm text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}
                          >
                            Change
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                {selectedTarget && (
                  <div className="mt-3 relative aspect-[4/3] overflow-hidden rounded-2xl bg-white dark:bg-black">
                    <AppImage
                      src={imageForTarget(selectedTarget)}
                      fallbackSrc={getProductFallbackImage(undefined, selectedTarget.brand)}
                      alt={selectedTarget.name}
                      fill
                      sizes="300px"
                      className="object-cover"
                    />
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
