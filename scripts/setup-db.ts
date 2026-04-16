/**
 * Run this script to set up the Supabase database tables for a fresh project.
 * For existing projects, run scripts/migrations/001_fix_schema_security.sql instead.
 * Usage: npx tsx scripts/setup-db.ts
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const SQL = `
-- Documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  firm_id TEXT,
  file_name TEXT NOT NULL,
  file_path TEXT DEFAULT '',
  original_text TEXT NOT NULL DEFAULT '',
  current_text TEXT NOT NULL DEFAULT '',
  document_type TEXT DEFAULT '',
  parties JSONB DEFAULT '{"party1":"","party2":""}',
  jurisdiction TEXT DEFAULT 'India',
  governing_law TEXT DEFAULT '',
  effective_date TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  risk_level TEXT DEFAULT '',
  risk_flags JSONB DEFAULT '[]',
  extracted_context JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Templates table
CREATE TABLE IF NOT EXISTS public.templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  firm_id TEXT,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Other',
  jurisdiction TEXT DEFAULT 'India',
  file_path TEXT DEFAULT '',
  original_text TEXT NOT NULL DEFAULT '',
  variables JSONB DEFAULT '[]',
  variable_schema JSONB DEFAULT '[]',
  version INT DEFAULT 1,
  scope TEXT DEFAULT 'personal',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Conversations table (one per document per user)
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT conversations_user_document_unique UNIQUE (user_id, document_id)
);

-- Per-user daily Claude token usage (for spend cap enforcement)
CREATE TABLE IF NOT EXISTS public.usage_log (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  input_tokens BIGINT NOT NULL DEFAULT 0,
  output_tokens BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

-- Distributed rate limiter (fixed-window counter, one row per identifier per minute)
CREATE TABLE IF NOT EXISTS public.rate_limit (
  identifier TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (identifier, window_start)
);

CREATE OR REPLACE FUNCTION public.rate_limit_increment(
  p_identifier TEXT,
  p_minute TIMESTAMPTZ,
  p_limit INT
) RETURNS TABLE (new_count INT, exceeded BOOLEAN)
LANGUAGE plpgsql
AS $func$
DECLARE
  v_count INT;
BEGIN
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
$func$;

GRANT EXECUTE ON FUNCTION public.rate_limit_increment(TEXT, TIMESTAMPTZ, INT) TO anon, authenticated, service_role;

-- Atomic per-user daily token counter (see migrations/004_atomic_usage.sql)
CREATE OR REPLACE FUNCTION public.usage_increment(
  p_user_id UUID,
  p_day DATE,
  p_input_tokens BIGINT,
  p_output_tokens BIGINT
) RETURNS void
LANGUAGE plpgsql
AS $func$
BEGIN
  INSERT INTO public.usage_log AS ul (user_id, day, input_tokens, output_tokens, updated_at)
       VALUES (p_user_id, p_day, p_input_tokens, p_output_tokens, now())
  ON CONFLICT (user_id, day)
  DO UPDATE SET
    input_tokens  = ul.input_tokens  + EXCLUDED.input_tokens,
    output_tokens = ul.output_tokens + EXCLUDED.output_tokens,
    updated_at    = now();
END;
$func$;

GRANT EXECUTE ON FUNCTION public.usage_increment(UUID, DATE, BIGINT, BIGINT) TO service_role;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_user ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_templates_user ON public.templates(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_document ON public.conversations(user_id, document_id);
CREATE INDEX IF NOT EXISTS idx_usage_log_day ON public.usage_log(day);
CREATE INDEX IF NOT EXISTS idx_rate_limit_window ON public.rate_limit(window_start);

-- Row Level Security (defense-in-depth — app uses service_role which bypasses RLS)
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_own_documents" ON public.documents;
DROP POLICY IF EXISTS "users_own_templates" ON public.templates;
DROP POLICY IF EXISTS "users_own_conversations" ON public.conversations;
DROP POLICY IF EXISTS "users_read_own_usage" ON public.usage_log;

CREATE POLICY "users_own_documents" ON public.documents
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_templates" ON public.templates
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_conversations" ON public.conversations
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_read_own_usage" ON public.usage_log
  FOR SELECT USING (user_id = auth.uid());
`;

async function main() {
  console.log("Setting up Supabase database tables...\n");

  const { error } = await supabase.from("documents").select("id").limit(1);
  if (error) {
    console.log(`\n⚠ Tables don't exist yet. Please run the following SQL in your Supabase dashboard (SQL Editor):\n`);
    console.log(SQL);
    console.log("\nGo to: https://supabase.com/dashboard → Your project → SQL Editor → New query → Paste and run");
  } else {
    console.log(`\n✓ Database is reachable — documents table exists.`);
    console.log("If you're migrating an existing schema, run: scripts/migrations/001_fix_schema_security.sql");
  }
}

main().catch(console.error);
