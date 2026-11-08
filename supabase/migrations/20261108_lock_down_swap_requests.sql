-- Lock down swap_requests now that it stores customer emails and phone numbers.
--
-- Before: "FOR ALL USING (true)" let anyone with the public anon key (shipped
-- in every visitor's browser) read, edit and delete every swap request.
-- After: the public key can only INSERT new requests. Reading them is done in
-- the Supabase dashboard (or with the service role key), which bypasses RLS.
--
-- Run this in the Supabase SQL editor before deploying the email gate.

BEGIN;

DROP POLICY IF EXISTS "Public can submit swap requests" ON public.swap_requests;

CREATE POLICY "Public can submit swap requests"
  ON public.swap_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

COMMIT;

-- Check afterwards: this should list a single INSERT policy for swap_requests.
-- SELECT policyname, cmd FROM pg_policies WHERE tablename = 'swap_requests';
