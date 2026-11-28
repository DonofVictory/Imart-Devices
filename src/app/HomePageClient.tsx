'use client';

import React, { useMemo } from 'react';
import { HeroBlock, SwapBlock, SwapRibbon, TileBlock } from '@/components/home/HomeBlocks';
import { LatestRow } from '@/components/home/LatestRow';
import { VisitStore } from '@/components/home/VisitStore';
import { HOME_HERO, HOME_TILES } from '@/data/homeContent';
import { useCatalog } from '@/hooks/useCatalog';

export function HomePageClient() {
  const products = useCatalog();
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  return (
    <div className="apple-type bg-white dark:bg-black">
      <SwapRibbon />

      <HeroBlock block={HOME_HERO} product={byId.get(HOME_HERO.productId)} />

      {/* Blocks sit 12px apart on the white page, like apple.com's tiles. */}
      <div className="px-3 pt-3 grid gap-3">
        <SwapBlock />
        <div className="grid md:grid-cols-2 gap-3">
          {HOME_TILES.map((tile) => (
            <TileBlock key={tile.productId} block={tile} product={byId.get(tile.productId)} />
          ))}
        </div>
      </div>

      <LatestRow products={products} />

      <VisitStore />
    </div>
  );
}
