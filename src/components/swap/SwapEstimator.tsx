import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  ArrowDownUp,
} from 'lucide-react';
import {
  BRANDS,
  DEVICE_MODELS_BY_BRAND,
  CONDITION_OPTIONS,
  TARGET_DEVICES,
  getAvailableStorageOptionsForDevice,
  type TargetDeviceOption,
} from '../../data/swapOptions';
import { useSwapEstimator } from '../../hooks/useSwapEstimator';
import { formatCurrency } from '../../utils/currencyFormatter';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import type { ProductBrand, ProductCondition } from '../../types/product';

export const SwapEstimator: React.FC = () => {
  const { state, result, errorMessage, runEstimate, resetEstimator } = useSwapEstimator();

  // Current Device State
  const [currentBrand, setCurrentBrand] = useState<ProductBrand>('Apple');
  const [currentDevice, setCurrentDevice] = useState<string>(
    DEVICE_MODELS_BY_BRAND['Apple'][12] || 'iPhone 14 Pro Max'
  );
  const [currentStorage, setCurrentStorage] = useState<string>('128GB');
  const [currentCondition, setCurrentCondition] = useState<ProductCondition>('Good');
  const [screenCondition, setScreenCondition] = useState<string>('Flawless');
  const [batteryHealth, setBatteryHealth] = useState<string>('Above 85%');
  const [biometricsStatus, setBiometricsStatus] = useState<string>('Working 100%');

  // Target Device State
  const [selectedTargetIndex, setSelectedTargetIndex] = useState<number>(0);

  const currentDeviceId = useId();
  const currentStorageId = useId();
  const currentConditionId = useId();
  const targetDeviceId = useId();

  // Storage options based on chosen current device
  const availableStorages = getAvailableStorageOptionsForDevice(currentDevice);

  const selectedTarget: TargetDeviceOption =
    TARGET_DEVICES[selectedTargetIndex] || TARGET_DEVICES[0];

  const handleBrandChange = (brand: ProductBrand) => {
    setCurrentBrand(brand);
    const availableModels = DEVICE_MODELS_BY_BRAND[brand] || [];
    const firstModel = availableModels[0] || '';
    setCurrentDevice(firstModel);
    const storages = getAvailableStorageOptionsForDevice(firstModel);
    setCurrentStorage(storages[0] || '128GB');
  };

  const handleDeviceChange = (device: string) => {
    setCurrentDevice(device);
    const storages = getAvailableStorageOptionsForDevice(device);
    if (!storages.includes(currentStorage)) {
      setCurrentStorage(storages[0] || '128GB');
    }
  };

  const handleCalculate = () => {
    if (!currentDevice || !selectedTarget) return;

    runEstimate({
      currentBrand,
      currentDevice,
      currentStorage,
      currentCondition,
      screenCondition,
      batteryHealth,
      biometricsStatus,
      targetBrand: selectedTarget.brand,
      targetDevice: selectedTarget.name,
      targetStorage: selectedTarget.storage,
      targetConditionType: selectedTarget.conditionType,
    });
  };

  const generateWhatsAppUrl = () => {
    if (!result) return '#';
    const message = `Hello iMart Devices, I would like to lock in a Swap Trade-In Deal!%0A%0A🔄 *My Device:* ${result.currentDeviceName} (${result.currentDeviceStorage}, ${result.currentDeviceCondition})%0A🎯 *Desired Device:* ${result.targetDeviceName}%0A⚡ *${result.isUpgrade ? 'Estimated Balance to Top-Up' : 'Estimated Cash Back to Me'}:* ${formatCurrency(result.netDifference)}%0A%0APlease let me know the nearest inspection store location!`;
    return `https://wa.me/2349091735644?text=${message}`;
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white">
            Device Swap Estimator
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Fill in your current phone details and pick your dream upgrade.
          </p>
        </div>

        {state === 'result' && (
          <Button
            variant="outline"
            size="sm"
            onClick={resetEstimator}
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
            {/* Top Highlight Banner */}
            <div className="p-6 sm:p-8 rounded-2xl border text-white relative overflow-hidden shadow-xl bg-[#7B1123] dark:bg-[#4A0812] border-[#91182B] dark:border-[#5C0D1A]">
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-white mt-1">
                    {result.isUpgrade ? 'Estimated Cash Balance to Top-Up' : 'Estimated Cash Back to You'}
                  </h3>
                  <div className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-2 font-heading">
                    {formatCurrency(result.netDifference)}
                  </div>
                </div>

                <div className="shrink-0">
                  <a
                    href={generateWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="primary"
                      size="lg"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-950/40"
                      leftIcon={<MessageSquare className="w-5 h-5" />}
                      rightIcon={<ArrowRight className="w-5 h-5" />}
                    >
                      Lock In Deal on WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
            </div>

            {/* Comparison Side-by-Side Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Device Box */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="neutral">Your Current Trade-In</Badge>
                  <Smartphone className="w-5 h-5 text-slate-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                  {result.currentDeviceName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{result.currentDeviceStorage}</span>
                  <span>•</span>
                  <span>{result.currentDeviceCondition} Condition</span>
                </div>
              </div>

              {/* Target Device Box */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="rose">Target Upgrade Device</Badge>
                  <TrendingUp className="w-5 h-5 text-rose-500" />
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
                </div>
              </div>
            </div>

            {/* Trust Points */}
            <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rose-800 dark:text-rose-400 shrink-0" />
                <span>Final swap valuation is confirmed following a quick physical check and diagnostic inspection at our store.</span>
              </div>
              <Button variant="ghost" size="sm" onClick={resetEstimator}>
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
              <div className="flex flex-wrap gap-2 mb-6">
                {BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => handleBrandChange(brand)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${currentBrand === brand
                      ? 'bg-rose-900 text-white shadow-md shadow-rose-950/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                {/* Model Selector */}
                <div>
                  <label htmlFor={currentDeviceId} className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                    Select Model
                  </label>
                  <select
                    id={currentDeviceId}
                    value={currentDevice}
                    onChange={(e) => handleDeviceChange(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                  >
                    {(DEVICE_MODELS_BY_BRAND[currentBrand] || []).map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Storage Selector */}
                <div>
                  <label htmlFor={currentStorageId} className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                    Storage Capacity
                  </label>
                  <select
                    id={currentStorageId}
                    value={currentStorage}
                    onChange={(e) => setCurrentStorage(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                  >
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
                  Current Device Overall Condition
                </label>
                <select
                  id={currentConditionId}
                  value={currentCondition}
                  onChange={(e) => setCurrentCondition(e.target.value as ProductCondition)}
                  className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                >
                  {CONDITION_OPTIONS.map((cond) => (
                    <option key={cond.label} value={cond.label}>
                      {cond.label} — {cond.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Detailed Specs Accordion / Quick Selects */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Screen / Glass
                  </span>
                  <select
                    value={screenCondition}
                    onChange={(e) => setScreenCondition(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Flawless">Flawless (No Scratches)</option>
                    <option value="Minor Scratches">Minor Hairline Scratches</option>
                    <option value="Cracked Glass">Cracked / Broken Glass</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Battery Health
                  </span>
                  <select
                    value={batteryHealth}
                    onChange={(e) => setBatteryHealth(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Above 85%">Above 85% (Healthy)</option>
                    <option value="80% - 85%">80% - 85% (Moderate)</option>
                    <option value="Service Required">Below 80% / Service Required</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Face ID / Biometrics
                  </span>
                  <select
                    value={biometricsStatus}
                    onChange={(e) => setBiometricsStatus(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs px-3 py-2 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Working 100%">100% Fully Working</option>
                    <option value="Not Working">Not Working / Faulty</option>
                  </select>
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
                  Select your target device
                </h3>
              </div>

              <div>
                <label
                  htmlFor={targetDeviceId}
                  className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5"
                >
                  Choose Upgrade Phone
                </label>
                <select
                  id={targetDeviceId}
                  value={selectedTargetIndex}
                  onChange={(e) => setSelectedTargetIndex(Number(e.target.value))}
                  className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
                >
                  {TARGET_DEVICES.map((target, idx) => (
                    <option key={`${target.name}-${target.conditionType}-${idx}`} value={idx}>
                      {target.name} ({target.conditionType})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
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
    </div>
  );
};
