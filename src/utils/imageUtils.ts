export const DEFAULT_FALLBACK_IMAGE = '/images/Deep_Blue_iPhone_17_Pro_Max.jpg';

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  iphone: '/images/Deep_Blue_iPhone_17_Pro_Max.jpg',
  samsung: '/images/samsung_galaxy_s23.jpg',
  pixel: '/images/Google_Pixel_9_-_Backside.jpg',
  laptop: '/images/macbook_air_m2.jpg',
  accessories: '/images/airpods.png',
};

/**
 * Returns the appropriate fallback image URL based on device category and brand.
 * Defaults to DEFAULT_FALLBACK_IMAGE ('/images/Deep_Blue_iPhone_17_Pro_Max.jpg').
 */
export function getProductFallbackImage(category?: string, brand?: string): string {
  if (category) {
    const cat = category.toLowerCase();
    if (CATEGORY_FALLBACK_IMAGES[cat]) {
      return CATEGORY_FALLBACK_IMAGES[cat];
    }
  }

  if (brand) {
    const b = brand.toLowerCase();
    if (b.includes('samsung')) return CATEGORY_FALLBACK_IMAGES.samsung;
    if (b.includes('google') || b.includes('pixel')) return CATEGORY_FALLBACK_IMAGES.pixel;
    if (b.includes('apple')) return CATEGORY_FALLBACK_IMAGES.iphone;
  }

  return DEFAULT_FALLBACK_IMAGE;
}

export function handleImageError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallbackSrc: string = DEFAULT_FALLBACK_IMAGE
) {
  const target = e.currentTarget;
  if (!target) return;

  // Prevent infinite loops if the fallback itself triggers an error
  if (target.dataset.hasFallback) {
    if (target.src !== DEFAULT_FALLBACK_IMAGE) {
      target.src = DEFAULT_FALLBACK_IMAGE;
    }
    return;
  }

  target.dataset.hasFallback = 'true';
  target.src = fallbackSrc || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Where to anchor a product photo inside its square frame. The store's own
 * portrait shots have the phone in the lower part; every other photo is kept
 * near the top so the cameras aren't cropped off.
 */
export function photoPosition(src?: string | null): string {
  return /\/(Uk-used|Brand-new)-/i.test(src ?? '') ? 'object-[50%_70%]' : 'object-[50%_20%]';
}
