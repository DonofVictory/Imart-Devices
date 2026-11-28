import type { Metadata } from 'next';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import { CollectionClient } from './CollectionClient';
import { CONDITION_GROUPS, type ConditionGroup, type NavMenuKey } from '@/utils/navMenus';

const COLLECTION_TITLES: Record<string, string> = {
  iphone: 'iPhone',
  samsung: 'Samsung',
  pixel: 'Google Pixel',
  mac: 'Mac',
  hp: 'HP',
};

const COLLECTION_SUBTITLES: Record<string, string> = {
  iphone: 'Brand new and UK used iPhones, tested in store, with prices in naira.',
  samsung: 'Galaxy S and Note phones, tested in store, with prices in naira.',
  pixel: 'Google Pixel phones, unlocked and tested in store, with prices in naira.',
  mac: 'MacBook Air and MacBook Pro, tested in store, with prices in naira.',
  hp: 'HP laptops, sourced to order.',
};

const MENU_KEYS: NavMenuKey[] = ['iphone', 'samsung', 'pixel', 'mac', 'hp'];

interface Props {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ title?: string; condition?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { category } = await params;
  const { title } = await searchParams;
  const displayTitle = title || COLLECTION_TITLES[category.toLowerCase()] || category.replace(/-/g, ' ').toUpperCase();

  return {
    title: `${displayTitle} Collection | iMart Devices Lagos`,
    description: `Explore all ${displayTitle} available at iMart Devices. Brand new sealed & clean UK-used devices with warranty and swap eligibility.`,
    alternates: {
      canonical: `https://imart-devices.tech/collections/${category}`,
    },
    openGraph: {
      title: `${displayTitle} - iMart Devices Lagos`,
      description: `Shop the full collection of ${displayTitle} with instant pricing and trade-in value in Computer Village Ikeja.`,
      url: `https://imart-devices.tech/collections/${category}`,
      siteName: 'iMart Devices',
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: `${displayTitle} Collection`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayTitle} Collection | iMart Devices`,
      description: `Shop ${displayTitle} with transparent pricing and warranty in Lagos.`,
      images: ['/og-image.jpg'],
    },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { category } = await params;
  const { title, condition } = await searchParams;
  const slug = category.toLowerCase();
  const menuKey = MENU_KEYS.find((k) => k === slug);
  const initialCondition = CONDITION_GROUPS.find((c) => c.key === condition)?.key as
    | ConditionGroup
    | undefined;

  const displayTitle = title || COLLECTION_TITLES[category.toLowerCase()] || category.replace(/-/g, ' ');

  // Filter products by category or matching name
  const rawCategory = category.toLowerCase();
  let matchedProducts = MOCK_PRODUCTS.filter((p) => {
    if (rawCategory.includes('iphone') || rawCategory.includes('brand-new') || rawCategory.includes('uk-used')) {
      return p.category === 'iphone';
    }
    if (rawCategory.includes('samsung')) {
      return p.category === 'samsung';
    }
    if (rawCategory === 'mac' || rawCategory.includes('macbook')) {
      return p.category === 'laptop' && p.brand === 'Apple';
    }
    if (rawCategory === 'hp') {
      return p.brand === 'HP';
    }
    if (rawCategory.includes('laptop')) {
      return p.category === 'laptop';
    }
    if (rawCategory.includes('pixel') || rawCategory.includes('google')) {
      return p.category === 'pixel';
    }
    if (rawCategory.includes('speaker') || rawCategory.includes('jbl') || rawCategory.includes('accessory') || rawCategory.includes('accessories')) {
      return p.category === 'accessories';
    }
    return true;
  });

  // HP has no stock yet: show its empty state instead of the whole catalogue.
  if (matchedProducts.length === 0 && rawCategory !== 'hp') {
    matchedProducts = MOCK_PRODUCTS;
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://imart-devices.tech',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: displayTitle,
        item: `https://imart-devices.tech/collections/${category}`,
      },
    ],
  };

  const collectionItemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${displayTitle} - iMart Devices`,
    itemListElement: matchedProducts.slice(0, 20).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: `https://imart-devices.tech/products/${product.id}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionItemListSchema) }}
      />
      <CollectionClient
        key={initialCondition ?? 'all'}
        title={displayTitle}
        subtitle={
          COLLECTION_SUBTITLES[slug] ?? `Browse our full selection of ${displayTitle} with prices in naira.`
        }
        products={matchedProducts}
        menuKey={menuKey}
        initialCondition={initialCondition}
      />
    </>
  );
}
