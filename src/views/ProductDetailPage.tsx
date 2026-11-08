'use client';

import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  CheckCircle,
  RefreshCw,
  MessageSquare,
  ShieldCheck,
  Truck,
  MapPin,
  Phone,
  Package,
  BatteryCharging,
  Cpu,
  Smartphone,
  Laptop,
  Share2,
} from 'lucide-react';
import type { Product } from '../types/product';
import { formatCurrency } from '../utils/currencyFormatter';
import { addRecentlyViewed } from '../utils/recentlyViewedUtils';
import { getSmartRecommendations } from '../utils/recommendationUtils';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ProductCard } from '../components/products/ProductCard';
import { ShareModal } from '../components/common/ShareModal';
import { PriceTicker } from '../components/common/PriceTicker';
import { RecentlyViewedSection } from '../components/home/RecentlyViewedSection';
import { AppImage } from '../components/common/AppImage';
import { getProductFallbackImage } from '../utils/imageUtils';
import { ProductReviewsSection } from '../components/reviews/ProductReviewsSection';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onSwapThisDevice: (product: Product) => void;
  onNotifyMe: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  onBack,
  onSelectProduct,
  onSwapThisDevice,
  onNotifyMe,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [smartRecommendations, setSmartRecommendations] = useState<Product[]>([]);

  const hasStorageOptions = Boolean(product.storageOptions && product.storageOptions.length > 0);
  const [selectedStorageIndex, setSelectedStorageIndex] = useState(() => {
    if (product.storageOptions && product.storage) {
      const idx = product.storageOptions.findIndex((o) => o.storage === product.storage);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product?.id) {
      addRecentlyViewed(product.id);
      // Generate smart suggestions based on viewed product & user history
      const recommendations = getSmartRecommendations(allProducts, product, 4);
      setSmartRecommendations(recommendations);

      if (product.storageOptions && product.storage) {
        const idx = product.storageOptions.findIndex((o) => o.storage === product.storage);
        setSelectedStorageIndex(idx >= 0 ? idx : 0);
      } else {
        setSelectedStorageIndex(0);
      }
    }
  }, [product, allProducts]);

  const activeOption = hasStorageOptions && product.storageOptions ? product.storageOptions[selectedStorageIndex] : null;
  const activePrice = activeOption?.price ?? product.price;
  const activeStorage = activeOption?.storage ?? product.storage;
  const activeBadge = activeOption?.badge ?? product.badge;

  const currentConfiguredProduct: Product = {
    ...product,
    storage: activeStorage,
    price: activePrice,
    badge: activeBadge,
  };

  const isBrandNew =
    product.conditionType === 'Brand New' || product.condition === 'Brand New';

  const orderMessage = `Hello iMart Devices, I am interested in purchasing:%0A%0A📱 *Device:* ${product.name}%0A🏷️ *Price:* ${activePrice ? formatCurrency(activePrice) : 'N/A'
    }%0A📦 *Condition:* ${product.conditionType || product.condition || 'UK Used'
    }%0A💾 *Storage:* ${activeStorage || 'Standard'
    }%0A%0AIs this currently available at your store?`;

  const orderWhatsAppUrl = `https://wa.me/2349091735644?text=${orderMessage}`;

  return (
    <div className="pt-24 pb-20 min-h-screen w-full bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Navigation Breadcrumb & Back Button & Share */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-normal text-rose-900 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Products</span>
            </button>
            <span className="text-xs text-slate-400">/</span>
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {product.brand}
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">/</span>
            <span className="text-xs font-normal text-slate-800 dark:text-slate-200 truncate max-w-[160px] sm:max-w-none hidden sm:inline">
              {product.name}
            </span>
          </div>

          <button
            onClick={() => setIsShareOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-rose-900 dark:hover:text-rose-300 hover:border-rose-300 dark:hover:border-rose-800 transition-all cursor-pointer shadow-sm"
            title="Share Device Link & Preview"
          >
            <Share2 className="w-4 h-4 text-rose-800 dark:text-rose-400" />
            <span>Share Device</span>
          </button>
        </div>

        {/* Main Product Showcase Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Image & Assurance Badges (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Image Container */}
              <div className="relative w-full h-80 sm:h-96 rounded-xl bg-gradient-to-b from-slate-100 to-slate-50 dark:from-slate-800/80 dark:to-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-6 flex items-center justify-center overflow-hidden group">
                <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
                  <Badge variant={isBrandNew ? 'rose' : 'secondary'} size="sm" className="font-normal">
                    {product.conditionType || product.condition || 'UK Used'}
                  </Badge>
                  {activeBadge && (
                    <Badge variant="warning" size="sm" className="font-normal">
                      {activeBadge}
                    </Badge>
                  )}
                </div>

                <div className="relative w-full h-full">
                  <AppImage
                    src={product.image}
                    fallbackSrc={getProductFallbackImage(product.category, product.brand)}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Verified Trust Assurances */}
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-3.5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-normal text-slate-900 dark:text-white">
                      100% Verified Authentic Hardware
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Clean IMEI, non-blacklisted, and fully factory unlocked.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-rose-800 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-normal text-slate-900 dark:text-white">
                      Fast Lagos Delivery &amp; Nationwide Waybill
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Same-day doorstep delivery within Lagos and secured interstate dispatch.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-normal text-slate-900 dark:text-white">
                      In-Store Inspection &amp; Pickup
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      41B Adejoke Plaza, Oshitelu St, Computer Village, Ikeja, Lagos.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Device Title, Specs, Highlights & Direct Action (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between h-full space-y-6">
              <div>

                <div className="flex items-center gap-2 text-xs font-normal text-rose-900 dark:text-rose-400 mb-2 uppercase tracking-wider">
                  <span>{product.brand}</span>
                  {activeStorage && (
                    <>
                      <span>•</span>
                      <span>{activeStorage}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{product.category}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-normal font-heading text-slate-900 dark:text-white leading-tight">
                  {product.name}
                </h1>

                {/* Storage Capacity Selection */}
                {hasStorageOptions && product.storageOptions && product.storageOptions.length > 0 && (
                  <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[11px] font-normal uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2.5">
                      Select Storage Capacity:
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {product.storageOptions.map((opt, idx) => {
                        const isSelected = idx === selectedStorageIndex;
                        return (
                          <button
                            key={opt.storage + '-' + idx}
                            type="button"
                            onClick={() => setSelectedStorageIndex(idx)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 cursor-pointer ${isSelected
                              ? 'bg-rose-900 text-white shadow-md ring-2 ring-rose-900/50'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-700'
                              }`}
                          >
                            <span>{opt.storage}</span>
                            <span className={`text-[11px] ${isSelected ? 'text-rose-200' : 'text-slate-400 dark:text-slate-500'}`}>
                              ({formatCurrency(opt.price)})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Price Section with Rolling PriceTicker */}
                <div className="mt-4 p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-normal text-rose-950/70 dark:text-rose-300 uppercase tracking-wider block">
                      Store Offer Price {activeStorage ? `(${activeStorage})` : ''}
                    </span>
                    <div className="text-2xl sm:text-3xl font-normal font-heading text-rose-950 dark:text-rose-200">
                      <PriceTicker value={activePrice} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-normal">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      In Stock &amp; Ready for Delivery
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-4 font-normal">
                  {product.description}
                </p>
              </div>

              {/* Technical Specifications Grid */}
              <div className="border-t border-b border-slate-100 dark:border-slate-800 py-6">
                <h3 className="text-xs font-normal uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                  <span>Device Specifications</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400 block">
                      Storage
                    </span>
                    <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                      {activeStorage || 'Standard Capacity'}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400 block">
                      Condition
                    </span>
                    <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                      {product.conditionType || product.condition || 'UK Used Grade A+'}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400 block">
                      {product.category === 'laptop' ? 'Battery Performance' : 'Battery Health'}
                    </span>
                    <span className="text-xs font-normal text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-500" />
                      {product.category === 'laptop'
                        ? 'All-Day Battery / Tested'
                        : isBrandNew
                          ? '100% Factory'
                          : '85% – 100% Tested'}
                    </span>
                  </div>

                  {/* SIM & Network - Only for iPhones */}
                  {product.category === 'iphone' ? (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                      <span className="text-[10px] uppercase font-normal text-slate-400 block">
                        SIM &amp; Network
                      </span>
                      <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                        {product.name.includes('Physical')
                          ? 'Physical SIM + eSIM'
                          : product.badge?.includes('eSIM')
                            ? 'eSIM Unlocked'
                            : 'Factory Unlocked / eSIM'}
                      </span>
                    </div>
                  ) : product.category === 'laptop' ? (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                      <span className="text-[10px] uppercase font-normal text-slate-400 block">
                        Processor / Chip
                      </span>
                      <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                        {product.model.includes('M3')
                          ? 'Apple M3 3nm Chip'
                          : product.model.includes('M2')
                            ? 'Apple M2 Silicon'
                            : 'High-Performance CPU'}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                      <span className="text-[10px] uppercase font-normal text-slate-400 block">
                        Connectivity
                      </span>
                      <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                        {product.category === 'accessories'
                          ? 'Bluetooth Wireless'
                          : '5G / Dual Connectivity'}
                      </span>
                    </div>
                  )}

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400 block">
                      Warranty
                    </span>
                    <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                      {isBrandNew ? '1 Year Warranty' : 'Testing Warranty Included'}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400 block">
                      Brand Origin
                    </span>
                    <span className="text-xs font-normal text-slate-800 dark:text-slate-200">
                      Original {product.brand}
                    </span>
                  </div>
                </div>
              </div>

              {/* Highlights List */}
              {product.highlights && product.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-normal uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                    {product.category === 'laptop' ? (
                      <Laptop className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                    )}
                    <span>Key Features &amp; Performance Highlights</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.highlights.map((highlight, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-normal"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Package In-The-Box */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
                <Package className="w-5 h-5 text-slate-500 shrink-0" />
                <div className="text-xs">
                  <span className="font-normal text-slate-900 dark:text-white">
                    What's in the Box:
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 ml-1.5 font-normal">
                    {product.name} Device, Fast-Charging Cable, Official Purchase Invoice &amp; Testing Warranty Card.
                  </span>
                </div>
              </div>

              {/* Action Buttons Block */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                <a
                  href={orderWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-normal justify-center px-3"
                    leftIcon={<MessageSquare className="w-4 h-4 shrink-0" />}
                  >
                    Place Order
                  </Button>
                </a>

                <div className="w-full flex">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full h-12 font-normal justify-center px-3 border-rose-900 dark:border-rose-700 text-rose-900 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    leftIcon={<RefreshCw className="w-4 h-4 shrink-0" />}
                    onClick={() => onSwapThisDevice(currentConfiguredProduct)}
                  >
                    Swap
                  </Button>
                </div>

                <a href="tel:08136344061" className="w-full flex">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full h-12 font-normal justify-center px-3"
                    leftIcon={<Phone className="w-4 h-4 shrink-0" />}
                  >
                    Call Store
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Feedback & Reviews Section */}
        <ProductReviewsSection product={currentConfiguredProduct} />

        {/* Smart Recommendations Section */}
        {smartRecommendations.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-normal uppercase tracking-wider text-rose-900 dark:text-rose-400 block mb-0.5">
                  Suggested For You
                </span>
                <h3 className="text-2xl font-normal font-heading text-slate-900 dark:text-white">
                  You Might Also Like
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {smartRecommendations.map((p) => (
                <div key={p.id} className="w-full h-full flex">
                  <ProductCard
                    product={p}
                    onSelectProduct={onSelectProduct}
                    onNotifyMe={onNotifyMe}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Recently Viewed Devices (excluding current product) */}
        <div className="mt-12">
          <RecentlyViewedSection
            currentProductId={product.id}
            onSelectProduct={onSelectProduct}
            onNotifyMe={onNotifyMe}
          />
        </div>

        {/* Share Product Modal */}
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          product={currentConfiguredProduct}
        />
      </div>
    </div>
  );
};
