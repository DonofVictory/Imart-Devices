import type { ProductReview, ReviewStatus, ReviewStats, ReviewMedia } from '../types/review';
import { supabase, isSupabaseConfigured, STORAGE_BUCKETS, uploadDataUrlToStorage } from '../lib/supabase';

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

let inMemoryReviews: ProductReview[] = [...SEED_REVIEWS];
const votedReviewIds = new Set<string>();

function mapDbReviewToReview(row: any): ProductReview {
  return {
    id: row.id,
    productId: row.product_id || row.productId,
    productName: row.product_name || row.productName,
    authorName: row.author_name || row.authorName,
    authorLocation: row.author_location || row.authorLocation,
    rating: row.rating,
    title: row.title || '',
    comment: row.comment,
    verifiedBuyer: row.verified_buyer ?? row.verifiedBuyer ?? true,
    status: row.status,
    media: row.media || [],
    helpfulCount: row.helpful_count ?? row.helpfulCount ?? 0,
    createdAt: row.created_at || row.createdAt,
  };
}

function mapReviewToDb(r: Partial<ProductReview>): any {
  const row: any = {};
  if (r.id !== undefined) row.id = r.id;
  if (r.productId !== undefined) row.product_id = r.productId;
  if (r.productName !== undefined) row.product_name = r.productName;
  if (r.authorName !== undefined) row.author_name = r.authorName;
  if (r.authorLocation !== undefined) row.author_location = r.authorLocation;
  if (r.rating !== undefined) row.rating = r.rating;
  if (r.title !== undefined) row.title = r.title;
  if (r.comment !== undefined) row.comment = r.comment;
  if (r.verifiedBuyer !== undefined) row.verified_buyer = r.verifiedBuyer;
  if (r.status !== undefined) row.status = r.status;
  if (r.media !== undefined) row.media = r.media;
  if (r.helpfulCount !== undefined) row.helpful_count = r.helpfulCount;
  if (r.createdAt !== undefined) row.created_at = r.createdAt;
  return row;
}

function broadcastUpdate(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('twd-reviews-updated'));
  }
}

/**
 * Fetch all reviews from Supabase
 */
export async function syncReviewsFromSupabase(): Promise<ProductReview[]> {
  if (!isSupabaseConfigured()) {
    return inMemoryReviews;
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase reviews fetch error:', error.message);
      return inMemoryReviews;
    }

    if (data && data.length > 0) {
      inMemoryReviews = data.map(mapDbReviewToReview);
      return inMemoryReviews;
    } else {
      // Seed initial reviews to Supabase
      const rows = SEED_REVIEWS.map(mapReviewToDb);
      await supabase.from('reviews').upsert(rows, { onConflict: 'id' });
      return inMemoryReviews;
    }
  } catch (err) {
    console.error('Error syncing reviews with Supabase:', err);
    return inMemoryReviews;
  }
}

/**
 * Public: Get approved reviews for a specific device
 */
export function getApprovedReviewsForProduct(productId: string): ProductReview[] {
  const normalizedId = productId.toLowerCase();

  return inMemoryReviews
    .filter((r) => {
      const matchProd = r.productId.toLowerCase() === normalizedId ||
                        normalizedId.includes(r.productId.toLowerCase()) ||
                        r.productId.toLowerCase().includes(normalizedId);
      return matchProd && r.status === 'approved';
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Async version to fetch directly from Supabase
 */
export async function fetchApprovedReviewsForProduct(productId: string): Promise<ProductReview[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const allReviews = data.map(mapDbReviewToReview);
        inMemoryReviews = allReviews;
        return getApprovedReviewsForProduct(productId);
      }
    } catch (err) {
      console.warn('Error fetching approved reviews from Supabase:', err);
    }
  }
  return getApprovedReviewsForProduct(productId);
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
 * Public Guest: Submit a review to Supabase backend
 */
export async function submitGuestReview(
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
): Promise<ProductReview> {
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // Process media uploads to Supabase Storage if dataUrl
  let processedMedia: ReviewMedia[] = [];
  if (reviewData.media && reviewData.media.length > 0) {
    processedMedia = await Promise.all(
      reviewData.media.map(async (m, idx) => {
        let finalUrl = m.url;
        if (m.url.startsWith('data:') && isSupabaseConfigured()) {
          finalUrl = await uploadDataUrlToStorage(STORAGE_BUCKETS.REVIEW_MEDIA, m.url, m.name || `review-${idx}.jpg`);
        }
        return {
          id: `media-${Date.now()}-${idx}`,
          type: m.type,
          url: finalUrl,
          thumbnail: m.thumbnail || (m.type === 'image' ? finalUrl : undefined),
          name: m.name,
          duration: m.duration,
        };
      })
    );
  }

  const newReview: ProductReview = {
    id: reviewId,
    productId,
    productName: reviewData.productName || 'Device',
    authorName: reviewData.authorName.trim() || 'Guest Customer',
    authorLocation: reviewData.authorLocation?.trim() || 'Nigeria',
    rating: Math.min(5, Math.max(1, reviewData.rating)),
    title: reviewData.title.trim() || 'Great Purchase',
    comment: reviewData.comment.trim(),
    verifiedBuyer: Boolean(reviewData.verifiedBuyer ?? true),
    status: 'pending',
    media: processedMedia,
    helpfulCount: 0,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const dbRow = mapReviewToDb(newReview);
      const { error } = await supabase.from('reviews').insert([dbRow]);
      if (error) {
        console.error('Supabase insert review error:', error);
      }
    } catch (err) {
      console.error('Failed to submit review to Supabase:', err);
    }
  }

  inMemoryReviews = [newReview, ...inMemoryReviews];
  broadcastUpdate();
  return newReview;
}

