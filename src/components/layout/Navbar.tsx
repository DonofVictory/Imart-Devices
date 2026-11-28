'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { SectionLink } from './SectionLink';
import { useCatalog } from '../../hooks/useCatalog';
import { NAV_MENUS, latestModels, conditionsInStock, type NavMenuKey, type NavMenuItem } from '../../utils/navMenus';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  onStartTour?: () => void;
}

const OPEN_DELAY_MS = 120;
const CLOSE_DELAY_MS = 90;

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, onStartTour }) => {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const products = useCatalog();

  const [openMenu, setOpenMenu] = useState<NavMenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState<NavMenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRefs = useRef<Partial<Record<NavMenuKey, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusPanelOnOpen = useRef(false);

  const menuItems = useMemo(() => {
    const result = {} as Record<NavMenuKey, NavMenuItem[]>;
    for (const menu of NAV_MENUS) result[menu.key] = latestModels(products, menu, 4);
    return result;
  }, [products]);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const closeAll = useCallback(() => {
    clearTimer();
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileMenu(null);
  }, []);

  // Hovering a link opens after a short intent delay; moving between links while open is instant.
  const hoverOpen = (key: NavMenuKey) => {
    clearTimer();
    if (openMenu) setOpenMenu(key);
    else timer.current = setTimeout(() => setOpenMenu(key), OPEN_DELAY_MS);
  };

  const hoverClose = () => {
    clearTimer();
    timer.current = setTimeout(() => setOpenMenu(null), CLOSE_DELAY_MS);
  };

  useEffect(() => closeAll(), [pathname, closeAll]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes whichever menu is open and returns focus to its trigger.
  useEffect(() => {
    if (!openMenu && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const key = openMenu;
      closeAll();
      if (key) triggerRefs.current[key]?.focus();
      else document.getElementById('mobile-nav-toggle')?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openMenu, mobileOpen, closeAll]);

  // The full-screen mobile menu should not let the page scroll behind it.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => () => clearTimer(), []);

  const linkFocus =
    'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';
  const linkHover = 'hover:text-[#7A0C2E] dark:hover:text-[#FDA4AF] transition-colors';

  /** Apple-style text columns: big "Explore" links, then smaller "Shop" and "More" lists. */
  const renderColumns = (key: NavMenuKey, variant: 'desktop' | 'mobile') => {
    const menu = NAV_MENUS.find((m) => m.key === key)!;
    const models = menuItems[key];
    const conditions = conditionsInStock(products, menu);
    const desktop = variant === 'desktop';
    const headingClass = 'text-xs text-[#6E6E73] dark:text-[#86868B]';
    const bigLink = `block font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7] ${linkHover} ${linkFocus} ${
      desktop ? 'text-2xl leading-[1.25]' : 'text-[28px] leading-[1.2]'
    }`;
    const smallLink = `block text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85 ${linkHover} ${linkFocus} ${
      desktop ? 'text-xs font-semibold leading-6' : 'text-[17px] font-semibold leading-8'
    }`;

    return (
      <div className={desktop ? 'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] gap-12' : 'flex flex-col gap-10'}>
        <div>
          <p className={headingClass}>Explore {menu.label}</p>
          <ul className="mt-3 flex flex-col gap-1">
            <li>
              <Link href={menu.href} onClick={closeAll} className={bigLink}>
                Explore all {menu.exploreLabel}
              </Link>
            </li>
            {models.map((item) => (
              <li key={item.productId}>
                <Link href={`/products/${item.productId}`} onClick={closeAll} className={bigLink}>
                  {item.model}
                </Link>
              </li>
            ))}
          </ul>
          {models.length === 0 && (
            <p className={`mt-4 max-w-xs text-[#1D1D1F] dark:text-[#F5F5F7] ${desktop ? 'text-sm' : 'text-[17px]'}`}>
              {menu.emptyMessage}
            </p>
          )}
        </div>

        {conditions.length > 0 && (
          <div>
            <p className={headingClass}>Shop by condition</p>
            <ul className="mt-3">
              {conditions.map((c) => (
                <li key={c.key}>
                  <Link href={`${menu.href}?condition=${c.key}`} onClick={closeAll} className={smallLink}>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className={headingClass}>More from iMart</p>
          <ul className="mt-3">
            <li>
              <Link href="/swap" onClick={closeAll} className={smallLink}>
                Swap your phone
              </Link>
            </li>
            <li>
              <Link href="/contact" onClick={closeAll} className={smallLink}>
                {models.length === 0 ? 'Request a model' : 'Visit the store'}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    );
  };

  const activeMenu = NAV_MENUS.find((m) => m.key === openMenu) ?? null;
  const mobileActiveMenu = NAV_MENUS.find((m) => m.key === mobileMenu) ?? null;
  const solid = openMenu !== null || mobileOpen;

  const fade = reduceMotion ? { duration: 0 } : { duration: 0.24, ease: [0.4, 0, 0.6, 1] as const };

  return (
    <>
      <header
        className="apple-nav fixed top-0 inset-x-0 z-[60]"
        onMouseLeave={hoverClose}
        onMouseEnter={() => openMenu && clearTimer()}
      >
        <div
          className={`transition-[background-color,border-color] duration-300 backdrop-blur-xl backdrop-saturate-[1.8] border-b ${
            solid
              ? 'bg-[#FAFAFC] dark:bg-[#161617] border-transparent'
              : scrolled
                ? 'bg-[#FAFAFC]/80 dark:bg-[#161617]/80 border-black/[0.08] dark:border-white/[0.08]'
                : 'bg-[#FAFAFC]/70 dark:bg-[#161617]/70 border-transparent'
          }`}
        >
          <nav
            aria-label="Main"
            className="mx-auto max-w-[1024px] h-12 px-4 lg:px-[22px] flex items-center justify-between"
          >
            <SectionLink
              section="hero"
              id="nav-brand-logo"
              onClick={closeAll}
              onSamePageScroll={() => onNavigate('hero')}
              aria-label="iMart Devices home"
              className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
              onMouseEnter={hoverClose}
            >
              <BrandLogo size="sm" showTagline={false} className="[&>div:first-child]:w-7 [&>div:first-child]:h-7 [&_svg]:w-4 [&_svg]:h-4 [&>div:last-child>div]:text-base" />
            </SectionLink>

            {/* Desktop links */}
            <ul className="nav-desktop-only items-center flex-1 justify-center gap-1 xl:gap-3">
              {NAV_MENUS.map((menu) => {
                const isOpen = openMenu === menu.key;
                const isCurrent = pathname?.startsWith(menu.href);
                return (
                  <li
                    key={menu.key}
                    className="relative flex items-center"
                    onMouseEnter={() => hoverOpen(menu.key)}
                  >
                    <Link
                      id={`nav-link-${menu.key}`}
                      href={menu.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`px-3 h-12 flex items-center text-xs tracking-[-0.01em] transition-colors duration-200 rounded-md focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] ${
                        isOpen || isCurrent
                          ? 'text-[#1D1D1F] dark:text-white'
                          : 'text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 hover:text-[#1D1D1F] dark:hover:text-white'
                      }`}
                    >
                      {menu.label}
                    </Link>
                    {/* Keyboard users open the flyout with this button (hidden until focused, like apple.com). */}
                    <button
                      type="button"
                      ref={(el) => {
                        triggerRefs.current[menu.key] = el;
                      }}
                      aria-expanded={isOpen}
                      aria-controls="nav-flyout"
                      aria-label={`Show ${menu.label} menu`}
                      onClick={() => {
                        clearTimer();
                        focusPanelOnOpen.current = !isOpen;
                        setOpenMenu(isOpen ? null : menu.key);
                      }}
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 flex items-center justify-center rounded-sm text-[#1D1D1F]/70 dark:text-white/70 opacity-0 pointer-events-none focus-visible:opacity-100 focus-visible:pointer-events-auto focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
                    >
                      <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </li>
                );
              })}
              <li className="flex items-center" onMouseEnter={hoverClose}>
                <Link
                  id="nav-link-swap"
                  href="/swap"
                  aria-current={pathname === '/swap' ? 'page' : undefined}
                  className={`px-3 h-12 flex items-center text-xs tracking-[-0.01em] transition-colors duration-200 rounded-md focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] ${
                    pathname === '/swap'
                      ? 'text-[#1D1D1F] dark:text-white'
                      : 'text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  Swap
                </Link>
              </li>
            </ul>

            {/* Desktop utilities */}
            <div className="nav-desktop-only items-center gap-1 shrink-0" onMouseEnter={hoverClose}>
              {onStartTour && (
                <button
                  id="nav-tour-btn"
                  type="button"
                  onClick={onStartTour}
                  aria-label="Take a quick tour of the site"
                  title="Quick tour"
                  className="w-9 h-9 flex items-center justify-center rounded-full text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 hover:text-[#1D1D1F] dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
                >
                  <HelpCircle className="w-[17px] h-[17px]" strokeWidth={1.75} />
                </button>
              )}
              <div id="nav-theme-toggle">
                <ThemeToggle variant="plain" />
              </div>
            </div>

            {/* Mobile utilities */}
            <div className="nav-mobile-only items-center gap-1">
              <ThemeToggle variant="plain" />
              <button
                id="mobile-nav-toggle"
                type="button"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                onClick={() => {
                  setMobileMenu(null);
                  setMobileOpen((v) => !v);
                }}
                className="relative w-9 h-9 flex items-center justify-center rounded-full text-[#1D1D1F] dark:text-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
              >
                {/* Two bars that cross into an X */}
                <span
                  aria-hidden="true"
                  className={`absolute h-[1.5px] w-[17px] rounded-full bg-current transition-transform duration-300 ${
                    mobileOpen ? 'rotate-45' : '-translate-y-[3.5px]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute h-[1.5px] w-[17px] rounded-full bg-current transition-transform duration-300 ${
                    mobileOpen ? '-rotate-45' : 'translate-y-[3.5px]'
                  }`}
                />
              </button>
            </div>
          </nav>

          {/* Desktop flyout */}
          <AnimatePresence initial={false}>
            {activeMenu && (
              <motion.div
                key="flyout"
                id="nav-flyout"
                ref={panelRef}
                className="nav-desktop-only overflow-hidden"
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: [0.4, 0, 0.6, 1] }}
                onAnimationComplete={() => {
                  if (focusPanelOnOpen.current) {
                    focusPanelOnOpen.current = false;
                    panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
                  }
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeMenu.key}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                    className="mx-auto max-w-[1024px] px-4 lg:px-[22px] pt-10 pb-16 w-full"
                  >
                    {renderColumns(activeMenu.key, 'desktop')}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile full-screen menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav"
              key="mobile-nav"
              className="nav-mobile-drawer fixed inset-x-0 top-12 bottom-0 bg-[#FAFAFC] dark:bg-[#161617] overflow-y-auto overscroll-contain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              <AnimatePresence mode="wait" initial={false}>
                {!mobileActiveMenu ? (
                  <motion.ul
                    key="root"
                    className="px-10 pt-6 pb-16 flex flex-col gap-1"
                    initial={{ opacity: 0, x: reduceMotion ? 0 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: reduceMotion ? 0 : -16 }}
                    transition={fade}
                  >
                    {NAV_MENUS.map((menu) => (
                      <li key={menu.key}>
                        <button
                          type="button"
                          onClick={() => setMobileMenu(menu.key)}
                          className="w-full flex items-center justify-between py-1.5 text-[28px] font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] text-left rounded-md focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
                        >
                          {menu.label}
                          <ChevronRight className="w-5 h-5 text-[#6E6E73]" strokeWidth={1.75} />
                        </button>
                      </li>
                    ))}
                    <li>
                      <Link
                        href="/swap"
                        onClick={closeAll}
                        className="block py-1.5 text-[28px] font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] rounded-md focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
                      >
                        Swap
                      </Link>
                    </li>
                    {onStartTour && (
                      <li className="mt-8">
                        <button
                          type="button"
                          onClick={() => {
                            closeAll();
                            onStartTour();
                          }}
                          className="flex items-center gap-2 text-sm text-[#6E6E73] dark:text-[#86868B] rounded-sm focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
                        >
                          <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
                          Take a quick tour
                        </button>
                      </li>
                    )}
                  </motion.ul>
                ) : (
                  <motion.div
                    key={mobileActiveMenu.key}
                    className="px-10 pt-3 pb-16"
                    initial={{ opacity: 0, x: reduceMotion ? 0 : 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: reduceMotion ? 0 : 16 }}
                    transition={fade}
                  >
                    <button
                      type="button"
                      onClick={() => setMobileMenu(null)}
                      aria-label="Back to main menu"
                      className="-ml-2 w-9 h-9 flex items-center justify-center rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                    <div className="mt-4">{renderColumns(mobileActiveMenu.key, 'mobile')}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page behind the open flyout blurs and dims, as on apple.com */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            key="nav-scrim"
            aria-hidden="true"
            className="nav-desktop-only fixed inset-0 z-[55] bg-black/10 dark:bg-black/30 backdrop-blur-[18px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            onMouseEnter={hoverClose}
            onClick={closeAll}
          />
        )}
      </AnimatePresence>
    </>
  );
};
