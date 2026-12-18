'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, X, RefreshCw, LayoutGrid, List, Pencil, Check } from 'lucide-react';
import type { Product, ProductStatus } from '../types/product';
import type { ProductReview } from '../types/review';
import {
  syncProductsFromSupabase,
  getMergedProducts,
  addProduct,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
  resetProductsToDefault,
} from '../services/productService';
import { syncReviewsFromSupabase, getAllReviews, updateReviewStatus, deleteReview } from '../services/reviewService';
import { fetchSwapLeads, leadStatus, updateSwapLeadStatus, type SwapLead, type LeadStatus } from '../services/swapService';
import { fetchRestockRequests, isReadyToTell, updateRestockStatus, type RestockRequest } from '../services/restockService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { optionLabel, withMainPrice, withOptionPrice } from '../utils/productPricing';
import { formatCurrency } from '../utils/currencyFormatter';
import { getProductFallbackImage, photoPosition } from '../utils/imageUtils';
import { AppImage } from '../components/common/AppImage';
import { BrandLogo } from '../components/common/BrandLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { conditionLabel } from '../components/products/ProductTile';
import { ReviewStars } from '../components/reviews/ReviewCard';
import { useAdminSignOut } from '../components/admin/AdminGate';
import { SwapLeads, type LeadFilter } from '../components/admin/SwapLeads';
import { RestockRequests, type RestockFilter } from '../components/admin/RestockRequests';
import { DeviceFormSheet } from '../components/admin/DeviceFormSheet';
import {
  Chip,
  Switch,
  Toast,
  type ToastState,
  focusRing,
  ink,
  muted,
  panel,
  primaryPill,
  linkButton,
} from '../components/admin/AdminUI';

type ConditionFilter = 'all' | 'Brand New' | 'UK Used' | 'good-deal';

const isGoodDeal = (p: Product) =>
  p.conditionType === 'Good Deal' || p.condition === 'Good Deal' || Boolean(p.badge?.toLowerCase().includes('good deal'));

const conditionOf = (p: Product) => conditionLabel(p.conditionType || p.condition || 'UK Used');

const STATUS_LABEL: Record<string, string> = {
  available: 'In stock',
  'out-of-stock': 'Sold out',
  'coming-soon': 'Coming soon',
};

const REVIEW_STATUS: Record<string, { label: string; dot: string }> = {
  pending: { label: 'Waiting for review', dot: 'bg-[#FF9F0A]' },
  approved: { label: 'Live on the store', dot: 'bg-[#34C759]' },
  rejected: { label: 'Rejected', dot: 'bg-[#86868B]' },
};

