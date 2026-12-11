/**
 * Visitor tracking for Google Analytics and the Meta (Facebook/Instagram) Pixel.
 *
 * Set NEXT_PUBLIC_GA_ID and/or NEXT_PUBLIC_META_PIXEL_ID to switch each on.
 * With neither set, nothing loads and no cookie notice appears.
 *
 * Nothing loads until the visitor agrees, and never on admin pages. Don't pass
 * names, phone numbers or emails to trackEvent.
 */
import type { Product } from '../types/product';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';

export const isTrackingConfigured = Boolean(GA_ID || META_ID);
export const CONSENT_EVENT = 'imart-consent-changed';
export const OPEN_CONSENT_EVENT = 'imart-consent-open';

export type Consent = 'granted' | 'denied';
const CONSENT_KEY = 'imart_tracking_consent';

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(consent: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // Storage can be blocked; the visitor is asked again next time.
  }
  // Scripts that already loaded can only be fully stopped by a fresh page.
  if (consent === 'denied' && loaded) {
    window.location.reload();
    return;
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));

  // Count the phone they were already looking at when they agreed.
  const view = unseenView;
  unseenView = null;
  if (consent === 'granted' && view?.path === window.location.pathname) trackProductEvent('view_item', view.product);
}

let loaded = false;
/** The phone on screen before the visitor answered. Kept on their device only. */
let unseenView: { product: Product; path: string } | null = null;

/* eslint-disable @typescript-eslint/no-explicit-any */
type TrackingWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: any[]) => void; fbq?: any; _fbq?: any } & Record<string, any>;

function addScript(src: string): void {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** True when tracking may run on this page. Loads the trackers the first time. */
function ready(): boolean {
  if (typeof window === 'undefined' || !isTrackingConfigured) return false;
  const onAdmin = window.location.pathname.startsWith('/admin');
  const w = window as unknown as TrackingWindow;
  // Google's own off switch, for its automatic page views.
  if (GA_ID) w[`ga-disable-${GA_ID}`] = onAdmin;
  if (onAdmin || getConsent() !== 'granted') return false;
  if (loaded) return true;
  loaded = true;

  if (GA_ID) {
    w.dataLayer = w.dataLayer ?? [];
    // Google requires the `arguments` object here, not an array.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    // Later page changes are counted by GA's "Enhanced measurement".
    w.gtag('config', GA_ID, { allow_google_signals: false });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }

  if (META_ID) {
    const fbq: any = (...args: unknown[]) =>
      fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    // trackPageView counts page changes, so Meta's own counting is off.
    fbq.disablePushState = true;
    w.fbq = fbq;
    w._fbq = fbq;
    // Stops Meta reading button and page text on its own.
    fbq('set', 'autoConfig', false, META_ID);
    fbq('init', META_ID);
    addScript('https://connect.facebook.net/en_US/fbevents.js');
  }
  return true;
}

/** Call on every page change. */
export function trackPageView(): void {
  if (!ready()) return;
  (window as unknown as TrackingWindow).fbq?.('track', 'PageView');
}

export type TrackedEvent =
  | 'view_item'
  | 'order_whatsapp'
  | 'whatsapp_click'
  | 'call_click'
  | 'notify_click'
  | 'swap_estimate'
  | 'chat_open'
  | 'search';

/** Events Meta has a standard name for; the rest go to Google only. */
const META_EVENTS: Partial<Record<TrackedEvent, string>> = {
  view_item: 'ViewContent',
  order_whatsapp: 'Contact',
  whatsapp_click: 'Contact',
  call_click: 'Contact',
  swap_estimate: 'Lead',
};

export function trackEvent(name: TrackedEvent, params: Record<string, unknown> = {}, metaParams: Record<string, unknown> = {}): void {
  if (!ready()) return;
  const w = window as unknown as TrackingWindow;
  w.gtag?.('event', name, params);
  const metaName = META_EVENTS[name];
  if (metaName) w.fbq?.('track', metaName, metaParams);
}

/** Tracks an event about one phone, with its name and price. */
export function trackProductEvent(name: 'view_item' | 'order_whatsapp' | 'notify_click', product: Product): void {
  if (name === 'view_item' && typeof window !== 'undefined' && getConsent() === null) {
    unseenView = { product, path: window.location.pathname };
  }
  const price = typeof product.price === 'number' ? product.price : undefined;
  trackEvent(
    name,
    {
      currency: 'NGN',
      ...(price ? { value: price } : {}),
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_brand: product.brand,
          item_category: product.category,
          item_variant: [product.conditionType ?? product.condition, product.storage].filter(Boolean).join(', '),
          ...(price ? { price } : {}),
          quantity: 1,
        },
      ],
    },
    {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      ...(price ? { value: price, currency: 'NGN' } : {}),
    }
  );
}
