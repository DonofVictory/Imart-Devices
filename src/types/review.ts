export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewMedia {
  id: string;
  type: 'image' | 'video';
  url: string; // Base64 data URL or external URL
  thumbnail?: string;
  name?: string;
  size?: number;
  duration?: number; // duration in seconds for video
}

export interface ProductReview {
  id: string;
  productId: string;
  productName?: string;
  authorName: string;
  authorLocation?: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  verifiedBuyer: boolean;
  status: ReviewStatus;
  media?: ReviewMedia[];
  helpfulCount: number;
  createdAt: string; // ISO string
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  totalWithMedia: number;
  starCounts: Record<1 | 2 | 3 | 4 | 5, number>;
  recommendPercentage: number;
}
