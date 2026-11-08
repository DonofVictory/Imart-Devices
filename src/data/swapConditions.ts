import type { ProductCondition, SwapEstimateInput } from '../types/product';

/**
 * The four condition choices for a trade-in. One choice covers the screen,
 * battery, Face ID and replaced parts. Used by the swap page and the chat so
 * both value phones the same way.
 */
export interface SwapConditionTier {
  value: ProductCondition;
  title: string;
  details: string[];
  input: Pick<SwapEstimateInput, 'screenCondition' | 'batteryHealth' | 'biometricsStatus' | 'screenChanged' | 'batteryChanged'>;
}

export const SWAP_CONDITION_TIERS: SwapConditionTier[] = [
  {
    value: 'Excellent',
    title: 'Excellent',
    details: ['No scratches on the screen or body', 'Battery health 85% or higher', 'Face ID or fingerprint works', 'All original parts'],
    input: { screenCondition: 'Flawless', batteryHealth: 'Above 85%', biometricsStatus: 'Working 100%', screenChanged: 'No', batteryChanged: 'No' },
  },
  {
    value: 'Good',
    title: 'Good',
    details: ['Light hairline scratches', 'Battery health 80% or higher', 'Face ID or fingerprint works', 'All original parts'],
    input: { screenCondition: 'Minor Scratches', batteryHealth: '80% - 85%', biometricsStatus: 'Working 100%', screenChanged: 'No', batteryChanged: 'No' },
  },
  {
    value: 'Fair',
    title: 'Fair',
    details: ['Visible scratches or scuffs', 'Battery health below 80%', 'Screen or battery may have been replaced', 'Face ID or fingerprint works'],
    input: { screenCondition: 'Minor Scratches', batteryHealth: 'Service Required', biometricsStatus: 'Working 100%', screenChanged: 'No', batteryChanged: 'No' },
  },
  {
    value: 'Needs Repair',
    title: 'Needs repair',
    details: ['Cracked screen or back glass', 'Battery needs service', 'Or Face ID or fingerprint doesn’t work'],
    input: { screenCondition: 'Cracked Glass', batteryHealth: 'Service Required', biometricsStatus: 'Not Working', screenChanged: 'No', batteryChanged: 'No' },
  },
];

export function findConditionTier(value: string): SwapConditionTier | undefined {
  return SWAP_CONDITION_TIERS.find((tier) => tier.value === value);
}
