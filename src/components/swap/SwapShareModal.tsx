'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { SwapEstimateResult } from '../../types/product';
import { formatCurrency } from '../../utils/currencyFormatter';
import { ShareSheet } from '../common/ShareSheet';

interface SwapShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: SwapEstimateResult | null;
}

export const SwapShareModal: React.FC<SwapShareModalProps> = ({ isOpen, onClose, result }) => {
  if (!result) return null;

  const siteUrl =
    typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_SITE_URL || 'https://imart-devices.tech';

  // Opens the estimator with the same upgrade already chosen.
  const url = `${siteUrl}/swap?${new URLSearchParams({
    targetDevice: result.targetDeviceName,
    targetStorage: result.targetDeviceStorage,
    ...(result.targetConditionType ? { targetCondition: result.targetConditionType } : {}),
  }).toString()}`;

  const balance = result.isUpgrade
    ? `I'd top up ${formatCurrency(result.netDifference)}`
    : `I'd get ${formatCurrency(result.netDifference)} back`;

  const shareTitle = `Swap ${result.currentDeviceName} for ${result.targetDeviceName} at iMart Devices`;
  const shareText = `I priced a swap at iMart Devices: my ${result.currentDeviceName} (${result.currentDeviceStorage}) for a ${result.targetDeviceName}. ${balance}. Get your own estimate:`;

  return (
    <ShareSheet
      isOpen={isOpen}
      onClose={onClose}
      heading="Share your estimate"
      url={url}
      shareTitle={shareTitle}
      shareText={shareText}
      preview={
        <div>
          <div className="flex items-center gap-3 text-[15px]">
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-[#6E6E73] dark:text-[#86868B]">Trading in</span>
              <span className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">{result.currentDeviceName}</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#86868B]" />
            <span className="min-w-0 flex-1 text-right">
              <span className="block text-sm text-[#6E6E73] dark:text-[#86868B]">Upgrading to</span>
              <span className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">{result.targetDeviceName}</span>
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-black/[0.08] dark:border-white/[0.12] flex items-baseline justify-between">
            <span className="text-sm text-[#6E6E73] dark:text-[#86868B]">{result.isUpgrade ? 'You top up' : 'You get back'}</span>
            <span className="text-[24px] font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">
              {formatCurrency(result.netDifference)}
            </span>
          </div>
        </div>
      }
    />
  );
};
