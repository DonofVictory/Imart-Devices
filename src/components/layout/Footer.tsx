'use client';

import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Phone, Mail, MapPin, MessageSquare, ShieldCheck, Heart } from 'lucide-react';
import { SectionLink } from './SectionLink';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800/80">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <SectionLink
              section="hero"
              onSamePageScroll={onNavigate}
              aria-label="iMart Devices home"
              className="inline-block cursor-pointer text-left"
            >
              <BrandLogo size="md" variant="white" />
            </SectionLink>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your trusted partner for Brand New & UK Used iPhones, Samsung devices, Google Pixels, and instant trade-in device swaps.
            </p>
            <div className="flex items-center gap-2 text-xs text-rose-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Guaranteed Genuine Devices</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-heading mb-4">
              Explore Store
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <SectionLink
                  section="devices"
                  onSamePageScroll={onNavigate}
                  className="hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Store Catalog
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  section="swap"
                  onSamePageScroll={onNavigate}
                  className="hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Device Swap Estimator
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  section="contact"
                  onSamePageScroll={onNavigate}
                  className="hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Store Location & Contact
                </SectionLink>
              </li>
            </ul>
          </div>

          {/* Device Categories */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-heading mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>Brand New iPhones (Factory Sealed)</li>
              <li>UK Used iPhones (Clean Battery Health)</li>
              <li>Samsung Galaxy (Physical + eSIM)</li>
              <li>Google Pixel Series</li>
              <li>JBL Speakers & Apple iPads</li>
            </ul>
          </div>

          {/* Contact / WhatsApp */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-heading mb-4">
              Get in Touch
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-rose-400 shrink-0" />
                <a href="tel:08136344061" className="hover:text-rose-300 transition-colors">08136344061</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                <span>support@imart-devices.tech</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Lagos, Nigeria</span>
              </div>
              <div className="pt-2">
                <a
                  href="https://wa.me/2349091735644?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20make%20an%20inquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} iMart Devices. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Built by Donvictory</span>
            <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600 inline" />
            <span>for seamless smartphone trade-ins.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
