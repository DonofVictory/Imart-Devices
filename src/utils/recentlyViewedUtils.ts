/**
 * Utility functions for managing recently viewed products in localStorage.
 */

const STORAGE_KEY = 'imart_recently_viewed';
const MAX_RECENT_ITEMS = 8;

export function addRecentlyViewed(productId: string): void {
  if (typeof window === 'undefined' || !productId) return;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let items: string[] = raw ? JSON.parse(raw) : [];

    // Filter out if already present, then prepend
    items = items.filter((id) => id !== productId);
    items.unshift(productId);

    // Limit to max items
    if (items.length > MAX_RECENT_ITEMS) {
      items = items.slice(0, MAX_RECENT_ITEMS);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    // Dispatch custom storage event for in-tab reactive updates
    window.dispatchEvent(new Event('imart_recently_viewed_updated'));
  } catch (err) {
    console.warn('Unable to save recently viewed product to localStorage:', err);
  }
}

export function getRecentlyViewedIds(): string[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.warn('Unable to read recently viewed products from localStorage:', err);
    return [];
  }
}

export function clearRecentlyViewed(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('imart_recently_viewed_updated'));
  } catch (err) {
    console.warn('Unable to clear recently viewed products:', err);
  }
}
