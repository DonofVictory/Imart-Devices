import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCatalog, getCatalogProduct } from '@/lib/catalog';
import { ProductPageClient } from './ProductPageClient';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return (await getCatalog()).map((p) => ({
    id: p.id,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getCatalogProduct(id);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested device could not be found.',
    };
  }

  const priceStr =
    typeof product.price === 'number'
      ? `₦${product.price.toLocaleString()}`
      : product.price;

  // The root layout's title template adds " | iMart Devices" to the page title;
  // social previews aren't templated, so they carry the store name themselves.
  const pageTitle = `${product.name} (${product.storage}) - ${priceStr}`;
  const title = `${pageTitle} | iMart Devices`;
  const description =
    product.description ||
    `Buy ${product.name} in ${product.condition} condition with warranty. Available for immediate pick-up in Computer Village Ikeja or nationwide delivery.`;

  return {
    title: pageTitle,
    description,
    keywords: [
      product.name,
      `${product.brand} Lagos`,
      `${product.condition} ${product.model}`,
      'Buy iPhone Lagos',
      'iMart Devices',
    ],
    openGraph: {
      title,
      description,
      url: `https://imart-devices.tech/products/${product.id}`,
      type: 'website',
      images: [
        {
          url: product.image.startsWith('http')
            ? product.image
            : `https://imart-devices.tech${product.image}`,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.image],
    },
    alternates: {
      canonical: `https://imart-devices.tech/products/${product.id}`,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getCatalogProduct(id);

  if (!product) {
    notFound();
  }

  // Generate Schema.org Product structured data
  const productJsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: product.image.startsWith('http')
      ? product.image
      : `https://imart-devices.tech${product.image}`,
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    sku: product.id,
    offers: {
      '@type': 'Offer',
      url: `https://imart-devices.tech/products/${product.id}`,
      priceCurrency: 'NGN',
      price: typeof product.price === 'number' ? product.price : 0,
      availability:
        product.status === 'out-of-stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      itemCondition:
        product.condition === 'Brand New' || product.conditionType === 'Brand New'
          ? 'https://schema.org/NewCondition'
          : 'https://schema.org/UsedCondition',
      seller: {
        '@type': 'Organization',
        name: 'iMart Devices',
      },
    },
  };

  const breadcrumbJsonLd = {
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
        name: product.category.toUpperCase(),
        item: `https://imart-devices.tech/#devices`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `https://imart-devices.tech/products/${product.id}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductPageClient product={product} />
    </>
  );
}
