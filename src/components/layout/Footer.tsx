'use client';

import React from 'react';
import Link from 'next/link';
import { CookieChoicesButton } from '../analytics/Analytics';
import { BrandLogo } from '../common/BrandLogo';
import { SectionLink } from './SectionLink';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const WHATSAPP_URL =
  'https://wa.me/2349091735644?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20make%20an%20inquiry.';
const DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Adejoke%20Plaza%20Computer%20Village%20Ikeja%20Lagos';

type FooterLink = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'iPhone', href: '/collections/iphone' },
      { label: 'Samsung', href: '/collections/samsung' },
      { label: 'Google Pixel', href: '/collections/pixel' },
      { label: 'Mac', href: '/collections/mac' },
      { label: 'HP', href: '/collections/hp' },
      { label: 'Accessories', href: '/collections/accessories' },
    ],
  },
  {
    title: 'Shop by condition',
    links: [
      { label: 'Brand new iPhone', href: '/collections/iphone?condition=brand-new' },
      { label: 'UK used iPhone', href: '/collections/iphone?condition=uk-used' },
      { label: 'Good deals', href: '/collections/iphone?condition=good-deal' },
    ],
  },
  {
    title: 'Swap & plans',
    links: [
      { label: 'Get a swap estimate', href: '/swap' },
      { label: 'Instalment plan', href: '/instalments' },
    ],
  },
  {
    title: 'Visit the store',
    links: [
      { label: 'Store and contact', href: '/contact' },
      { label: 'Get directions', href: DIRECTIONS_URL, external: true },
    ],
  },
  {
    title: 'Talk to us',
    links: [
      { label: 'Call 08136344061', href: 'tel:08136344061' },
      { label: 'Chat on WhatsApp', href: WHATSAPP_URL, external: true },
      { label: 'support@imart-devices.tech', href: 'mailto:support@imart-devices.tech' },
    ],
  },
];

const linkClass =
  'text-[#424245] hover:text-[#7A0C2E] dark:text-[#C7C7CC] dark:hover:text-[#FDA4AF] hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="apple-type bg-[#F5F5F7] dark:bg-[#1D1D1F] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs leading-[1.4]">
      <div className="mx-auto max-w-[1024px] px-4 lg:px-[22px]">
        {/* Notes, like the fine print at the top of apple.com's footer */}
        <div className="pt-8 pb-5 border-b border-black/[0.1] dark:border-white/[0.15] grid gap-2.5 text-[#6E6E73] dark:text-[#86868B]">
          <p>
            Prices are in naira and can change with stock. Brand new devices come with a 1-year warranty. UK used
            devices are tested in store and include a testing warranty.
          </p>
          <p>Pay on delivery within Lagos, or by bank transfer or card. Waybill delivery is available nationwide.</p>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-8">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{col.title}</h2>
              <ul className="mt-2.5 grid gap-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {link.label}
                      </a>
                    ) : link.href.startsWith('/') ? (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className={`${linkClass} break-all`}>
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Store line */}
        <div className="pb-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-[#6E6E73] dark:text-[#86868B]">
          <SectionLink
            section="hero"
            onSamePageScroll={onNavigate}
            aria-label="iMart Devices home"
            className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
          >
            <BrandLogo
              size="sm"
              showTagline={false}
              className="[&>div:first-child]:w-7 [&>div:first-child]:h-7 [&_svg]:w-4 [&_svg]:h-4 [&>div:last-child>div]:text-base"
            />
          </SectionLink>
          <p>41B Adejoke Plaza, Computer Village, Ikeja, Lagos. Open Monday to Saturday, 9:00 AM to 6:30 PM.</p>
        </div>

        {/* Bottom bar */}
        <div className="py-4 border-t border-black/[0.1] dark:border-white/[0.15] flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-[#6E6E73] dark:text-[#86868B]">
          <p>Copyright © {new Date().getFullYear()} iMart Devices. All rights reserved.</p>
          <CookieChoicesButton />
          <p>Crafted by Donvictory</p>
        </div>
      </div>
    </footer>
  );
};
