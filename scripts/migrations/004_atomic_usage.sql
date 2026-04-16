-- Migration 004: Atomic per-user daily usage counter.
--
-- Replaces the read-then-upsert pattern in lib/usage.ts recordUsage() with a
-- single atomic INSERT ... ON CONFLICT DO UPDATE. The previous implementation
-- had a classic lost-update race: two concurrent callClaude() calls could both
-- read the same existing row, each compute existing + delta, and upsert — one
-- of the deltas gets overwritten. Under a burst (e.g. client retries or
-- parallel /api/chat + /api/edit) this could let a user slip past the daily
-- token cap.
--
-- This function performs the increment inside a single statement so the row
-- lock is held only for the update itself and no read is ever stale.

CREATE OR REPLACE FUNCTION public.usage_increment(
  p_user_id UUID,
  p_day DATE,
  p_input_tokens BIGINT,
  p_output_tokens BIGINT
) RETURNS void
LANGUAGE plpgsql
-- Pin search_path so a malicious schema injected into the role's search_path
-- can't shadow pg_catalog or public objects this function depends on.
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.usage_log AS ul (user_id, day, input_tokens, output_tokens, updated_at)
       VALUES (p_user_id, p_day, p_input_tokens, p_output_tokens, now())
  ON CONFLICT (user_id, day)
  DO UPDATE SET
    input_tokens  = ul.input_tokens  + EXCLUDED.input_tokens,
    output_tokens = ul.output_tokens + EXCLUDED.output_tokens,
    updated_at    = now();
END;
$$;

-- Service role only — this is called from server-side callClaude paths.
-- Granting to anon/authenticated would let users inflate their own quota.
GRANT EXECUTE ON FUNCTION public.usage_increment(UUID, DATE, BIGINT, BIGINT) TO service_role;
