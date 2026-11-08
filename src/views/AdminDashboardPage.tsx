'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  Edit,
  Eye,
  ShieldCheck,
  Lock,
  Unlock,
  Flame,
  Clock,
  ExternalLink,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  RefreshCw,
  Home,
  ArrowLeft,
  AlertTriangle,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Sparkles,
  Smartphone,
  ChevronRight,
  Tag,
  DollarSign,
  Layers,
  Star,
  Film,
  KeyRound,
  Filter,
  RotateCcw,
} from 'lucide-react';
import type {
  Product,
  ProductBrand,
  ProductCategory,
  ProductCondition,
  ProductStatus,
  ConditionType,
  StorageOption,
} from '../types/product';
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
import {
  syncReviewsFromSupabase,
  getAllReviews,
  updateReviewStatus,
  deleteReview,
} from '../services/reviewService';
import {
  supabase,
  isSupabaseConfigured,
  uploadToSupabaseStorage,
  STORAGE_BUCKETS,
} from '../lib/supabase';
import { formatCurrency } from '../utils/currencyFormatter';
import { getProductFallbackImage, DEFAULT_FALLBACK_IMAGE } from '../utils/imageUtils';
import { AppImage } from '../components/common/AppImage';
import { BrandLogo } from '../components/common/BrandLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Button } from '../components/common/Button';

// ----------------------------------------------------------------------------
// CONSTANTS & APPLE SPRINGS
// ----------------------------------------------------------------------------
const ADMIN_PIN_DEFAULT = '8899';
const VALID_GATE_KEYS = ['twd2026', 'imart2026', 'admin', 'admin8899', 'imart-admin', 'twd-secret'];
const MAX_PIN_ATTEMPTS = 4;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

// Apple Design Spring Physics (WWDC 2018 Fluid Interfaces)
const springDamped = { type: 'spring' as const, damping: 26, stiffness: 320, mass: 0.9 };
const springSnappy = { type: 'spring' as const, damping: 22, stiffness: 400 };
const springBouncy = { type: 'spring' as const, damping: 18, stiffness: 320, bounce: 0.15 };

// Apple-style Switch component
const AppleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  activeColor?: string;
}> = ({ checked, onChange, disabled = false, size = 'md', activeColor = 'bg-emerald-500' }) => {
  const isSm = size === 'sm';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative inline-flex items-center shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-out focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
        isSm ? 'h-5 w-9' : 'h-6 w-11'
      } ${checked ? activeColor : 'bg-slate-300 dark:bg-white/20'}`}
    >
      <motion.span
        layout
        transition={springSnappy}
        className={`pointer-events-none inline-block transform rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] ${
          isSm ? 'h-4 w-4' : 'h-5 w-5'
        } ${checked ? (isSm ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0.5'}`}
      />
    </button>
  );
};