// ----------------------------------------------------------------------------
// Inline price editor, used by both the grid and the list
// ----------------------------------------------------------------------------
function PriceEditor({
  product,
  price = product.price,
  label,
  editing,
  value,
  onStart,
  onChange,
  onSave,
  onCancel,
  size = 'md',
}: {
  product: Product;
  /** The price shown; defaults to the listing's main price. */
  price?: Product['price'];
  /** Which storage/SIM option this price is for, e.g. "256GB · eSIM". */
  label?: string;
  editing: boolean;
  value: string;
  onStart: () => void;
  onChange: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
  size?: 'sm' | 'md';
}) {
  if (editing) {
    return (
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
      >
        <input
          autoFocus
          inputMode="numeric"
          aria-label={`New price for ${product.name}${label ? `, ${label}` : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onCancel()}
          className={`h-9 w-full min-w-0 rounded-lg border border-[#7A0C2E] dark:border-[#FDA4AF] bg-white dark:bg-black px-2.5 text-[15px] tabular-nums ${ink} focus:outline-none`}
        />
        <button
          type="submit"
          aria-label="Save price"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A0C2E] text-white hover:bg-[#5E0923] cursor-pointer ${focusRing}`}
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${panel} ${ink} cursor-pointer ${focusRing}`}
        >
          <X className="h-4 w-4" />
        </button>
      </form>
    );
  }
  return (
    <button
      type="button"
      onClick={onStart}
      title="Change price"
      className={`group/price inline-flex items-center gap-1.5 rounded-md text-left cursor-pointer ${focusRing}`}
    >
      {label && <span className={`text-[13px] ${muted}`}>{label}</span>}
      <span className={`${size === 'sm' || label ? 'text-[15px]' : 'text-[17px]'} font-semibold tabular-nums ${ink}`}>
        {formatCurrency(price)}
      </span>
      <Pencil className="h-3.5 w-3.5 text-[#86868B] opacity-60 group-hover/price:opacity-100 transition-opacity" />
      <span className="sr-only">Change price</span>
    </button>
  );
}

// ----------------------------------------------------------------------------
// Admin dashboard
// ----------------------------------------------------------------------------
export const AdminDashboardPage: React.FC = () => {
  const signOut = useAdminSignOut();

  const [activeTab, setActiveTab] = useState<'inventory' | 'reviews' | 'leads' | 'restock'>('inventory');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Inventory
  const [products, setProducts] = useState<Product[]>(() => getMergedProducts());
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<ProductReview[]>(() => getAllReviews());
  const [reviewStatusFilter, setReviewStatusFilter] = useState<string>('all');

  // Swap leads
  const [leads, setLeads] = useState<SwapLead[]>([]);
  const [leadsState, setLeadsState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [leadFilter, setLeadFilter] = useState<LeadFilter>('all');

  // Restock requests
  const [restock, setRestock] = useState<RestockRequest[]>([]);
  const [restockState, setRestockState] = useState<'loading' | 'ready' | 'failed' | 'missing'>('loading');
  const [restockFilter, setRestockFilter] = useState<RestockFilter>('all');

  // Device sheet
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Inline price edit
  const [inlinePriceEditId, setInlinePriceEditId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState<string>('');

  const [toast, setToast] = useState<ToastState>(null);

  const showToast = useCallback((text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const next = { text, type };
    setToast(next);
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(type === 'error' ? [40, 60, 40] : [25]);
      } catch (_) {}
    }
    // Only clears its own message, not a newer one.
    setTimeout(() => setToast((current) => (current === next ? null : current)), 3800);
  }, []);

  const loadLeads = useCallback(async () => {
    try {
      setLeads(await fetchSwapLeads());
      setLeadsState('ready');
    } catch (err) {
      console.error('Could not load swap leads:', err);
      setLeadsState('failed');
    }
  }, []);

  const loadRestock = useCallback(async () => {
    try {
      const requests = await fetchRestockRequests();
      setRestock(requests ?? []);
      setRestockState(requests ? 'ready' : 'missing');
    } catch (err) {
      console.error('Could not load restock requests:', err);
      setRestockState('failed');
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setIsSyncing(true);
    void loadLeads();
    void loadRestock();
    try {
      const allProds = await syncProductsFromSupabase();
      if (allProds && allProds.length > 0) {
        setProducts(allProds);
      } else {
        setProducts(getMergedProducts());
      }
      const allRevs = await syncReviewsFromSupabase();
      if (allRevs && allRevs.length > 0) {
        setReviews(allRevs);
      } else {
        setReviews(getAllReviews());
      }
    } catch (err) {
      console.error('Error syncing Supabase data:', err);
      setProducts(getMergedProducts());
      setReviews(getAllReviews());
    } finally {
      setIsSyncing(false);
    }
  }, [loadLeads, loadRestock]);

  // Live updates and Supabase session
  useEffect(() => {
    loadAllData();

    if (isSupabaseConfigured()) {
      let channel: any;
      try {
        channel = supabase
          .channel('schema-admin-sync')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
            syncProductsFromSupabase().then((data) => setProducts(data));
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => {
            syncReviewsFromSupabase().then((revs) => setReviews(revs));
          })
          .subscribe();
      } catch (e) {
        console.warn('Realtime channel error:', e);
      }

      return () => {
        if (channel) supabase.removeChannel(channel);
      };
    }
  }, [loadAllData]);

  useEffect(() => {
    const handleProductSync = () => setProducts([...getMergedProducts()]);
    const handleReviewSync = () => setReviews([...getAllReviews()]);

    window.addEventListener('twd-products-updated', handleProductSync);
    window.addEventListener('twd-reviews-updated', handleReviewSync);
    return () => {
      window.removeEventListener('twd-products-updated', handleProductSync);
      window.removeEventListener('twd-reviews-updated', handleReviewSync);
    };
  }, []);

  const handleLeadStatus = async (lead: SwapLead, status: LeadStatus) => {
    try {
      await updateSwapLeadStatus(lead.id, status);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status } : l)));
      showToast(status === 'contacted' ? 'Marked as contacted' : status === 'closed' ? 'Lead closed' : 'Moved to new');
    } catch {
      showToast("Couldn't update the lead", 'error');
    }
  };

  const handleRestockStatus = async (request: RestockRequest, status: LeadStatus) => {
    try {
      await updateRestockStatus(request.id, status);
      setRestock((prev) => prev.map((r) => (r.id === request.id ? { ...r, status } : r)));
      showToast(status === 'contacted' ? 'Marked as contacted' : status === 'closed' ? 'Request closed' : 'Moved to waiting');
    } catch {
      showToast("Couldn't update the request", 'error');
    }
  };

  // Product actions
  const handleToggleSoldOut = async (product: Product) => {
    const newStatus: ProductStatus = product.status === 'out-of-stock' ? 'available' : 'out-of-stock';
    try {
      await toggleProductStatus(product.id, newStatus);
      showToast(`${product.name} is now ${newStatus === 'out-of-stock' ? 'sold out' : 'in stock'}`);
      await loadAllData();
    } catch (err) {
      showToast("Couldn't update stock", 'error');
    }
  };

  /** optionIndex is set when one storage/SIM option is repriced on its own. */
  const handleSaveInlinePrice = async (id: string, optionIndex?: number) => {
    const numPrice = Number(inlinePriceValue.replace(/[^0-9]/g, ''));
    if (!isNaN(numPrice) && numPrice > 0) {
      try {
        const product = products.find((p) => p.id === id);
        const changes = !product
          ? { price: numPrice }
          : optionIndex !== undefined
            ? withOptionPrice(product, optionIndex, numPrice)
            : withMainPrice(product, numPrice);
        await updateProduct(id, changes);
        showToast('Price updated');
        setInlinePriceEditId(null);
        await loadAllData();
      } catch (err) {
        showToast("Couldn't update price", 'error');
      }
    } else {
      setInlinePriceEditId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (window.confirm(`Delete "${product.name}" from the store?`)) {
      try {
        await deleteProduct(product.id);
        showToast(`Deleted ${product.name}`, 'info');
        await loadAllData();
      } catch {
        showToast("Couldn't delete the device", 'error');
      }
    }
  };

  // Review actions
  const handleApproveReview = async (review: ProductReview) => {
    try {
      await updateReviewStatus(review.id, 'approved');
      showToast(`${review.authorName}'s review is now live`);
      await loadAllData();
    } catch {
      showToast("Couldn't update the review", 'error');
    }
  };

  const handleRejectReview = async (review: ProductReview) => {
    try {
      await updateReviewStatus(review.id, 'rejected');
      showToast(`Rejected ${review.authorName}'s review`, 'info');
      await loadAllData();
    } catch {
      showToast("Couldn't update the review", 'error');
    }
  };

  const handleDeleteReview = async (review: ProductReview) => {
    if (window.confirm(`Delete the review from "${review.authorName}"?`)) {
      try {
        await deleteReview(review.id);
        showToast('Review deleted');
        await loadAllData();
      } catch {
        showToast("Couldn't delete the review", 'error');
      }
    }
  };

  const handleResetCatalog = async () => {
    if (window.confirm('Reset the live store? This undoes every price and stock change and removes every device you added.')) {
      try {
        await resetProductsToDefault();
        showToast('Catalogue reset');
        await loadAllData();
      } catch {
        showToast("Couldn't reset the catalogue", 'error');
      }
    }
  };

  const openEditor = (product: Product | null) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const startPriceEdit = (p: Product, optionIndex?: number) => {
    const price = optionIndex !== undefined ? p.storageOptions?.[optionIndex]?.price : p.price;
    setInlinePriceEditId(optionIndex !== undefined ? `${p.id}:${optionIndex}` : p.id);
    setInlinePriceValue(typeof price === 'number' ? String(price) : '');
  };

  /** One price per storage/SIM option when a listing has several, otherwise its main price. */
  const renderPrices = (p: Product, size?: 'sm' | 'md') => {
    const options = p.storageOptions ?? [];
    if (options.length < 2) {
      return (
        <PriceEditor
          product={p}
          size={size}
          editing={inlinePriceEditId === p.id}
          value={inlinePriceValue}
          onStart={() => startPriceEdit(p)}
          onChange={setInlinePriceValue}
          onSave={() => handleSaveInlinePrice(p.id)}
          onCancel={() => setInlinePriceEditId(null)}
        />
      );
    }
    return (
      <ul className="space-y-1">
        {options.map((o, i) => {
          const key = `${p.id}:${i}`;
          return (
            <li key={key}>
              <PriceEditor
                product={p}
                price={o.price}
                label={`${optionLabel(o)}${o.status === 'out-of-stock' ? ' · sold out' : ''}`}
                size={size}
                editing={inlinePriceEditId === key}
                value={inlinePriceValue}
                onStart={() => startPriceEdit(p, i)}
                onChange={setInlinePriceValue}
                onSave={() => handleSaveInlinePrice(p.id, i)}
                onCancel={() => setInlinePriceEditId(null)}
              />
            </li>
          );
        })}
      </ul>
    );
  };

  const resetFilters = () => {
    setBrandFilter('all');
    setStatusFilter('all');
    setConditionFilter('all');
    setSearchQuery('');
  };

  // Derived data
  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);

  const conditionCounts = useMemo(
    () => ({
      all: products.length,
      'Brand New': products.filter((p) => !isGoodDeal(p) && (p.conditionType || p.condition) === 'Brand New').length,
      'UK Used': products.filter((p) => !isGoodDeal(p) && (p.conditionType || p.condition) === 'UK Used').length,
      'good-deal': products.filter(isGoodDeal).length,
    }),
    [products]
  );

  const filteredProducts = products.filter((p) => {
    if (brandFilter !== 'all' && p.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (conditionFilter === 'good-deal') {
      if (!isGoodDeal(p)) return false;
    } else if (conditionFilter !== 'all') {
      if (isGoodDeal(p) || (p.conditionType || p.condition) !== conditionFilter) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.storage && p.storage.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const filteredReviews = reviews.filter((r) => reviewStatusFilter === 'all' || r.status === reviewStatusFilter);

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length;
  const newLeadsCount = leads.filter((l) => leadStatus(l) === 'pending').length;
  const waitingCount = restock.filter((r) => leadStatus(r) === 'pending').length;
  const readyToTellCount = restock.filter((r) => isReadyToTell(r, products)).length;
  const soldOutCount = products.filter((p) => p.status === 'out-of-stock').length;
  const filtersActive = brandFilter !== 'all' || statusFilter !== 'all' || conditionFilter !== 'all' || Boolean(searchQuery);

  const stats: { label: string; value: number; note: string; onClick: () => void }[] = [
    {
      label: 'Devices',
      value: products.length,
      note: `${products.length - soldOutCount} in stock`,
      onClick: () => {
        setActiveTab('inventory');
        resetFilters();
      },
    },
    {
      label: 'Good deals',
      value: conditionCounts['good-deal'],
      note: 'Discounted listings',
      onClick: () => {
        setActiveTab('inventory');
        resetFilters();
        setConditionFilter('good-deal');
      },
    },
    {
      label: 'Sold out',
      value: soldOutCount,
      note: soldOutCount ? 'Hidden from ordering' : 'Nothing sold out',
      onClick: () => {
        setActiveTab('inventory');
        resetFilters();
        setStatusFilter('out-of-stock');
      },
    },
    {
      label: 'Reviews waiting',
      value: pendingReviewsCount,
      note: pendingReviewsCount ? 'Need a decision' : 'All caught up',
      onClick: () => {
        setActiveTab('reviews');
        setReviewStatusFilter('pending');
      },
    },
    {
      label: 'New swap leads',
      value: newLeadsCount,
      note: newLeadsCount ? 'Waiting for a reply' : 'All followed up',
      onClick: () => {
        setActiveTab('leads');
        setLeadFilter('pending');
      },
    },
    {
      label: 'Restock requests',
      value: waitingCount,
      note: readyToTellCount ? `${readyToTellCount} back in stock` : waitingCount ? 'Waiting for stock' : 'Nobody waiting',
      onClick: () => {
        setActiveTab('restock');
        setRestockFilter('pending');
      },
    },
  ];

  const selectClass = `h-9 rounded-full ${panel} ${ink} pl-4 pr-8 text-[14px] border-0 cursor-pointer hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] ${focusRing}`;

  return (
    <div className="apple-type min-h-screen w-full bg-white dark:bg-black">
      <Toast toast={toast} />

      {/* Top bar */}
      <header className="sticky top-0 z-40 h-12 bg-white/80 dark:bg-black/80 backdrop-blur-xl backdrop-saturate-150 border-b border-black/[0.08] dark:border-white/[0.12]">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" aria-label="iMart Devices store" className={`rounded ${focusRing}`}>
              <BrandLogo
                size="sm"
                showTagline={false}
                className="[&>div:first-child]:w-7 [&>div:first-child]:h-7 [&_svg]:w-4 [&_svg]:h-4 [&>div:last-child>div]:text-base"
              />
            </Link>
            <span className="h-4 w-px bg-[#D2D2D7] dark:bg-[#424245]" aria-hidden="true" />
            <span className={`text-[14px] ${muted}`}>Admin</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => loadAllData()}
              disabled={isSyncing}
              aria-label="Refresh data"
              title="Refresh data"
              className={`flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[14px] ${ink} opacity-80 hover:opacity-100 cursor-pointer disabled:opacity-50 ${focusRing}`}
            >
              <RefreshCw className={`h-[17px] w-[17px] ${isSyncing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              <span className="hidden sm:inline">{isSyncing ? 'Refreshing…' : 'Refresh'}</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className={`hidden sm:inline-flex h-9 items-center rounded-full px-2.5 text-[14px] ${ink} opacity-80 hover:opacity-100 ${focusRing}`}
            >
              View store
            </Link>
            <ThemeToggle variant="plain" />
            <button
              type="button"
              onClick={() => signOut()}
              className={`h-8 rounded-full ${panel} px-3.5 text-[14px] ${ink} hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] cursor-pointer ${focusRing}`}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pb-24">
        {/* Heading */}
        <div className="flex flex-col gap-5 pt-10 sm:pt-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className={`text-[40px] sm:text-[48px] font-semibold leading-[1.08] tracking-[-0.02em] ${ink}`}>Store admin</h1>
            <p className={`mt-2 flex items-center gap-2 text-[17px] ${muted}`}>
              {isSupabaseConfigured() && <span className="h-2 w-2 rounded-full bg-[#34C759]" aria-hidden="true" />}
              {isSupabaseConfigured() ? 'Connected. Changes go live right away.' : 'Offline mode. Changes stay on this device.'}
            </p>
          </div>
          <button type="button" onClick={() => openEditor(null)} className={`${primaryPill} h-11 px-6 text-[17px] self-start sm:self-auto`}>
            <Plus className="h-[18px] w-[18px]" />
            Add device
          </button>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {stats.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={s.onClick}
              className={`rounded-[18px] ${panel} p-5 text-left transition-colors hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] cursor-pointer ${focusRing}`}
            >
              <span className={`block text-[14px] ${muted}`}>{s.label}</span>
              <span className={`mt-1 block text-[32px] sm:text-[40px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${ink}`}>
                {s.value}
              </span>
              <span className={`mt-2 block text-[13px] ${muted}`}>{s.note}</span>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-10 overflow-x-auto overflow-y-hidden scrollbar-none border-b border-[#D2D2D7]/70 dark:border-[#424245]">
          <div role="tablist" aria-label="Admin sections" className="flex w-max gap-4 sm:gap-6">
            {(
              [
                { id: 'inventory', label: 'Devices', count: products.length },
                { id: 'reviews', label: 'Reviews', count: pendingReviewsCount },
                { id: 'leads', label: 'Swap leads', count: newLeadsCount },
                { id: 'restock', label: 'Restock', count: waitingCount },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative flex shrink-0 items-center whitespace-nowrap gap-1.5 sm:gap-2 border-b-2 pb-3 pt-1 text-[15px] sm:text-[17px] transition-colors cursor-pointer ${focusRing} ${
                    active
                      ? `border-[#1D1D1F] dark:border-[#F5F5F7] font-semibold ${ink}`
                      : `border-transparent ${muted} hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]`
                  }`}
                >
                  {t.label}
                  {t.id !== 'inventory' ? (
                    t.count > 0 && (
                      <span className="min-w-[20px] rounded-full bg-[#7A0C2E] px-1.5 py-0.5 text-center text-[12px] font-semibold leading-none text-white tabular-nums">
                        {t.count}
                      </span>
                    )
                  ) : (
                    <span className="hidden text-[14px] font-normal text-[#86868B] tabular-nums sm:inline">{t.count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Devices                                                             */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'inventory' && (
          <section aria-label="Devices" className="pt-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-[340px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
                <input
                  type="search"
                  aria-label="Search devices"
                  placeholder="Search name, model or storage"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`h-10 w-full rounded-full ${panel} pl-10 pr-10 text-[15px] ${ink} placeholder:text-[#86868B] border border-transparent focus:outline-none focus:border-[#7A0C2E] dark:focus:border-[#FDA4AF]`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className={`absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] cursor-pointer ${focusRing}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor="admin-brand">
                  Brand
                </label>
                <select id="admin-brand" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className={selectClass}>
                  <option value="all">All brands</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="admin-status">
                  Stock
                </label>
                <select id="admin-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
                  <option value="all">Any stock</option>
                  <option value="available">In stock</option>
                  <option value="out-of-stock">Sold out</option>
                  <option value="coming-soon">Coming soon</option>
                </select>
                <div className={`hidden sm:flex items-center rounded-full ${panel} p-1`} role="group" aria-label="Layout">
                  {(
                    [
                      { id: 'grid', icon: LayoutGrid, label: 'Grid' },
                      { id: 'table', icon: List, label: 'List' },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setViewMode(v.id)}
                      aria-pressed={viewMode === v.id}
                      aria-label={v.label}
                      title={v.label}
                      className={`flex h-7 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${focusRing} ${
                        viewMode === v.id ? `bg-white dark:bg-[#3A3A3C] shadow-sm ${ink}` : 'text-[#86868B]'
                      }`}
                    >
                      <v.icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Condition chips */}
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 scrollbar-none">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'Brand New', label: 'Brand new' },
                  { id: 'UK Used', label: 'UK used' },
                  { id: 'good-deal', label: 'Good deals' },
                ] as const
              ).map((c) => (
                <Chip key={c.id} active={conditionFilter === c.id} onClick={() => setConditionFilter(c.id)} count={conditionCounts[c.id]}>
                  {c.label}
                </Chip>
              ))}
            </div>

            <div className={`mt-5 flex items-center justify-between text-[14px] ${muted}`}>
              <span aria-live="polite">
                {filteredProducts.length === products.length
                  ? `${products.length} devices`
                  : `${filteredProducts.length} of ${products.length} devices`}
              </span>
              {filtersActive && (
                <button type="button" onClick={resetFilters} className={linkButton}>
                  Clear filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className={`mt-4 rounded-[18px] ${panel} px-6 py-16 text-center`}>
                <p className={`text-[21px] font-semibold ${ink}`}>No devices match.</p>
                <p className={`mt-1 text-[15px] ${muted}`}>Try a different search, or clear the filters.</p>
                <button type="button" onClick={resetFilters} className={`${linkButton} mt-4 text-[15px]`}>
                  Clear filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
                {filteredProducts.map((p) => {
                  const soldOut = p.status === 'out-of-stock';
                  // Several options get their own price rows below, which already name them.
                  const storages = (p.storageOptions?.length ?? 0) > 1 ? [] : p.storageOptions?.length ? p.storageOptions.map(optionLabel) : p.storage ? [p.storage] : [];
                  return (
                    <li key={p.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => openEditor(p)}
                        aria-label={`Edit ${p.name}`}
                        className={`group relative block aspect-square w-full overflow-hidden rounded-2xl ${panel} cursor-pointer ${focusRing}`}
                      >
                        <AppImage
                          src={p.image}
                          fallbackSrc={getProductFallbackImage(p.category, p.brand)}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 50vw, 280px"
                          className={`object-cover ${photoPosition(p.image)} transition-transform duration-500 ease-out group-hover:scale-[1.03] ${soldOut ? 'opacity-50 grayscale' : ''}`}
                        />
                        {soldOut && (
                          <span className="absolute left-3 top-3 rounded-full bg-white/90 dark:bg-black/80 px-2.5 py-1 text-[12px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] backdrop-blur">
                            Sold out
                          </span>
                        )}
                      </button>

                      <div className="mt-3 flex flex-1 flex-col">
                        <p className={`text-[12px] ${isGoodDeal(p) ? 'text-[#B64400] dark:text-[#FF9F0A]' : muted}`}>
                          {isGoodDeal(p) ? 'Good deal' : conditionOf(p)}
                          {p.badge && !isGoodDeal(p) ? ` · ${p.badge}` : ''}
                        </p>
                        <h3 className={`mt-0.5 line-clamp-2 text-[15px] font-semibold leading-[1.3] ${ink}`}>{p.name}</h3>
                        {storages.length > 0 && <p className={`mt-0.5 truncate text-[13px] ${muted}`}>{storages.join(' · ')}</p>}

                        <div className="mt-2">{renderPrices(p)}</div>

                        <div className="mt-auto pt-3">
                          <div className="flex items-center justify-between gap-2 border-t border-[#D2D2D7]/70 dark:border-[#424245] pt-3">
                            <span className={`text-[13px] ${soldOut ? muted : ink}`}>{soldOut ? 'Sold out' : 'In stock'}</span>
                            <Switch checked={!soldOut} onChange={() => handleToggleSoldOut(p)} label={`${p.name} in stock`} />
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                            <button type="button" onClick={() => openEditor(p)} className={linkButton}>
                              Edit
                            </button>
                            <Link href={`/products/${p.id}`} target="_blank" className={linkButton}>
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              className={`text-[14px] text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF6961] cursor-pointer rounded ${focusRing}`}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-[15px]">
                  <thead>
                    <tr className={`border-b border-[#D2D2D7] dark:border-[#424245] text-[13px] whitespace-nowrap ${muted}`}>
                      <th className="py-3 pr-4 font-normal">Device</th>
                      <th className="py-3 pr-4 font-normal">Condition</th>
                      <th className="py-3 pr-4 font-normal">Storage</th>
                      <th className="py-3 pr-4 font-normal">Price</th>
                      <th className="py-3 pr-4 font-normal">In stock</th>
                      <th className="py-3 font-normal text-right">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D2D2D7]/70 dark:divide-[#424245]">
                    {filteredProducts.map((p) => {
                      const soldOut = p.status === 'out-of-stock';
                      return (
                        <tr key={p.id} className="align-middle">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <span className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl ${panel}`}>
                                <AppImage
                                  src={p.image}
                                  fallbackSrc={getProductFallbackImage(p.category, p.brand)}
                                  alt=""
                                  fill
                                  sizes="48px"
                                  className={`object-cover ${photoPosition(p.image)} ${soldOut ? 'opacity-50 grayscale' : ''}`}
                                />
                              </span>
                              <span className="min-w-0">
                                <span className={`block truncate font-semibold ${ink}`}>{p.name}</span>
                                <span className={`block truncate text-[13px] ${muted}`}>{p.brand}</span>
                              </span>
                            </div>
                          </td>
                          <td className={`py-3 pr-4 whitespace-nowrap ${isGoodDeal(p) ? 'text-[#B64400] dark:text-[#FF9F0A]' : ink}`}>
                            {isGoodDeal(p) ? 'Good deal' : conditionOf(p)}
                          </td>
                          <td className={`py-3 pr-4 ${muted}`}>
                            {p.storageOptions?.length ? [...new Set(p.storageOptions.map((o) => o.storage))].join(', ') : p.storage || '—'}
                          </td>
                          <td className="py-3 pr-4 w-[260px]">{renderPrices(p, 'sm')}</td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <Switch checked={!soldOut} onChange={() => handleToggleSoldOut(p)} label={`${p.name} in stock`} />
                              {p.status === 'coming-soon' && <span className={`text-[13px] ${muted}`}>{STATUS_LABEL[p.status]}</span>}
                            </div>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-4">
                              <button type="button" onClick={() => openEditor(p)} className={linkButton}>
                                Edit
                              </button>
                              <Link href={`/products/${p.id}`} target="_blank" className={linkButton}>
                                View
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className={`text-[14px] text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF6961] cursor-pointer rounded ${focusRing}`}
                              >
                                Delete
                              </button>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-14 border-t border-[#D2D2D7]/70 dark:border-[#424245] pt-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className={`text-[13px] ${muted}`}>Undo every upload and price change, and go back to the original catalogue.</p>
              <button
                type="button"
                onClick={handleResetCatalog}
                className={`self-start text-[14px] text-[#D70015] dark:text-[#FF6961] hover:underline underline-offset-2 cursor-pointer rounded ${focusRing}`}
              >
                Reset catalogue
              </button>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* Reviews                                                             */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'leads' && (
          <SwapLeads
            leads={leads}
            loaded={leadsState === 'ready'}
            failed={leadsState === 'failed'}
            filter={leadFilter}
            onFilter={setLeadFilter}
            onRetry={loadLeads}
            onStatus={handleLeadStatus}
          />
        )}

        {activeTab === 'restock' && (
          <RestockRequests
            requests={restock}
            products={products}
            state={restockState}
            filter={restockFilter}
            onFilter={setRestockFilter}
            onRetry={loadRestock}
            onStatus={handleRestockStatus}
          />
        )}

        {activeTab === 'reviews' && (
          <section aria-label="Reviews" className="pt-6">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 scrollbar-none">
              {(
                [
                  { id: 'all', label: 'All', count: reviews.length },
                  { id: 'pending', label: 'Waiting', count: pendingReviewsCount },
                  { id: 'approved', label: 'Live', count: reviews.filter((r) => r.status === 'approved').length },
                  { id: 'rejected', label: 'Rejected', count: reviews.filter((r) => r.status === 'rejected').length },
                ] as const
              ).map((s) => (
                <Chip key={s.id} active={reviewStatusFilter === s.id} onClick={() => setReviewStatusFilter(s.id)} count={s.count}>
                  {s.label}
                </Chip>
              ))}
            </div>
            <p className={`mt-3 text-[14px] ${muted}`}>Only approved reviews show on product pages.</p>

            {filteredReviews.length > 0 ? (
              <ul className="mt-6 space-y-3">
                {filteredReviews.map((rev) => {
                  const st = REVIEW_STATUS[rev.status] ?? REVIEW_STATUS.pending;
                  return (
                    <li key={rev.id} className={`rounded-[18px] ${panel} p-5 sm:p-6`}>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] ${muted}`}>
                            <span className="inline-flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-full ${st.dot}`} aria-hidden="true" />
                              {st.label}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{rev.productName || rev.productId}</span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={rev.createdAt}>
                              {new Date(rev.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </time>
                          </p>
                          <p className={`mt-2 text-[17px] font-semibold ${ink}`}>
                            {rev.authorName}
                            {rev.authorLocation && <span className={`font-normal ${muted}`}>, {rev.authorLocation}</span>}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <ReviewStars rating={rev.rating} className="h-3.5 w-3.5" />
                            <span className="sr-only">{rev.rating} out of 5 stars</span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {rev.status !== 'approved' && (
                            <button type="button" onClick={() => handleApproveReview(rev)} className={`${primaryPill} h-9 px-4 text-[14px]`}>
                              Approve
                            </button>
                          )}
                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleRejectReview(rev)}
                              className={`inline-flex h-9 items-center rounded-full bg-white dark:bg-black px-4 text-[14px] ${ink} hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] cursor-pointer ${focusRing}`}
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev)}
                            className={`ml-1 text-[14px] text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF6961] cursor-pointer rounded ${focusRing}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {rev.title && <p className={`mt-4 text-[15px] font-semibold ${ink}`}>{rev.title}</p>}
                      <p className={`${rev.title ? 'mt-1' : 'mt-4'} whitespace-pre-wrap text-[15px] leading-[1.5] ${ink}`}>{rev.comment}</p>

                      {rev.media && rev.media.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {rev.media.map((m, idx) => (
                            <div key={m.id || idx} className="relative h-20 w-20 overflow-hidden rounded-xl bg-black">
                              {m.type === 'video' ? (
                                <video src={m.url} controls className="h-full w-full object-cover" />
                              ) : (
                                <a href={m.url} target="_blank" rel="noopener noreferrer" className={`relative block h-full w-full ${focusRing}`}>
                                  <AppImage src={m.url} alt={`Photo from ${rev.authorName}`} fill sizes="80px" className="object-cover" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className={`mt-6 rounded-[18px] ${panel} px-6 py-16 text-center`}>
                <p className={`text-[21px] font-semibold ${ink}`}>
                  {reviewStatusFilter === 'pending' ? 'All caught up.' : 'No reviews here.'}
                </p>
                <p className={`mt-1 text-[15px] ${muted}`}>
                  {reviewStatusFilter === 'pending' ? 'Every review has been approved or rejected.' : 'Try another filter.'}
                </p>
              </div>
            )}
          </section>
        )}
      </main>

      <DeviceFormSheet
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        editingProduct={editingProduct}
        onSave={async (prodData) => {
          try {
            if (editingProduct) {
              await updateProduct(editingProduct.id, prodData);
              showToast(`Saved ${prodData.name}`);
            } else {
              await addProduct(prodData as any);
              showToast(`Added ${prodData.name}`);
            }
            setIsProductModalOpen(false);
            loadAllData();
          } catch (err) {
            showToast("Couldn't save the device", 'error');
          }
        }}
      />
    </div>
  );
};
