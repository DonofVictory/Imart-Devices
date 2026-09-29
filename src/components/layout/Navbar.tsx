'use client';

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Bell,
  ArrowRight,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import { BrandLogo } from "../common/BrandLogo";
import { ThemeToggle } from "../common/ThemeToggle";
import { Button } from "../common/Button";

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  onStartTour?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  activeSection,
  onStartTour,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", id: "hero" },
    { name: "Devices", id: "devices" },
    { name: "Swap Estimator", id: "swap" },
    { name: "Contact Us", id: "contact" },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    setTimeout(() => {
      onNavigate(id);
    }, 60);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-300 ${scrolled
          ? "bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 py-3"
          : "bg-transparent py-4"
        }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <button
            id="nav-brand-logo"
            onClick={() => handleNavClick("hero")}
            className="text-left group cursor-pointer"
          >
            <BrandLogo size="md" />
          </button>

          {/* Desktop Navigation Links (>= 991px) */}
          <nav className="nav-desktop-only items-center gap-1 bg-rose-50/60 dark:bg-rose-950/40 p-1.5 rounded-full border border-rose-200/50 dark:border-rose-900/40">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer relative ${isActive
                      ? "text-rose-950 dark:text-rose-200 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:text-rose-900 dark:hover:text-rose-300"
                    }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-white dark:bg-slate-900 rounded-full"
                      transition={{ type: "spring", duration: 0.3 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions: Quick Tour, Theme Toggle & Swap CTA (>= 991px) */}
          <div className="nav-desktop-only items-center gap-3">
            {onStartTour && (
              <button
                id="nav-tour-btn"
                onClick={onStartTour}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-950 dark:text-rose-300 bg-rose-100/60 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200/80 dark:border-rose-950 transition-colors cursor-pointer"
                title="Quick Website Tour"
              >
                <HelpCircle className="w-4 h-4 text-rose-900 dark:text-rose-400" />
                <span>Quick Tour</span>
              </button>
            )}
            <div id="nav-theme-toggle">
              <ThemeToggle />
            </div>
            <div id="nav-swap-btn">
              <Button
                variant="gradient"
                size="md"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={() => handleNavClick("swap")}
              >
                Get a Swap Estimate
              </Button>
            </div>
          </div>

          {/* Mobile Menu & Theme Toggle (<= 990px) */}
          <div className="nav-mobile-only items-center gap-1.5">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('twd-open-notifications'));
                }
              }}
              className="p-2 rounded-lg text-rose-900 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors"
              title="Price Drop Alerts"
              aria-label="Price Drop Alerts"
            >
              <Bell className="w-5 h-5" />
            </button>
            {onStartTour && (
              <button
                id="nav-tour-mobile-btn"
                onClick={onStartTour}
                className="p-2 rounded-lg text-rose-900 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors"
                title="Quick Website Tour"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}
            <ThemeToggle />
            <button
              id="mobile-nav-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation (<= 990px) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="nav-mobile-drawer bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-rose-100 dark:border-rose-900/60 px-4 pt-4 pb-6 overflow-hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-left px-4 py-3 rounded-lg text-base font-medium transition-colors ${activeSection === link.id
                      ? "bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-300 font-bold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    }`}
                >
                  {link.name}
                </button>
              ))}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('twd-open-notifications'));
                  }
                }}
                className="flex items-center justify-between text-left px-4 py-3 rounded-lg text-base font-semibold text-rose-900 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/60 transition-colors"
              >
                <span>🔔 Price Drop Alerts</span>
                <span className="text-xs bg-rose-900 text-white px-2 py-0.5 rounded-full font-bold">New</span>
              </button>
              <div className="pt-2">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full justify-between"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  onClick={() => handleNavClick("swap")}
                >
                  Get a Swap Estimate
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
