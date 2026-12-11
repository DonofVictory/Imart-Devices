-- ============================================================================
-- iMart Devices: "Notify me when it's available" requests
--
-- Run admin-security.sql first, then run this whole file in the SQL Editor.
-- There is nothing to edit. It is safe to run again.
-- ============================================================================
BEGIN;

CREATE TABLE IF NOT EXISTS public.restock_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL CHECK (char_length(product_id) BETWEEN 1 AND 200),
  product_name TEXT NOT NULL CHECK (char_length(product_name) BETWEEN 1 AND 200),
  storage TEXT CHECK (char_length(storage) <= 50),
  condition TEXT CHECK (char_length(condition) <= 50),
  customer_email TEXT CHECK (char_length(customer_email) <= 254),
  customer_phone TEXT CHECK (char_length(customer_phone) <= 20),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (coalesce(customer_email, '') <> '' OR coalesce(customer_phone, '') <> '')
);

CREATE INDEX IF NOT EXISTS idx_restock_requests_created_at ON public.restock_requests(created_at DESC);

ALTER TABLE public.restock_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.restock_requests FROM anon, authenticated;
-- The public can't choose the status or date; the database fills those in.
GRANT INSERT (product_id, product_name, storage, condition, customer_email, customer_phone)
  ON public.restock_requests TO anon, authenticated;
GRANT SELECT, UPDATE (status) ON public.restock_requests TO authenticated;

-- Customer contact details: anyone can send, only admins can read
DROP POLICY IF EXISTS "Anyone can ask for a restock alert" ON public.restock_requests;
DROP POLICY IF EXISTS "Admins can view restock requests" ON public.restock_requests;
DROP POLICY IF EXISTS "Admins can update restock requests" ON public.restock_requests;

CREATE POLICY "Anyone can ask for a restock alert" ON public.restock_requests
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE POLICY "Admins can view restock requests" ON public.restock_requests
  FOR SELECT TO authenticated USING ((SELECT public.is_admin()));
CREATE POLICY "Admins can update restock requests" ON public.restock_requests
  FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));

NOTIFY pgrst, 'reload schema';
COMMIT;

-- Check: three rules should be listed.
SELECT tablename, policyname, cmd, roles FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'restock_requests'
ORDER BY cmd;
