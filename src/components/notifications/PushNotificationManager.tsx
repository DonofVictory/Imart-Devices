'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellRing, Check, X, AlertCircle, Share2, Smartphone } from 'lucide-react';
import { Button } from '@/components/common/Button';

const STORAGE_DISMISS_KEY = 'imart_push_prompt_dismissed_time';
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

export const PushNotificationManager: React.FC = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(true);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showDeniedToast, setShowDeniedToast] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect iOS devices (iPhone, iPad)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    // Detect if app is running as installed PWA (Home Screen)
    const isPWA =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(isPWA);

    // Check Notification API support
    const hasNotificationSupport = 'Notification' in window;
    setIsSupported(hasNotificationSupport || isIOSDevice);

    if (hasNotificationSupport) {
      setPermission(Notification.permission);
    }

    // Check if user previously dismissed prompt
    const dismissedTime = localStorage.getItem(STORAGE_DISMISS_KEY);
    const isCooldown =
      dismissedTime && Date.now() - parseInt(dismissedTime, 10) < DISMISS_COOLDOWN_MS;

    // Ask once the visitor has engaged: scrolled about two screens, or stayed 30 seconds.
    // This keeps it from stacking on top of the splash screen and the first-visit tour.
    if ((!hasNotificationSupport || Notification.permission === 'default') && !isCooldown) {
      let shown = false;
      const show = () => {
        if (shown) return;
        shown = true;
        setShowPrompt(true);
        window.removeEventListener('scroll', onScroll);
      };
      const onScroll = () => {
        if (window.scrollY > window.innerHeight * 2) show();
      };
      const timer = setTimeout(show, 30000);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        clearTimeout(timer);
        window.removeEventListener('scroll', onScroll);
      };
    }

    // Listen for manual trigger from anywhere in the app (e.g. Header Bell)
    const handleOpenPrompt = () => setShowPrompt(true);
    window.addEventListener('twd-open-notifications', handleOpenPrompt);
    return () => window.removeEventListener('twd-open-notifications', handleOpenPrompt);
  }, []);

  // Auto-dismiss success toast after 3.5s
  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => {
        setShowSuccessToast(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  // Auto-dismiss denied toast after 4.5s
  useEffect(() => {
    if (showDeniedToast) {
      const timer = setTimeout(() => {
        setShowDeniedToast(false);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [showDeniedToast]);

  const handleRequestPermission = async () => {
    // If on iOS Safari and not running as installed PWA, guide user to Add to Home Screen
    if (isIOS && !isStandalone && !('Notification' in window)) {
      setShowPrompt(false);
      setShowIOSGuide(true);
      return;
    }

    setIsRequesting(true);

    try {
      const w = window as any;
      let permissionResult: NotificationPermission = 'default';

      if (w.OneSignalDeferred) {
        await new Promise<void>((resolve) => {
          w.OneSignalDeferred.push(async (OneSignalSdk: any) => {
            try {
              if (OneSignalSdk?.Notifications?.requestPermission) {
                await OneSignalSdk.Notifications.requestPermission();
              } else if (typeof Notification !== 'undefined') {
                await Notification.requestPermission();
              }

              if (OneSignalSdk?.User?.PushSubscription?.optIn) {
                await OneSignalSdk.User.PushSubscription.optIn();
              }

              const subId = OneSignalSdk?.User?.PushSubscription?.id;
              console.log('[iMart Deal Alerts] OneSignal ID:', subId);
            } catch (sdkErr) {
              console.warn('OneSignal request error:', sdkErr);
            } finally {
              resolve();
            }
          });
        });
      } else if (typeof Notification !== 'undefined') {
        try {
          await Notification.requestPermission();
        } catch (e) {
          console.warn('Native permission note:', e);
        }
      }

      permissionResult = typeof Notification !== 'undefined' ? Notification.permission : 'default';
      const isGranted = permissionResult === 'granted';
      const isDenied = permissionResult === 'denied';

      setPermission(permissionResult);
      setShowPrompt(false);

      if (isGranted) {
        setShowSuccessToast(true);

        try {
          if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then((registration) => {
              registration.showNotification('iMart Deal Alerts Activated!', {
                body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png',
              });
            }).catch(() => {
              new Notification('iMart Deal Alerts Activated!', {
                body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
                icon: '/icon-192x192.png',
              });
            });
          } else if (typeof Notification !== 'undefined') {
            new Notification('iMart Deal Alerts Activated!', {
              body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
              icon: '/icon-192x192.png',
            });
          }
        } catch {
          // Ignore
        }
      } else if (isDenied) {
        setShowDeniedToast(true);
        localStorage.setItem(STORAGE_DISMISS_KEY, Date.now().toString());
      } else {
        localStorage.setItem(STORAGE_DISMISS_KEY, Date.now().toString());
      }
    } catch (err) {
      console.warn('Permission request note:', err);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_DISMISS_KEY, Date.now().toString());
    }
  };

  if (!isSupported) return null;

  return (
    <>
      {/* 1. SLIDE-UP OPT-IN PROMPT BANNER (Optimized for Mobile & Desktop) */}
      <AnimatePresence>
        {showPrompt && permission !== 'granted' && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-4 left-3 right-3 sm:left-6 sm:right-auto z-[100] max-w-sm sm:max-w-md mx-auto sm:mx-0 pb-[env(safe-area-inset-bottom,0px)]"
          >
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-rose-200/80 dark:border-rose-900/70 shadow-2xl shadow-rose-950/25 relative">
              <button
                onClick={handleDismiss}
                className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                aria-label="Dismiss alert prompt"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-3.5 pr-5">
                <div className="w-10 h-10 rounded-xl bg-rose-900 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/30">
                  <BellRing className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                    Never Miss Price Drops!
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Get instant alerts whenever iPhones &amp; Samsung flagships drop in price or Good Deals arrive in Ikeja.
                  </p>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
                <Button
                  variant="gradient"
                  size="sm"
                  className="flex-1 py-2 text-xs font-semibold"
                  onClick={handleRequestPermission}
                  isLoading={isRequesting}
                  leftIcon={<Bell className="w-3.5 h-3.5" />}
                >
                  Enable Deal Alerts
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs font-normal text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white py-2"
                  onClick={handleDismiss}
                >
                  Maybe Later
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. iOS SAFARI ADD TO HOME SCREEN GUIDANCE MODAL */}
      <AnimatePresence>
        {showIOSGuide && (
          <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xl relative space-y-4"
            >
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-3.5 right-3.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 flex items-center justify-center mx-auto">
                <Smartphone className="w-6 h-6" />
              </div>

              <div className="text-center space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Enable Alerts on iPhone
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  To receive instant deal alerts on iOS Safari, add iMart Devices to your Home Screen:
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-rose-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">1</span>
                  <span>Tap the <strong>Share</strong> button <Share2 className="w-3.5 h-3.5 inline mx-0.5 text-rose-700 dark:text-rose-400" /> at bottom of Safari</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-rose-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">2</span>
                  <span>Scroll down &amp; tap <strong>Add to Home Screen</strong></span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-rose-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">3</span>
                  <span>Open iMart from your Home Screen &amp; tap <strong>Allow</strong></span>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                className="w-full text-xs font-semibold"
                onClick={() => setShowIOSGuide(false)}
              >
                Got It!
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. SUCCESS CONFIRMATION TOAST */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-6 z-[110] max-w-sm w-[calc(100%-2rem)] sm:w-auto"
          >
            <div className="bg-emerald-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center justify-between gap-3 border border-emerald-700">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white text-emerald-900 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Deal Alerts Activated!</p>
                  <p className="text-[11px] font-normal text-emerald-200">You will receive live updates on price drops &amp; new stock.</p>
                </div>
              </div>
              <button
                onClick={() => setShowSuccessToast(false)}
                className="p-1 text-emerald-200 hover:text-white rounded transition-colors cursor-pointer shrink-0"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. DENIED / BLOCKED GUIDANCE TOAST */}
      <AnimatePresence>
        {showDeniedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-6 z-[110] max-w-sm w-[calc(100%-2rem)] sm:w-auto"
          >
            <div className="bg-slate-900 text-white px-4 py-3.5 rounded-xl shadow-2xl flex items-start justify-between gap-3 border border-rose-800">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-rose-900/60 text-rose-300 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Notifications Blocked</p>
                  <p className="text-[11px] font-normal text-slate-300 mt-0.5 leading-snug">
                    Your browser currently blocks alerts. Click the 🔒 lock icon in your address bar to set Notifications to <strong>Allow</strong>.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDeniedToast(false)}
                className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer shrink-0"
                aria-label="Close alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
