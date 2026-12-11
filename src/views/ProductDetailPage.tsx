'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, MapPin, Share2, Truck } from 'lucide-react';
import type { Product } from '../types/product';
import { formatCurrency } from '../utils/currencyFormatter';
import { addRecentlyViewed } from '../utils/recentlyViewedUtils';
import { getSmartRecommendations } from '../utils/recommendationUtils';
import { trackProductEvent } from '../lib/analytics';
import { getProductFallbackImage, photoPosition } from '../utils/imageUtils';
import { NAV_MENUS, baseModelName } from '../utils/navMenus';
import { useCatalog } from '../hooks/useCatalog';
import { AppImage } from '../components/common/AppImage';
import { ShareModal } from '../components/common/ShareModal';
import { ProductTile, conditionLabel, productPriceText } from '../components/products/ProductTile';
import { LazyProductReviews } from '../components/reviews/LazyProductReviews';

const STORE_PHONE = '08136344061';
const WHATSAPP_NUMBER = '2349091735644';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

interface ProductDetailPageProps {
  product: Product;
  onNotifyMe: (product: Product) => void;
}

/** "iPhone 17 Pro (eSIM Unlocked)" → "eSIM unlocked"; "Open Box iPhone 17 Pro Max" → "Open box". */
function variantDetail(name: string): string {
  const parts: string[] = [];
  if (/^open box/i.test(name)) parts.push('Open box');
  const paren = name.match(/\(([^)]+)\)/)?.[1];
  if (paren) parts.push(paren.replace(/\bUnlocked\b/, 'unlocked').replace(/\bLocked\b/, 'locked'));
  return parts.join(', ');
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6 py-3.5 border-b border-black/[0.08] dark:border-white/[0.12] text-[15px]">
      <dt className="text-[#6E6E73] dark:text-[#86868B] shrink-0">{label}</dt>
      <dd className="text-right text-[#1D1D1F] dark:text-[#F5F5F7]">{value}</dd>
    </div>
  );
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ product, onNotifyMe }) => {
  const catalog = useCatalog();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [imageIndex, setImageIndex] = useState(0);

  const options = product.storageOptions ?? [];
  const [selected, setSelected] = useState(() => {
    const idx = options.findIndex((o) => o.storage === product.storage);
    return idx >= 0 ? idx : 0;
  });

  const menu = NAV_MENUS.find((m) => m.matches(product));
  const images = product.images?.length ? product.images : [product.image];

  useEffect(() => {
    trackProductEvent('view_item', product);
    // Once per phone: refreshed prices for the same phone aren't a new view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // History-based picks need localStorage, so they're worked out after mount.
  useEffect(() => {
    addRecentlyViewed(product.id);
    setRecommendations(getSmartRecommendations(catalog, product, 4));
  }, [product, catalog]);

  // Other listings of the same model: different condition, SIM type or open box.
  const variants = useMemo(() => {
    if (!menu) return [];
    const model = baseModelName(product.name).toLowerCase();
    return catalog.filter(
      (p) => menu.matches(p) && p.status !== 'out-of-stock' && baseModelName(p.name).toLowerCase() === model
    );
  }, [catalog, menu, product.name]);

  const activeOption = options[selected];
  const activePrice = activeOption?.price ?? product.price;
  const activeStorage = activeOption?.storage ?? product.storage;
  // Marking the whole listing sold out or coming soon overrides its storage options.
  const activeStatus = product.status !== 'available' ? product.status : activeOption?.status ?? product.status;
  const unavailable = activeStatus === 'coming-soon' || activeStatus === 'out-of-stock';
  const condition = product.conditionType ?? product.condition;
  const isBrandNew = condition === 'Brand New';

  const configured: Product = { ...product, storage: activeStorage, price: activePrice, status: activeStatus };
  const priceText =
    typeof activePrice === 'number' || (typeof activePrice === 'string' && /\d/.test(activePrice))
      ? formatCurrency(activePrice)
      : 'Price on request';

  // Opens the swap estimator with this phone already chosen as the upgrade.
  const swapHref = `/swap?${new URLSearchParams({
    targetBrand: product.brand,
    targetDevice: product.name,
    ...(activeStorage ? { targetStorage: activeStorage } : {}),
    ...(product.conditionType ? { targetCondition: product.conditionType } : {}),
  }).toString()}`;

  const orderMessage = encodeURIComponent(
    `Hello iMart Devices, I'd like to order:\n\nDevice: ${product.name}\nStorage: ${activeStorage || 'Standard'}\nCondition: ${condition || 'UK Used'}\nPrice: ${priceText}\n\nIs it available?`
  );
  const orderUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${orderMessage}`;

  // SIM type is written in different places per listing: name, badge, description or highlights.
  const simText = [product.name, product.badge, product.description, ...(product.highlights ?? [])].join(' ');

  const thirdSpec =
    product.category === 'iphone'
      ? {
          label: 'SIM',
          value: /physical/i.test(simText)
            ? 'Physical SIM + eSIM'
            : /esim/i.test(simText)
              ? 'eSIM only'
              : 'Factory unlocked',
        }
      : product.category === 'laptop'
        ? {
            label: 'Chip',
            value: product.model.includes('M3') ? 'Apple M3' : product.model.includes('M2') ? 'Apple M2' : 'See description',
          }
        : product.category === 'accessories'
          ? { label: 'Connectivity', value: 'Bluetooth' }
          : { label: 'Network', value: '5G' };

  return (
    <div className="apple-type pt-12 pb-24 min-h-screen w-full bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Breadcrumb and share */}
        <div className="pt-6 flex items-center justify-between gap-4 text-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-[#6E6E73] dark:text-[#86868B]">
            <Link href={menu?.href ?? '/'} className={`hover:text-[#7A0C2E] dark:hover:text-[#FDA4AF] rounded-sm shrink-0 ${focusRing}`}>
              {menu?.label ?? 'Home'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate text-[#1D1D1F] dark:text-[#F5F5F7]" aria-current="page">
              {product.name}
            </span>
          </nav>
          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className={`shrink-0 inline-flex items-center gap-1.5 text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm cursor-pointer ${focusRing}`}
          >
            <Share2 className="w-4 h-4" strokeWidth={1.75} />
            Share
          </button>
        </div>

        <div className="mt-6 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
          {/* Image */}
          <div className="lg:sticky lg:top-20">
            <div className="relative aspect-square w-full overflow-hidden rounded-[28px] bg-[#F5F5F7] dark:bg-[#1D1D1F]">
              <AppImage
                src={images[imageIndex]}
                fallbackSrc={getProductFallbackImage(product.category, product.brand)}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 620px"
                className={`object-cover ${photoPosition(images[imageIndex])}`}
              />
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2" role="group" aria-label="Product photos">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setImageIndex(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-pressed={i === imageIndex}
                    className={`relative w-16 h-16 overflow-hidden rounded-xl border-2 cursor-pointer ${focusRing} ${
                      i === imageIndex ? 'border-[#7A0C2E] dark:border-[#FDA4AF]' : 'border-transparent'
                    }`}
                  >
                    <AppImage src={src} alt="" fill sizes="64px" className={`object-cover ${photoPosition(src)}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buying column */}
          <div>
            <p className="text-sm text-[#7A0C2E] dark:text-[#FDA4AF]">
              {activeStatus === 'coming-soon'
                ? 'Coming soon'
                : activeStatus === 'out-of-stock'
                  ? 'Out of stock'
                  : conditionLabel(condition)}
            </p>
            <h1 className="mt-1 text-[32px] md:text-[48px] font-semibold leading-[1.08] tracking-[-0.015em]">
              {product.name}
            </h1>
            <p className="mt-3 text-[21px] md:text-[24px] tracking-[-0.01em]" aria-live="polite">
              {priceText}
            </p>
            {product.description && (
              <p className="mt-4 text-[17px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">{product.description}</p>
            )}

            {options.length > 1 && (
              <fieldset className="mt-10">
                <legend className="text-[21px] font-semibold tracking-[-0.01em]">Storage</legend>
                <div className="mt-4 grid gap-3">
                  {options.map((opt, i) => {
                    const isSelected = i === selected;
                    const optStatus = product.status !== 'available' ? product.status : opt.status;
                    return (
                      <label
                        key={opt.storage + i}
                        className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7A0C2E] ${
                          isSelected
                            ? 'border-2 border-[#7A0C2E] dark:border-[#FDA4AF] px-[19px] py-[15px]'
                            : 'border border-[#D2D2D7] dark:border-[#424245] hover:border-[#86868B]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="storage"
                          value={opt.storage}
                          checked={isSelected}
                          onChange={() => setSelected(i)}
                          className="sr-only"
                        />
                        <span className="text-[17px] font-semibold">{opt.storage}</span>
                        <span className="text-sm text-[#6E6E73] dark:text-[#86868B] text-right">
                          {optStatus === 'out-of-stock' ? 'Out of stock' : optStatus === 'coming-soon' ? 'Coming soon' : formatCurrency(opt.price) === 'TBD' ? 'Price on request' : formatCurrency(opt.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {variants.length > 1 && (
              <div className="mt-10">
                <h2 className="text-[21px] font-semibold tracking-[-0.01em]">Other options for this model</h2>
                <ul className="mt-4 grid gap-3">
                  {variants.map((v) => {
                    const current = v.id === product.id;
                    const detail = variantDetail(v.name);

                    return (
                      <li key={v.id}>
                        <Link
                          href={`/products/${v.id}`}
                          aria-current={current ? 'page' : undefined}
                          className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 transition-colors ${focusRing} ${
                            current
                              ? 'border-2 border-[#7A0C2E] dark:border-[#FDA4AF] px-[19px] py-[15px]'
                              : 'border border-[#D2D2D7] dark:border-[#424245] hover:border-[#86868B]'
                          }`}
                        >
                          <span>
                            <span className="block text-[17px] font-semibold">
                              {conditionLabel(v.conditionType ?? v.condition)}
                            </span>
                            {detail && (
                              <span className="block text-sm text-[#6E6E73] dark:text-[#86868B]">{detail}</span>
                            )}
                          </span>
                          <span className="text-sm text-[#6E6E73] dark:text-[#86868B] text-right shrink-0">
                            {productPriceText(v)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="mt-10 grid gap-3">
              {unavailable ? (
                <button
                  type="button"
                  onClick={() => {
                    trackProductEvent('notify_click', configured);
                    onNotifyMe(configured);
                  }}
                  className={`w-full rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white py-3.5 text-[17px] transition-colors cursor-pointer ${focusRing}`}
                >
                  Notify me when it&apos;s available
                </button>
              ) : (
                <a
                  href={orderUrl}
                  data-tracked
                  onClick={() => trackProductEvent('order_whatsapp', configured)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full text-center rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white py-3.5 text-[17px] transition-colors ${focusRing}`}
                >
                  Order on WhatsApp
                </a>
              )}
              <Link
                href={swapHref}
                className={`w-full text-center rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black py-3.5 text-[17px] transition-colors ${focusRing}`}
              >
                Swap your phone toward this
              </Link>
              <p className="pt-1 text-center text-sm text-[#6E6E73] dark:text-[#86868B]">
                Prefer to talk?{' '}
                <a href={`tel:${STORE_PHONE}`} className={`text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}>
                  Call the store on {STORE_PHONE}
                </a>
              </p>
            </div>

            {/* Pickup and delivery */}
            <ul className="mt-10 grid gap-4 text-[15px]">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 shrink-0 text-[#6E6E73]" strokeWidth={1.75} />
                <span>
                  <span className="block font-semibold">Pick up and inspect in store</span>
                  <span className="text-[#6E6E73] dark:text-[#86868B]">41B Adejoke Plaza, Computer Village, Ikeja</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Truck className="w-5 h-5 shrink-0 text-[#6E6E73]" strokeWidth={1.75} />
                <span>
                  <span className="block font-semibold">Delivery</span>
                  <span className="text-[#6E6E73] dark:text-[#86868B]">Same-day within Lagos, waybill nationwide</span>
                </span>
              </li>
            </ul>

            {/* Details */}
            <h2 className="mt-12 text-[21px] font-semibold tracking-[-0.01em]">Details</h2>
            <dl className="mt-2">
              <SpecRow label="Condition" value={conditionLabel(condition) || 'UK used'} />
              {activeStorage && <SpecRow label="Storage" value={activeStorage} />}
              <SpecRow
                label="Battery"
                value={product.category === 'laptop' ? 'Tested in store' : isBrandNew ? '100%, factory new' : '85% to 100%, tested'}
              />
              <SpecRow label={thirdSpec.label} value={thirdSpec.value} />
              <SpecRow label="Warranty" value={isBrandNew ? '1 year' : 'Testing warranty included'} />
              <SpecRow label="In the box" value="Device, charging cable, purchase invoice, warranty card" />
            </dl>

            {product.highlights && product.highlights.length > 0 && (
              <>
                <h2 className="mt-12 text-[21px] font-semibold tracking-[-0.01em]">Highlights</h2>
                <ul className="mt-3 grid gap-2 text-[15px] list-disc pl-5 marker:text-[#86868B]">
                  {product.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Reviews load when scrolled near */}
        <div className="mt-24">
          <LazyProductReviews product={configured} />
        </div>

        {recommendations.length > 0 && (
          <section aria-labelledby="recs-title" className="mt-24">
            <h2 id="recs-title" className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em]">
              You might also like
            </h2>
            <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {recommendations.map((p) => (
                <li key={p.id} className="flex">
                  <ProductTile product={p} className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} product={configured} />
    </div>
  );
};
