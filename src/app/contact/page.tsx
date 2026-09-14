import type { Metadata } from 'next';
import { ContactPageClient } from './ContactPageClient';

export const metadata: Metadata = {
  title: 'Contact Us & Store Location Ikeja',
  description:
    'Visit our Computer Village Ikeja location or contact us via WhatsApp and phone for gadget purchases, device inspections, and trade-in support.',
  openGraph: {
    title: 'Contact iMart Devices | Computer Village Ikeja Hub',
    description:
      'Visit our Computer Village store or connect directly on WhatsApp for device inquiries, purchases, and delivery.',
    url: 'https://imart-devices.tech/contact',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'iMart Devices Store Location',
      },
    ],
  },
};

export default function ContactPage() {
  return <ContactPageClient />;
}
