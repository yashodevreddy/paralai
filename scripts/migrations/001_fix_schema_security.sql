-- Migration 001: Tighten schema for multi-tenant security & DPDP compliance
--
-- What this does:
--   1. Changes user_id columns from TEXT to UUID with FK to auth.users(id) ON DELETE CASCADE
--      → deleting a Supabase auth user automatically wipes all their data (DPDP compliance)
--   2. Removes the legacy 'default-user' DEFAULT (a landmine that could assign data to nobody)
--   3. Adds conversations.document_id FK with CASCADE so orphan rows can't exist
--   4. Adds a UNIQUE constraint on (user_id, document_id) in conversations (the app assumes 1 conversation per document)
--   5. Enables Row Level Security on all tables and adds user-scoped policies as a defense-in-depth layer
--      (the app uses service_role which bypasses RLS, but if anon key is ever used from the client, RLS protects data)
--
-- IMPORTANT: This migration preserves existing data. If you have rows with user_id = 'default-user',
-- they will FAIL to convert because 'default-user' is not a valid UUID or a real auth user.
-- Run the cleanup block at the top FIRST — it will delete any rows owned by 'default-user'.
-- If you have real production data under 'default-user', stop and migrate it manually first.

BEGIN;

-- ============================================================================
-- STEP 0: Clean up legacy 'default-user' rows (pre-auth data)
-- ============================================================================
DELETE FROM public.conversations WHERE user_id = 'default-user';
DELETE FROM public.documents WHERE user_id = 'default-user';
DELETE FROM public.templates WHERE user_id = 'default-user';

-- ============================================================================
-- STEP 1: Drop the legacy DEFAULT 'default-user' on user_id columns
-- ============================================================================
ALTER TABLE public.documents ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE public.templates ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE public.conversations ALTER COLUMN user_id DROP DEFAULT;

-- ============================================================================
-- STEP 2: Convert user_id from TEXT → UUID
-- ============================================================================
ALTER TABLE public.documents
  ALTER COLUMN user_id TYPE UUID USING user_id::UUID;

ALTER TABLE public.templates
  ALTER COLUMN user_id TYPE UUID USING user_id::UUID;

ALTER TABLE public.conversations
  ALTER COLUMN user_id TYPE UUID USING user_id::UUID;

-- ============================================================================
-- STEP 3: Add foreign keys to auth.users with ON DELETE CASCADE
-- This is the core of DPDP data-retention compliance: deleting an auth user
-- cascades to all their data automatically.
-- ============================================================================
ALTER TABLE public.documents
  ADD CONSTRAINT documents_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.templates
  ADD CONSTRAINT templates_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.conversations
  ADD CONSTRAINT conversations_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ============================================================================
-- STEP 4: Convert conversations.document_id TEXT → UUID and add FK CASCADE
-- ============================================================================
ALTER TABLE public.conversations
  ALTER COLUMN document_id TYPE UUID USING document_id::UUID;

ALTER TABLE public.conversations
  ADD CONSTRAINT conversations_document_id_fkey
  FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE;

-- ============================================================================
-- STEP 5: Enforce one conversation per document per user
-- (The app's getConversation() uses .single() and assumes this invariant.)
-- ============================================================================
ALTER TABLE public.conversations
  ADD CONSTRAINT conversations_user_document_unique
  UNIQUE (user_id, document_id);

-- ============================================================================
-- STEP 6: Enable Row Level Security on all tables
-- (Defense-in-depth: the app uses service_role which bypasses RLS, but this
-- protects against mistakes if the anon key is ever used directly from client code.)
-- ============================================================================
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies (in case this migration is re-run)
DROP POLICY IF EXISTS "users_own_documents" ON public.documents;
DROP POLICY IF EXISTS "users_own_templates" ON public.templates;
DROP POLICY IF EXISTS "users_own_conversations" ON public.conversations;

-- Policies: a user can only see/modify rows where user_id = auth.uid()
CREATE POLICY "users_own_documents" ON public.documents
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_templates" ON public.templates
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_own_conversations" ON public.conversations
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- STEP 7: Refresh indexes (they should already exist but ensure they're valid after type change)
-- ============================================================================
DROP INDEX IF EXISTS idx_documents_user;
DROP INDEX IF EXISTS idx_templates_user;
DROP INDEX IF EXISTS idx_conversations_document;

CREATE INDEX idx_documents_user ON public.documents(user_id);
CREATE INDEX idx_templates_user ON public.templates(user_id);
CREATE INDEX idx_conversations_user_document ON public.conversations(user_id, document_id);

COMMIT;
