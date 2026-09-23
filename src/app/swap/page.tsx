import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { SwapPageClient } from './SwapPageClient';

export const metadata: Metadata = {
  title: 'Device Swap & Trade-In Estimator Lagos',
  description:
    'Calculate the swap value of your current iPhone or Android device and upgrade to brand new or clean UK-used smartphones with instant valuation.',
  openGraph: {
    title: 'Trade In & Swap iPhone / Samsung in Lagos | iMart Devices',
    description:
      'Instant device swap calculator. Value your current phone and pay the difference for your next dream device.',
    url: 'https://imart-devices.tech/swap',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices - Device Swap Estimator',
      },
    ],
  },
};

export default function SwapPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-rose-900 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SwapPageClient />
    </Suspense>
  );
}

