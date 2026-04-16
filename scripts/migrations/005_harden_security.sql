-- Migration 005: Close Supabase advisor security findings.
--
-- Two classes of fix:
--
-- 1. `rate_limit` table had RLS disabled. Only the service role writes to it
--    (see lib/rate-limit.ts), but the anon key is public — without RLS, any
--    browser client with the anon key could theoretically hit the table.
--    Enabling RLS + deny-all for anon/authenticated closes that hole without
--    breaking server-side rate limiting (service_role bypasses RLS).
--
-- 2. Two custom functions had mutable search_path. If a role's search_path
--    ever includes a schema controlled by a malicious party, unqualified
--    references inside the function body could resolve to the wrong objects.
--    Pinning search_path = public removes that vector.
--
-- Migration 004 (atomic_usage_increment) also sets search_path, applied in the
-- same pass.

-- ─── 1. Lock down rate_limit ────────────────────────────────────────────────
ALTER TABLE public.rate_limit ENABLE ROW LEVEL SECURITY;

-- Deny all browser-facing access. service_role bypasses RLS, so the
-- server-side rate limiter in lib/rate-limit.ts is unaffected.
CREATE POLICY "rate_limit_deny_public"
  ON public.rate_limit
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- ─── 2. Pin search_path on remaining custom functions ──────────────────────
ALTER FUNCTION public.rate_limit_increment(text, timestamp with time zone, integer)
  SET search_path = public;

ALTER FUNCTION public.handle_new_user()
  SET search_path = public;
