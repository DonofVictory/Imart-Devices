import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Smartphone,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  MessageSquare,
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

  const whatsappMessage = result
    ? encodeURIComponent(
        `Hello Imart Devices! 👋\n\nI just ran a device swap estimate on your website.\n\n` +
          `📌 Reference ID: ${result.calculationId}\n` +
          `📱 Current Device: ${result.currentDeviceName} (${result.currentDeviceStorage}) - Condition: ${result.currentDeviceCondition}\n` +
          `✨ Target Device: ${result.targetDeviceName} (${result.targetDeviceStorage}) - ${result.targetConditionType || 'Standard'}\n` +
          `💰 Estimated Balance: ${formatCurrency(result.netDifference)}\n\n` +
          `I would like to complete this swap or make further inquiries.`
      )
    : "";

  const whatsappUrl1 = `https://wa.me/2348136344061?text=${whatsappMessage}`;
  const whatsappUrl2 = `https://wa.me/2349091735644?text=${whatsappMessage}`;

  return (
    <section id="swap" className="py-8 sm:py-12 md:py-16 relative">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-14">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 dark:text-white font-heading tracking-tight">
            Device Swap Estimator
          </h2>
          <p className="text-xs sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-normal">
            Select your current device and your target phone to preview your
            estimated trade-in balance instantly.
          </p>
        </div>

        {/* Main Grid: Form vs Result Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Estimator Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-8 border border-purple-100 dark:border-purple-900/60 shadow-xl shadow-purple-500/5">
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6 sm:space-y-8">
              {/* SECTION 1: CURRENT DEVICE */}
              <div>
                <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 sm:gap-3 pb-3 border-b border-purple-100 dark:border-purple-900/60 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-semibold font-heading text-sm shrink-0">
                    1
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white font-heading">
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
                <div className="mt-5 p-3.5 sm:p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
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
                          label="FaceID / TouchID"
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
                <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 sm:gap-3 pb-3 border-b border-purple-100 dark:border-purple-900/60 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-semibold font-heading text-sm shrink-0">
                    2
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white font-heading">
                      Which device do you want to upgrade to?
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Select your target phone from our verified Computer
                      Village stock.
                    </p>
                  </div>
                </div>

                {/* Target Condition Filter Switcher */}
                <div className="mb-4 text-center sm:text-left">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 font-heading">
                    Target Phone Condition Preference
                  </label>
                  <Controller
                    name="targetConditionType"
                    control={control}
                    render={({ field }) => (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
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
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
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
                          const filtered = TARGET_DEVICES.filter(
                            (t) =>
                              t.brand === brand &&
                              t.conditionType === selectedTargetCondition
                          );
                          if (filtered.length > 0) {
                            setValue("targetDevice", filtered[0].name);
                          }
                        }}
                      />
                    )}
                  />

                  {/* Target Device Dropdown */}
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

              {/* Submit Action */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full justify-center text-base shadow-lg shadow-purple-500/25"
                  disabled={state === "calculating"}
                >
                  {state === "calculating" ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Calculating Valuation...
                    </span>
                  ) : (
                    "Calculate Swap Balance"
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Right Column: Interactive State Display */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 w-full">
            {/* Idle Placeholder */}
            {(state === "initial" || state === "selecting") && (
              <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 border border-purple-900/60 shadow-xl text-center flex flex-col items-center justify-center min-h-[360px] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-3xl" />
                <div className="w-16 h-16 rounded-2xl bg-purple-950/80 border border-purple-800/80 flex items-center justify-center mb-4 text-purple-400 shadow-inner">
                  <Smartphone className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold font-heading text-white mb-2">
                  Ready to Calculate
                </h3>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed font-normal">
                  Fill in your phone specifications on the left and click{" "}
                  <strong className="text-purple-300">
                    "Calculate Swap Balance"
                  </strong>{" "}
                  to reveal your balance instantly.
                </p>
              </div>
            )}

            {/* Calculating Loading Skeleton */}
            {state === "calculating" && (
              <div className="rounded-3xl bg-slate-900 text-white p-8 border border-purple-500/30 shadow-2xl text-center flex flex-col items-center justify-center min-h-[360px] space-y-4">
                <RefreshCw className="w-10 h-10 text-purple-400 animate-spin" />
                <div>
                  <h4 className="text-lg font-semibold font-heading text-white">
                    Estimating Trade Value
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
                  className="rounded-3xl bg-slate-900 text-white p-6 sm:p-7 border border-purple-500/40 shadow-2xl space-y-6 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-purple-400 block font-heading">
                        Estimated Swap Result
                      </span>
                      <h3 className="text-xl font-semibold font-heading text-white">
                        Your Balance Quote
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-2.5 py-1 rounded-md border border-purple-800">
                      {result.calculationId}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-tr from-purple-900 via-purple-800 to-indigo-900 border border-purple-400/30 text-center space-y-3 shadow-xl">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-200 block font-heading">
                      {result.isUpgrade
                        ? "Estimated Balance to Pay"
                        : "Estimated Cash Back to Receive"}
                    </span>
                    <div className="flex items-center justify-center gap-2 text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
                      {result.isUpgrade ? (
                        <ArrowUpRight className="w-8 h-8 text-emerald-400 shrink-0" />
                      ) : (
                        <ArrowDownRight className="w-8 h-8 text-amber-400 shrink-0" />
                      )}
                      <span>{formatCurrency(result.netDifference)}</span>
                    </div>
                  </div>

                  <Button
                    variant="gradient"
                    size="lg"
                    className="w-full justify-center shadow-lg shadow-purple-600/30"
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

      {/* Continuation Modal with WhatsApp Redirect */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Complete Your Swap on WhatsApp"
      >
        <div className="space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-800">
            <MessageSquare className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block font-heading mb-1">
              Estimate Ref: {result?.calculationId}
            </span>
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
              Connect with Our Team on WhatsApp
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Your swap details and pre-calculated balance (<strong>{result ? formatCurrency(result.netDifference) : ''}</strong>) are ready! Click below to send your estimate directly to our Computer Village store team on WhatsApp.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <a
              href={whatsappUrl1}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Complete Swap on WhatsApp (Line 1)</span>
            </a>

            <a
              href={whatsappUrl2}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Complete Swap on WhatsApp (Line 2)</span>
            </a>

            <button
              onClick={() => setIsSuccessModalOpen(false)}
              className="w-full py-2.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium cursor-pointer transition-colors"
            >
              Close & Keep Reference
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
};
