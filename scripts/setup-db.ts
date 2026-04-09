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

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_user ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_templates_user ON public.templates(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_document ON public.conversations(user_id, document_id);

-- Row Level Security (defense-in-depth — app uses service_role which bypasses RLS)
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_own_documents" ON public.documents;
DROP POLICY IF EXISTS "users_own_templates" ON public.templates;
DROP POLICY IF EXISTS "users_own_conversations" ON public.conversations;

CREATE POLICY "users_own_documents" ON public.documents
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_templates" ON public.templates
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_conversations" ON public.conversations
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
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
