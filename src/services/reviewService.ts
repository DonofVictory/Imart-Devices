import type { ProductReview, ReviewStatus, ReviewStats } from '../types/review';

const STORAGE_REVIEWS_KEY = 'twd_product_reviews';
const STORAGE_HELPFUL_VOTES_KEY = 'twd_review_helpful_votes';

/**
 * High-quality seed reviews with verified photos and video assets
 */
const SEED_REVIEWS: ProductReview[] = [
  {
    id: 'seed-rev-1',
    productId: 'iphone-16-pro-max',
    productName: 'iPhone 16 Pro Max 256GB',
    authorName: 'Emeka O.',
    authorLocation: 'Lekki, Lagos',
    rating: 5,
    title: 'Flawless condition, 100% battery health as promised!',
    comment: 'I swapped my iPhone 13 Pro Max for this UK Used iPhone 16 Pro Max at the Ikeja store. Camera control button is super smooth and the battery lasts almost two days on heavy usage. Will definitely do my next trade-in here.',
    verifiedBuyer: true,
    status: 'approved',
    media: [
      {
        id: 'med-1',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
        name: 'Unboxing iPhone 16 Pro Max',
      },
      {
        id: 'med-2',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
        name: 'Device Back Glass View',
      },
    ],
    helpfulCount: 14,
    createdAt: '2026-03-15T10:30:00Z',
  },
  {
    id: 'seed-rev-2',
    productId: 'iphone-15-pro-max',
    productName: 'iPhone 15 Pro Max 256GB',
    authorName: 'Amina B.',
    authorLocation: 'Abuja, FCT',
    rating: 5,
    title: 'Super fast delivery to Abuja, device is mint!',
    comment: 'Ordered via WhatsApp payment on delivery assurance. The titanium natural color is stunning. Tested Face ID, cameras, true tone, all 100% genuine.',
    verifiedBuyer: true,
    status: 'approved',
    media: [
      {
        id: 'med-3',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1695048065050-482a8ee26190?auto=format&fit=crop&w=800&q=80',
        name: 'Device in Hand',
      },
      {
        id: 'med-4',
        type: 'video',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
        name: 'Screen & Touch Functionality Test Video',
        duration: 15,
      },
    ],
    helpfulCount: 22,
    createdAt: '2026-02-28T14:15:00Z',
  },
  {
    id: 'seed-rev-3',
    productId: 'samsung-galaxy-s24-ultra',
    productName: 'Samsung Galaxy S24 Ultra 256GB',
    authorName: 'David K.',
    authorLocation: 'Port Harcourt, Rivers',
    rating: 5,
    title: 'Galaxy AI is a game changer + Pristine stylus',
    comment: 'Physical + eSIM variant works with MTN and Airtel seamlessly. S-Pen was brand new in socket. Price was very fair compared to computer village retailers.',
    verifiedBuyer: true,
    status: 'approved',
    media: [
      {
        id: 'med-5',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
        name: 'Galaxy S24 Ultra Front & S-Pen',
      },
    ],
    helpfulCount: 9,
    createdAt: '2026-03-01T09:40:00Z',
  },
  {
    id: 'seed-rev-4',
    productId: 'iphone-14-pro-max',
    productName: 'iPhone 14 Pro Max 256GB',
    authorName: 'Tunde A.',
    authorLocation: 'Ikeja, Lagos',
    rating: 4,
    title: 'Great good deal purchase',
    comment: 'Got this from the Good Deals clearance section. Small hairline mark on the bottom bezel that is invisible with the silicone case on. Battery at 89%, works like a charm!',
    verifiedBuyer: true,
    status: 'approved',
    helpfulCount: 7,
    createdAt: '2026-01-18T16:20:00Z',
  },
  {
    id: 'seed-rev-5',
    productId: 'google-pixel-9-pro-xl',
    productName: 'Google Pixel 9 Pro XL 256GB',
    authorName: 'Chisom N.',
    authorLocation: 'Enugu',
    rating: 5,
    title: 'Best camera phone of 2025/2026 hands down',
    comment: 'The portrait mode and night sight are unmatched. Clean build, smooth Tensor G4, zero heating issues.',
    verifiedBuyer: true,
    status: 'approved',
    media: [
      {
        id: 'med-6',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
        name: 'Pixel 9 Pro Camera Bar',
      },
    ],
    helpfulCount: 11,
    createdAt: '2026-03-10T12:05:00Z',
  },
];

function getStoredReviews(): ProductReview[] {
  if (typeof window === 'undefined') return SEED_REVIEWS;
  try {
    const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
      return SEED_REVIEWS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse reviews from localStorage:', err);
    return SEED_REVIEWS;
  }
}

function saveStoredReviews(reviews: ProductReview[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    window.dispatchEvent(new CustomEvent('twd-reviews-updated'));
  } catch (err) {
    console.error('Failed to save reviews to localStorage:', err);
  }
}

/**
 * Public: Get approved reviews for a specific device
 */
