import { useState } from 'react';
import { calculateSwapEstimate, SwapPriceNotFoundError } from '../services/productService';
import { trackEvent } from '../lib/analytics';
import type { SwapEstimateInput, SwapEstimateResult } from '../types/product';

export type EstimatorState = 'initial' | 'selecting' | 'calculating' | 'result' | 'error';

export function useSwapEstimator() {
  const [state, setState] = useState<EstimatorState>('initial');
  const [result, setResult] = useState<SwapEstimateResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runEstimate = async (input: SwapEstimateInput): Promise<SwapEstimateResult | null> => {
    try {
      setState('calculating');
      setErrorMessage(null);
      const res = await calculateSwapEstimate(input);
      setResult(res);
      setState('result');
      trackEvent('swap_estimate', { from_device: res.currentDeviceName, to_device: res.targetDeviceName });
      return res;
    } catch (error) {
      setErrorMessage(
        error instanceof SwapPriceNotFoundError
          ? "We don't have a price on file for one of these phones yet. Message us on WhatsApp for a quote."
          : 'Your estimate could not be calculated. Check your selections and try again.'
      );
      setState('error');
      return null;
    }
  };

  const restoreResult = (savedResult: SwapEstimateResult) => {
    setResult(savedResult);
    setState('result');
    setErrorMessage(null);
  };

  const resetEstimator = () => {
    setState('initial');
    setResult(null);
    setErrorMessage(null);
  };

  return {
    state,
    setState,
    result,
    errorMessage,
    runEstimate,
    restoreResult,
    resetEstimator,
  };
}
