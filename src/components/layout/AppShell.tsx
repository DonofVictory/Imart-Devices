'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { Navbar } from './Navbar';
import { ChatLauncher } from '../chat/ChatLauncher';
import { Footer } from './Footer';
import { NotifyModal } from '../common/NotifyModal';
import { WalkthroughTour } from '../walkthrough/WalkthroughTour';
import { PushNotificationManager } from '../notifications/PushNotificationManager';
import { AmbientCursorSpotlight } from './AmbientCursorSpotlight';
import { SplashScreen } from '../splash/SplashScreen';
import type { Product } from '../../types/product';

const loadChatWidget = () => import('../chat/ChatWidget');

const ChatWidget = dynamic(
  () => loadChatWidget().then((module) => module.ChatWidget),
  { ssr: false }
);

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('hero');
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  // The chat code is only downloaded once someone opens it.
  const [isChatLoaded, setIsChatLoaded] = useState(false);

  // Auto-launch walkthrough tour for first-time visitors
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('iMart_walkthrough_seen');
    if (!hasSeenTour) {
      const timer = setTimeout(() => {
        setIsTourOpen(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const scrollToSection = (targetId: string) => {
    if (targetId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      const navbarOffset = 75;
      const elementTop = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: Math.max(0, elementTop - navbarOffset),
        behavior: 'smooth',
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Update active section based on current route
  useEffect(() => {
    if (pathname === '/swap') {
      setActiveSection('swap');
    } else if (pathname === '/contact') {
      setActiveSection('contact');
    } else if (pathname === '/') {
      const hash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
      if (hash === 'devices') {
        setActiveSection('devices');
        const timer = setTimeout(() => {
          scrollToSection('devices');
        }, 150);
        return () => clearTimeout(timer);
      } else {
        setActiveSection('hero');
      }
    }
  }, [pathname]);

  const handleNavigate = (target: string) => {
    if (target === 'contact') {
      router.push('/contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'swap') {
      router.push('/swap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'hero' || target === 'devices') {
      if (pathname === '/') {
        scrollToSection(target);
      } else {
        router.push(`/#${target}`);
      }
      setActiveSection(target);
    } else {
      router.push(`/#${target}`);
    }
  };

  const isAdminRoute = pathname?.startsWith('/admin');

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden relative bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100 font-sans selection:bg-rose-800 selection:text-white transition-colors duration-300">
      {/* Responsive Navigation Header (Hidden on Admin portal to prevent overlay) */}
      {!isAdminRoute && (
        <Navbar
          onNavigate={handleNavigate}
          activeSection={activeSection}
          onStartTour={() => setIsTourOpen(true)}
        />
      )}

      {/* Main Page Content */}
      <main className="min-h-screen">{children}</main>

      {/* Global Footer (Hidden on Admin portal) */}
      {!isAdminRoute && <Footer onNavigate={handleNavigate} />}

      {/* Out of Stock Notify Modal */}
      <NotifyModal
        isOpen={Boolean(notifyProduct)}
        onClose={() => setNotifyProduct(null)}
        product={notifyProduct}
      />

      {/* Walkthrough Tour */}
      <WalkthroughTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Web Push Notification Manager & One-Tap Opt-In */}
      <PushNotificationManager />

      {/* AI Chat Assistant (Hidden on Admin portal) */}
      {!isAdminRoute &&
        (isChatLoaded ? (
          <ChatWidget initiallyOpen />
        ) : (
          <ChatLauncher onOpen={() => setIsChatLoaded(true)} onPreload={() => void loadChatWidget()} />
        ))}

      {/* GSAP Ambient Cursor Spotlight */}
      <AmbientCursorSpotlight />

      {/* Cinematic GSAP Animated Splash Screen */}
      {!isAdminRoute && <SplashScreen />}
    </div>
  );
}