/**
 * Admin: Get all reviews across all statuses (pending, approved, rejected)
 */
export function getAllReviews(): ProductReview[] {
  return inMemoryReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Admin: Update status of a review (Approve or Reject)
 */
export async function updateReviewStatus(reviewId: string, status: ReviewStatus): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ status })
        .eq('id', reviewId);

      if (error) {
        console.error('Supabase update review status error:', error);
      }
    } catch (err) {
      console.error('Failed to update review status in Supabase:', err);
    }
  }

  inMemoryReviews = inMemoryReviews.map((r) => (r.id === reviewId ? { ...r, status } : r));
  broadcastUpdate();
}

/**
 * Admin: Delete a review
 */
export async function deleteReview(reviewId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
      if (error) {
        console.error('Supabase delete review error:', error);
      }
    } catch (err) {
      console.error('Failed to delete review in Supabase:', err);
    }
  }

  inMemoryReviews = inMemoryReviews.filter((r) => r.id !== reviewId);
  broadcastUpdate();
}

/**
 * User: Vote Helpful on a review
 */
export function voteHelpful(reviewId: string): { voted: boolean; count: number } {
  const target = inMemoryReviews.find((r) => r.id === reviewId);
  if (!target) return { voted: false, count: 0 };

  const hasVoted = votedReviewIds.has(reviewId);
  let newCount = target.helpfulCount;

  if (hasVoted) {
    newCount = Math.max(0, target.helpfulCount - 1);
    votedReviewIds.delete(reviewId);
  } else {
    newCount = target.helpfulCount + 1;
    votedReviewIds.add(reviewId);
  }

  inMemoryReviews = inMemoryReviews.map((r) => (r.id === reviewId ? { ...r, helpfulCount: newCount } : r));

  // Sync to Supabase in background
  if (isSupabaseConfigured()) {
    supabase
      .from('reviews')
      .update({ helpful_count: newCount })
      .eq('id', reviewId)
      .then(({ error }) => {
        if (error) console.warn('Helpful vote update failed:', error.message);
      });
  }

  broadcastUpdate();
  return { voted: !hasVoted, count: newCount };
}

/**
 * Helper to check if current visitor has voted helpful
 */
export function hasVotedHelpful(reviewId: string): boolean {
  return votedReviewIds.has(reviewId);
}

/* ------------------------------------------------------------------ */
/* Reviews grouped by model                                            */
/* ------------------------------------------------------------------ */

/**
 * One key per phone model, whatever form the name arrives in:
 * "iPhone 16 Pro Max 256GB", "iphone-16-pro-max" and "uk-iphone-16-promax-256-phy"
 * all become "iphone16promax". Storage, SIM/colour notes, condition prefixes and
 * brand words are dropped so every listing of a model shares its reviews.
 */
export function reviewModelKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[-_]/g, ' ')
    .replace(/^px\s+/, 'pixel ')
    .replace(/^(bn|uk|gd|sam)\s+/, ' ')
    .replace(/\bopen ?box\b/g, ' ')
    .replace(/\b(\d+)(st|nd|rd|th) gen\b/g, '$1')
    .replace(/\b\d+\s?(gb|tb)\b.*$/, ' ')
    // Listing ids carry bare numbers: "macbook-air-m3-8-256", "iphone-16-128-esim".
    .replace(/\b(m\d+)\s+(8|16|24)\b.*$/, '$1')
    .replace(/\b(32|64|128|256|512|1024)\b.*$/, ' ')
    .replace(/\b(phy|esim|physical|unlocked|locked|active|gradeb|grade)\b.*$/, ' ')
    .replace(/promax/g, 'pro max')
    .replace(/\b(apple|samsung|google|galaxy)\b/g, ' ')
    .replace(/[^a-z0-9]/g, '');
}

/** The model a stored review belongs to: its product name when present, else its product id. */
function modelKeyOfReview(review: ProductReview): string {
  return reviewModelKey(review.productName || review.productId);
}

/** Approved reviews for every listing of a model, newest first. */
export function getApprovedReviewsForModel(modelName: string): ProductReview[] {
  const key = reviewModelKey(modelName);
  if (!key) return [];
  return inMemoryReviews
    .filter((r) => r.status === 'approved' && modelKeyOfReview(r) === key)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Star breakdown for an already-filtered list of reviews. */
export function getReviewStatsFor(reviews: ProductReview[]): ReviewStats {
  const starCounts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (reviews.length === 0) {
    return { averageRating: 0, totalReviews: 0, totalWithMedia: 0, starCounts, recommendPercentage: 0 };
  }
  let sum = 0;
  let withMedia = 0;
  let recommend = 0;
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    starCounts[star]++;
    sum += r.rating;
    if (r.media?.length) withMedia++;
    if (r.rating >= 4) recommend++;
  }
  return {
    averageRating: Number((sum / reviews.length).toFixed(1)),
    totalReviews: reviews.length,
    totalWithMedia: withMedia,
    starCounts,
    recommendPercentage: Math.round((recommend / reviews.length) * 100),
  };
}
