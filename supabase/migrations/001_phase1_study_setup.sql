-- ============================================================================
-- AEUX OS — PHASE 1: GLOBAL SHELL + STUDY WORKSPACE
-- Complete, Idempotent Supabase SQL Editor Migration Script (Single-Owner Dev Mode)
-- Generated 1:1 from src/types/study.ts & src/services/*.ts
-- ============================================================================

-- ============================================================================
-- STEP 1 — LEGACY CLEANUP (Drop obsolete UNRESTRICTED prototype tables)
-- ============================================================================
DROP TABLE IF EXISTS public.blocks CASCADE;
DROP TABLE IF EXISTS public.daily_tasks CASCADE;
DROP TABLE IF EXISTS public.pages CASCADE;

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename LIKE 'growtopia%'
  ) LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE;', r.tablename);
  END LOOP;
END $$;

-- ============================================================================
-- STEP 2 — EXTENSIONS & UPDATED_AT TRIGGER FUNCTION
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- STEP 3 — CREATE ALL 8 PHASE 1 STUDY TABLES (Single-Owner Friendly)
-- Default user_id: '00000000-0000-4000-8000-000000000001'
-- ============================================================================

-- 1. Recurring Weekly Course Schedule Templates
CREATE TABLE IF NOT EXISTS public.study_course_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  course_name text NOT NULL,
  course_code text,
  day_of_week smallint NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time text NOT NULL,
  end_time text,
  room text,
  accent_color text NOT NULL DEFAULT 'emerald' CHECK (accent_color IN ('emerald', 'violet', 'cyan', 'indigo', 'gold')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Daily Tasks (Combined Auto-Generated Schedules + Manual PR/Tugas)
CREATE TABLE IF NOT EXISTS public.study_daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  task_date date NOT NULL,
  schedule_id uuid REFERENCES public.study_course_schedules(id) ON DELETE SET NULL,
  title text NOT NULL,
  course_name text,
  time_slot text,
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('auto', 'manual')),
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Standalone Weekly Goals & Deadlines
CREATE TABLE IF NOT EXISTS public.study_weekly_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  week_start date NOT NULL,
  title text NOT NULL,
  course_name text,
  due_date date,
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Focus Session Timer Logs (KPIs, Streak & Analytics)
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  subject text NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Grimoire Books (Minecraft-Inspired Bookshelf)
CREATE TABLE IF NOT EXISTS public.grimoire_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  volume_label text NOT NULL DEFAULT 'VOL. I',
  title text NOT NULL,
  topic_subtitle text,
  cover_theme text NOT NULL DEFAULT 'emerald' CHECK (cover_theme IN ('emerald', 'indigo', 'crimson', 'teal', 'bronze')),
  last_opened_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Grimoire Markdown Pages (Book & Quill Auto-Save)
CREATE TABLE IF NOT EXISTS public.grimoire_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  book_id uuid NOT NULL REFERENCES public.grimoire_books(id) ON DELETE CASCADE,
  page_number integer NOT NULL CHECK (page_number >= 1),
  chapter_title text NOT NULL DEFAULT 'Halaman Baru',
  content_markdown text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Grimoire Private File Attachments (.pdf / .docx)
CREATE TABLE IF NOT EXISTS public.grimoire_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  book_id uuid NOT NULL REFERENCES public.grimoire_books(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('pdf', 'docx')),
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes >= 0),
  storage_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Hybrid Web Modules (Raw HTML & Embed URL per Pertemuan)
CREATE TABLE IF NOT EXISTS public.study_web_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  course_name text NOT NULL,
  collection_title text NOT NULL,
  description text,
  meeting_number integer NOT NULL DEFAULT 1 CHECK (meeting_number >= 1 AND meeting_number <= 32),
  meeting_title text NOT NULL,
  source_type text NOT NULL CHECK (source_type IN ('raw_html', 'embed_url')),
  raw_html text,
  embed_url text,
  accent_color text NOT NULL DEFAULT 'cyan' CHECK (accent_color IN ('emerald', 'violet', 'cyan')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- If tables existed from an earlier run with auth.users FK or auth.uid() default, update them safely
DO $$
DECLARE
  fk RECORD;
  tbl text;
  target_tables text[] := ARRAY[
    'study_course_schedules',
    'study_daily_tasks',
    'study_weekly_goals',
    'study_sessions',
    'grimoire_books',
    'grimoire_pages',
    'grimoire_attachments',
    'study_web_modules'
  ];
BEGIN
  FOR fk IN (
    SELECT con.conname, rel.relname
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public'
      AND con.contype = 'f'
      AND con.confrelid = 'auth.users'::regclass
      AND rel.relname = ANY(target_tables)
  ) LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I;', fk.relname, fk.conname);
  END LOOP;

  FOREACH tbl IN ARRAY target_tables LOOP
    EXECUTE format(
      'ALTER TABLE public.%I ALTER COLUMN user_id SET DEFAULT %L::uuid;',
      tbl,
      '00000000-0000-4000-8000-000000000001'
    );
  END LOOP;
END $$;

-- Attach updated_at triggers cleanly (idempotent)
DROP TRIGGER IF EXISTS trg_study_course_schedules_updated_at ON public.study_course_schedules;
CREATE TRIGGER trg_study_course_schedules_updated_at
  BEFORE UPDATE ON public.study_course_schedules
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_study_daily_tasks_updated_at ON public.study_daily_tasks;
CREATE TRIGGER trg_study_daily_tasks_updated_at
  BEFORE UPDATE ON public.study_daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_study_weekly_goals_updated_at ON public.study_weekly_goals;
CREATE TRIGGER trg_study_weekly_goals_updated_at
  BEFORE UPDATE ON public.study_weekly_goals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_grimoire_books_updated_at ON public.grimoire_books;
CREATE TRIGGER trg_grimoire_books_updated_at
  BEFORE UPDATE ON public.grimoire_books
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_grimoire_pages_updated_at ON public.grimoire_pages;
CREATE TRIGGER trg_grimoire_pages_updated_at
  BEFORE UPDATE ON public.grimoire_pages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_study_web_modules_updated_at ON public.study_web_modules;
CREATE TRIGGER trg_study_web_modules_updated_at
  BEFORE UPDATE ON public.study_web_modules
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- STEP 4 — INDEXES & ANTI-DUPLICATE CONSTRAINTS
-- ============================================================================
CREATE UNIQUE INDEX IF NOT EXISTS uq_study_daily_tasks_auto_schedule
  ON public.study_daily_tasks (user_id, task_date, schedule_id)
  WHERE schedule_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_study_course_schedules_user_day
  ON public.study_course_schedules (user_id, day_of_week, is_active);

CREATE INDEX IF NOT EXISTS idx_study_daily_tasks_user_date
  ON public.study_daily_tasks (user_id, task_date);

CREATE INDEX IF NOT EXISTS idx_study_weekly_goals_user_week
  ON public.study_weekly_goals (user_id, week_start);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date
  ON public.study_sessions (user_id, session_date);

CREATE INDEX IF NOT EXISTS idx_grimoire_books_user_opened
  ON public.grimoire_books (user_id, last_opened_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_grimoire_pages_book_order
  ON public.grimoire_pages (user_id, book_id, page_number ASC);

CREATE INDEX IF NOT EXISTS idx_grimoire_attachments_book
  ON public.grimoire_attachments (user_id, book_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_study_web_modules_user_group
  ON public.study_web_modules (user_id, course_name, collection_title, meeting_number);

-- ============================================================================
-- STEP 5 — STRICT RLS ON ALL 8 TABLES (Single-Owner Dev + Auth Owner)
-- Dynamically cleans up any prior Phase 1 v1 policy names before applying
-- ============================================================================
DO $$
DECLARE
  pol RECORD;
  target_tables text[] := ARRAY[
    'study_course_schedules',
    'study_daily_tasks',
    'study_weekly_goals',
    'study_sessions',
    'grimoire_books',
    'grimoire_pages',
    'grimoire_attachments',
    'study_web_modules'
  ];
BEGIN
  FOR pol IN (
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY(target_tables)
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, pol.tablename);
  END LOOP;
END $$;

ALTER TABLE public.study_course_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_weekly_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_web_modules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "study_course_schedules_owner_all" ON public.study_course_schedules;
CREATE POLICY "study_course_schedules_owner_all"
  ON public.study_course_schedules
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "study_daily_tasks_owner_all" ON public.study_daily_tasks;
CREATE POLICY "study_daily_tasks_owner_all"
  ON public.study_daily_tasks
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "study_weekly_goals_owner_all" ON public.study_weekly_goals;
CREATE POLICY "study_weekly_goals_owner_all"
  ON public.study_weekly_goals
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "study_sessions_owner_all" ON public.study_sessions;
CREATE POLICY "study_sessions_owner_all"
  ON public.study_sessions
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "grimoire_books_owner_all" ON public.grimoire_books;
CREATE POLICY "grimoire_books_owner_all"
  ON public.grimoire_books
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "grimoire_pages_owner_all" ON public.grimoire_pages;
CREATE POLICY "grimoire_pages_owner_all"
  ON public.grimoire_pages
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "grimoire_attachments_owner_all" ON public.grimoire_attachments;
CREATE POLICY "grimoire_attachments_owner_all"
  ON public.grimoire_attachments
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "study_web_modules_owner_all" ON public.study_web_modules;
CREATE POLICY "study_web_modules_owner_all"
  ON public.study_web_modules
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

-- ============================================================================
-- STEP 6 — PRIVATE STORAGE BUCKET (grimoire-files) & OWNER POLICIES
-- Path format: ${user_id}/${book_id}/${timestamp}_${file_name}
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'grimoire-files',
  'grimoire-files',
  false,
  52428800,
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

DROP POLICY IF EXISTS "grimoire_files_owner_select" ON storage.objects;
CREATE POLICY "grimoire_files_owner_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'grimoire-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "grimoire_files_owner_insert" ON storage.objects;
CREATE POLICY "grimoire_files_owner_insert"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'grimoire-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "grimoire_files_owner_update" ON storage.objects;
CREATE POLICY "grimoire_files_owner_update"
  ON storage.objects
  FOR UPDATE
  TO anon, authenticated
  USING (
    bucket_id = 'grimoire-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  )
  WITH CHECK (
    bucket_id = 'grimoire-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "grimoire_files_owner_delete" ON storage.objects;
CREATE POLICY "grimoire_files_owner_delete"
  ON storage.objects
  FOR DELETE
  TO anon, authenticated
  USING (
    bucket_id = 'grimoire-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

-- ============================================================================
-- STEP 7 — FINAL VERIFICATION QUERY (Confirm all 8 tables have RLS = true)
-- ============================================================================
SELECT tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
