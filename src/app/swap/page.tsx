import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { SwapPageClient } from './SwapPageClient';

export const metadata: Metadata = {
  title: 'Device Swap & Trade-In Estimator Lagos',
  description:
    'Calculate the swap value of your current iPhone or Android device and upgrade to brand new or clean UK-used smartphones with instant valuation.',
  alternates: {
    canonical: 'https://imart-devices.tech/swap',
  },
  openGraph: {
    title: 'Trade In & Swap iPhone / Samsung in Lagos | iMart Devices',
    description:
      'Instant device swap calculator. Value your current phone and pay the difference for your next dream device.',
    url: 'https://imart-devices.tech/swap',
    siteName: 'iMart Devices',
    images: [
      {
        url: 'https://imart-devices.tech/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices - Device Swap Estimator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Device Swap & Trade-In Estimator Lagos | iMart Devices',
    description: 'Instant phone valuation and device upgrade trade-in.',
    images: ['https://imart-devices.tech/og-image.jpg'],
  },
};

export default function SwapPage() {
  const swapServiceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Smartphone Trade-In and Swap Valuation',
    provider: {
      '@type': 'ElectronicsStore',
      name: 'iMart Devices',
      url: 'https://imart-devices.tech',
    },
    areaServed: {
      '@type': 'City',
      name: 'Lagos',
    },
    description:
      'Trade in your used iPhone, Samsung, or Google Pixel device with instant valuation and upgrade to a new or clean UK-used gadget.',
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://imart-devices.tech',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Device Swap Estimator',
        item: 'https://imart-devices.tech/swap',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(swapServiceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-rose-900 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <SwapPageClient />
      </Suspense>
    </>
  );
}
