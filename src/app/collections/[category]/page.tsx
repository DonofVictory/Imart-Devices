import type { Metadata } from 'next';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import { CollectionClient } from './CollectionClient';

interface Props {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ title?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { category } = await params;
  const { title } = await searchParams;
  const displayTitle = title || category.replace(/-/g, ' ').toUpperCase();

  return {
    title: `${displayTitle} Collection | iMart Devices Lagos`,
    description: `Explore all ${displayTitle} available at iMart Devices. Brand new sealed & clean UK-used devices with warranty and swap eligibility.`,
    openGraph: {
      title: `${displayTitle} - iMart Devices`,
      description: `Shop the full collection of ${displayTitle} with instant pricing and trade-in value in Computer Village Ikeja.`,
      url: `https://imart-devices.tech/collections/${category}`,
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: `${displayTitle} Collection`,
        },
      ],
    },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { category } = await params;
  const { title } = await searchParams;

  const displayTitle = title || category.replace(/-/g, ' ');

  // Filter products by category or matching name
  const rawCategory = category.toLowerCase();
  let matchedProducts = MOCK_PRODUCTS.filter((p) => {
    if (rawCategory.includes('iphone') || rawCategory.includes('brand-new') || rawCategory.includes('uk-used')) {
      return p.category === 'iphone';
    }
    if (rawCategory.includes('samsung')) {
      return p.category === 'samsung';
    }
    if (rawCategory.includes('macbook') || rawCategory.includes('laptop')) {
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

  if (matchedProducts.length === 0) {
    matchedProducts = MOCK_PRODUCTS;
  }

  return (
    <CollectionClient
      title={displayTitle}
      subtitle={`Browse our full selection of ${displayTitle} with transparent pricing and warranty.`}
      products={matchedProducts}
    />
  );
}
