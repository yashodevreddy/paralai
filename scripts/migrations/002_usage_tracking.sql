-- Migration 002: Per-user daily Claude token usage tracking.
--
-- Purpose: cap per-user spend on the Anthropic API. Every callClaude pre-checks
-- the day's accumulated tokens for the user; if over the limit, the API route
-- returns 429 instead of making the call. Post-call, we record actual usage.
--
-- This is composite-keyed on (user_id, day) so a single UPSERT per call is
-- enough — no race-prone read/modify/write.

CREATE TABLE IF NOT EXISTS public.usage_log (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  input_tokens BIGINT NOT NULL DEFAULT 0,
  output_tokens BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

CREATE INDEX IF NOT EXISTS idx_usage_log_day ON public.usage_log(day);

ALTER TABLE public.usage_log ENABLE ROW LEVEL SECURITY;

-- Read-only policy for end users; the server uses service role and bypasses RLS
-- when writing. Defense-in-depth.
DROP POLICY IF EXISTS "users_read_own_usage" ON public.usage_log;
CREATE POLICY "users_read_own_usage" ON public.usage_log
  FOR SELECT USING (user_id = auth.uid());