// ----------------------------------------------------------------------------
// MAIN ADMIN DASHBOARD COMPONENT
// ----------------------------------------------------------------------------
export const AdminDashboardPage: React.FC = () => {
  // Gate State (Controls whether the Admin Portal URL is accessible or shows 404)
  const [isGateChecked, setIsGateChecked] = useState(false);
  const [isGateUnlocked, setIsGateUnlocked] = useState(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinErrorMessage, setPinErrorMessage] = useState('');
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [pinShakeKey, setPinShakeKey] = useState(0);

  // Active View / Tab: 'inventory' | 'reviews' | 'deals'
  const [activeTab, setActiveTab] = useState<'inventory' | 'reviews' | 'deals'>('inventory');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Inventory Data
  const [products, setProducts] = useState<Product[]>(() => getMergedProducts());
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<string>('all');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Review Data
  const [reviews, setReviews] = useState<ProductReview[]>(() => getAllReviews());
  const [reviewStatusFilter, setReviewStatusFilter] = useState<string>('all');

  // Modal States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Fast inline price editing
  const [inlinePriceEditId, setInlinePriceEditId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState<string>('');

  // Toast / Capsule Notification banner
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(type === 'error' ? [40, 60, 40] : [25]);
      } catch (_) {}
    }
    setTimeout(() => setToastMessage(null), 3800);
  }, []);

  // 1. Check Secret URL Gate & Lockout Status
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const now = Date.now();
      const lockoutUntil = Number(localStorage.getItem('twd_admin_lockout_until') || 0);

      if (lockoutUntil > now) {
        setIsLockedOut(true);
        const minsLeft = Math.ceil((lockoutUntil - now) / 60000);
        setPinErrorMessage(`Access locked due to failed attempts. Try again in ${minsLeft}m.`);
      } else {
        localStorage.removeItem('twd_admin_lockout_until');
      }

      // Check if session has gate unlocked
      const hasSessionPass = sessionStorage.getItem('twd_admin_gate_unlocked') === 'true';

      // Check URL query params for secret access key (e.g. /admin?access=twd2026 or ?key=imart2026)
      const params = new URLSearchParams(window.location.search);
      const accessKey =
        params.get('access') || params.get('key') || params.get('token') || params.get('pass');

      if (accessKey && VALID_GATE_KEYS.includes(accessKey.toLowerCase().trim())) {
        sessionStorage.setItem('twd_admin_gate_unlocked', 'true');
        setIsGateUnlocked(true);
        window.history.replaceState({}, '', window.location.pathname);
      } else if (hasSessionPass) {
        setIsGateUnlocked(true);
      } else {
        setIsGateUnlocked(false);
      }

      setIsGateChecked(true);
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setIsSyncing(true);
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
  }, []);

  // Real-time Postgres changes subscription & Auth check
  useEffect(() => {
    loadAllData();

    if (isSupabaseConfigured()) {
      supabase.auth.getSession().then(({ data }) => {
        if (data?.session) {
          setIsAuthenticated(true);
        }
      });
      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          setIsAuthenticated(true);
        }
      });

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
        authListener.subscription.unsubscribe();
        if (channel) {
          supabase.removeChannel(channel);
        }
      };
    }
  }, [loadAllData]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
    const handleProductSync = () => setProducts([...getMergedProducts()]);
    const handleReviewSync = () => setReviews([...getAllReviews()]);

    if (typeof window !== 'undefined') {
      window.addEventListener('twd-products-updated', handleProductSync);
      window.addEventListener('twd-reviews-updated', handleReviewSync);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('twd-products-updated', handleProductSync);
        window.removeEventListener('twd-reviews-updated', handleReviewSync);
      }
    };
  }, [isAuthenticated, loadAllData]);

  // PIN validation handler
  const processPinCheck = useCallback(
    async (pinToCheck: string) => {
      const now = Date.now();
      const lockoutUntil = Number(localStorage.getItem('twd_admin_lockout_until') || 0);

      if (lockoutUntil > now) {
        const minsLeft = Math.ceil((lockoutUntil - now) / 60000);
        setPinErrorMessage(`Access locked. Try again in ${minsLeft} minute(s).`);
        setPinError(true);
        setPinShakeKey((k) => k + 1);
        return;
      }

      const cleanPin = pinToCheck.trim();
      if (
        cleanPin === ADMIN_PIN_DEFAULT ||
        cleanPin.toLowerCase() === 'admin' ||
        cleanPin.toLowerCase() === 'imart2026'
      ) {
        localStorage.removeItem('twd_admin_failed_pin_attempts');
        localStorage.removeItem('twd_admin_lockout_until');
        setIsAuthenticated(true);
        setPinError(false);
        setPinErrorMessage('');
        showToast('Admin Portal unlocked', 'success');
        await loadAllData();
      } else {
        const failed = Number(localStorage.getItem('twd_admin_failed_pin_attempts') || 0) + 1;
        localStorage.setItem('twd_admin_failed_pin_attempts', String(failed));

        setPinError(true);
        setPinShakeKey((k) => k + 1);
        setEnteredPin('');

        if (failed >= MAX_PIN_ATTEMPTS) {
          const lockTime = now + LOCKOUT_DURATION_MS;
          localStorage.setItem('twd_admin_lockout_until', String(lockTime));
          setIsLockedOut(true);
          setPinErrorMessage('Too many failed attempts. Locked for 15 minutes.');
        } else {
          setPinErrorMessage(`Incorrect PIN. ${MAX_PIN_ATTEMPTS - failed} attempt(s) remaining.`);
        }
      }
    },
    [loadAllData, showToast]
  );

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await processPinCheck(enteredPin);
  };

  const handleKeypadPress = (val: string) => {
    if (isLockedOut) return;
    if (enteredPin.length < 8) {
      const next = enteredPin + val;
      setEnteredPin(next);
      setPinError(false);
      if (next.length === 4) {
        processPinCheck(next);
      }
    }
  };

  const handleKeypadDelete = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setPinError(false);
  };

  const handleLogout = async () => {
    setIsAuthenticated(false);
    setEnteredPin('');
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    showToast('Signed out of Admin Portal', 'info');
  };

  // Toggle Sold Out status
  const handleToggleSoldOut = async (product: Product) => {
    const newStatus: ProductStatus = product.status === 'out-of-stock' ? 'available' : 'out-of-stock';
    try {
      await toggleProductStatus(product.id, newStatus);
      showToast(
        `${product.name} is now ${newStatus === 'out-of-stock' ? 'Sold Out' : 'Available in stock'}.`,
        'success'
      );
      await loadAllData();
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  // Save Inline Price
  const handleSaveInlinePrice = async (id: string) => {
    const numPrice = Number(inlinePriceValue.replace(/[^0-9]/g, ''));
    if (!isNaN(numPrice) && numPrice > 0) {
      try {
        await updateProduct(id, { price: numPrice });
        showToast('Price updated successfully.');
        setInlinePriceEditId(null);
        await loadAllData();
      } catch (err) {
        showToast('Failed to update price', 'error');
      }
    } else {
      setInlinePriceEditId(null);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (product: Product) => {
    if (window.confirm(`Delete "${product.name}" from store catalog?`)) {
      await deleteProduct(product.id);
      showToast(`Deleted ${product.name}`, 'info');
      await loadAllData();
    }
  };

  // Review Verification Actions
  const handleApproveReview = async (review: ProductReview) => {
    await updateReviewStatus(review.id, 'approved');
    showToast(`Approved review from ${review.authorName}. Visible on store.`);
    await loadAllData();
  };

  const handleRejectReview = async (review: ProductReview) => {
    await updateReviewStatus(review.id, 'rejected');
    showToast(`Rejected review from ${review.authorName}.`, 'info');
    await loadAllData();
  };

  const handleDeleteReview = async (review: ProductReview) => {
    if (window.confirm(`Delete review from "${review.authorName}"?`)) {
      await deleteReview(review.id);
      showToast('Review permanently deleted.');
      await loadAllData();
    }
  };

  // Reset store to default
  const handleResetCatalog = async () => {
    if (window.confirm('Reset all custom uploaded products and price overrides back to original store defaults?')) {
      await resetProductsToDefault();
      showToast('Catalog restored to default defaults.');
      await loadAllData();
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    if (brandFilter !== 'all' && p.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (conditionFilter === 'good-deal') {
      const isGoodDeal =
        p.conditionType === 'Good Deal' ||
        p.condition === 'Good Deal' ||
        p.badge?.toLowerCase().includes('good deal');
      if (!isGoodDeal) return false;
    } else if (conditionFilter !== 'all' && (p.conditionType || p.condition) !== conditionFilter) {
      return false;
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

  // Filtered Reviews
  const filteredReviews = reviews.filter((r) => {
    if (reviewStatusFilter !== 'all' && r.status !== reviewStatusFilter) return false;
    return true;
  });

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length;
  const soldOutCount = products.filter((p) => p.status === 'out-of-stock').length;
  const goodDealsCount = products.filter(
    (p) =>
      p.conditionType === 'Good Deal' ||
      p.condition === 'Good Deal' ||
      p.badge?.toLowerCase().includes('good deal')
  ).length;

  // --------------------------------------------------------------------------
  // GATE SCREEN (Shows Apple-style 404 if accessed without valid secret access key)
  // --------------------------------------------------------------------------
  if (isGateChecked && !isGateUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F5F5F7] dark:bg-[#000000] text-slate-900 dark:text-slate-100 transition-colors">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springDamped}
          className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.06)] text-center space-y-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center font-mono text-2xl font-bold tracking-tight">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
              The page you are looking for does not exist or requires an authorized key to unlock.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold tracking-wide hover:opacity-90 active:scale-[0.97] transition-transform duration-100 ease-out"
            >
              <Home className="w-4 h-4" />
              <span>Back to Store</span>
            </Link>
            <Link
              href="/#devices"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-black/[0.05] dark:bg-white/[0.08] text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-black/[0.08] dark:hover:bg-white/[0.12] active:scale-[0.97] transition-transform duration-100 ease-out"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // PIN LOCK SCREEN (Apple iOS / macOS Style Passcode Shield)
  // --------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#F5F5F7] dark:bg-[#000000] text-slate-900 dark:text-white relative overflow-hidden transition-colors">
        {/* Ambient Apple Glass Gradient */}
        <div className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-30">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-rose-500/20 via-purple-500/10 to-indigo-500/20 blur-3xl" />
        </div>

        <motion.div
          key={pinShakeKey}
          initial={{ opacity: 0, y: 15 }}
          animate={
            pinError
              ? { x: [-12, 12, -8, 8, -4, 4, 0], opacity: 1, y: 0 }
              : { opacity: 1, y: 0 }
          }
          transition={springDamped}
          className="relative z-10 w-full max-w-sm sm:max-w-md p-6 sm:p-8 rounded-[32px] bg-white/75 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)] text-center space-y-6"
        >
          {/* Glowing Lock Badge */}
          <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/30">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-rose-600 dark:text-rose-400">
              Security Verification
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Admin Passcode
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
              Enter your administrator security PIN to manage devices, prices, and reviews.
            </p>
          </div>

          {/* Passcode Indicator Dots (iOS Style) */}
          <div className="flex items-center justify-center gap-4 py-2">
            {[0, 1, 2, 3].map((idx) => {
              const isFilled = enteredPin.length > idx;
              return (
                <motion.div
                  key={idx}
                  animate={{
                    scale: isFilled ? [1, 1.25, 1] : 1,
                    backgroundColor: isFilled
                      ? pinError
                        ? '#E11D48'
                        : '#000000'
                      : 'transparent',
                  }}
                  transition={{ duration: 0.18 }}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                    isFilled
                      ? pinError
                        ? 'border-rose-600 bg-rose-600'
                        : 'border-slate-900 dark:border-white dark:bg-white'
                      : pinError
                      ? 'border-rose-500'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                />
              );
            })}
          </div>

          {/* Error Message Alert */}
          {pinError && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{pinErrorMessage || 'Incorrect PIN. Try again.'}</span>
            </motion.p>
          )}

          {/* iOS-Style Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3 sm:gap-3.5 max-w-[280px] mx-auto pt-2">
            {[
              { num: '1', sub: '' },
              { num: '2', sub: 'ABC' },
              { num: '3', sub: 'DEF' },
              { num: '4', sub: 'GHI' },
              { num: '5', sub: 'JKL' },
              { num: '6', sub: 'MNO' },
              { num: '7', sub: 'PQRS' },
              { num: '8', sub: 'TUV' },
              { num: '9', sub: 'WXYZ' },
            ].map((key) => (
              <motion.button
                key={key.num}
                type="button"
                whileTap={{ scale: 0.92 }}
                disabled={isLockedOut}
                onClick={() => handleKeypadPress(key.num)}
                className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] active:bg-black/[0.12] dark:active:bg-white/[0.2] flex flex-col items-center justify-center text-slate-900 dark:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed select-none"
              >
                <span className="text-2xl font-normal leading-none">{key.num}</span>
                {key.sub && (
                  <span className="text-[9px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                    {key.sub}
                  </span>
                )}
              </motion.button>
            ))}

            {/* Clear / Cancel Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setEnteredPin('');
                setPinError(false);
              }}
              className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full flex items-center justify-center text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer select-none"
            >
              Clear
            </motion.button>

            {/* 0 Key */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              disabled={isLockedOut}
              onClick={() => handleKeypadPress('0')}
              className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] active:bg-black/[0.12] dark:active:bg-white/[0.2] flex flex-col items-center justify-center text-slate-900 dark:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed select-none"
            >
              <span className="text-2xl font-normal leading-none">0</span>
              <span className="text-[9px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                +
              </span>
            </motion.button>

            {/* Backspace Key */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleKeypadDelete}
              className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer select-none"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Physical Keyboard Direct Input Fallback Form */}
          <form onSubmit={handleLogin} className="pt-2">
            <input
              type="password"
              maxLength={8}
              value={enteredPin}
              onChange={(e) => {
                setEnteredPin(e.target.value);
                setPinError(false);
              }}
              placeholder="Or type PIN with keyboard"
              disabled={isLockedOut}
              className="w-full text-center text-xs px-4 py-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] text-slate-700 dark:text-slate-300 placeholder-slate-400 focus:outline-none focus:border-rose-500 transition-colors"
            />
          </form>

          <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // MAIN ADMIN DASHBOARD INTERFACE (Fluid, Apple-Style HIG Design)
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] dark:bg-[#000000] text-slate-900 dark:text-slate-100 transition-colors duration-200 pb-28 sm:pb-24 selection:bg-rose-500 selection:text-white">
      {/* Dynamic Island / Capsule Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            transition={springSnappy}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full backdrop-blur-2xl bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 border border-white/20 dark:border-black/10 shadow-[0_12px_40px_rgba(0,0,0,0.3)] flex items-center gap-2.5 text-xs sm:text-sm font-medium tracking-tight pointer-events-none"
          >
            {toastMessage.type === 'error' ? (
              <XCircle className="w-4 h-4 text-rose-400 dark:text-rose-600 shrink-0" />
            ) : toastMessage.type === 'info' ? (
              <Clock className="w-4 h-4 text-amber-400 dark:text-amber-600 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted Floating Top Chrome / Navigation Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-2xl bg-white/75 dark:bg-[#12111A]/80 border-b border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 px-4 sm:px-8 py-3 transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
          {/* Left: Brand + Admin Pill */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link href="/" className="cursor-pointer active:scale-95 transition-transform">
              <BrandLogo size="md" />
            </Link>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.08]">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span className="text-[11px] font-semibold tracking-wide text-slate-800 dark:text-slate-200">
                Admin
              </span>
            </div>
          </div>

          {/* Right: Controls & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Supabase Realtime Sync Badge */}
            {isSupabaseConfigured() && (
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Supabase Live ({products.length})</span>
              </div>
            )}

            {/* Sync Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => loadAllData()}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
              title="Sync catalog with backend"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-rose-500' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync'}</span>
            </motion.button>

            {/* Store Preview Link */}
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors active:scale-95"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Store</span>
            </Link>

            {/* Apple Theme Toggle */}
            <ThemeToggle />

            {/* Sign Out Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Lock
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        {/* Apple HIG Metric Cards (Health/Settings style widgets) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {/* Card 1: Devices */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={springSnappy}
            className="p-5 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-medium tracking-tight">Total Catalog</span>
              <div className="w-7 h-7 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <Package className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {products.length}
              </span>
              <span className="text-[11px] font-medium text-slate-500">models</span>
            </div>
          </motion.div>

          {/* Card 2: Good Deals */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={springSnappy}
            className="p-5 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-medium tracking-tight">Good Deals</span>
              <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Flame className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-amber-600 dark:text-amber-400">
                {goodDealsCount}
              </span>
              <span className="text-[11px] font-medium text-amber-600/80 dark:text-amber-400/80">
                featured
              </span>
            </div>
          </motion.div>

          {/* Card 3: Sold Out */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={springSnappy}
            className="p-5 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-medium tracking-tight">Sold Out</span>
              <div className="w-7 h-7 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <XCircle className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-rose-600 dark:text-rose-400">
                {soldOutCount}
              </span>
              <span className="text-[11px] font-medium text-rose-600/80">out of stock</span>
            </div>
          </motion.div>

          {/* Card 4: Reviews */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={springSnappy}
            className="p-5 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-xs font-medium tracking-tight">Pending Reviews</span>
              <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">
                {pendingReviewsCount}
              </span>
              {pendingReviewsCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                  Needs review
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-400">All clear</span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Apple Segmented Control Bar & Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Segmented Control Pill Switcher */}
          <div className="relative p-1 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.08] flex items-center backdrop-blur-md overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'inventory'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {activeTab === 'inventory' && (
                <motion.div
                  layoutId="appleTabPill"
                  transition={springDamped}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-[#2C2C2E] shadow-sm border border-black/[0.04] dark:border-white/[0.1]"
                />
              )}
              <Package className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Inventory ({products.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {activeTab === 'reviews' && (
                <motion.div
                  layoutId="appleTabPill"
                  transition={springDamped}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-[#2C2C2E] shadow-sm border border-black/[0.04] dark:border-white/[0.1]"
                />
              )}
              <ShieldCheck className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Reviews</span>
              {pendingReviewsCount > 0 && (
                <span className="relative z-10 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500 text-white leading-none">
                  {pendingReviewsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setActiveTab('inventory');
                setConditionFilter('good-deal');
              }}
              className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                conditionFilter === 'good-deal'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500 relative z-10" />
              <span className="relative z-10">Good Deals ({goodDealsCount})</span>
            </button>
          </div>

          {/* Right Action: Add Device Button */}
          <div className="flex items-center gap-2.5">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-rose-600/25 cursor-pointer active:scale-95 transition-transform duration-100"
            >
              <Plus className="w-4 h-4" />
              <span>Add Device</span>
            </motion.button>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: DEVICE INVENTORY */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'inventory' && (
          <div className="space-y-5">
            {/* Filter and Search Bar (Apple macOS Finder Toolbar Style) */}
            <div className="p-3.5 sm:p-4 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
              {/* Search Input */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search model, name, brand, storage..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-2xl bg-black/[0.03] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Desktop Filters & View Switcher */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
                {/* Brand Filter */}
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Brands</option>
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Google">Google</option>
                  <option value="Dell">Dell / Laptops</option>
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="available">In Stock</option>
                  <option value="out-of-stock">Sold Out</option>
                  <option value="coming-soon">Coming Soon</option>
                </select>

                {/* Condition Filter */}
                <select
                  value={conditionFilter}
                  onChange={(e) => setConditionFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Conditions</option>
                  <option value="good-deal">Good Deals</option>
                  <option value="Brand New">Brand New</option>
                  <option value="UK Used">UK Used</option>
                </select>

                {/* Reset Filters Chip */}
                {(brandFilter !== 'all' ||
                  statusFilter !== 'all' ||
                  conditionFilter !== 'all' ||
                  searchQuery) && (
                  <button
                    onClick={() => {
                      setBrandFilter('all');
                      setStatusFilter('all');
                      setConditionFilter('all');
                      setSearchQuery('');
                    }}
                    className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-medium cursor-pointer transition-colors"
                    title="Reset all filters"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* View Mode Toggle (Grid vs Table) */}
                <div className="hidden sm:flex items-center p-0.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06]">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-[#2C2C2E] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-white dark:bg-[#2C2C2E] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    }`}
                    title="Table View"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="p-12 rounded-3xl bg-white/70 dark:bg-[#1C1C1E]/70 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] text-center space-y-3">
                <Package className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600" />
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                  No devices match your criteria
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try clearing your search query or adjusting the selected brand and condition
                  filters.
                </p>
                <button
                  onClick={() => {
                    setBrandFilter('all');
                    setStatusFilter('all');
                    setConditionFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold hover:bg-black/[0.08] transition-colors"
                >
                  Reset filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              /* ----------------------------------------------------------- */
              /* APPLE PRODUCT CARDS GRID (Super responsive on phone & iPad)  */
              /* ----------------------------------------------------------- */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((p) => {
                  const isSoldOut = p.status === 'out-of-stock';
                  const isGoodDeal =
                    p.conditionType === 'Good Deal' ||
                    p.condition === 'Good Deal' ||
                    p.badge?.toLowerCase().includes('good deal');

                  return (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={springSnappy}
                      className="group relative rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between overflow-hidden"
                    >
                      {/* Top Media Stage */}
                      <div className="relative aspect-4/3 w-full bg-slate-100 dark:bg-black/40 p-4 flex items-center justify-center overflow-hidden">
                        <div className="relative w-full h-full">
                          <AppImage
                            src={p.image}
                            fallbackSrc={getProductFallbackImage(p.category, p.brand)}
                            alt={p.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 240px"
                            className="object-contain group-hover:scale-105 transition-transform duration-300 ease-out"
                          />
                        </div>

                        {/* Condition Badge */}
                        <div className="absolute top-3 left-3 flex flex-col gap-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide backdrop-blur-md shadow-xs ${
                              isGoodDeal
                                ? 'bg-amber-500/90 text-white'
                                : p.conditionType === 'Brand New' || p.condition === 'Brand New'
                                ? 'bg-rose-500/90 text-white'
                                : 'bg-black/60 text-white'
                            }`}
                          >
                            {p.conditionType || p.condition || 'UK Used'}
                          </span>
                          {p.badge && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 dark:bg-black/80 text-slate-900 dark:text-white backdrop-blur-md shadow-xs">
                              {p.badge}
                            </span>
                          )}
                        </div>

                        {/* Top Right Quick Actions */}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                          <Link
                            href={`/products/${p.id}`}
                            target="_blank"
                            className="w-7 h-7 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform"
                            title="View product on live store"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => {
                              setEditingProduct(p);
                              setIsProductModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform cursor-pointer"
                            title="Edit details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                            {p.brand}
                          </span>
                          <h4 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight line-clamp-1">
                            {p.name}
                          </h4>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {p.model}
                          </span>
                        </div>

                        {/* Storage Tiers Pills */}
                        <div className="flex flex-wrap gap-1">
                          {p.storageOptions && p.storageOptions.length > 0 ? (
                            p.storageOptions.slice(0, 3).map((opt, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[10px] font-medium text-slate-600 dark:text-slate-400"
                              >
                                {opt.storage}
                              </span>
                            ))
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[10px] font-medium text-slate-600 dark:text-slate-400">
                              {p.storage || '128GB'}
                            </span>
                          )}
                          {p.storageOptions && p.storageOptions.length > 3 && (
                            <span className="px-1.5 py-0.5 text-[10px] text-slate-400">
                              +{p.storageOptions.length - 3}
                            </span>
                          )}
                        </div>

                        {/* Price & Fast Inline Edit */}
                        <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between">
                          {inlinePriceEditId === p.id ? (
                            <div className="flex items-center gap-1.5 w-full">
                              <input
                                type="text"
                                autoFocus
                                value={inlinePriceValue}
                                onChange={(e) => setInlinePriceValue(e.target.value)}
                                className="w-full px-2 py-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.08] border border-rose-500 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                              />
                              <button
                                onClick={() => handleSaveInlinePrice(p.id)}
                                className="p-1 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setInlinePriceEditId(null)}
                                className="p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] text-slate-500"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                                {formatCurrency(p.price)}
                              </span>
                              <button
                                onClick={() => {
                                  setInlinePriceEditId(p.id);
                                  setInlinePriceValue(
                                    typeof p.price === 'number' ? String(p.price) : ''
                                  );
                                }}
                                className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                title="Quick edit price"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          {/* Direct Sold-out toggle switch */}
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-medium text-slate-500">
                              {isSoldOut ? 'Sold out' : 'In stock'}
                            </span>
                            <AppleSwitch
                              checked={!isSoldOut}
                              onChange={() => handleToggleSoldOut(p)}
                              size="sm"
                              activeColor="bg-emerald-500"
                            />
                          </div>
                        </div>

                        {/* Card Footer Delete Button */}
                        <div className="pt-2 flex items-center justify-end">
                          <button
                            onClick={() => handleDeleteProduct(p)}
                            className="text-xs text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              /* ----------------------------------------------------------- */
              /* APPLE DENSE DATA TABLE VIEW (macOS Numbers / Finder style)  */
              /* ----------------------------------------------------------- */
              <div className="rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-black/[0.02] dark:bg-white/[0.02] text-slate-500 font-medium border-b border-black/[0.06] dark:border-white/[0.08]">
                      <tr>
                        <th className="p-4">Device</th>
                        <th className="p-4">Brand &amp; Condition</th>
                        <th className="p-4">Storage</th>
                        <th className="p-4">Price</th>
                        <th className="p-4 text-center">In Stock Switch</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                      {filteredProducts.map((p) => {
                        const isSoldOut = p.status === 'out-of-stock';
                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group"
                          >
                            {/* Device Info */}
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="relative w-12 h-12 rounded-2xl bg-black/[0.03] dark:bg-white/[0.06] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                                  <div className="relative w-full h-full">
                                    <AppImage
                                      src={p.image}
                                      fallbackSrc={getProductFallbackImage(p.category, p.brand)}
                                      alt={p.name}
                                      fill
                                      sizes="48px"
                                      className="object-contain"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-semibold text-slate-900 dark:text-white">
                                    {p.name}
                                  </h4>
                                  <span className="text-xs text-slate-400">{p.model}</span>
                                </div>
                              </div>
                            </td>

                            {/* Brand & Condition */}
                            <td className="p-4">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {p.brand}
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full w-fit bg-black/[0.04] dark:bg-white/[0.08] text-slate-600 dark:text-slate-400">
                                  {p.conditionType || p.condition || 'UK Used'}
                                </span>
                              </div>
                            </td>

                            {/* Storage */}
                            <td className="p-4">
                              <span className="text-xs text-slate-600 dark:text-slate-400">
                                {p.storage || '128GB'}
                              </span>
                            </td>

                            {/* Price */}
                            <td className="p-4 font-semibold text-slate-900 dark:text-white">
                              {inlinePriceEditId === p.id ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={inlinePriceValue}
                                    onChange={(e) => setInlinePriceValue(e.target.value)}
                                    className="w-24 px-2 py-1 rounded bg-black/[0.04] dark:bg-white/[0.08] border border-rose-500 text-xs focus:outline-none"
                                  />
                                  <button
                                    onClick={() => handleSaveInlinePrice(p.id)}
                                    className="p-1 rounded bg-emerald-500 text-white"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span>{formatCurrency(p.price)}</span>
                                  <button
                                    onClick={() => {
                                      setInlinePriceEditId(p.id);
                                      setInlinePriceValue(
                                        typeof p.price === 'number' ? String(p.price) : ''
                                      );
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </td>

                            {/* Sold Out Switch */}
                            <td className="p-4 text-center">
                              <AppleSwitch
                                checked={!isSoldOut}
                                onChange={() => handleToggleSoldOut(p)}
                                size="md"
                              />
                            </td>

                            {/* Actions */}
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Link
                                  href={`/products/${p.id}`}
                                  target="_blank"
                                  className="p-1.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-slate-600 dark:text-slate-300"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </Link>
                                <button
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setIsProductModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p)}
                                  className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Catalog Defaults Reset Footer */}
            <div className="pt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Displaying {filteredProducts.length} devices</span>
              <button
                onClick={handleResetCatalog}
                className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                Reset catalog defaults
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: REVIEWS MODERATION */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'reviews' && (
          <div className="space-y-5">
            {/* Review Status Filter */}
            <div className="p-4 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `All (${reviews.length})` },
                  { id: 'pending', label: `Pending (${pendingReviewsCount})` },
                  {
                    id: 'approved',
                    label: `Approved (${reviews.filter((r) => r.status === 'approved').length})`,
                  },
                  {
                    id: 'rejected',
                    label: `Rejected (${reviews.filter((r) => r.status === 'rejected').length})`,
                  },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setReviewStatusFilter(st.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      reviewStatusFilter === st.id
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'bg-black/[0.04] dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 hover:bg-black/[0.08]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <span className="text-xs text-slate-500">
                Only verified approved reviews appear on live product pages.
              </span>
            </div>

            {/* Reviews Cards List */}
            {filteredReviews.length > 0 ? (
              <div className="space-y-4">
                {filteredReviews.map((rev) => (
                  <motion.div
                    key={rev.id}
                    layout
                    transition={springSnappy}
                    className={`p-5 sm:p-6 rounded-3xl backdrop-blur-xl border shadow-sm transition-all ${
                      rev.status === 'pending'
                        ? 'bg-amber-500/[0.04] dark:bg-amber-500/[0.06] border-amber-500/20'
                        : rev.status === 'rejected'
                        ? 'bg-rose-500/[0.04] dark:bg-rose-500/[0.06] border-rose-500/20'
                        : 'bg-white/80 dark:bg-[#1C1C1E]/80 border-black/[0.06] dark:border-white/[0.08]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                      <div>
                        {/* Status Chip & Target Product */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              rev.status === 'pending'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : rev.status === 'approved'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {rev.status === 'pending'
                              ? 'Pending verification'
                              : rev.status === 'approved'
                              ? 'Approved'
                              : 'Rejected'}
                          </span>

                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                            Device: {rev.productName || rev.productId}
                          </span>
                        </div>

                        {/* Author Info & Rating */}
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {rev.authorName}
                          </h4>
                          {rev.authorLocation && (
                            <span className="text-xs text-slate-500">
                              ({rev.authorLocation})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                          <div className="flex items-center text-amber-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating ? 'fill-current' : 'opacity-30'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="ml-2 font-mono text-[11px]">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Apple-style Moderation Buttons */}
                      <div className="flex items-center gap-2 self-start">
                        {rev.status !== 'approved' && (
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            onClick={() => handleApproveReview(rev)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </motion.button>
                        )}

                        {rev.status !== 'rejected' && (
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            onClick={() => handleRejectReview(rev)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </motion.button>
                        )}

                        <motion.button
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleDeleteReview(rev)}
                          className="p-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>

                    {/* Review Body */}
                    {rev.title && (
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                        {rev.title}
                      </h5>
                    )}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap bg-black/[0.02] dark:bg-white/[0.03] p-3.5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] mb-3">
                      {rev.comment}
                    </p>

                    {/* Media Attachments Preview */}
                    {rev.media && rev.media.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold text-slate-400 tracking-wide uppercase">
                          Photos &amp; Videos:
                        </span>
                        <div className="flex flex-wrap gap-2.5">
                          {rev.media.map((m, idx) => (
                            <div
                              key={m.id || idx}
                              className="relative w-24 h-24 rounded-2xl overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-black shadow-xs"
                            >
                              {m.type === 'video' ? (
                                <video src={m.url} controls className="w-full h-full object-cover" />
                              ) : (
                                <a href={m.url} target="_blank" rel="noopener noreferrer" className="block relative w-full h-full">
                                  <AppImage
                                    src={m.url}
                                    alt="review photo"
                                    fill
                                    sizes="96px"
                                    className="object-cover hover:scale-105 transition-transform"
                                  />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-12 rounded-3xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] text-center space-y-2">
                <ShieldCheck className="w-10 h-10 mx-auto text-slate-400" />
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                  No reviews in this queue
                </h4>
                <p className="text-xs text-slate-500">
                  {reviewStatusFilter === 'pending'
                    ? 'All pending reviews have been moderated.'
                    : 'No reviews found.'}
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* FLOATING MOBILE ACTION BAR (One-thumb accessibility on iPhones)    */}
      {/* ------------------------------------------------------------------ */}
      <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40">
        <div className="p-2 rounded-full backdrop-blur-2xl bg-white/80 dark:bg-[#1C1C1E]/90 border border-black/[0.08] dark:border-white/[0.12] shadow-[0_12px_36px_rgba(0,0,0,0.2)] flex items-center justify-around">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`p-2.5 rounded-full transition-colors ${
              activeTab === 'inventory'
                ? 'bg-rose-500 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Package className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`relative p-2.5 rounded-full transition-colors ${
              activeTab === 'reviews'
                ? 'bg-rose-500 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            {pendingReviewsCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-black" />
            )}
          </button>

          <button
            onClick={() => {
              setEditingProduct(null);
              setIsProductModalOpen(true);
            }}
            className="p-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md active:scale-90 transition-transform"
            title="Upload device"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* DEVICE FORM MODAL / SHEET (Apple Sheet on iOS, Dialog on Desktop)  */}
      {/* ------------------------------------------------------------------ */}
      <DeviceFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        editingProduct={editingProduct}
        onSave={async (prodData) => {
          if (editingProduct) {
            await updateProduct(editingProduct.id, prodData);
            showToast(`Updated ${prodData.name}`);
          } else {
            await addProduct(prodData as any);
            showToast(`Uploaded ${prodData.name}`);
          }
          setIsProductModalOpen(false);
          loadAllData();
        }}
      />
    </div>
  );
};

// ----------------------------------------------------------------------------
// DEVICE FORM MODAL COMPONENT (Apple Sheet / iOS Settings Style)
// ----------------------------------------------------------------------------
interface DeviceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  onSave: (productData: Partial<Product>) => Promise<void>;
}

const DeviceFormModal: React.FC<DeviceFormModalProps> = ({
  isOpen,
  onClose,
  editingProduct,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [brand, setBrand] = useState<ProductBrand>('Apple');
  const [category, setCategory] = useState<ProductCategory>('iphone');
  const [condition, setCondition] = useState<ProductCondition>('Brand New');
  const [conditionType, setConditionType] = useState<ConditionType>('Brand New');
  const [price, setPrice] = useState<string>('');
  const [storage, setStorage] = useState('128GB');
  const [badge, setBadge] = useState('');
  const [status, setStatus] = useState<ProductStatus>('available');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  // Storage tiers builder
  const [storageOptions, setStorageOptions] = useState<StorageOption[]>([]);
  const [newOptStorage, setNewOptStorage] = useState('256GB');
  const [newOptPrice, setNewOptPrice] = useState('');
  const [newOptSim, setNewOptSim] = useState('Physical + eSIM');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setModel(editingProduct.model);
      setBrand(editingProduct.brand);
      setCategory(editingProduct.category);
      setCondition(editingProduct.condition || 'Brand New');
      setConditionType(editingProduct.conditionType || 'Brand New');
      setPrice(typeof editingProduct.price === 'number' ? String(editingProduct.price) : '');
      setStorage(editingProduct.storage || '128GB');
      setBadge(editingProduct.badge || '');
      setStatus(editingProduct.status || 'available');
      setImage(editingProduct.image || '');
      setDescription(editingProduct.description || '');
      setHighlightsText(editingProduct.highlights ? editingProduct.highlights.join('\n') : '');
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setStorageOptions(editingProduct.storageOptions || []);
    } else {
      setName('');
      setModel('');
      setBrand('Apple');
      setCategory('iphone');
      setCondition('Brand New');
      setConditionType('Brand New');
      setPrice('');
      setStorage('128GB');
      setBadge('');
      setStatus('available');
      setImage('');
      setDescription('');
      setHighlightsText('');
      setIsFeatured(false);
      setStorageOptions([]);
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isSupabaseConfigured()) {
      setIsUploadingImage(true);
      const res = await uploadToSupabaseStorage(STORAGE_BUCKETS.PRODUCT_IMAGES, file, file.name);
      setIsUploadingImage(false);
      if (res.url) {
        setImage(res.url);
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (res) setImage(res);
    };
    reader.readAsDataURL(file);
  };

  const handleAddStorageTier = () => {
    const numPrice = Number(newOptPrice.replace(/[^0-9]/g, ''));
    if (!newOptStorage || isNaN(numPrice) || numPrice <= 0) return;

    setStorageOptions((prev) => [
      ...prev,
      {
        storage: newOptStorage,
        price: numPrice,
        simType: newOptSim || undefined,
      },
    ]);
    setNewOptPrice('');
  };

  const handleRemoveStorageTier = (idx: number) => {
    setStorageOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const numPrice = Number(price.replace(/[^0-9]/g, '')) || 0;
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    await onSave({
      name,
      model: model || name,
      brand,
      category,
      condition,
      conditionType,
      price: numPrice,
      storage,
      badge: badge.trim() || undefined,
      status,
      image: image || getProductFallbackImage(category, brand),
      description,
      highlights: highlights.length > 0 ? highlights : undefined,
      isFeatured,
      storageOptions: storageOptions.length > 0 ? storageOptions : undefined,
    });

    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-md overscroll-none transition-opacity">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.96 }}
        transition={springDamped}
        className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#1C1C1E] rounded-t-[32px] sm:rounded-[32px] border border-black/[0.08] dark:border-white/[0.1] border-t-white/80 dark:border-t-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.3)] overflow-hidden"
      >
        {/* Apple iOS Grabber Handle (Mobile only) */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.2 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
          <div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-rose-600 dark:text-rose-400">
              {editingProduct ? 'Edit Inventory' : 'Add to Catalog'}
            </span>
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              {editingProduct ? editingProduct.name : 'New Device'}
            </h3>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Form Body (Apple iOS Settings Grouped Style) */}
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto overscroll-contain"
        >
          {/* Group 1: Identity */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-3">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 block">
              Identity &amp; Classification
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Device Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. iPhone 16 Pro Max 256GB"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Model Identifier
                </label>
                <input
                  type="text"
                  placeholder="e.g. iPhone 16 Pro Max"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Brand
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Google">Google</option>
                  <option value="Dell">Dell / Laptop</option>
                  <option value="HP">HP</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="iphone">iPhone</option>
                  <option value="samsung">Samsung</option>
                  <option value="pixel">Google Pixel</option>
                  <option value="laptop">Laptops</option>
                  <option value="accessories">Accessories / JBL</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Condition
                </label>
                <select
                  value={conditionType}
                  onChange={(e) => {
                    const val = e.target.value as ConditionType;
                    setConditionType(val);
                    setCondition(val as any);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="Brand New">Brand New (Factory Sealed)</option>
                  <option value="UK Used">UK Used (Pristine)</option>
                  <option value="Good Deal">Good Deal (Discounted Offer)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Group 2: Pricing & Storage */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-3">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 block">
              Pricing &amp; Primary Storage
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Base Price (₦) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1250000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Primary Storage
                </label>
                <input
                  type="text"
                  placeholder="e.g. 256GB"
                  value={storage}
                  onChange={(e) => setStorage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Badge / Tag (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hot, 100% Battery"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>
          </div>

          {/* Group 3: Media Upload */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-3">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 block">
              Device Media &amp; Image
            </span>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] p-2 shrink-0 flex items-center justify-center overflow-hidden">
                {image ? (
                  <div className="relative w-full h-full">
                    <AppImage
                      src={image}
                      fallbackSrc={getProductFallbackImage(category, brand)}
                      alt="preview"
                      fill
                      sizes="80px"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>

              <div className="flex-1 space-y-2 w-full">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Choose File'}</span>
                  </motion.button>
                </div>
                <input
                  type="text"
                  placeholder="Or paste direct image URL (e.g. /images/...)"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Group 4: Storage Tiers Builder */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-3">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 block">
              Multi-Storage Tiers (Optional)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Storage (e.g. 512GB)"
                value={newOptStorage}
                onChange={(e) => setNewOptStorage(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs"
              />
              <input
                type="text"
                placeholder="Price (₦)"
                value={newOptPrice}
                onChange={(e) => setNewOptPrice(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs font-mono"
              />
              <input
                type="text"
                placeholder="SIM (e.g. eSIM Unlocked)"
                value={newOptSim}
                onChange={(e) => setNewOptSim(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs"
              />
              <button
                type="button"
                onClick={handleAddStorageTier}
                className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                + Add Tier
              </button>
            </div>

            {storageOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {storageOptions.map((opt, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {opt.storage}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                      {formatCurrency(opt.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStorageTier(idx)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Group 5: Description */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 block">
              Specifications &amp; Warranty Notes
            </span>
            <textarea
              rows={2}
              placeholder="Detailed device condition notes, specifications, warranty..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Group 6: Visibility & Status */}
          <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Stock Status:
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="available">Available in Stock</option>
                <option value="out-of-stock">Sold Out</option>
                <option value="coming-soon">Coming Soon</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="modalFeat" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                Feature on Homepage
              </label>
              <AppleSwitch
                checked={isFeatured}
                onChange={() => setIsFeatured(!isFeatured)}
                size="md"
                activeColor="bg-rose-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-md shadow-rose-600/25 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Upload Device'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
