-- ============================================================================
-- iMart Devices: admin login and database security
--
-- BEFORE RUNNING
--   1. Supabase > Authentication > Users > Add user > Create new user.
--      Use your own email and a strong password, and tick "Auto Confirm User".
--   2. Replace YOUR-ADMIN-EMAIL below with that email.
--   3. Run the whole file in the SQL Editor.
--
-- It is safe to run again. If anything fails, nothing is changed.
-- Don't save your real email in this file: it is committed to GitHub.
-- ============================================================================
BEGIN;

-- 1. Who is an admin
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_users FROM anon, authenticated;

DO $$
DECLARE
  admin_email TEXT := 'YOUR-ADMIN-EMAIL';   -- <<< change this
  admin_id UUID;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE lower(email) = lower(trim(admin_email));
  IF admin_id IS NULL THEN
    RAISE EXCEPTION 'No user found for "%". Create the user first (step 1), then put that email in this file (step 2).', admin_email;
  END IF;
  INSERT INTO public.admin_users (user_id) VALUES (admin_id) ON CONFLICT DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 2. Remove every old rule on the store's tables, whatever it was called
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_helpful_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swap_requests ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN
    SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('products', 'reviews', 'review_helpful_votes', 'swap_requests', 'admin_users')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

-- 3. Products: everyone can read, only admins can change
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admins can add products" ON public.products
  FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins can edit products" ON public.products
  FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins can delete products" ON public.products
  FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

-- 4. Reviews: customers see approved ones and submit new ones for approval
CREATE POLICY "Anyone can view approved reviews" ON public.reviews FOR SELECT USING (status = 'approved');
CREATE POLICY "Anyone can submit a review for approval" ON public.reviews
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending' AND helpful_count = 0);
CREATE POLICY "Admins can view all reviews" ON public.reviews
  FOR SELECT TO authenticated USING ((SELECT public.is_admin()));
CREATE POLICY "Admins can add reviews" ON public.reviews
  FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins can moderate reviews" ON public.reviews
  FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins can delete reviews" ON public.reviews
  FOR DELETE TO authenticated USING ((SELECT public.is_admin()));

-- "Helpful" votes: customers can only move a count by one, not edit the review
CREATE OR REPLACE FUNCTION public.vote_review_helpful(target_review TEXT, is_helpful BOOLEAN)
RETURNS VOID
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  UPDATE public.reviews
  SET helpful_count = GREATEST(0, helpful_count + CASE WHEN is_helpful THEN 1 ELSE -1 END)
  WHERE id = target_review AND status = 'approved';
$$;
REVOKE ALL ON FUNCTION public.vote_review_helpful(TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.vote_review_helpful(TEXT, BOOLEAN) TO anon, authenticated;

-- 5. Swap requests hold customer contact details: anyone can send, only admins can read
CREATE POLICY "Anyone can submit a swap request" ON public.swap_requests
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE POLICY "Admins can view swap requests" ON public.swap_requests
  FOR SELECT TO authenticated USING ((SELECT public.is_admin()));
CREATE POLICY "Admins can update swap requests" ON public.swap_requests
  FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));

-- 6. Photos. Both buckets stay publicly viewable; these rules control uploads.
DROP POLICY IF EXISTS "Public product image access" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage store media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload review media" ON storage.objects;

CREATE POLICY "Admins manage store media" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id IN ('product-images', 'review-media') AND (SELECT public.is_admin()))
  WITH CHECK (bucket_id IN ('product-images', 'review-media') AND (SELECT public.is_admin()));
CREATE POLICY "Anyone can upload review media" ON storage.objects
  FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'review-media');

UPDATE storage.buckets SET file_size_limit = 10485760, allowed_mime_types = ARRAY['image/*'] WHERE id = 'product-images';
UPDATE storage.buckets SET file_size_limit = 52428800, allowed_mime_types = ARRAY['image/*', 'video/*'] WHERE id = 'review-media';

COMMIT;

-- Check: every rule now in force. "Public ..." rules should no longer appear.
SELECT tablename, policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' OR (schemaname = 'storage' AND tablename = 'objects')
ORDER BY tablename, cmd;
