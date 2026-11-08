'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type SiteSection = 'hero' | 'devices' | 'swap' | 'contact';

const SECTION_HREFS: Record<SiteSection, string> = {
  hero: '/',
  devices: '/#devices',
  swap: '/swap',
  contact: '/contact',
};

interface SectionLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
  section: SiteSection;
  /** Smooth-scrolls instead of navigating when the section is on the current page. */
  onSamePageScroll: (section: SiteSection) => void;
}

/**
 * A real <Link>, so Next.js prefetches the page before the click. Home sections
 * that are already on screen keep the instant smooth scroll instead.
 */
export function SectionLink({ section, onSamePageScroll, onClick, ...props }: SectionLinkProps) {
  const pathname = usePathname();
  const isOnHomePage = pathname === '/';
  const isHomeSection = section === 'hero' || section === 'devices';

  return (
    <Link
      href={SECTION_HREFS[section]}
      onClick={(event) => {
        onClick?.(event);
        const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
        if (isOnHomePage && isHomeSection && !opensNewTab) {
          event.preventDefault();
          onSamePageScroll(section);
        }
      }}
      {...props}
    />
  );
}