export function getApprovedReviewsForProduct(productId: string): ProductReview[] {
  const all = getStoredReviews();
  const normalizedId = productId.toLowerCase();

  return all
    .filter((r) => {
      const matchProd = r.productId.toLowerCase() === normalizedId ||
                        normalizedId.includes(r.productId.toLowerCase()) ||
                        r.productId.toLowerCase().includes(normalizedId);
      return matchProd && r.status === 'approved';
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Public: Calculate star stats for approved reviews of a device
 */
export function getReviewStats(productId: string): ReviewStats {
  const approved = getApprovedReviewsForProduct(productId);
  
  if (approved.length === 0) {
    return {
      averageRating: 0,
      totalReviews: 0,
      totalWithMedia: 0,
      starCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      recommendPercentage: 0,
    };
  }

  const starCounts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let totalRatingSum = 0;
  let withMedia = 0;
  let recommendCount = 0;

  approved.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    starCounts[star] = (starCounts[star] || 0) + 1;
    totalRatingSum += r.rating;
    if (r.media && r.media.length > 0) withMedia++;
    if (r.rating >= 4) recommendCount++;
  });

  const avg = Number((totalRatingSum / approved.length).toFixed(1));
  const recPct = Math.round((recommendCount / approved.length) * 100);

  return {
    averageRating: avg,
    totalReviews: approved.length,
    totalWithMedia: withMedia,
    starCounts,
    recommendPercentage: recPct,
  };
}

/**
 * Public Guest: Submit a review (Defaults to 'pending' verification)
 */
export function submitGuestReview(
  productId: string,
  reviewData: {
    productName?: string;
    authorName: string;
    authorLocation?: string;
    rating: number;
    title: string;
    comment: string;
    verifiedBuyer?: boolean;
    media?: { type: 'image' | 'video'; url: string; thumbnail?: string; name?: string; duration?: number }[];
  }
): ProductReview {
  const all = getStoredReviews();

  const newReview: ProductReview = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId,
    productName: reviewData.productName || 'Device',
    authorName: reviewData.authorName.trim() || 'Guest Customer',
    authorLocation: reviewData.authorLocation?.trim() || 'Nigeria',
    rating: Math.min(5, Math.max(1, reviewData.rating)),
    title: reviewData.title.trim() || 'Great Purchase',
    comment: reviewData.comment.trim(),
    verifiedBuyer: Boolean(reviewData.verifiedBuyer ?? true),
    status: 'pending', // Requires admin verification
    media: reviewData.media?.map((m, idx) => ({
      id: `media-${Date.now()}-${idx}`,
      type: m.type,
      url: m.url,
      thumbnail: m.thumbnail || (m.type === 'image' ? m.url : undefined),
      name: m.name,
      duration: m.duration,
    })),
    helpfulCount: 0,
    createdAt: new Date().toISOString(),
  };

  const updated = [newReview, ...all];
  saveStoredReviews(updated);
  return newReview;
}

/**
 * Admin: Get all reviews across all statuses (pending, approved, rejected)
 */
export function getAllReviews(): ProductReview[] {
  return getStoredReviews().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Admin: Update status of a review (Approve or Reject)
 */
export function updateReviewStatus(reviewId: string, status: ReviewStatus): void {
  const all = getStoredReviews();
  const updated = all.map((r) => (r.id === reviewId ? { ...r, status } : r));
  saveStoredReviews(updated);
}

/**
 * Admin: Delete a review
 */
export function deleteReview(reviewId: string): void {
  const all = getStoredReviews();
  const updated = all.filter((r) => r.id !== reviewId);
  saveStoredReviews(updated);
}

/**
 * User: Vote Helpful on a review
 */
export function voteHelpful(reviewId: string): { voted: boolean; count: number } {
  if (typeof window === 'undefined') return { voted: false, count: 0 };

  const votesRaw = localStorage.getItem(STORAGE_HELPFUL_VOTES_KEY);
  const votedIds: string[] = votesRaw ? JSON.parse(votesRaw) : [];

  const all = getStoredReviews();
  const target = all.find((r) => r.id === reviewId);
  if (!target) return { voted: false, count: 0 };

  const hasVoted = votedIds.includes(reviewId);

  let newCount = target.helpfulCount;
  let newVotedIds = [...votedIds];

  if (hasVoted) {
    newCount = Math.max(0, target.helpfulCount - 1);
    newVotedIds = newVotedIds.filter((id) => id !== reviewId);
  } else {
    newCount = target.helpfulCount + 1;
    newVotedIds.push(reviewId);
  }

  const updated = all.map((r) => (r.id === reviewId ? { ...r, helpfulCount: newCount } : r));
  saveStoredReviews(updated);
  localStorage.setItem(STORAGE_HELPFUL_VOTES_KEY, JSON.stringify(newVotedIds));

  return { voted: !hasVoted, count: newCount };
}

/**
 * Helper to check if current visitor has voted helpful
 */
export function hasVotedHelpful(reviewId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const votesRaw = localStorage.getItem(STORAGE_HELPFUL_VOTES_KEY);
    const votedIds: string[] = votesRaw ? JSON.parse(votesRaw) : [];
    return votedIds.includes(reviewId);
  } catch {
    return false;
  }
}
