-- Migration 003: Distributed rate limiter backed by Postgres.
--
-- Replaces the in-memory Map in lib/rate-limit.ts so the limit holds across
-- multiple serverless instances and across deploys. Uses a fixed-window
-- counter (one row per identifier per minute) — simpler than sliding window
-- and good enough for abuse prevention.
--
-- The atomic INSERT ... ON CONFLICT DO UPDATE inside the function guarantees
-- correctness under concurrency without explicit locking.

CREATE TABLE IF NOT EXISTS public.rate_limit (
  identifier TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (identifier, window_start)
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_window ON public.rate_limit(window_start);

-- Atomic increment-and-check. Returns the new count plus a boolean for
-- "limit exceeded". Also opportunistically GCs rows older than 5 minutes for
-- the same identifier so the table doesn't grow forever.
CREATE OR REPLACE FUNCTION public.rate_limit_increment(
  p_identifier TEXT,
  p_minute TIMESTAMPTZ,
  p_limit INT
) RETURNS TABLE (new_count INT, exceeded BOOLEAN)
LANGUAGE plpgsql
AS $$
DECLARE
  v_count INT;
BEGIN
  -- Drop stale buckets for this identifier (cheap — at most a couple of rows)
  DELETE FROM public.rate_limit
   WHERE identifier = p_identifier
     AND window_start < p_minute - interval '5 minutes';

  INSERT INTO public.rate_limit AS rl (identifier, window_start, count)
       VALUES (p_identifier, p_minute, 1)
  ON CONFLICT (identifier, window_start)
  DO UPDATE SET count = rl.count + 1
  RETURNING rl.count INTO v_count;

  RETURN QUERY SELECT v_count, v_count > p_limit;
END;
$$;

-- Lock down: this function should be callable by anon/authenticated/service role
-- since it's harmless data and the service-role key is the one PostgREST will use.
GRANT EXECUTE ON FUNCTION public.rate_limit_increment(TEXT, TIMESTAMPTZ, INT) TO anon, authenticated, service_role;

-- RLS off — service-role only writes, no end-user read path needed
ALTER TABLE public.rate_limit DISABLE ROW LEVEL SECURITY;
