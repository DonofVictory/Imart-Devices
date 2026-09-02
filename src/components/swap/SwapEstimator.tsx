import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
} from "lucide-react";
import { swapSchema } from "../../utils/validationSchemas";
import type { SwapFormData } from "../../utils/validationSchemas";
import {
  BRANDS,
  CONDITION_OPTIONS,
  DEVICE_MODELS_BY_BRAND,
  TARGET_DEVICES,
  getAvailableStorageOptionsForDevice,
} from "../../data/swapOptions";
import { useSwapEstimator } from "../../hooks/useSwapEstimator";
import { formatCurrency } from "../../utils/currencyFormatter";
import { Button } from "../common/Button";
import { Select } from "../common/Select";
import type { ProductBrand } from "../../types/product";
import { Modal } from "../common/Modal";

export const SwapEstimator: React.FC = () => {
  const { state, result, errorMessage, runEstimate, resetEstimator } =
    useSwapEstimator();
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SwapFormData>({
    resolver: zodResolver(swapSchema),
    mode: "onBlur",
    defaultValues: {
      currentBrand: "Apple",
      currentDevice: "iPhone 13 Standard",
      currentStorage: "128GB",
      currentCondition: "Good",
      screenCondition: "Flawless",
      batteryHealth: "Above 85%",
      biometricsStatus: "Working 100%",
      targetBrand: "Apple",
      targetDevice: "iPhone 15 Pro",
      targetStorage: "128GB",
      targetConditionType: "Brand New",
    },
  });

  const selectedCurrentBrand = watch("currentBrand");
  const selectedCurrentDevice = watch("currentDevice");
  const selectedCurrentStorage = watch("currentStorage");
  const selectedTargetBrand = watch("targetBrand");
  const selectedTargetCondition = watch("targetConditionType") || "Brand New";

  const availableStorageOptions = getAvailableStorageOptionsForDevice(selectedCurrentDevice);

  // Automatically update selected currentStorage if invalid for selected currentDevice
  React.useEffect(() => {
    if (availableStorageOptions.length > 0 && !availableStorageOptions.includes(selectedCurrentStorage)) {
      setValue("currentStorage", availableStorageOptions[0]);
    }
  }, [selectedCurrentDevice, availableStorageOptions, selectedCurrentStorage, setValue]);

  const currentDeviceOptions = (
    DEVICE_MODELS_BY_BRAND[selectedCurrentBrand as ProductBrand] || []
  ).map((d) => ({
    label: d,
    value: d,
  }));

  const targetDeviceOptions = TARGET_DEVICES.filter(
    (t) =>
      (selectedTargetBrand === "Other" || t.brand === selectedTargetBrand) &&
      t.conditionType === selectedTargetCondition
  ).map((t) => ({
    label: `${t.name} (${t.storage}) - ${formatCurrency(t.price)} (${t.conditionType})`,
    value: t.name,
  }));

  const onSubmitForm = (data: SwapFormData) => {
    runEstimate(data);
  };

  return (
    <section id="swap" className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
            Device Swap Estimator
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-normal">
            Select your current device and your target phone to preview your
            estimated trade-in balance instantly.
          </p>
        </div>

        {/* Main Grid: Form vs Result Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Estimator Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/60 shadow-xl shadow-purple-500/5">
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-8">
              {/* SECTION 1: CURRENT DEVICE */}
              <div>
                <div className="flex items-center gap-3 pb-3 border-b border-purple-100 dark:border-purple-900/60 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-semibold font-heading text-sm">
                    1
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
                      What device are you swapping?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Provide details about your current smartphone.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  {/* Current Brand */}
                  <Controller
                    name="currentBrand"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Brand"
                        options={BRANDS.map((b) => ({ label: b, value: b }))}
                        error={errors.currentBrand?.message}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          const brand = e.target.value as ProductBrand;
                          const models = DEVICE_MODELS_BY_BRAND[brand];
                          if (models && models.length > 0) {
                            setValue("currentDevice", models[0]);
                          }
                        }}
                      />
                    )}
                  />

                  {/* Current Device Model */}
                  <Controller
                    name="currentDevice"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Device Model"
                        options={currentDeviceOptions}
                        error={errors.currentDevice?.message}
                        {...field}
                      />
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Current Storage */}
                  <Controller
                    name="currentStorage"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Storage Capacity"
                        options={availableStorageOptions.map((s) => ({
                          label: s,
                          value: s,
                        }))}
                        error={errors.currentStorage?.message}
                        {...field}
                      />
                    )}
                  />

                  {/* Current Condition */}
                  <Controller
                    name="currentCondition"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="General Condition"
                        options={CONDITION_OPTIONS.map((c) => ({
                          label: `${c.label}`,
                          value: c.label,
                        }))}
                        error={errors.currentCondition?.message}
                        {...field}
                      />
                    )}
                  />
                </div>

                {/* Additional Device Diagnostics Placeholders */}
                <div className="mt-5 p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
                  <span className="text-xs font-bold text-purple-900 dark:text-purple-300 block mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    Additional Condition Questions
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Controller
                      name="screenCondition"
                      control={control}
                      render={({ field }) => (
                        <Select
                          label="Screen Glass"
                          options={[
                            { label: "Flawless", value: "Flawless" },
                            {
                              label: "Micro Scratches",
                              value: "Micro Scratches",
                            },
                            { label: "Cracked Glass", value: "Cracked Glass" },
                          ]}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name="batteryHealth"
                      control={control}
                      render={({ field }) => (
                        <Select
                          label="Battery Health"
                          options={[
                            { label: "Above 85%", value: "Above 85%" },
                            { label: "Below 85%", value: "Below 85%" },
                            {
                              label: "Service Required",
                              value: "Service Required",
                            },
                          ]}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name="biometricsStatus"
                      control={control}
                      render={({ field }) => (
                        <Select
                          label="Face ID / Sensors"
                          options={[
                            { label: "Working 100%", value: "Working 100%" },
                            { label: "Not Working", value: "Not Working" },
                          ]}
                          {...field}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: TARGET DEVICE */}
              <div>
                <div className="flex items-center gap-3 pb-3 border-b border-purple-100 dark:border-purple-900/60 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold font-heading text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                      What device do you want instead?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Choose your dream phone (Supports both Upgrade and
                      Downgrade).
                    </p>
                  </div>
                </div>

                {/* Target Phone Condition Preference Toggle */}
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Target Phone Condition Preference
                  </label>
                  <Controller
                    name="targetConditionType"
                    control={control}
                    render={({ field }) => (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange("Brand New");
                            const newTargets = TARGET_DEVICES.filter(
                              (t) =>
                                (selectedTargetBrand === "Other" || t.brand === selectedTargetBrand) &&
                                t.conditionType === "Brand New"
                            );
                            if (newTargets.length > 0) {
                              setValue("targetDevice", newTargets[0].name);
                            }
                          }}
                          className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            (field.value || "Brand New") === "Brand New"
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
                              : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-purple-100 dark:border-purple-900/60 hover:border-purple-300"
                          }`}
                        >
                          <span>✨ Brand New (Sealed Box)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            field.onChange("UK Used");
                            const ukTargets = TARGET_DEVICES.filter(
                              (t) =>
                                (selectedTargetBrand === "Other" || t.brand === selectedTargetBrand) &&
                                t.conditionType === "UK Used"
                            );
                            if (ukTargets.length > 0) {
                              setValue("targetDevice", ukTargets[0].name);
                            }
                          }}
                          className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            field.value === "UK Used"
                              ? "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20"
                              : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-purple-100 dark:border-purple-900/60 hover:border-purple-300"
                          }`}
                        >
                          <span>🛡️ UK Used (Grade A+)</span>
                        </button>
                      </div>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Target Brand */}
                  <Controller
                    name="targetBrand"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Target Brand"
                        options={["Apple", "Samsung"].map((b) => ({
                          label: b,
                          value: b,
                        }))}
                        error={errors.targetBrand?.message}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          const brand = e.target.value as ProductBrand;
                          const targets = TARGET_DEVICES.filter(
                            (t) => t.brand === brand && t.conditionType === selectedTargetCondition
                          );
                          if (targets.length > 0) {
                            setValue("targetDevice", targets[0].name);
                          }
                        }}
                      />
                    )}
                  />

                  {/* Target Device */}
                  <div className="sm:col-span-2">
                    <Controller
                      name="targetDevice"
                      control={control}
                      render={({ field }) => (
                        <Select
                          label="Target Model & Retail Price"
                          options={targetDeviceOptions}
                          error={errors.targetDevice?.message}
                          {...field}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <Button
                type="submit"
                variant="gradient"
                size="lg"
                className="w-full justify-center text-base"
                isLoading={state === "calculating"}
                leftIcon={<RefreshCw className="w-5 h-5" />}
              >
                Calculate Swap Valuation
              </Button>
            </form>
          </div>

          {/* Right Column: Estimate Result Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-28">
              {/* Initial State Card */}
              {state === "initial" && (
                <div className="rounded-3xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 p-8 text-center flex flex-col items-center gap-4 shadow-md">
                  <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-md">
                    <Smartphone className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                      Ready for Your Estimate
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                      Fill out your current phone details on the left and hit
                      "Calculate Swap Valuation" to see your trade estimate.
                    </p>
                  </div>
                </div>
              )}

              {/* Loading Calculation State */}
              {state === "calculating" && (
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/60 p-10 text-center flex flex-col items-center gap-4 shadow-xl">
                  <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center animate-spin">
                    <RefreshCw className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                      Calculating your estimate...
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Analyzing device model market data and condition
                      multipliers...
                    </p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {state === "error" && (
                <div className="rounded-3xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 p-8 text-center flex flex-col items-center gap-3">
                  <AlertCircle className="w-12 h-12 text-red-500" />
                  <h4 className="text-base font-bold text-red-900 dark:text-red-200 font-heading">
                    Calculation Error
                  </h4>
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errorMessage}
                  </p>
                  <Button variant="outline" size="sm" onClick={resetEstimator}>
                    Try Again
                  </Button>
                </div>
              )}

              {/* Estimate Result Display */}
              <AnimatePresence>
                {state === "result" && result && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-3xl bg-slate-900 text-white p-7 border border-purple-500/40 shadow-2xl space-y-6 relative overflow-hidden"
                  >
                    {/* Background Decorative Ambient */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

                    {/* Result Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-purple-400 block font-heading">
                          Estimated Swap Breakdown
                        </span>
                        <h3 className="text-xl font-semibold font-heading text-white">
                          Your Swap Result
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-2.5 py-1 rounded-md border border-purple-800">
                        {result.calculationId}
                      </span>
                    </div>

                    {/* Current Device Valuation Box */}
                    <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        Your Trade-In Device
                      </span>
                      <div className="flex justify-between items-baseline">
                        <h4 className="text-sm font-semibold text-white font-heading">
                          {result.currentDeviceName} (
                          {result.currentDeviceStorage})
                        </h4>
                        <span className="text-xs font-semibold text-emerald-400">
                          {result.currentDeviceCondition}
                        </span>
                      </div>
                      <div className="pt-2 flex justify-between items-center text-xs border-t border-slate-700/50 mt-2">
                        <span className="text-slate-400">
                          Estimated Trade Value:
                        </span>
                        <span className="text-base font-semibold text-emerald-400 font-heading">
                          {formatCurrency(result.estimatedTradeValue)}
                        </span>
                      </div>
                    </div>

                    {/* Target Device Box */}
                    <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-1">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        Target Device
                      </span>
                      <div className="flex justify-between items-baseline">
                        <h4 className="text-sm font-semibold text-white font-heading">
                          {result.targetDeviceName}
                        </h4>
                        <span className="text-xs font-semibold text-purple-300 font-heading">
                          {formatCurrency(result.targetDeviceRetailPrice)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs mt-1.5 pt-1.5 border-t border-slate-700/40">
                        <span className="text-slate-400 text-[11px]">Selected Condition:</span>
                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${
                            result.targetConditionType === 'Brand New'
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                              : 'bg-purple-950/80 text-purple-300 border border-purple-800/60'
                          }`}
                        >
                          {result.targetConditionType || 'Brand New'}
                        </span>
                      </div>
                    </div>

                    {/* Net Balance Highlight Box */}
                    <div className="p-5 rounded-2xl bg-gradient-to-tr from-purple-900 via-purple-800 to-indigo-900 border border-purple-400/30 text-center space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-purple-200 block">
                        {result.isUpgrade
                          ? "Estimated Balance to Pay"
                          : "Estimated Cash Back to Receive"}
                      </span>
                      <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-semibold text-white font-heading">
                        {result.isUpgrade ? (
                          <ArrowUpRight className="w-7 h-7 text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="w-7 h-7 text-amber-400" />
                        )}
                        <span>{formatCurrency(result.netDifference)}</span>
                      </div>
                      <p className="text-[11px] text-purple-200 font-normal">
                        {result.isUpgrade
                          ? "You only pay the difference to lock in your upgrade."
                          : "You receive this estimated cash refund when swapping to a lower device."}
                      </p>
                    </div>

                    {/* Disclaimer */}
                    <div className="p-3 rounded-xl bg-slate-800/90 border border-amber-500/30 text-slate-300 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-[11px] leading-snug font-normal text-slate-300">
                        <strong className="text-amber-400 font-medium">Disclaimer:</strong> The result you see here is just an estimation, the balance could be higher or lower.
                      </p>
                    </div>

                    {/* Action Button */}
                    <Button
                      variant="gradient"
                      size="lg"
                      className="w-full justify-center"
                      onClick={() => setIsSuccessModalOpen(true)}
                    >
                      Continue with Swap
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Continuation Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Lock In Your Swap Estimate"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white font-heading">
              Estimate Captured!
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Your estimate reference{" "}
              <span className="font-mono text-purple-600 dark:text-purple-400 font-bold">
                {result?.calculationId}
              </span>{" "}
              has been locked in. Our Computer Village representative will guide
              you through device inspection.
            </p>
          </div>
          <div className="pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full justify-center"
              onClick={() => setIsSuccessModalOpen(false)}
            >
              Close & Save Reference
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
};
