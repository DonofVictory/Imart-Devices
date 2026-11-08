import type { Product } from '../types/product';
import { getRecentlyViewedIds } from './recentlyViewedUtils';

/**
 * Smart recommendation engine that leverages:
 * 1. Current viewed device attributes (brand, category, price tier, condition).
 * 2. User browsing history from localStorage (recently viewed devices).
 * 3. Inventory highlights (in-stock, featured, good deals).
 */
export function getSmartRecommendations(
  allProducts: Product[],
  currentProduct?: Product,
  limit: number = 4
): Product[] {
  if (!allProducts || allProducts.length === 0) return [];

  // Get user's recently viewed product IDs
  const recentIds = getRecentlyViewedIds();
  const recentProducts = recentIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  // Build user profile preferences from recent history
  const brandPreferences = new Map<string, number>();
  const categoryPreferences = new Map<string, number>();
  let totalPrice = 0;
  let priceCount = 0;

  recentProducts.forEach((rp, idx) => {
    // Weight recency (items viewed more recently carry higher weight)
    const recencyWeight = Math.max(1, recentProducts.length - idx);

    if (rp.brand) {
      brandPreferences.set(
        rp.brand.toLowerCase(),
        (brandPreferences.get(rp.brand.toLowerCase()) || 0) + recencyWeight
      );
    }
    if (rp.category) {
      categoryPreferences.set(
        rp.category.toLowerCase(),
        (categoryPreferences.get(rp.category.toLowerCase()) || 0) + recencyWeight
      );
    }
    if (typeof rp.price === 'number' && rp.price > 0) {
      totalPrice += rp.price;
      priceCount++;
    }
  });

  const avgUserPrice = priceCount > 0 ? totalPrice / priceCount : null;

  // Filter out the current product
  const candidatePool = allProducts.filter((p) => !currentProduct || p.id !== currentProduct.id);

  // Score each candidate product
  const scored = candidatePool.map((candidate) => {
    let score = 0;
    const cBrand = candidate.brand?.toLowerCase() || '';
    const cCat = candidate.category?.toLowerCase() || '';
    const cPrice = typeof candidate.price === 'number' ? candidate.price : 0;

    // 1. Current product contextual relevance (if on product detail)
    if (currentProduct) {
      const curBrand = currentProduct.brand?.toLowerCase() || '';
      const curCat = currentProduct.category?.toLowerCase() || '';
      const curPrice = typeof currentProduct.price === 'number' ? currentProduct.price : 0;

      if (cBrand === curBrand) score += 5;
      if (cCat === curCat) score += 3;

      // Price proximity to current product (within ±30% range)
      if (curPrice > 0 && cPrice > 0) {
        const ratio = Math.abs(cPrice - curPrice) / curPrice;
        if (ratio <= 0.2) score += 4;
        else if (ratio <= 0.4) score += 2;
      }

      // Matching condition type
      if (
        (currentProduct.conditionType && candidate.conditionType === currentProduct.conditionType) ||
        (currentProduct.condition && candidate.condition === currentProduct.condition)
      ) {
        score += 1.5;
      }
    }

    // 2. User browsing history affinity
    if (brandPreferences.has(cBrand)) {
      score += (brandPreferences.get(cBrand) || 0) * 1.5;
    }
    if (categoryPreferences.has(cCat)) {
      score += (categoryPreferences.get(cCat) || 0) * 1.2;
    }
    if (avgUserPrice && cPrice > 0) {
      const userPriceRatio = Math.abs(cPrice - avgUserPrice) / avgUserPrice;
      if (userPriceRatio <= 0.25) score += 2;
    }

    // 3. In-stock and quality signals
    if (candidate.status === 'available') score += 2;
    if (candidate.isFeatured) score += 1.5;
    if (candidate.badge?.toLowerCase().includes('good deal') || candidate.badge?.toLowerCase().includes('popular')) {
      score += 1;
    }

    return { product: candidate, score };
  });

  // Sort candidates by score descending
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.product);
}
