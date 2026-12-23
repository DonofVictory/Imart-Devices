import type { MetadataRoute } from 'next';
import { getCatalog } from '@/lib/catalog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  const baseUrl = 'https://imart-devices.tech';

  // Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/swap`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/instalments`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  // Dynamic product routes
  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.id}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: product.isFeatured ? 0.9 : 0.8,
  }));

  // Dynamic category & collection routes
  const uniqueCategories = Array.from(
    new Set(products.map((p) => p.category.toLowerCase()))
  );
  
  // Custom collections that users search for
  const curatedCollections = [
    ...uniqueCategories,
    'brand-new',
    'uk-used',
    'iphones',
    'samsung-galaxy',
    'google-pixel',
    'macbooks',
  ];

  const categoryRoutes: MetadataRoute.Sitemap = Array.from(new Set(curatedCollections)).map((cat) => ({
    url: `${baseUrl}/collections/${cat}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}

