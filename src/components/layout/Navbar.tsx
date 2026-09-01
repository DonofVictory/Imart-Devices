import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Menu, X, ArrowRight, RefreshCw, HelpCircle } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { Button } from '../common/Button';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  onStartTour?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, activeSection, onStartTour }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', id: 'hero' },
    { name: 'Devices', id: 'devices' },
    { name: 'Swap Estimator', id: 'swap' },
    { name: 'Coming Soon', id: 'coming-soon' },
    { name: 'Contact Us', id: 'contact' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md shadow-sm border-b border-purple-100 dark:border-purple-950/60 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('hero')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-heading block">
                TWD<span className="text-purple-600 dark:text-purple-400"> Devices</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-purple-600 dark:text-purple-400 block -mt-1">
                Computer Village Direct
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-purple-50/60 dark:bg-purple-950/40 p-1.5 rounded-full border border-purple-200/50 dark:border-purple-900/40">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer relative ${
                    isActive
                      ? 'text-purple-700 dark:text-purple-200 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-white dark:bg-slate-900 rounded-full shadow-sm"
                      transition={{ type: 'spring', duration: 0.3 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions: Quick Tour, Theme Toggle & Swap CTA */}
          <div className="hidden md:flex items-center gap-3">
            {onStartTour && (
              <button
                onClick={onStartTour}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-100/60 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 border border-purple-200/80 dark:border-purple-800 transition-colors cursor-pointer"
                title="Quick Website Tour"
              >
                <HelpCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Quick Tour</span>
              </button>
            )}
            <ThemeToggle />
            <Button
              variant="gradient"
              size="md"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={() => handleNavClick('swap')}
            >
              Get a Swap Estimate
            </Button>
          </div>

          {/* Mobile Menu & Theme Toggle */}
          <div className="flex md:hidden items-center gap-2">
            {onStartTour && (
              <button
                onClick={onStartTour}
                className="p-2 rounded-xl text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950/60 transition-colors"
                title="Quick Website Tour"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-purple-100 dark:hover:bg-purple-950/60 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-purple-100 dark:border-purple-900/60 px-4 pt-4 pb-6 overflow-hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-left px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    activeSection === link.id
                      ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/30'
                  }`}
                >
                  {link.name}
                </button>
              ))}
              <div className="pt-2">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full justify-between"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  onClick={() => handleNavClick('swap')}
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
