import type { Metadata } from 'next';
import { HomePageClient } from './HomePageClient';
import { MOCK_PRODUCTS } from '@/data/mockProducts';

export const metadata: Metadata = {
  title: 'iMart Devices - Premium iPhones, Samsung Galaxy & Device Swap Store Lagos',
  description:
    'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Google Pixels and swap your device with instant valuation. Computer Village Ikeja delivered to your screen.',
  keywords: [
    'iPhone Lagos',
    'UK Used iPhone Computer Village',
    'Buy iPhone 16 Lagos',
    'Phone Swap Trade-In Nigeria',
    'Samsung Galaxy Lagos',
    'Google Pixel Lagos',
    'MacBook Lagos',
    'iMart Devices',
  ],
  alternates: {
    canonical: 'https://imart-devices.tech',
  },
  openGraph: {
    title: 'iMart Devices - Premium iPhones, Smartphones & Trade-In Store Lagos',
    description:
      'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Pixels and swap your device with instant valuation. Computer Village delivered to your screen.',
    url: 'https://imart-devices.tech',
    siteName: 'iMart Devices',
    images: [
      {
        url: 'https://imart-devices.tech/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices - Lagos Gadget Store',
      },
    ],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'iMart Devices - Premium iPhones & Swap Hub Lagos',
    description:
      'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Pixels and swap your device with instant valuation.',
    images: ['https://imart-devices.tech/og-image.jpg'],
  },
};

export default function HomePage() {
  // Structured data: WebSite SearchAction & Featured Products ItemList
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'iMart Devices',
    url: 'https://imart-devices.tech',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://imart-devices.tech/?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const featuredListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured Devices at iMart Devices Lagos',
    itemListElement: MOCK_PRODUCTS.slice(0, 10).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: `https://imart-devices.tech/products/${product.id}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(featuredListSchema) }}
      />
      <HomePageClient />
    </>
  );
}
