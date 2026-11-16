'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '../common/BrandLogo';
import {
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Heart,
  ArrowUp,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { SectionLink } from './SectionLink';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const categoryLinks = [
    { name: 'Apple iPhones (New & UK Used)', href: '/collections/iphone' },
    { name: 'Samsung Galaxy Series', href: '/collections/samsung' },
    { name: 'Google Pixel Flagships', href: '/collections/pixel' },
    { name: 'MacBooks & Laptops', href: '/collections/laptop' },
    { name: 'AirPods & Premium Audio', href: '/collections/accessories' },
  ];

  return (
    <footer className="bg-[#6B0A27] text-white border-t border-[#8A1235]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Navigation Columns */}
        <div className="py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Identity (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <SectionLink
              section="hero"
              onSamePageScroll={onNavigate}
              aria-label="iMart Devices home"
              className="inline-block cursor-pointer text-left group"
            >
              <BrandLogo size="md" variant="white" />
            </SectionLink>

            <p className="text-sm text-rose-100/80 leading-relaxed max-w-sm">
              Your premier smartphone retail and trade-in destination. We supply authentic Brand New factory-sealed and pristine UK-used devices with direct Lagos pick-up or nationwide delivery.
            </p>
          </div>

          {/* Column 2: Explore Store & Quick Links (2.5 cols) */}
          <div className="lg:col-span-2 sm:pl-2">
            <h4 className="text-sm font-medium tracking-wider text-rose-200 font-heading mb-4 flex items-center gap-1.5">
              <span>Platform</span>
            </h4>
            <ul className="space-y-3 text-sm text-rose-100/80">
              <li>
                <SectionLink
                  section="devices"
                  onSamePageScroll={onNavigate}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 group"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-rose-300 group-hover:translate-x-0.5 transition-all" />
                  <span>Store Catalog</span>
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  section="swap"
                  onSamePageScroll={onNavigate}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 group"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-rose-300 group-hover:translate-x-0.5 transition-all" />
                  <span>Device Swap Estimator</span>
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  section="contact"
                  onSamePageScroll={onNavigate}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 group"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-rose-300 group-hover:translate-x-0.5 transition-all" />
                  <span>Store Location</span>
                </SectionLink>
              </li>
            </ul>
          </div>

          {/* Column 3: Device Categories (Real, Clickable Links) (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-medium tracking-wider text-rose-200 font-heading mb-4 flex items-center gap-1.5">
              <span>Device Collections</span>
            </h4>
            <ul className="space-y-3 text-sm text-rose-100/80">
              {categoryLinks.map((cat, i) => (
                <li key={i}>
                  <Link
                    href={cat.href}
                    className="hover:text-white transition-colors flex items-center gap-1.5 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-rose-300 group-hover:translate-x-0.5 transition-all" />
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Direct WhatsApp (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-medium tracking-wider text-rose-200 font-heading mb-4">
              Ikeja Store & Support
            </h4>

            <div className="space-y-3 text-sm text-rose-100/80">
              <a
                href="tel:08136344061"
                className="flex items-center gap-2.5 hover:text-white transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-rose-200 group-hover:border-white/30 group-hover:text-white transition-colors shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="tabular-nums font-medium text-white">08136344061</span>
              </a>

              <a
                href="mailto:support@imart-devices.tech"
                className="flex items-center gap-2.5 hover:text-white transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-rose-200 group-hover:border-white/30 group-hover:text-white transition-colors shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="truncate text-xs text-rose-100 group-hover:text-white">support@imart-devices.tech</span>
              </a>

              <div className="flex items-start gap-2.5 text-xs text-rose-100/80 pt-0.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-rose-200 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="leading-snug">
                  <span className="block text-white font-medium">Computer Village, Ikeja</span>
                  <span className="text-rose-200/70 text-[11px]">Lagos State, Nigeria</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-rose-100/80 pt-0.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-rose-200 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-[11px] text-rose-200">Mon - Sat: 9:00 AM – 6:30 PM</span>
              </div>
            </div>

            {/* Direct WhatsApp Call to Action Button */}
            <div className="pt-2">
              <a
                href="https://wa.me/2349091735644?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20make%20an%20inquiry."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-slate-950 font-semibold text-xs tracking-tight transition-all shadow-[0_0_20px_rgba(37,211,102,0.25)] hover:shadow-[0_0_25px_rgba(37,211,102,0.4)] hover:-translate-y-0.5 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 fill-slate-950" />
                <span>Chat Directly on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Payment Badges & Back to Top */}
        <div className="py-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-rose-200/60">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-center md:text-left">
            <span className="text-rose-100/80">&copy; {new Date().getFullYear()} iMart Devices. All rights reserved.</span>
            <span className="hidden sm:inline text-rose-300/40">•</span>
            <span className="text-rose-200/70">Payment on Delivery available in Lagos • Bank Transfer • Card</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-rose-200/70">
              <span>Crafted by Donvictory</span>
              <Heart className="w-3.5 h-3.5 text-white fill-white inline" />
              <span>for seamless gadget trade-ins</span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="p-2 rounded-lg bg-white/10 border border-white/20 hover:bg-white/20 text-white transition-all cursor-pointer group"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
