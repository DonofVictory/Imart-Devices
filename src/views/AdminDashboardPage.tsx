'use client';

import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import type { Product, ProductBrand, ProductCategory, ProductCondition, ProductStatus, ConditionType, StorageOption } from '../types/product';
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
import { supabase, isSupabaseConfigured, uploadToSupabaseStorage, STORAGE_BUCKETS } from '../lib/supabase';
import { formatCurrency } from '../utils/currencyFormatter';
import { BrandLogo } from '../components/common/BrandLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Button } from '../components/common/Button';

const ADMIN_PIN_DEFAULT = '8899';
const VALID_GATE_KEYS = ['twd2026', 'imart2026', 'admin', 'admin8899', 'imart-admin', 'twd-secret'];
const MAX_PIN_ATTEMPTS = 4;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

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

  // Active Tab: 'inventory' | 'reviews' | 'deals'
  const [activeTab, setActiveTab] = useState<'inventory' | 'reviews' | 'deals'>('inventory');

  // Inventory Data
  const [products, setProducts] = useState<Product[]>(() => getMergedProducts());
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<string>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Review Data
  const [reviews, setReviews] = useState<ProductReview[]>(() => getAllReviews());
  const [reviewStatusFilter, setReviewStatusFilter] = useState<string>('all');

  // Modal States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Fast inline price editing
  const [inlinePriceEditId, setInlinePriceEditId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState<string>('');

  // Toast / Notification banner
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Check Secret URL Gate & Lockout Status
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const now = Date.now();
      const lockoutUntil = Number(localStorage.getItem('twd_admin_lockout_until') || 0);

      if (lockoutUntil > now) {
        setIsLockedOut(true);
        const minsLeft = Math.ceil((lockoutUntil - now) / 60000);
        setPinErrorMessage(`Access is locked due to too many failed attempts. Try again in ${minsLeft} minute(s).`);
      } else {
        localStorage.removeItem('twd_admin_lockout_until');
      }

      // Check if session has gate unlocked
      const hasSessionPass = sessionStorage.getItem('twd_admin_gate_unlocked') === 'true';

      // Check URL query params for secret access key (e.g. /admin?access=twd2026 or ?key=imart2026)
      const params = new URLSearchParams(window.location.search);
      const accessKey = params.get('access') || params.get('key') || params.get('token') || params.get('pass');

      if (accessKey && VALID_GATE_KEYS.includes(accessKey.toLowerCase().trim())) {
        sessionStorage.setItem('twd_admin_gate_unlocked', 'true');
        setIsGateUnlocked(true);
        // Clean up URL query param in address bar
        window.history.replaceState({}, '', window.location.pathname);
      } else if (hasSessionPass) {
        setIsGateUnlocked(true);
      } else {
        setIsGateUnlocked(false);
      }

      setIsGateChecked(true);
    }
  }, []);

  const loadAllData = async () => {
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
  };

  // Check auth session via Supabase or active state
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

      // Real-time Postgres changes subscription
      let channel: any;
      try {
        channel = supabase
          .channel('schema-admin-sync')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'products' },
            () => {
              syncProductsFromSupabase().then((data) => setProducts(data));
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'reviews' },
            () => {
              syncReviewsFromSupabase().then((revs) => setReviews(revs));
            }
          )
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
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
    const handleProductSync = () => {
      setProducts([...getMergedProducts()]);
    };
    const handleReviewSync = () => {
      setReviews([...getAllReviews()]);
    };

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
  }, [isAuthenticated]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const now = Date.now();
    const lockoutUntil = Number(localStorage.getItem('twd_admin_lockout_until') || 0);

    if (lockoutUntil > now) {
      const minsLeft = Math.ceil((lockoutUntil - now) / 60000);
      setPinErrorMessage(`Access locked. Try again in ${minsLeft} minute(s).`);
      setPinError(true);
      return;
    }

    if (
      enteredPin.trim() === ADMIN_PIN_DEFAULT ||
      enteredPin.trim() === 'admin' ||
      enteredPin.trim() === 'imart2026'
    ) {
      localStorage.removeItem('twd_admin_failed_pin_attempts');
      localStorage.removeItem('twd_admin_lockout_until');
      setIsAuthenticated(true);
      setPinError(false);
      setPinErrorMessage('');
      await loadAllData();
    } else {
      const failed = Number(localStorage.getItem('twd_admin_failed_pin_attempts') || 0) + 1;
      localStorage.setItem('twd_admin_failed_pin_attempts', String(failed));

      if (failed >= MAX_PIN_ATTEMPTS) {
        const lockTime = now + LOCKOUT_DURATION_MS;
        localStorage.setItem('twd_admin_lockout_until', String(lockTime));
        setIsLockedOut(true);
        setPinErrorMessage('Too many failed attempts. Admin portal locked for 15 minutes.');
      } else {
        setPinErrorMessage(`Incorrect PIN. ${MAX_PIN_ATTEMPTS - failed} attempt(s) remaining.`);
      }
      setPinError(true);
    }
  };

  const handleLogout = async () => {
    setIsAuthenticated(false);
    setEnteredPin('');
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
  };

  // Toggle Sold Out status
  const handleToggleSoldOut = async (product: Product) => {
    const newStatus: ProductStatus = product.status === 'out-of-stock' ? 'available' : 'out-of-stock';
    try {
      await toggleProductStatus(product.id, newStatus);
      showToast(`${product.name} marked as ${newStatus === 'out-of-stock' ? 'Sold Out' : 'Available'}.`);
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
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      await deleteProduct(product.id);
      showToast(`Deleted ${product.name}`);
      await loadAllData();
    }
  };

  // Review Verification Actions
  const handleApproveReview = async (review: ProductReview) => {
    await updateReviewStatus(review.id, 'approved');
    showToast(`Approved review by ${review.authorName}. It is now visible on the store.`);
    await loadAllData();
  };

  const handleRejectReview = async (review: ProductReview) => {
    await updateReviewStatus(review.id, 'rejected');
    showToast(`Rejected review by ${review.authorName}.`, 'info');
    await loadAllData();
  };

  const handleDeleteReview = async (review: ProductReview) => {
    if (window.confirm(`Delete review from "${review.authorName}"?`)) {
      await deleteReview(review.id);
      showToast('Deleted review.');
      await loadAllData();
    }
  };

  // Reset store to default
  const handleResetCatalog = async () => {
    if (window.confirm('Reset all custom uploaded products and price overrides back to original store catalog?')) {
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
      const isGoodDeal = p.conditionType === 'Good Deal' || p.condition === 'Good Deal' || p.badge?.toLowerCase().includes('good deal');
      if (!isGoodDeal) return false;
    } else if (conditionFilter !== 'all' && (p.conditionType || p.condition) !== conditionFilter) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = p.name.toLowerCase().includes(q) ||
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
  const goodDealsCount = products.filter((p) => p.conditionType === 'Good Deal' || p.condition === 'Good Deal' || p.badge?.toLowerCase().includes('good deal')).length;

  // --------------------------------------------------------------------------
  // GATE SCREEN (Shows 404 Not Found if accessed without valid secret access key)
  // --------------------------------------------------------------------------
  if (isGateChecked && !isGateUnlocked) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 py-20 bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100">
        <div className="w-16 h-16 rounded-2xl bg-rose-900/20 border border-rose-800/40 text-rose-500 flex items-center justify-center text-2xl font-bold mb-6 font-mono">
          404
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
          The gadget or page you are looking for might have been moved, renamed, or is temporarily unavailable.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-900 to-rose-700 hover:from-rose-800 hover:to-rose-600 text-white text-xs font-semibold shadow-lg shadow-rose-950/30 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
          <Link
            href="/#devices"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Devices</span>
          </Link>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // PIN LOCK SCREEN (If gate unlocked, but not yet authenticated with PIN)
  // --------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white relative">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-6 shadow-xl"
        >
          <div className="w-14 h-14 rounded-2xl bg-rose-900 text-white mx-auto flex items-center justify-center shadow-lg shadow-rose-950/30">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-400 block mb-1">
              Store Control Center
            </span>
            <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
              Admin Portal Login
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              Enter your administrator security PIN to access device inventory, pricing controls, and review moderation.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                maxLength={8}
                autoFocus
                disabled={isLockedOut}
                value={enteredPin}
                onChange={(e) => {
                  setEnteredPin(e.target.value);
                  setPinError(false);
                }}
                className={`w-full text-center text-lg tracking-widest px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white font-mono focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  pinError
                    ? 'border-rose-600 ring-1 ring-rose-600'
                    : 'border-slate-200 dark:border-slate-700 focus:border-rose-700 focus:ring-1 focus:ring-rose-700'
                }`}
              />
            </div>

            {pinError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{pinErrorMessage || 'Incorrect PIN. Please try again.'}</span>
              </p>
            )}

            <Button
              variant="primary"
              size="lg"
              type="submit"
              disabled={isLockedOut}
              className="w-full font-semibold text-sm h-11 disabled:opacity-50"
              leftIcon={<Unlock className="w-4 h-4" />}
            >
              Unlock Admin Dashboard
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center text-xs text-slate-500">
            <Link href="/" className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors">
              &larr; Back to store
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // MAIN ADMIN DASHBOARD INTERFACE
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 pb-24">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border shadow-lg ${
              toastMessage.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                : toastMessage.type === 'info'
                ? 'bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                : 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
            }`}
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="cursor-pointer">
              <BrandLogo size="md" />
            </Link>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-semibold">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Supabase Connection & Live Sync Indicator */}
            {isSupabaseConfigured() && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Supabase Live ({products.length})</span>
              </div>
            )}

            <button
              onClick={() => loadAllData()}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
              title="Sync catalog with Supabase database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-rose-600' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync with Supabase'}</span>
            </button>

            {/* Active Theme Toggle */}
            <ThemeToggle />

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View live store</span>
            </Link>

            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200 dark:border-rose-800/80 text-rose-800 dark:text-rose-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* KPI Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Total devices</span>
              <Package className="w-4 h-4 text-rose-700 dark:text-rose-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white">
              {products.length}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Active good deals</span>
              <Flame className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-heading text-amber-600 dark:text-amber-400">
              {goodDealsCount}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Sold out items</span>
              <XCircle className="w-4 h-4 text-rose-500" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-heading text-rose-600 dark:text-rose-400">
              {soldOutCount}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Pending reviews</span>
              <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold font-heading text-emerald-600 dark:text-emerald-400">
                {pendingReviewsCount}
              </span>
              {pendingReviewsCount > 0 && (
                <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 font-semibold">
                  Action required
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation & Add Device Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'inventory'
                  ? 'bg-rose-900 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Device inventory ({products.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`relative px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'reviews'
                  ? 'bg-rose-900 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Reviews moderation</span>
              {pendingReviewsCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-600 text-white">
                  {pendingReviewsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setActiveTab('inventory');
                setConditionFilter('good-deal');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'deals' || conditionFilter === 'good-deal'
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Good deals &amp; sold out</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              leftIcon={<Plus className="w-4 h-4" />}
              className="font-semibold text-xs sm:text-sm"
            >
              Upload new device
            </Button>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: DEVICE INVENTORY & PRICING TABLE */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Filter and Search Toolbar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="relative w-full lg:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search model, name, brand, storage..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                {/* Brand Filter */}
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All brands</option>
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Google">Google</option>
                  <option value="Dell">Dell / Laptops</option>
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All statuses</option>
                  <option value="available">In stock (Available)</option>
                  <option value="out-of-stock">Sold out (Out of Stock)</option>
                  <option value="coming-soon">Coming soon</option>
                </select>

                {/* Condition Filter */}
                <select
                  value={conditionFilter}
                  onChange={(e) => setConditionFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="all">All conditions</option>
                  <option value="good-deal">Good deals only</option>
                  <option value="Brand New">Brand new</option>
                  <option value="UK Used">UK used</option>
                </select>

                {(brandFilter !== 'all' || statusFilter !== 'all' || conditionFilter !== 'all' || searchQuery) && (
                  <button
                    onClick={() => {
                      setBrandFilter('all');
                      setStatusFilter('all');
                      setConditionFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {/* Devices Table */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Device / Image</th>
                      <th className="p-4">Brand &amp; Condition</th>
                      <th className="p-4">Storage tiers</th>
                      <th className="p-4">Price (₦)</th>
                      <th className="p-4 text-center">Status / Sold out toggle</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-800 dark:text-slate-200">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-500">
                          <Package className="w-10 h-10 mx-auto text-slate-400 mb-2 opacity-60" />
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">No devices found</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {searchQuery || brandFilter !== 'all' || statusFilter !== 'all' || conditionFilter !== 'all'
                              ? 'No devices match your selected filters.'
                              : 'No devices found in Supabase inventory.'}
                          </p>
                          {(searchQuery || brandFilter !== 'all' || statusFilter !== 'all' || conditionFilter !== 'all') && (
                            <button
                              onClick={() => {
                                setBrandFilter('all');
                                setStatusFilter('all');
                                setConditionFilter('all');
                                setSearchQuery('');
                              }}
                              className="mt-3 px-3.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                            >
                              Reset filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const isSoldOut = p.status === 'out-of-stock';
                        const isGoodDeal = p.conditionType === 'Good Deal' || p.condition === 'Good Deal' || p.badge?.toLowerCase().includes('good deal');

                        return (
                          <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                            {/* Device Image + Name */}
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1 shrink-0 overflow-hidden flex items-center justify-center">
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">{p.name}</h4>
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{p.model}</span>
                                  {p.badge && (
                                    <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                      {p.badge}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Brand & Condition */}
                            <td className="p-4">
                              <div className="flex flex-col gap-1">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">{p.brand}</span>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block w-fit ${
                                  isGoodDeal
                                    ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                    : p.conditionType === 'Brand New' || p.condition === 'Brand New'
                                    ? 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                }`}>
                                  {p.conditionType || p.condition || 'UK Used'}
                                </span>
                              </div>
                            </td>

                            {/* Storage */}
                            <td className="p-4">
                              {p.storageOptions && p.storageOptions.length > 0 ? (
                                <div className="flex flex-wrap gap-1 max-w-[180px]">
                                  {p.storageOptions.map((opt, idx) => (
                                    <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                                      {opt.storage}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs text-slate-500 dark:text-slate-400">{p.storage || '128GB'}</span>
                              )}
                            </td>

                            {/* Price with Inline Edit */}
                            <td className="p-4">
                              {inlinePriceEditId === p.id ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={inlinePriceValue}
                                    onChange={(e) => setInlinePriceValue(e.target.value)}
                                    className="w-28 px-2 py-1 rounded bg-white dark:bg-slate-950 border border-rose-600 text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                                  />
                                  <button
                                    onClick={() => handleSaveInlinePrice(p.id)}
                                    className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                                    title="Save price"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setInlinePriceEditId(null)}
                                    className="p-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                    title="Cancel"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-slate-900 dark:text-white font-mono text-xs sm:text-sm">
                                    {formatCurrency(p.price)}
                                  </span>
                                  <button
                                    onClick={() => {
                                      setInlinePriceEditId(p.id);
                                      setInlinePriceValue(typeof p.price === 'number' ? String(p.price) : '');
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 transition-opacity cursor-pointer"
                                    title="Quick edit price"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>

                            {/* Status / Sold Out Toggle Switch */}
                            <td className="p-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleSoldOut(p)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                  isSoldOut
                                    ? 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                                    : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                }`}
                                title="Click to toggle Available / Sold Out"
                              >
                                {isSoldOut ? (
                                  <>
                                    <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                                    <span>Sold out</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>In stock</span>
                                  </>
                                )}
                              </button>
                            </td>

                            {/* Actions */}
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Link
                                  href={`/products/${p.id}`}
                                  target="_blank"
                                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                                  title="View live page"
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                <button
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setIsProductModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                                  title="Edit device details"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p)}
                                  className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-400 transition-colors cursor-pointer"
                                  title="Delete device"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Catalog Reset */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Showing {filteredProducts.length} devices in inventory</span>
              <button
                onClick={handleResetCatalog}
                className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                Reset catalog to defaults
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: REVIEWS MODERATION */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Review Status Filter */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setReviewStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    reviewStatusFilter === 'all'
                      ? 'bg-rose-900 text-white'
                      : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  All reviews ({reviews.length})
                </button>
                <button
                  onClick={() => setReviewStatusFilter('pending')}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    reviewStatusFilter === 'pending'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>Pending verification ({pendingReviewsCount})</span>
                </button>
                <button
                  onClick={() => setReviewStatusFilter('approved')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    reviewStatusFilter === 'approved'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  Approved ({reviews.filter((r) => r.status === 'approved').length})
                </button>
                <button
                  onClick={() => setReviewStatusFilter('rejected')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    reviewStatusFilter === 'rejected'
                      ? 'bg-rose-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  Rejected ({reviews.filter((r) => r.status === 'rejected').length})
                </button>
              </div>

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Only verified approved reviews appear on the live store product pages.
              </span>
            </div>

            {/* Reviews List */}
            {filteredReviews.length > 0 ? (
              <div className="space-y-4">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                      rev.status === 'pending'
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/80'
                        : rev.status === 'rejected'
                        ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                      <div>
                        {/* Status Badge & Product Target */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              rev.status === 'pending'
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                                : rev.status === 'approved'
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                            }`}
                          >
                            Status: {rev.status === 'pending' ? 'Pending verification' : rev.status === 'approved' ? 'Approved' : 'Rejected'}
                          </span>

                          <span className="text-xs font-semibold text-rose-800 dark:text-rose-400">
                            Device: {rev.productName || rev.productId}
                          </span>
                        </div>

                        {/* Author Info */}
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{rev.authorName}</h4>
                          {rev.authorLocation && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">({rev.authorLocation})</span>
                          )}
                        </div>

                        {/* Stars */}
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-amber-500">{rev.rating} ★</span>
                          <span className="ml-2">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Moderation Actions */}
                      <div className="flex items-center gap-2 self-start">
                        {rev.status !== 'approved' && (
                          <button
                            onClick={() => handleApproveReview(rev)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve &amp; publish</span>
                          </button>
                        )}

                        {rev.status !== 'rejected' && (
                          <button
                            onClick={() => handleRejectReview(rev)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteReview(rev)}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/80 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 cursor-pointer"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Review Body */}
                    {rev.title && <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1">{rev.title}</h5>}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 mb-4">
                      {rev.comment}
                    </p>

                    {/* Media Attachments Preview (Photos & Videos) */}
                    {rev.media && rev.media.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">
                          Uploaded photos &amp; video attachments:
                        </span>
                        <div className="flex flex-wrap gap-3">
                          {rev.media.map((m, idx) => (
                            <div
                              key={m.id || idx}
                              className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-black"
                            >
                              {m.type === 'video' ? (
                                <div className="w-full h-full relative">
                                  <video src={m.url} controls className="w-full h-full object-cover" />
                                </div>
                              ) : (
                                <a href={m.url} target="_blank" rel="noopener noreferrer">
                                  <img
                                    src={m.url}
                                    alt="review photo"
                                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                                  />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500 space-y-2">
                <ShieldCheck className="w-10 h-10 mx-auto text-slate-400" />
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">No reviews found</h4>
                <p className="text-xs text-slate-500">
                  {reviewStatusFilter === 'pending'
                    ? 'All pending guest reviews have been moderated and approved.'
                    : 'No reviews matching this filter.'}
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* DEVICE UPLOAD / EDIT MODAL */}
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
            showToast(`Uploaded new device: ${prodData.name}`);
          }
          setIsProductModalOpen(false);
          loadAllData();
        }}
      />
    </div>
  );
};

// ----------------------------------------------------------------------------
// DEVICE FORM MODAL COMPONENT (Upload & Edit)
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
      setImage('/images/Deep_Blue_iPhone_17_Pro_Max.jpg');
      setDescription('');
      setHighlightsText('');
      setIsFeatured(false);
      setStorageOptions([]);
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const [isUploadingImage, setIsUploadingImage] = useState(false);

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
      image: image || '/images/Deep_Blue_iPhone_17_Pro_Max.jpg',
      description,
      highlights: highlights.length > 0 ? highlights : undefined,
      isFeatured,
      storageOptions: storageOptions.length > 0 ? storageOptions : undefined,
    });

    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overscroll-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div>
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-400">
              {editingProduct ? 'Update inventory' : 'Store catalog'}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'Upload new store device'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto overscroll-contain">
          {/* Main Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Full device name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. iPhone 16 Pro Max 256GB"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Model identifier
              </label>
              <input
                type="text"
                placeholder="e.g. iPhone 16 Pro Max"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
              />
            </div>
          </div>

          {/* Brand, Category, Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Brand
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer"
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
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="iphone">iPhone</option>
                <option value="samsung">Samsung</option>
                <option value="pixel">Google Pixel</option>
                <option value="laptop">Laptops</option>
                <option value="accessories">Accessories / JBL</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Condition
              </label>
              <select
                value={conditionType}
                onChange={(e) => {
                  const val = e.target.value as ConditionType;
                  setConditionType(val);
                  setCondition(val as any);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="Brand New">Brand new (Factory sealed)</option>
                <option value="UK Used">UK used (Pristine grade)</option>
                <option value="Good Deal">Good deal (Discounted offer)</option>
              </select>
            </div>
          </div>

          {/* Price, Storage & Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Base price (₦ Naira) <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 1250000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white font-mono focus:outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Primary storage
              </label>
              <input
                type="text"
                placeholder="e.g. 256GB"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Badge / Tag (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Good Deal, Hot, 100% Battery"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
              />
            </div>
          </div>

          {/* Image Upload / URL */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Device photo / image <span className="text-rose-600">*</span>
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Preview Thumbnail */}
              <div className="w-20 h-20 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 shrink-0 flex items-center justify-center overflow-hidden">
                {image ? (
                  <img src={image} alt="preview" className="max-h-full max-w-full object-contain" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-400" />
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
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-800 dark:text-rose-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload image file</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Or paste direct image URL (e.g. /images/...)"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Storage Tiers Builder */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Multi-storage tiers (Optional)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Storage (e.g. 512GB)"
                value={newOptStorage}
                onChange={(e) => setNewOptStorage(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Price (₦)"
                value={newOptPrice}
                onChange={(e) => setNewOptPrice(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-mono"
              />
              <input
                type="text"
                placeholder="SIM (e.g. eSIM Unlocked)"
                value={newOptSim}
                onChange={(e) => setNewOptSim(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddStorageTier}
                className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
              >
                + Add tier
              </button>
            </div>

            {storageOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {storageOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{opt.storage}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono">{formatCurrency(opt.price)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStorageTier(idx)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Detailed device condition notes, specifications, warranty..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-600"
            />
          </div>

          {/* Status & Featured */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Availability status:
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="available">In stock (Available)</option>
                <option value="out-of-stock">Sold out (Out of stock)</option>
                <option value="coming-soon">Coming soon</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="featCheck"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded text-rose-700 focus:ring-rose-700 cursor-pointer"
              />
              <label htmlFor="featCheck" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer font-medium">
                Feature on homepage
              </label>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              isLoading={isSubmitting}
              className="font-semibold text-xs px-6"
            >
              {editingProduct ? 'Save changes' : 'Upload device to catalog'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
