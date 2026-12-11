'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  CONSENT_EVENT,
  OPEN_CONSENT_EVENT,
  getConsent,
  isTrackingConfigured,
  setConsent,
  trackEvent,
  trackPageView,
} from '../../lib/analytics';
import { focusRing, ink, muted, primaryPill, secondaryPill } from '../admin/AdminUI';

/** Counts page views and contact clicks, and asks permission before doing either. */
export function Analytics() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    trackPageView();
    if (isTrackingConfigured && getConsent() === null) setAsking(true);
  }, [pathname]);

  useEffect(() => {
    if (!isTrackingConfigured) return;
    const open = () => setAsking(true);

    // Catches every WhatsApp and phone link on the site, so new ones are counted too.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]');
      // Links with their own, more detailed event opt out of this one.
      if (!link || link.hasAttribute('data-tracked')) return;
      const href = link.getAttribute('href') ?? '';
      // wa.me/<number> is a message to the store; wa.me/?text= is sharing.
      if (/wa\.me\/\d/.test(href)) trackEvent('whatsapp_click');
      else if (href.startsWith('tel:')) trackEvent('call_click');
    };

    window.addEventListener(OPEN_CONSENT_EVENT, open);
    window.addEventListener(CONSENT_EVENT, trackPageView);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, open);
      window.removeEventListener(CONSENT_EVENT, trackPageView);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  if (!asking || isAdmin) return null;

  const choose = (choice: 'granted' | 'denied') => {
    setAsking(false);
    setConsent(choice);
  };

  return (
    <section
      aria-label="Cookie choices"
      className="apple-type fixed bottom-24 left-3 right-3 z-[90] rounded-[22px] bg-white/95 dark:bg-[#1D1D1F]/95 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[380px] border border-black/[0.06] dark:border-white/[0.12]"
    >
      <h2 className={`text-[17px] font-semibold tracking-[-0.01em] ${ink}`}>Can we count your visit?</h2>
      <p className={`mt-1.5 text-[14px] leading-snug ${muted}`}>
        We use cookies from Google and Meta to see which phones people look at and how our ads do. We don&apos;t send them
        your name, number or email.
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => choose('granted')} className={`${primaryPill} flex-1`}>
          Allow
        </button>
        <button type="button" onClick={() => choose('denied')} className={`${secondaryPill} !h-10 flex-1 !text-[15px]`}>
          No thanks
        </button>
      </div>
    </section>
  );
}

/** Lets visitors change their mind. Shown in the footer. */
export function CookieChoicesButton() {
  if (!isTrackingConfigured) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT))}
      className={`text-left hover:underline cursor-pointer rounded-sm ${focusRing}`}
    >
      Cookie choices
    </button>
  );
}
