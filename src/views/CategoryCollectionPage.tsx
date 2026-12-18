'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X, ChevronDown } from 'lucide-react';
import type { Product } from '../types/product';
import { trackEvent } from '../lib/analytics';
import { ProductTile } from '../components/products/ProductTile';
import { filterAndRankProducts } from '../utils/searchUtils';
import { groupListings, type CardProduct } from '../utils/listingGroups';
import {
  NAV_MENUS,
  CONDITION_GROUPS,
  conditionGroupOf,
  lowestPrice,
  modelScore,
  type ConditionGroup,
  type NavMenuKey,
} from '../utils/navMenus';

const PAGE_SIZE = 12;

type SortKey = 'newest' | 'price-low' | 'price-high';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

interface CategoryCollectionPageProps {
  title: string;
  subtitle?: string;
  products: Product[];
  menuKey?: NavMenuKey;
  initialCondition?: ConditionGroup;
}

export const CategoryCollectionPage: React.FC<CategoryCollectionPageProps> = ({
  title,
  subtitle,
  products,
  menuKey,
  initialCondition,
}) => {
  const menu = NAV_MENUS.find((m) => m.key === menuKey);
  const [condition, setCondition] = useState<ConditionGroup | 'all'>(initialCondition ?? 'all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Count a search once the shopper stops typing.
  useEffect(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 3) return;
    const timer = setTimeout(() => trackEvent('search', { search_term: term }), 1200);
    return () => clearTimeout(timer);
  }, [query]);

  // One card per device, condition and SIM class (eSIM only vs Physical + eSIM).
  const cards = useMemo(() => groupListings(products), [products]);

  // Only offer condition filters that have stock in this collection.
  const counts = useMemo(() => {
    const c: Record<ConditionGroup, number> = {
      'brand-new': 0,
      'brand-new-esim': 0,
      'uk-used': 0,
      'uk-used-esim': 0,
      'good-deal': 0,
    };
    for (const p of cards) c[conditionGroupOf(p)]++;
    return c;
  }, [cards]);

  const results = useMemo(() => {
    // Search the real listings (so "esim" or "black" still match), then show their cards.
    let shownCards = cards;
    if (query.trim()) {
      const order = new Map(filterAndRankProducts(products, query).map((p, i) => [p.id, i]));
      const rankOf = (card: Product) =>
        Math.min(...(card.storageOptions ?? []).map((o) => order.get((o as { listingId?: string }).listingId ?? card.id) ?? Infinity));
      shownCards = cards
        .map((card) => ({ card, rank: rankOf(card) }))
        .filter((x) => x.rank !== Infinity)
        .sort((x, y) => x.rank - y.rank)
        .map((x) => x.card);
    }
    const filtered = condition === 'all' ? shownCards : shownCards.filter((p) => conditionGroupOf(p) === condition);

    // A search keeps its relevance order unless the shopper picks a price sort.
    if (query.trim() && sort === 'newest') return filtered;

    // Each card's own price: an eSIM card is sorted by its eSIM price, not the physical one.
    const priced = (p: Product) => lowestPrice([p]);
    return [...filtered].sort((a, b) => {
      if (sort === 'newest') {
        const score = menu ? modelScore(menu, b.name) - modelScore(menu, a.name) : 0;
        if (score !== 0) return score;
        // Same model: brand new first, then the higher-priced card.
        const newness = Number(conditionGroupOf(b).startsWith('brand-new')) - Number(conditionGroupOf(a).startsWith('brand-new'));
        return newness || (priced(b) ?? 0) - (priced(a) ?? 0);
      }
      // Cards without a price go last in either price order.
      const pa = priced(a);
      const pb = priced(b);
      if (pa === null) return pb === null ? 0 : 1;
      if (pb === null) return -1;
      return sort === 'price-low' ? pa - pb : pb - pa;
    });
  }, [cards, products, query, condition, sort, menu]);

  const changeCondition = (next: ConditionGroup | 'all') => {
    setCondition(next);
    setVisible(PAGE_SIZE);
    // Keep the URL shareable without a server round trip.
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete('condition');
    else url.searchParams.set('condition', next);
    window.history.replaceState(window.history.state, '', url);
  };

  const shown = results.slice(0, visible);
  const remaining = results.length - shown.length;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm transition-colors cursor-pointer ${focusRing} ${
      active
        ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-black'
        : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED] dark:bg-[#1D1D1F] dark:text-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
    }`;

  return (
    <div className="apple-type pt-12 pb-24 min-h-screen w-full bg-white dark:bg-black">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <header className="pt-12 md:pt-16">
          <h1 className="text-[40px] md:text-[56px] font-semibold leading-[1.07] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 max-w-[40rem] text-[17px] md:text-[21px] leading-snug text-[#6E6E73] dark:text-[#86868B]">
              {subtitle}
            </p>
          )}
        </header>

        {products.length > 0 && (
          <div className="mt-10 flex flex-col lg:flex-row lg:items-center gap-4 lg:justify-between">
            <div role="group" aria-label="Filter by condition" className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
              <button type="button" aria-pressed={condition === 'all'} onClick={() => changeCondition('all')} className={chip(condition === 'all')}>
                All ({cards.length})
              </button>
              {CONDITION_GROUPS.filter((c) => counts[c.key] > 0).map((c) => (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={condition === c.key}
                  onClick={() => changeCondition(c.key)}
                  className={chip(condition === c.key)}
                >
                  {c.label} ({counts[c.key]})
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <label className="relative flex-1 lg:w-64">
                <span className="sr-only">Search {title}</span>
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6E73]" strokeWidth={1.75} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisible(PAGE_SIZE);
                  }}
                  placeholder={`Search ${title}`}
                  className="w-full rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F] pl-10 pr-9 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#6E6E73] outline-none focus-visible:ring-2 focus-visible:ring-[#7A0C2E] dark:focus-visible:ring-[#FDA4AF] [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer ${focusRing}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </label>
              <label className="relative shrink-0">
                <span className="sr-only">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="appearance-none rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F] pl-4 pr-9 py-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] outline-none focus-visible:ring-2 focus-visible:ring-[#7A0C2E] dark:focus-visible:ring-[#FDA4AF] cursor-pointer"
                >
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E73] pointer-events-none" />
              </label>
            </div>
          </div>
        )}

        {shown.length > 0 ? (
          <>
            <ul className="mt-8 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {shown.map((product, i) => (
                <li key={`${product.id}-${(product as CardProduct).simClass ?? ''}`} className="flex">
                  <ProductTile product={product} priority={i < 4} className="w-full" />
                </li>
              ))}
            </ul>

            <div className="mt-12 flex flex-col items-center gap-4">
              <p className="text-sm text-[#6E6E73] dark:text-[#86868B]" aria-live="polite">
                Showing {shown.length} of {results.length}
              </p>
              {remaining > 0 && (
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className={`rounded-full border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer ${focusRing}`}
                >
                  Show {Math.min(PAGE_SIZE, remaining)} more
                </button>
              )}
            </div>
          </>
        ) : products.length === 0 ? (
          <div className="mt-12 rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] px-8 py-16 text-center">
            <p className="text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {menu?.emptyMessage ?? 'Nothing here yet.'}
            </p>
            <Link
              href="/contact"
              className={`mt-6 inline-flex rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-[11px] text-[17px] transition-colors ${focusRing}`}
            >
              Request a model
            </Link>
          </div>
        ) : (
          <div className="mt-12 rounded-[22px] bg-[#F5F5F7] dark:bg-[#1D1D1F] px-8 py-16 text-center">
            <p className="text-[21px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {query ? `No ${title} matches “${query}”.` : `No ${title} in this condition right now.`}
            </p>
            <p className="mt-2 text-[17px] text-[#6E6E73] dark:text-[#86868B]">
              Check the spelling, or clear the filters to see everything in stock.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                changeCondition('all');
              }}
              className={`mt-6 rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-[22px] py-[11px] text-[17px] transition-colors cursor-pointer ${focusRing}`}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
