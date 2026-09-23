'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellRing, Check, X, AlertCircle } from 'lucide-react';
import OneSignal from 'react-onesignal';
import { Button } from '@/components/common/Button';

const STORAGE_DISMISS_KEY = 'imart_push_prompt_dismissed_time';
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours cooldown

export const PushNotificationManager: React.FC = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(true);
  const [isIosBrowser, setIsIosBrowser] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showDeniedToast, setShowDeniedToast] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasNotification = 'Notification' in window;
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;

      setIsIosBrowser(isIos && !isStandalone && !hasNotification);
      setIsSupported(true);

      if (hasNotification) {
        setPermission(Notification.permission);
      }

      const oneSignalAppId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
      if (oneSignalAppId) {
        OneSignal.init({
          appId: oneSignalAppId,
          allowLocalhostAsSecureOrigin: true,
        }).catch((err) => {
          console.warn('OneSignal init notice:', err);
        });
      }

      // Check if user previously dismissed prompt recently
      const dismissedTime = localStorage.getItem(STORAGE_DISMISS_KEY);
      const isCooldown =
        dismissedTime && Date.now() - parseInt(dismissedTime, 10) < DISMISS_COOLDOWN_MS;

      // Prompt on mobile & desktop after 3 seconds if not already granted
      const currentPerm = hasNotification ? Notification.permission : 'default';
      if (currentPerm === 'default' && !isCooldown) {
        const timer = setTimeout(() => {
          setShowPrompt(true);
        }, 3000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Auto-dismiss success toast after 3.5 seconds
  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => {
        setShowSuccessToast(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  // Auto-dismiss denied toast after 4.5 seconds
  useEffect(() => {
    if (showDeniedToast) {
      const timer = setTimeout(() => {
        setShowDeniedToast(false);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [showDeniedToast]);

  const handleRequestPermission = async () => {
    if (!isSupported) return;
    setIsRequesting(true);

    try {
      // 1. Direct browser permission prompt
      const result = await Notification.requestPermission();
      setPermission(result);
      setShowPrompt(false);

      if (result === 'granted') {
        setShowSuccessToast(true);

        // 2. Sync with OneSignal asynchronously without blocking the UI
        const oneSignalAppId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
        if (oneSignalAppId) {
          try {
            if (OneSignal?.Notifications?.requestPermission) {
              OneSignal.Notifications.requestPermission().catch(() => {});
            } else if (OneSignal?.User?.PushSubscription?.optIn) {
              OneSignal.User.PushSubscription.optIn().catch(() => {});
            }
          } catch (osErr) {
            console.warn('OneSignal registration notice:', osErr);
          }
        }

        // 3. Send immediate native confirmation alert
        try {
          if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then((registration) => {
              registration.showNotification('iMart Deal Alerts Activated!', {
                body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
                icon: '/favicon.svg',
                badge: '/favicon.svg',
              });
            }).catch(() => {
              new Notification('iMart Deal Alerts Activated!', {
                body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
                icon: '/favicon.svg',
              });
            });
          } else {
            new Notification('iMart Deal Alerts Activated!', {
              body: 'You are all set! You will receive instant notifications when prices drop or new UK-used gadgets arrive.',
              icon: '/favicon.svg',
            });
          }
        } catch {
          // Ignore notification display error if device in DND mode
        }
      } else if (result === 'denied') {
        setShowDeniedToast(true);
        localStorage.setItem(STORAGE_DISMISS_KEY, Date.now().toString());
      } else {
        localStorage.setItem(STORAGE_DISMISS_KEY, Date.now().toString());
      }
    } catch (err) {
      console.warn('Notification permission error:', err);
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
      {/* 1. SLIDE-UP OPT-IN PROMPT BANNER */}
      <AnimatePresence>
        {showPrompt && permission === 'default' && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-4 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-md z-50"
          >
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-4 sm:p-5 rounded-2xl border border-rose-200/80 dark:border-rose-900/70 shadow-2xl shadow-rose-950/20 relative">
              <button
                onClick={handleDismiss}
                className="absolute top-3.5 right-3.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors cursor-pointer"
                aria-label="Dismiss alert prompt"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-rose-900 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/30">
                  <BellRing className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
                    Never Miss Price Updates!
                  </h4>
                  <p className="text-xs font-normal text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Get one-tap notifications whenever high-demand iPhones & Samsung flagships drop in price or good deals go live.
                  </p>
                  {isIosBrowser && (
                    <p className="text-[11px] text-rose-800 dark:text-rose-400 mt-1.5 font-medium bg-rose-50 dark:bg-rose-950/60 p-2 rounded-lg border border-rose-200/60 dark:border-rose-900/60">
                      💡 <strong>iPhone tip:</strong> Tap Share <span className="font-bold">⎋</span> &gt; <strong>Add to Home Screen</strong> to receive instant home-screen alerts.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
                <Button
                  variant="gradient"
                  size="sm"
                  className="flex-1 py-2 text-xs font-semibold"
                  onClick={handleRequestPermission}
                  isLoading={isRequesting}
                  leftIcon={<Bell className="w-3.5 h-3.5" />}
                >
                  Allow Deal Alerts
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

      {/* 2. SUCCESS CONFIRMATION TOAST */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-auto"
          >
            <div className="bg-emerald-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center justify-between gap-3 border border-emerald-700">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white text-emerald-900 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Notifications Activated!</p>
                  <p className="text-[11px] font-normal text-emerald-200">You will receive live updates on price slashes & new stock.</p>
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

      {/* 3. DENIED / BLOCKED GUIDANCE TOAST */}
      <AnimatePresence>
        {showDeniedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-auto"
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

      {/* 3. DISCREET FLOATING DEAL BELL TOGGLE */}
      {permission !== 'granted' && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-5 right-4 sm:right-6 z-40"
        >
          <button
            onClick={() => {
              setShowPrompt(true);
            }}
            className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-slate-900/95 dark:bg-rose-950/95 hover:bg-rose-900 text-white text-xs font-medium backdrop-blur-md border border-rose-800/50 shadow-2xl transition-all cursor-pointer hover:scale-105 active:scale-95"
            title="Get instant alerts on device price drops"
          >
            <BellRing className="w-4 h-4 text-rose-400 group-hover:text-white transition-colors" />
            <span className="inline font-medium text-[11px] sm:text-xs">Price Alerts</span>
          </button>
        </motion.div>
      )}
    </>
  );
};
