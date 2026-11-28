'use client';

import React from 'react';
import { CategoryCollectionPage } from '@/views/CategoryCollectionPage';
import type { Product } from '@/types/product';
import type { ConditionGroup, NavMenuKey } from '@/utils/navMenus';

interface CollectionClientProps {
  title: string;
  subtitle?: string;
  products: Product[];
  menuKey?: NavMenuKey;
  initialCondition?: ConditionGroup;
}

export function CollectionClient(props: CollectionClientProps) {
  return <CategoryCollectionPage {...props} />;
}
