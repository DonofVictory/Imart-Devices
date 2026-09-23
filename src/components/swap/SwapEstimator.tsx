'use client';

import React, { useState, useId, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  ArrowDownUp,
  Wrench,
  Coins,
  Share2,
} from 'lucide-react';
import {
  BRANDS,
  DEVICE_MODELS_BY_BRAND,
  CONDITION_OPTIONS,
  TARGET_DEVICES,
  getAvailableStorageOptionsForDevice,
  findMatchingTargetDevice,
  type TargetDeviceOption,
} from '../../data/swapOptions';
import { MOCK_PRODUCTS } from '../../data/mockProducts';
import { useSwapEstimator } from '../../hooks/useSwapEstimator';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { SwapShareModal } from './SwapShareModal';
import type { ProductBrand, ProductCondition } from '../../types/product';

const SWAP_STORAGE_KEY = 'imart_swap_saved_session';

export const SwapEstimator: React.FC = () => {
  const {
    state,
    result,
    errorMessage,
    runEstimate,
    restoreResult,
    resetEstimator: baseResetEstimator,
  } = useSwapEstimator();
  const containerRef = useRef<HTMLDivElement>(null);

  // Current Device State - Default to empty placeholder state
  const [currentBrand, setCurrentBrand] = useState<ProductBrand | ''>('');
  const [currentDevice, setCurrentDevice] = useState<string>('');
  const [currentStorage, setCurrentStorage] = useState<string>('');
  const [currentCondition, setCurrentCondition] = useState<ProductCondition | ''>('');
  const [screenCondition, setScreenCondition] = useState<string>('');
  const [batteryHealth, setBatteryHealth] = useState<string>('');
  const [biometricsStatus, setBiometricsStatus] = useState<string>('');

  // Replaced parts questions
  const [screenChanged, setScreenChanged] = useState<'Yes' | 'No' | ''>('');
  const [batteryChanged, setBatteryChanged] = useState<'Yes' | 'No' | ''>('');

  // Target Device State - Default to placeholder key
  const [targetBrand, setTargetBrand] = useState<ProductBrand | 'all'>('all');
  const [selectedTargetKey, setSelectedTargetKey] = useState<string>('');

  // Local validation error message
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentBrandId = useId();
  const currentDeviceId = useId();
  const currentStorageId = useId();
  const currentConditionId = useId();
  const screenChangedId = useId();
  const batteryChangedId = useId();
  const targetBrandId = useId();
  const targetDeviceId = useId();

  const searchParams = useSearchParams();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Restore saved session after page refresh
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SWAP_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.currentBrand) setCurrentBrand(saved.currentBrand);
        if (saved.currentDevice) setCurrentDevice(saved.currentDevice);
        if (saved.currentStorage) setCurrentStorage(saved.currentStorage);
        if (saved.currentCondition) setCurrentCondition(saved.currentCondition);
        if (saved.screenCondition) setScreenCondition(saved.screenCondition);
        if (saved.batteryHealth) setBatteryHealth(saved.batteryHealth);
        if (saved.biometricsStatus) setBiometricsStatus(saved.biometricsStatus);
        if (saved.screenChanged) setScreenChanged(saved.screenChanged);
        if (saved.batteryChanged) setBatteryChanged(saved.batteryChanged);
        if (saved.targetBrand) setTargetBrand(saved.targetBrand);
        if (saved.selectedTargetKey) setSelectedTargetKey(saved.selectedTargetKey);

        if (saved.result) {
          restoreResult(saved.result);
        }
      }
    } catch (err) {
      console.warn('Unable to load saved swap session:', err);
    }
  }, []);

  // Check URL query parameters for prefilled target device (from "Swap" button on product detail)
  useEffect(() => {
    if (!searchParams) return;
    const qTargetBrand = searchParams.get('targetBrand');
    const qTargetDevice = searchParams.get('targetDevice');
    const qTargetStorage = searchParams.get('targetStorage');
    const qTargetCondition = searchParams.get('targetCondition');

    if (qTargetDevice || qTargetBrand) {
      const match = findMatchingTargetDevice(
        qTargetBrand || undefined,
        qTargetDevice || undefined,
        qTargetStorage || undefined,
        qTargetCondition || undefined
      );

      if (match) {
        setTargetBrand(match.brand);
        setSelectedTargetKey(`${match.name}___${match.conditionType}`);
      } else if (qTargetBrand && (qTargetBrand === 'Apple' || qTargetBrand === 'Samsung' || qTargetBrand === 'Google')) {
        setTargetBrand(qTargetBrand as ProductBrand);
      }

      // Scroll to estimator so user immediately notices the prefilled selection
      const timer = setTimeout(() => {
        const el = document.getElementById('swap-estimator-card') || containerRef.current;
        if (el) {
          const headerOffset = 85;
          const elementPosition = el.getBoundingClientRect().top ?? 0;
          const offsetPosition = elementPosition + window.scrollY - headerOffset;
          window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: 'smooth',
          });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  // Auto-persist inputs when modified
  useEffect(() => {
    if (state !== 'result' && (currentBrand || currentDevice || currentStorage)) {
      try {
        const raw = localStorage.getItem(SWAP_STORAGE_KEY);
        const existing = raw ? JSON.parse(raw) : {};
        localStorage.setItem(
          SWAP_STORAGE_KEY,
          JSON.stringify({
            ...existing,
            currentBrand,
            currentDevice,
            currentStorage,
            currentCondition,
            screenCondition,
            batteryHealth,
            biometricsStatus,
            screenChanged,
            batteryChanged,
            targetBrand,
            selectedTargetKey,
          })
        );
      } catch (err) {
        // ignore storage errors
      }
    }
  }, [
    currentBrand,
    currentDevice,
    currentStorage,
    currentCondition,
    screenCondition,
    batteryHealth,
    biometricsStatus,
    screenChanged,
    batteryChanged,
    targetBrand,
    selectedTargetKey,
    state,
  ]);

  // Automatically scroll the estimator into view when result is calculated
  useEffect(() => {
    if (state === 'result' && containerRef.current) {
      const timer = setTimeout(() => {
        const headerOffset = 85;
        const elementPosition = containerRef.current?.getBoundingClientRect().top ?? 0;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth',
        });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [state]);

  // Storage options based on chosen current device
  const availableStorages = currentDevice ? getAvailableStorageOptionsForDevice(currentDevice) : [];

  let selectedTarget: TargetDeviceOption | undefined = selectedTargetKey
    ? TARGET_DEVICES.find((t) => `${t.name}___${t.conditionType}` === selectedTargetKey)
    : undefined;

  if (!selectedTarget && selectedTargetKey) {
    const [tName, tCond] = selectedTargetKey.split('___');
    const mockMatch = MOCK_PRODUCTS.find((p) => p.name === tName || p.model === tName);
    if (mockMatch) {
      selectedTarget = {
        name: mockMatch.name,
        brand: mockMatch.brand,
        storage: mockMatch.storage || '128GB',
        price: typeof mockMatch.price === 'number' ? mockMatch.price : 350000,
        conditionType: (mockMatch.conditionType || tCond || 'UK Used') as any,
        series: mockMatch.model,
      };
    }
  }

  const selectedTargetImage = selectedTarget
    ? (MOCK_PRODUCTS.find((p) => {
      const pNameNorm = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const tNameNorm = selectedTarget.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return pNameNorm.includes(tNameNorm) || tNameNorm.includes(pNameNorm) || p.model.toLowerCase() === selectedTarget.name.toLowerCase();
    })?.image || '/images/Deep_Blue_iPhone_17_Pro_Max.jpg')
    : null;

  const handleBrandChange = (brand: ProductBrand) => {
    setCurrentBrand(brand);
    setCurrentDevice('');
    setCurrentStorage('');
    setValidationError(null);
  };

  const handleDeviceChange = (device: string) => {
    setCurrentDevice(device);
    setCurrentStorage('');
    setValidationError(null);
  };

  const handleTargetBrandChange = (brand: ProductBrand | 'all') => {
    setTargetBrand(brand);
    setValidationError(null);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(SWAP_STORAGE_KEY);
    } catch (err) {
      console.warn('Unable to clear swap session:', err);
    }
    setCurrentBrand('');
    setCurrentDevice('');
    setCurrentStorage('');
    setCurrentCondition('');
    setScreenCondition('');
    setBatteryHealth('');
    setBiometricsStatus('');
    setScreenChanged('');
    setBatteryChanged('');
    setTargetBrand('all');
    setSelectedTargetKey('');
    setValidationError(null);
    baseResetEstimator();
  };

  const handleCalculate = async () => {
    // Validate all required inputs
    if (!currentBrand) {
      setValidationError('Please select your current device brand.');
      return;
    }
    if (!currentDevice) {
      setValidationError('Please select your current device model.');
      return;
    }
    if (!currentStorage) {
      setValidationError('Please select the storage capacity of your device.');
      return;
    }
    if (!currentCondition) {
      setValidationError('Please select your device overall condition.');
      return;
    }
    if (!screenCondition) {
      setValidationError('Please select your screen / glass condition.');
      return;
    }
    if (!batteryHealth) {
      setValidationError('Please select your battery health condition.');
      return;
    }
    if (!biometricsStatus) {
      setValidationError('Please select your Face ID / Biometrics status.');
      return;
    }
    if (!screenChanged) {
      setValidationError('Please answer: "Has your screen been changed?" (Yes or No).');
      return;
    }
    if (!batteryChanged) {
      setValidationError('Please answer: "Has your battery been changed?" (Yes or No).');
      return;
    }
    if (!selectedTarget) {
      setValidationError('Please select your target device.');
      return;
    }

    setValidationError(null);

    const calcResult = await runEstimate({
      currentBrand,
      currentDevice,
      currentStorage,
      currentCondition,
      screenCondition,
      batteryHealth,
      biometricsStatus,
      screenChanged,
      batteryChanged,
      targetBrand: selectedTarget.brand,
      targetDevice: selectedTarget.name,
      targetStorage: selectedTarget.storage,
      targetConditionType: selectedTarget.conditionType,
    });

    if (calcResult) {
      try {
        localStorage.setItem(
          SWAP_STORAGE_KEY,
          JSON.stringify({
            currentBrand,
            currentDevice,
            currentStorage,
            currentCondition,
            screenCondition,
            batteryHealth,
            biometricsStatus,
            screenChanged,
            batteryChanged,
            targetBrand,
            selectedTargetKey,
            result: calcResult,
          })
        );
      } catch (err) {
        console.warn('Unable to persist swap session:', err);
      }
    }
  };

  const generateWhatsAppUrl = () => {
    if (!result) return '#';
    const screenInfo = result.screenChanged === 'Yes' ? '%0A🛠️ *Screen Changed:* Yes' : '%0A🛠️ *Screen Changed:* No (Original)';
    const batteryInfo = result.batteryChanged === 'Yes' ? '%0A🔋 *Battery Changed:* Yes' : '%0A🔋 *Battery Changed:* No (Original)';
    const dealType = result.isUpgrade ? 'Device Upgrade (Trade-In Top-Up)' : 'Device Downgrade (Cash Back Surplus)';
    const balanceText = result.isUpgrade ? 'Estimated Balance to Top-Up' : 'Estimated Cash Back to Me';
    const message = `Hello iMart Devices, I would like to lock in a ${dealType} Deal!%0A%0A🔄 *My Trade-In Device:* ${result.currentDeviceName} (${result.currentDeviceStorage}, ${result.currentDeviceCondition})${screenInfo}${batteryInfo}%0A🎯 *Desired Device:* ${result.targetDeviceName} (${result.targetConditionType || 'Standard'})%0A⚡ *${balanceText}:* ${formatCurrency(result.netDifference)}%0A%0APlease let me know the nearest store inspection location!`;
    return `https://wa.me/2349091735644?text=${message}`;
  };

  return (
    <div
      ref={containerRef}
      id="swap-estimator-card"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-sm scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white">
            Device Swap Estimator
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select your current phone specs, tell us about its condition, and calculate your swap estimate or cash-back payout.
          </p>
        </div>

        {state === 'result' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Start New Calculation
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {state === 'result' && result ? (
          /* RESULT VALUATION SUMMARY VIEW */
          <motion.div
            key="result-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="pt-8 space-y-8"
          >
            {/* Top Highlight Banner with Balance and Disclaimer */}
            <div
              className={`p-6 sm:p-8 rounded-xl border text-white relative overflow-hidden ${result.isUpgrade
                ? 'bg-[#7B1123] dark:bg-[#4A0812] border-[#91182B] dark:border-[#5C0D1A]'
                : 'bg-emerald-900 dark:bg-emerald-950 border-emerald-700/80 dark:border-emerald-800/80'
                }`}
            >
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    {/* Deal Category Pill */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-2 bg-white/20 text-white backdrop-blur-sm">
                      {result.isUpgrade ? (
                        <>
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Device Upgrade</span>
                        </>
                      ) : (
                        <>


                        </>
                      )}
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold font-heading text-white">
                      {result.isUpgrade ? 'Estimated Cash Balance to Top-Up' : 'Estimated Cash Back to You'}
                    </h3>
                    <div className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-2 font-heading">
                      {formatCurrency(result.netDifference)}
                    </div>
                    <p className="text-xs sm:text-sm text-white/80 mt-2 max-w-lg">
                      {result.isUpgrade
                        ? 'Your trade-in valuation has been deducted from the target device price. Complete the remaining balance upon store exchange.'
                        : 'Your trade-in valuation exceeds the target device price! You will receive this estimated cash back balance paid directly to you on handover.'}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="bg-white/10 hover:bg-white/20 text-white border-white/30 font-semibold shadow-md cursor-pointer justify-center"
                      onClick={() => setIsShareModalOpen(true)}
                      leftIcon={<Share2 className="w-5 h-5" />}
                    >
                      Share Valuation
                    </Button>

                    <a
                      href={generateWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg"
                        leftIcon={<MessageSquare className="w-5 h-5" />}
                        rightIcon={<ArrowRight className="w-5 h-5" />}
                      >
                        Lock In Deal on WhatsApp
                      </Button>
                    </a>
                  </div>
                </div>

                {/* Final Swap Valuation Disclaimer inside the Balance Card */}
                <div className="mt-6 pt-4 border-t border-white/20 flex items-center gap-2 text-xs text-white/90">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>
                    <strong className="font-semibold text-white">Disclaimer:</strong> Final swap valuation is confirmed following a quick physical check and diagnostic inspection at our store.
                  </span>
                </div>
              </div>
            </div>

            {/* Comparison Side-by-Side Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Device Box */}
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="neutral">Your Current Trade-In</Badge>
                  <Smartphone className="w-5 h-5 text-slate-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                  {result.currentDeviceName}
                </h4>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{result.currentDeviceStorage}</span>
                  <span>•</span>
                  <span>{result.currentDeviceCondition} Condition</span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Est. Value: {formatCurrency(result.estimatedTradeValue)}
                  </span>
                </div>

                {/* Replacement status badges */}
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Screen Replaced:</span>
                    <span className={`font-semibold ${result.screenChanged === 'Yes' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {result.screenChanged === 'Yes' ? 'Yes' : 'No (Original)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Battery Replaced:</span>
                    <span className={`font-semibold ${result.batteryChanged === 'Yes' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {result.batteryChanged === 'Yes' ? 'Yes' : 'No (Original)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Target Device Box */}
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-4">
                  {result.isUpgrade ? (
                    <Badge variant="rose">Target Upgrade Device</Badge>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800">
                      Target Downgrade Device
                    </span>
                  )}
                  {result.isUpgrade ? (
                    <TrendingUp className="w-5 h-5 text-rose-500" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-emerald-500" />
                  )}
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                  {result.targetDeviceName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{result.targetDeviceStorage}</span>
                  {result.targetConditionType && (
                    <>
                      <span>•</span>
                      <span>{result.targetConditionType}</span>
                    </>
                  )}
                  <span>•</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Store Price: {formatCurrency(result.targetDeviceRetailPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Trust Points */}
            <div className="p-2 rounded-lg">
              <Button variant="primary" size="sm" onClick={handleReset}>
                Recalculate
              </Button>
            </div>
          </motion.div>
        ) : (
          /* INPUT CONFIGURATION FORM VIEW */
          <motion.div
            key="input-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pt-8 space-y-10"
          >
            {/* STEP 1: CURRENT DEVICE SPECIFICATIONS */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-rose-900 text-white text-xs font-bold flex items-center justify-center">
                  1
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-heading">
                  What device are you trading in?
                </h3>
              </div>

              {/* Brand Pills */}
              <div className="mb-6">
                <label htmlFor={currentBrandId} className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
                  Select Device Brand <span className="text-rose-600">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {BRANDS.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => handleBrandChange(brand)}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${currentBrand === brand
                        ? 'bg-rose-900 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                {/* Model Selector */}
                <div>
                  <label htmlFor={currentDeviceId} className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                    Select Model <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id={currentDeviceId}
                    value={currentDevice}
                    onChange={(e) => handleDeviceChange(e.target.value)}
                    disabled={!currentBrand}
                    className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="" disabled>
                      {currentBrand ? '-- Select Device Model --' : '-- Select Brand First --'}
                    </option>
                    {currentBrand === 'Samsung' && (
                      <>
                        <optgroup label="── Galaxy S-Series (S25 - S21) ──">
                          {DEVICE_MODELS_BY_BRAND.Samsung.filter((m) =>
                            ['S25', 'S24', 'S23', 'S22', 'S21'].some((s) => m.includes(s))
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── Galaxy S-Series (S20, S10, S9, S8) ──">
                          {DEVICE_MODELS_BY_BRAND.Samsung.filter((m) =>
                            ['S20', 'S10', 'S9', 'S8'].some((s) => m.includes(s))
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── Galaxy Note Series (Note 20 & Note 10) ──">
                          {DEVICE_MODELS_BY_BRAND.Samsung.filter((m) =>
                            m.includes('Note')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                      </>
                    )}

                    {currentBrand === 'Apple' && (
                      <>
                        <optgroup label="── iPhone 18 & 17 Series ──">
                          {DEVICE_MODELS_BY_BRAND.Apple.filter((m) =>
                            m.includes('18') || m.includes('17') || m.includes('Air')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── iPhone 16 & 15 Series ──">
                          {DEVICE_MODELS_BY_BRAND.Apple.filter((m) =>
                            m.includes('16') || m.includes('15')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── iPhone 14 & 13 Series ──">
                          {DEVICE_MODELS_BY_BRAND.Apple.filter((m) =>
                            m.includes('14') || m.includes('13')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── iPhone 12, 11 & XR / SE / Older ──">
                          {DEVICE_MODELS_BY_BRAND.Apple.filter((m) =>
                            ['12', '11', 'XR', '8', '7', 'SE'].some((s) => m.includes(s))
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                      </>
                    )}

                    {currentBrand === 'Google' && (
                      <>
                        <optgroup label="── Pixel 9 & 8 Series ──">
                          {DEVICE_MODELS_BY_BRAND.Google.filter((m) =>
                            m.includes('9') || m.includes('8')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── Pixel 7 & 6 Series ──">
                          {DEVICE_MODELS_BY_BRAND.Google.filter((m) =>
                            m.includes('7') || m.includes('6')
                          ).map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </optgroup>
                      </>
                    )}

                    {currentBrand && !['Apple', 'Samsung', 'Google'].includes(currentBrand) && (
                      (DEVICE_MODELS_BY_BRAND[currentBrand] || []).map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Storage Selector */}
                <div>
                  <label htmlFor={currentStorageId} className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                    Storage Capacity <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id={currentStorageId}
                    value={currentStorage}
                    onChange={(e) => {
                      setCurrentStorage(e.target.value);
                      setValidationError(null);
                    }}
                    disabled={!currentDevice}
                    className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="" disabled>
                      {currentDevice ? '-- Select Storage Capacity --' : '-- Select Model First --'}
                    </option>
                    {availableStorages.map((storage) => (
                      <option key={storage} value={storage}>
                        {storage}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Condition Dropdown */}
              <div className="mb-6">
                <label
                  htmlFor={currentConditionId}
                  className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5"
                >
                  Current Device Overall Condition <span className="text-rose-600">*</span>
                </label>
                <select
                  id={currentConditionId}
                  value={currentCondition}
                  onChange={(e) => {
                    setCurrentCondition(e.target.value as ProductCondition);
                    setValidationError(null);
                  }}
                  className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                >
                  <option value="" disabled>
                    -- Select Overall Condition --
                  </option>
                  {CONDITION_OPTIONS.map((cond) => (
                    <option key={cond.label} value={cond.label}>
                      {cond.label} — {cond.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Detailed Specs Quick Selects */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Screen / Glass Condition <span className="text-rose-600">*</span>
                  </span>
                  <select
                    value={screenCondition}
                    onChange={(e) => {
                      setScreenCondition(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="" disabled>
                      -- Select Screen Condition --
                    </option>
                    <option value="Flawless">Flawless (No Scratches)</option>
                    <option value="Minor Scratches">Minor Hairline Scratches</option>
                    <option value="Cracked Glass">Cracked / Broken Glass</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Battery Health <span className="text-rose-600">*</span>
                  </span>
                  <select
                    value={batteryHealth}
                    onChange={(e) => {
                      setBatteryHealth(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="" disabled>
                      -- Select Battery Health --
                    </option>
                    <option value="Above 85%">Above 85% (Healthy)</option>
                    <option value="80% - 85%">80% - 85% (Moderate)</option>
                    <option value="Service Required">Below 80% / Service Required</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Face ID / Biometrics <span className="text-rose-600">*</span>
                  </span>
                  <select
                    value={biometricsStatus}
                    onChange={(e) => {
                      setBiometricsStatus(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="" disabled>
                      -- Select Biometrics Status --
                    </option>
                    <option value="Working 100%">100% Fully Working</option>
                    <option value="Not Working">Not Working / Faulty</option>
                  </select>
                </div>
              </div>

              {/* REPLACED PARTS INSPECTION SECTION */}
              <div className="p-5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50">
                <div className="flex items-center gap-2 mb-3">
                  <Wrench className="w-4 h-4 text-rose-800 dark:text-rose-400" />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Hardware Replacement Verification
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Screen Changed Question */}
                  <div>
                    <label
                      htmlFor={screenChangedId}
                      className="text-xs font-semibold text-slate-800 dark:text-slate-200 block mb-1.5"
                    >
                      Has your screen been changed? <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id={screenChangedId}
                      value={screenChanged}
                      onChange={(e) => {
                        setScreenChanged(e.target.value as 'Yes' | 'No');
                        setValidationError(null);
                      }}
                      className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                    >
                      <option value="" disabled>
                        -- Select (Yes / No) --
                      </option>
                      <option value="No">No (Original Factory Screen)</option>
                      <option value="Yes">Yes (Screen Changed / Replaced)</option>
                    </select>
                  </div>

                  {/* Battery Changed Question */}
                  <div>
                    <label
                      htmlFor={batteryChangedId}
                      className="text-xs font-semibold text-slate-800 dark:text-slate-200 block mb-1.5"
                    >
                      Has your battery been changed? <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id={batteryChangedId}
                      value={batteryChanged}
                      onChange={(e) => {
                        setBatteryChanged(e.target.value as 'Yes' | 'No');
                        setValidationError(null);
                      }}
                      className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                    >
                      <option value="" disabled>
                        -- Select (Yes / No) --
                      </option>
                      <option value="No">No (Original Factory Battery)</option>
                      <option value="Yes">Yes (Battery Changed / Replaced)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* STEP 2: TARGET DREAM UPGRADE DEVICE */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-rose-900 text-white text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-heading">
                  Select your target upgrade device
                </h3>
              </div>

              {/* Target Brand Selection Tabs */}
              <div className="mb-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
                  Select Device Brand
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'Apple', 'Samsung', 'Google'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => handleTargetBrandChange(b)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${targetBrand === b
                        ? 'bg-rose-900 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                    >
                      {b === 'all' ? 'All Brands' : b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Responsive Grid: Select Field Column + Target Device Image Column */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-8 flex flex-col justify-between">
                  <div>
                    <label
                      htmlFor={targetDeviceId}
                      className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5"
                    >
                      Choose Upgrade Phone <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id={targetDeviceId}
                      value={selectedTargetKey}
                      onChange={(e) => {
                        setSelectedTargetKey(e.target.value);
                        setValidationError(null);
                      }}
                      className="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                    >
                      <option value="" disabled>
                        {targetBrand === 'all' ? '-- Select Target Upgrade Device --' : `-- Select ${targetBrand} Device --`}
                      </option>

                      {/* When ALL is selected, show organized optgroups */}
                      {targetBrand === 'all' && (
                        <>
                          <optgroup label="── Brand New Apple iPhones & iPads ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'Brand New').map((t, idx) => (
                              <option key={`bn-apple-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used iPhones ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'UK Used').map((t, idx) => (
                              <option key={`uk-apple-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used Samsung Galaxy (S & Note Series) ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Samsung').map((t, idx) => (
                              <option key={`uk-samsung-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used Google Pixel ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Google').map((t, idx) => (
                              <option key={`pixel-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}

                      {/* Filtered Samsung Brand View */}
                      {targetBrand === 'Samsung' && (
                        <>
                          <optgroup label="── UK Used Galaxy S-Series (S25 - S21) ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Samsung' && ['S25', 'S24', 'S23', 'S22', 'S21'].some((s) => t.name.includes(s))).map((t, idx) => (
                              <option key={`uk-sam-s-top-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used Galaxy S-Series (S20, S10, S9, S8) ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Samsung' && ['S20', 'S10', 'S9', 'S8'].some((s) => t.name.includes(s))).map((t, idx) => (
                              <option key={`uk-sam-s-mid-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used Galaxy Note Series (Note 20 & Note 10) ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Samsung' && t.name.includes('Note')).map((t, idx) => (
                              <option key={`uk-sam-note-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}

                      {/* Filtered Apple Brand View */}
                      {targetBrand === 'Apple' && (
                        <>
                          <optgroup label="── Brand New Apple iPhones & iPads ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'Brand New').map((t, idx) => (
                              <option key={`bn-app-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used iPhone 17, 16 & Air Series ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'UK Used' && ['17', '16', 'Air'].some((s) => t.name.includes(s))).map((t, idx) => (
                              <option key={`uk-app-17-16-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used iPhone 15 & 14 Series ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'UK Used' && ['15', '14'].some((s) => t.name.includes(s))).map((t, idx) => (
                              <option key={`uk-app-15-14-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── UK Used iPhone 13, 12, 11 & XR / Older ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Apple' && t.conditionType === 'UK Used' && ['13', '12', '11', 'XR', '8', '7'].some((s) => t.name.includes(s))).map((t, idx) => (
                              <option key={`uk-app-13-older-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}

                      {/* Filtered Google Brand View */}
                      {targetBrand === 'Google' && (
                        <>
                          <optgroup label="── Google Pixel 9 Series (Pro XL, Pro, 9) ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Google' && t.name.includes('Pixel 9')).map((t, idx) => (
                              <option key={`pixel-9-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="── Google Pixel 8, 7 & 6 Series ──">
                            {TARGET_DEVICES.filter((t) => t.brand === 'Google' && !t.name.includes('Pixel 9')).map((t, idx) => (
                              <option key={`pixel-older-${idx}`} value={`${t.name}___${t.conditionType}`}>
                                {t.name} ({t.conditionType})
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                {/* Target Device Image Column */}
                <div className="md:col-span-4">
                  <div className="w-full h-44 sm:h-48 rounded-xl bg-gradient-to-b from-slate-100 to-slate-50 dark:from-slate-800/80 dark:to-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 p-3 flex flex-col items-center justify-center relative overflow-hidden group">
                    {selectedTarget && selectedTargetImage ? (
                      <>
                        <div className="absolute top-2 left-2 z-10">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-900/90 text-rose-900 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/60">
                            {selectedTarget.conditionType}
                          </span>
                        </div>
                        <img
                          src={selectedTargetImage}
                          alt={selectedTarget.name}
                          className="max-h-32 sm:max-h-36 max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mt-1 truncate max-w-full px-2 text-center">
                          {selectedTarget.name}
                        </span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-4 text-slate-400 dark:text-slate-500">
                        <Smartphone className="w-10 h-10 mb-2 stroke-1 text-slate-300 dark:text-slate-600" />
                        <span className="text-xs font-normal">
                          Select an upgrade phone to preview device image
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message (Validation or Server) */}
            {(validationError || errorMessage) && (
              <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError || errorMessage}</span>
              </div>
            )}

            {/* CALCULATE ESTIMATE BUTTON */}
            <div className="pt-2">
              <Button
                variant="gradient"
                size="lg"
                className="w-full py-4 text-base font-bold"
                onClick={handleCalculate}
                isLoading={state === 'calculating'}
                leftIcon={<ArrowDownUp className="w-5 h-5" />}
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Calculate Instant Swap Valuation
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SwapShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        result={result}
      />
    </div>
  );
};

