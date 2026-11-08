'use client';

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ArrowRight,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import { BrandLogo } from "../common/BrandLogo";
import { ThemeToggle } from "../common/ThemeToggle";
import { buttonClassName } from "../common/Button";
import { SectionLink, type SiteSection } from "./SectionLink";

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

  const navLinks: { name: string; id: SiteSection }[] = [
    { name: "Home", id: "hero" },
    { name: "Devices", id: "devices" },
    { name: "Swap Estimator", id: "swap" },
    { name: "Contact Us", id: "contact" },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  // Only used for sections already on the current page; other links navigate.
  const scrollToSection = (id: SiteSection) => {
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
          <SectionLink
            section="hero"
            id="nav-brand-logo"
            onClick={closeMenu}
            onSamePageScroll={scrollToSection}
            aria-label="iMart Devices home"
            className="text-left group cursor-pointer"
          >
            <BrandLogo size="md" />
          </SectionLink>

          {/* Desktop Navigation Links (>= 991px) */}
          <nav className="nav-desktop-only items-center gap-1 bg-rose-50/60 dark:bg-rose-950/40 p-1.5 rounded-full border border-rose-200/50 dark:border-rose-900/40">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <SectionLink
                  key={link.id}
                  section={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={closeMenu}
                  onSamePageScroll={scrollToSection}
                  aria-current={isActive ? "page" : undefined}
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
                </SectionLink>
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
              <SectionLink
                section="swap"
                onClick={closeMenu}
                onSamePageScroll={scrollToSection}
                className={buttonClassName("gradient", "md")}
              >
                <span className="inline-flex shrink-0">
                  <RefreshCw className="w-4 h-4" />
                </span>
                Get a Swap Estimate
              </SectionLink>
            </div>
          </div>

          {/* Mobile Menu & Theme Toggle (<= 990px) */}
          <div className="nav-mobile-only items-center gap-1.5">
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
                <SectionLink
                  key={link.id}
                  section={link.id}
                  onClick={closeMenu}
                  onSamePageScroll={scrollToSection}
                  aria-current={activeSection === link.id ? "page" : undefined}
                  className={`text-left px-4 py-3 rounded-lg text-base font-medium transition-colors ${activeSection === link.id
                      ? "bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-300 font-bold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    }`}
                >
                  {link.name}
                </SectionLink>
              ))}
              <div className="pt-2">
                <SectionLink
                  section="swap"
                  onClick={closeMenu}
                  onSamePageScroll={scrollToSection}
                  className={buttonClassName("gradient", "lg", "w-full justify-between")}
                >
                  Get a Swap Estimate
                  <span className="inline-flex shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </SectionLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
