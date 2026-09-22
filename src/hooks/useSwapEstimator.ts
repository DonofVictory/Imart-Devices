import { useState } from 'react';
import { calculateSwapEstimate } from '../services/productService';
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
      return res;
    } catch {
      setErrorMessage('Unable to calculate estimate right now. Please verify your selected options and try again.');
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
