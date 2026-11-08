import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Product } from '@/types/product';
import type { ProductReview, ReviewMedia, ReviewStatus } from '@/types/review';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('placeholder') &&
    supabaseAnonKey.length > 10
  );
};

// Create a typed or safe Supabase client instance
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder-project.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

/**
 * Storage Bucket names
 */
export const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  REVIEW_MEDIA: 'review-media',
} as const;

/**
 * Helper to upload a File or Blob directly to Supabase Storage
 */
export async function uploadToSupabaseStorage(
  bucket: string,
  file: File | Blob,
  fileName?: string
): Promise<{ url: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { url: null, error: 'Supabase is not configured yet.' };
  }

  try {
    const ext = fileName ? fileName.split('.').pop() : 'jpg';
    const uniquePath = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(uniquePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase Storage upload error:', error);
      return { url: null, error: error.message };
    }

    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return { url: publicData.publicUrl, error: null };
  } catch (err: any) {
    console.error('Upload exception:', err);
    return { url: null, error: err.message || 'Failed to upload media to storage.' };
  }
}

/**
 * Helper to convert a base64 Data URL to a Blob and upload to Supabase Storage
 */
export async function uploadDataUrlToStorage(
  bucket: string,
  dataUrl: string,
  originalName: string = 'media.jpg'
): Promise<string> {
  if (!isSupabaseConfigured() || !dataUrl.startsWith('data:')) {
    return dataUrl; // return original if not configured or not data url
  }

  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const result = await uploadToSupabaseStorage(bucket, blob, originalName);
    if (result.url) {
      return result.url;
    }
    return dataUrl;
  } catch (err) {
    console.warn('Could not upload data url to Supabase storage, keeping original:', err);
    return dataUrl;
  }
}
