import type { Metadata } from 'next';
import { ContactPageClient } from './ContactPageClient';

export const metadata: Metadata = {
  title: 'Contact Us & Store Location Ikeja Lagos',
  description:
    'Visit our Computer Village Ikeja store location or contact us via WhatsApp and phone for gadget purchases, device inspections, and trade-in support.',
  alternates: {
    canonical: 'https://imart-devices.tech/contact',
  },
  openGraph: {
    title: 'Contact iMart Devices | Computer Village Ikeja Hub',
    description:
      'Visit our Computer Village store or connect directly on WhatsApp for device inquiries, purchases, and delivery.',
    url: 'https://imart-devices.tech/contact',
    siteName: 'iMart Devices',
    images: [
      {
        url: 'https://imart-devices.tech/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices Store Location Ikeja',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact iMart Devices Lagos',
    description: 'Visit our store in Computer Village Ikeja or reach out on WhatsApp.',
    images: ['https://imart-devices.tech/og-image.jpg'],
  },
};

export default function ContactPage() {
  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact iMart Devices',
    description: 'Contact and store location details for iMart Devices in Computer Village Ikeja, Lagos.',
    mainEntity: {
      '@type': 'ElectronicsStore',
      name: 'iMart Devices',
      telephone: '+2348136344061',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Computer Village',
        addressLocality: 'Ikeja',
        addressRegion: 'Lagos State',
        addressCountry: 'NG',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 6.5964,
        longitude: 3.3424,
      },
      url: 'https://imart-devices.tech',
    },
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
        name: 'Contact Us',
        item: 'https://imart-devices.tech/contact',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ContactPageClient />
    </>
  );
}
