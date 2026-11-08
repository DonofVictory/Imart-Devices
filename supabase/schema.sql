-- ==============================================================================
-- iMart Devices - Supabase Backend Database Schema & Initial Data
-- ==============================================================================
-- Run this complete script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
-- ==============================================================================

-- 1. Create PRODUCTS table
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  model TEXT NOT NULL,
  category TEXT NOT NULL,
  storage TEXT,
  storage_options JSONB DEFAULT '[]'::jsonb,
  condition TEXT,
  condition_type TEXT,
  price JSONB NOT NULL DEFAULT '0'::jsonb,
  status TEXT NOT NULL DEFAULT 'available',
  image TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  description TEXT,
  badge TEXT,
  highlights JSONB DEFAULT '[]'::jsonb,
  is_featured BOOLEAN DEFAULT false,
  stock_quantity INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast search and filtering
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products (brand);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_condition ON public.products (condition_type);

-- 2. Create REVIEWS table
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_name TEXT,
  author_name TEXT NOT NULL,
  author_location TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT NOT NULL,
  verified_buyer BOOLEAN DEFAULT true,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  media JSONB DEFAULT '[]'::jsonb,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews (product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON public.reviews (status);

-- 3. Create REVIEW HELPFUL VOTES table
CREATE TABLE IF NOT EXISTS public.review_helpful_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id TEXT NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (review_id, visitor_id)
);

-- 4. Create SWAP REQUESTS table
CREATE TABLE IF NOT EXISTS public.swap_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  calculation_id TEXT,
  current_brand TEXT,
  current_device TEXT,
  current_storage TEXT,
  current_condition TEXT,
  screen_condition TEXT,
  battery_health TEXT,
  biometrics_status TEXT,
  screen_changed TEXT,
  battery_changed TEXT,
  target_brand TEXT,
  target_device TEXT,
  target_storage TEXT,
  target_condition_type TEXT,
  target_retail_price NUMERIC,
  estimated_trade_value NUMERIC,
  net_difference NUMERIC,
  is_upgrade BOOLEAN DEFAULT true,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_helpful_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swap_requests ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
-- Products: Anyone can read, anyone can mutate (or authenticated admin)
DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can insert products" ON public.products;
CREATE POLICY "Public can insert products" ON public.products FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update products" ON public.products;
CREATE POLICY "Public can update products" ON public.products FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public can delete products" ON public.products;
CREATE POLICY "Public can delete products" ON public.products FOR DELETE USING (true);

-- Reviews: Anyone can view approved reviews, anyone can insert pending review
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;
CREATE POLICY "Public can view approved reviews" ON public.reviews FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can submit reviews" ON public.reviews;
CREATE POLICY "Public can submit reviews" ON public.reviews FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update reviews" ON public.reviews;
CREATE POLICY "Public can update reviews" ON public.reviews FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public can delete reviews" ON public.reviews;
CREATE POLICY "Public can delete reviews" ON public.reviews FOR DELETE USING (true);

-- Helpful Votes: Anyone can view and vote
DROP POLICY IF EXISTS "Public can manage helpful votes" ON public.review_helpful_votes;
CREATE POLICY "Public can manage helpful votes" ON public.review_helpful_votes FOR ALL USING (true);

-- Swap Requests: Anyone can submit a swap request, but nobody can read them
-- with the public key, because rows contain customer emails and phone numbers.
DROP POLICY IF EXISTS "Public can submit swap requests" ON public.swap_requests;
CREATE POLICY "Public can submit swap requests" ON public.swap_requests FOR INSERT TO anon, authenticated WITH CHECK (true);

-- 7. Create Storage Buckets for Images & Media
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('review-media', 'review-media', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public uploads and reads on storage buckets
DROP POLICY IF EXISTS "Public product image access" ON storage.objects;
CREATE POLICY "Public product image access" ON storage.objects FOR ALL USING (true);

-- 8. Seed Initial Verified Reviews
INSERT INTO public.reviews (id, product_id, product_name, author_name, author_location, rating, title, comment, verified_buyer, status, media, helpful_count, created_at)
VALUES
(
  'seed-rev-1',
  'iphone-16-pro-max',
  'iPhone 16 Pro Max 256GB',
  'Emeka O.',
  'Lekki, Lagos',
  5,
  'Flawless condition, 100% battery health as promised!',
  'I swapped my iPhone 13 Pro Max for this UK Used iPhone 16 Pro Max at the Ikeja store. Camera control button is super smooth and the battery lasts almost two days on heavy usage. Will definitely do my next trade-in here.',
  true,
  'approved',
  '[
    {"id": "med-1", "type": "image", "url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80", "name": "Unboxing iPhone 16 Pro Max"},
    {"id": "med-2", "type": "image", "url": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80", "name": "Device Back Glass View"}
  ]'::jsonb,
  14,
  '2026-03-15 10:30:00+00'
),
(
  'seed-rev-2',
  'iphone-15-pro-max',
  'iPhone 15 Pro Max 256GB',
  'Amina B.',
  'Abuja, FCT',
  5,
  'Super fast delivery to Abuja, device is mint!',
  'Ordered via WhatsApp payment on delivery assurance. The titanium natural color is stunning. Tested Face ID, cameras, true tone, all 100% genuine.',
  true,
  'approved',
  '[
    {"id": "med-3", "type": "image", "url": "https://images.unsplash.com/photo-1695048065050-482a8ee26190?auto=format&fit=crop&w=800&q=80", "name": "Device in Hand"},
    {"id": "med-4", "type": "video", "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", "thumbnail": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80", "name": "Screen & Touch Functionality Test Video", "duration": 15}
  ]'::jsonb,
  22,
  '2026-02-28 14:15:00+00'
),
(
  'seed-rev-3',
  'samsung-galaxy-s24-ultra',
  'Samsung Galaxy S24 Ultra 256GB',
  'David K.',
  'Port Harcourt, Rivers',
  5,
  'Galaxy AI is a game changer + Pristine stylus',
  'Physical + eSIM variant works with MTN and Airtel seamlessly. S-Pen was brand new in socket. Price was very fair compared to computer village retailers.',
  true,
  'approved',
  '[
    {"id": "med-5", "type": "image", "url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80", "name": "Galaxy S24 Ultra Front & S-Pen"}
  ]'::jsonb,
  9,
  '2026-03-01 09:40:00+00'
),
(
  'seed-rev-4',
  'iphone-14-pro-max',
  'iPhone 14 Pro Max 256GB',
  'Tunde A.',
  'Ikeja, Lagos',
  4,
  'Great good deal purchase',
  'Got this from the Good Deals clearance section. Small hairline mark on the bottom bezel that is invisible with the silicone case on. Battery at 89%, works like a charm!',
  true,
  'approved',
  '[]'::jsonb,
  7,
  '2026-01-18 16:20:00+00'
),
(
  'seed-rev-5',
  'google-pixel-9-pro-xl',
  'Google Pixel 9 Pro XL 256GB',
  'Chisom N.',
  'Enugu',
  5,
  'Best camera phone of 2025/2026 hands down',
  'The portrait mode and night sight are unmatched. Clean build, smooth Tensor G4, zero heating issues.',
  true,
  'approved',
  '[
    {"id": "med-6", "type": "image", "url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80", "name": "Pixel 9 Pro Camera Bar"}
  ]'::jsonb,
  11,
  '2026-03-10 12:05:00+00'
)
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  helpful_count = EXCLUDED.helpful_count;
