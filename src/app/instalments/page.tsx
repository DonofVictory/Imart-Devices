import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { InstalmentPage } from '@/views/InstalmentPage';
import { SwapSkeleton } from '@/components/skeletons/PageSkeletons';

export const metadata: Metadata = {
  title: 'Instalment Plan Calculator Lagos',
  description:
    'Pay an upfront deposit and spread the balance weekly or monthly on iPhones, Samsung Galaxy, Google Pixel, MacBooks and accessories at iMart Devices Lagos.',
  alternates: {
    canonical: 'https://imart-devices.tech/instalments',
  },
  openGraph: {
    title: 'Instalment Plan Calculator | iMart Devices',
    description:
      'Flexible weekly and monthly instalment plans with transparent upfront deposits and fixed interest rates.',
    url: 'https://imart-devices.tech/instalments',
    siteName: 'iMart Devices',
    images: [
      {
        url: 'https://imart-devices.tech/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices - Instalment Plan Calculator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Instalment Plan Calculator Lagos | iMart Devices',
    description:
      'Spread the cost of your next device with transparent weekly or monthly instalments.',
    images: ['https://imart-devices.tech/og-image.jpg'],
  },
};

export default function InstalmentsRoutePage() {
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Smartphone and Device Instalment Payment Plan',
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
      'Pay an upfront deposit (40% to 70% depending on series) and spread the remaining balance weekly or monthly at 12%, 14%, or 16% interest.',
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
        name: 'Instalment Plan',
        item: 'https://imart-devices.tech/instalments',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense fallback={<SwapSkeleton />}>
        <InstalmentPage />
      </Suspense>
    </>
  );
}
