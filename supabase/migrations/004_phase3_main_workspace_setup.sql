-- ============================================================================
-- AEUX OS — Phase 3: Main Workspace Supabase SQL Setup (STRICTLY ADDITIVE)
-- ============================================================================
-- Target Mode : Personal Single-Owner Dev Mode (NO Login Gate / Anon + Owner UUID)
-- Owner UUID  : 00000000-0000-4000-8000-000000000001
-- Preservation: ZERO DROP TABLE statements. All existing Study (8) and
--               Economy (7) tables & data remain completely untouched.
-- New Tables  : 6 tables (main_schedules, main_daily_tasks, main_weekly_goals,
--                         main_grimoire_books, main_grimoire_pages,
--                         main_grimoire_attachments)
-- Storage     : 1 private bucket (main-grimoire-files) + 4 owner policies
-- ============================================================================

-- Step 1: Extensions & Shared Trigger Function
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Step 2: Create All 6 Main Workspace Tables (No FK to auth.users)

-- 1) main_schedules — Recurring weekly routines auto-synced into Calendar & Daily Targets
CREATE TABLE IF NOT EXISTS public.main_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  course_name text NOT NULL,
  course_code text,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time text NOT NULL,
  end_time text,
  room text,
  accent_color text NOT NULL DEFAULT 'emerald' CHECK (accent_color IN ('emerald', 'violet', 'cyan', 'indigo', 'gold')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2) main_daily_tasks — Daily targets integrated with Calendar (ON DELETE CASCADE from schedule)
CREATE TABLE IF NOT EXISTS public.main_daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  task_date date NOT NULL,
  schedule_id uuid REFERENCES public.main_schedules(id) ON DELETE CASCADE,
  title text NOT NULL,
  course_name text,
  time_slot text,
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('auto', 'manual')),
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3) main_weekly_goals — Weekly checklist goals
CREATE TABLE IF NOT EXISTS public.main_weekly_goals (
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

-- 4) main_grimoire_books — Grimoire Bookshelf volumes
CREATE TABLE IF NOT EXISTS public.main_grimoire_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  volume_label text NOT NULL,
  title text NOT NULL,
  topic_subtitle text,
  cover_theme text NOT NULL DEFAULT 'emerald' CHECK (cover_theme IN ('emerald', 'indigo', 'crimson', 'teal', 'bronze')),
  last_opened_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5) main_grimoire_pages — Book & Quill Markdown notes pages
CREATE TABLE IF NOT EXISTS public.main_grimoire_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  book_id uuid NOT NULL REFERENCES public.main_grimoire_books(id) ON DELETE CASCADE,
  page_number integer NOT NULL CHECK (page_number >= 1),
  chapter_title text NOT NULL DEFAULT 'Catatan Baru',
  content_markdown text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (book_id, page_number)
);

-- 6) main_grimoire_attachments — Private PDF / Word (.docx) attachments metadata
CREATE TABLE IF NOT EXISTS public.main_grimoire_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  book_id uuid NOT NULL REFERENCES public.main_grimoire_books(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('pdf', 'docx')),
  file_size bigint NOT NULL DEFAULT 0,
  storage_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Step 3: Indexes & Anti-Duplicate Constraints
CREATE INDEX IF NOT EXISTS idx_main_schedules_user_day
  ON public.main_schedules (user_id, day_of_week);

CREATE INDEX IF NOT EXISTS idx_main_daily_tasks_user_date
  ON public.main_daily_tasks (user_id, task_date);

CREATE INDEX IF NOT EXISTS idx_main_daily_tasks_schedule_id
  ON public.main_daily_tasks (schedule_id);

CREATE UNIQUE INDEX IF NOT EXISTS uq_main_daily_tasks_auto_schedule
  ON public.main_daily_tasks (user_id, task_date, schedule_id)
  WHERE schedule_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_main_weekly_goals_user_week
  ON public.main_weekly_goals (user_id, week_start);

CREATE INDEX IF NOT EXISTS idx_main_grimoire_books_user_opened
  ON public.main_grimoire_books (user_id, last_opened_at DESC);

CREATE INDEX IF NOT EXISTS idx_main_grimoire_pages_book_page
  ON public.main_grimoire_pages (book_id, page_number);

CREATE INDEX IF NOT EXISTS idx_main_grimoire_attachments_book
  ON public.main_grimoire_attachments (book_id, created_at DESC);

-- Step 4: Updated_at Triggers
DROP TRIGGER IF EXISTS trg_main_schedules_updated_at ON public.main_schedules;
CREATE TRIGGER trg_main_schedules_updated_at
  BEFORE UPDATE ON public.main_schedules
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_main_daily_tasks_updated_at ON public.main_daily_tasks;
CREATE TRIGGER trg_main_daily_tasks_updated_at
  BEFORE UPDATE ON public.main_daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_main_weekly_goals_updated_at ON public.main_weekly_goals;
CREATE TRIGGER trg_main_weekly_goals_updated_at
  BEFORE UPDATE ON public.main_weekly_goals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_main_grimoire_books_updated_at ON public.main_grimoire_books;
CREATE TRIGGER trg_main_grimoire_books_updated_at
  BEFORE UPDATE ON public.main_grimoire_books
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_main_grimoire_pages_updated_at ON public.main_grimoire_pages;
CREATE TRIGGER trg_main_grimoire_pages_updated_at
  BEFORE UPDATE ON public.main_grimoire_pages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Step 5: Grants & Strict Single-Owner Row Level Security (ZERO UNRESTRICTED tables)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE
  public.main_schedules,
  public.main_daily_tasks,
  public.main_weekly_goals,
  public.main_grimoire_books,
  public.main_grimoire_pages,
  public.main_grimoire_attachments
TO anon, authenticated;

ALTER TABLE public.main_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_weekly_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_grimoire_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_grimoire_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_grimoire_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "main_schedules_owner_all" ON public.main_schedules;
CREATE POLICY "main_schedules_owner_all"
  ON public.main_schedules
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

DROP POLICY IF EXISTS "main_daily_tasks_owner_all" ON public.main_daily_tasks;
CREATE POLICY "main_daily_tasks_owner_all"
  ON public.main_daily_tasks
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

DROP POLICY IF EXISTS "main_weekly_goals_owner_all" ON public.main_weekly_goals;
CREATE POLICY "main_weekly_goals_owner_all"
  ON public.main_weekly_goals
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

DROP POLICY IF EXISTS "main_grimoire_books_owner_all" ON public.main_grimoire_books;
CREATE POLICY "main_grimoire_books_owner_all"
  ON public.main_grimoire_books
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

DROP POLICY IF EXISTS "main_grimoire_pages_owner_all" ON public.main_grimoire_pages;
CREATE POLICY "main_grimoire_pages_owner_all"
  ON public.main_grimoire_pages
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

DROP POLICY IF EXISTS "main_grimoire_attachments_owner_all" ON public.main_grimoire_attachments;
CREATE POLICY "main_grimoire_attachments_owner_all"
  ON public.main_grimoire_attachments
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

-- Step 6: Private Storage Bucket (`main-grimoire-files`) & Single-Owner Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'main-grimoire-files',
  'main-grimoire-files',
  false,
  52428800,
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "main_grimoire_files_select" ON storage.objects;
CREATE POLICY "main_grimoire_files_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'main-grimoire-files'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "main_grimoire_files_insert" ON storage.objects;
CREATE POLICY "main_grimoire_files_insert"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'main-grimoire-files'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "main_grimoire_files_update" ON storage.objects;
CREATE POLICY "main_grimoire_files_update"
  ON storage.objects
  FOR UPDATE
  TO anon, authenticated
  USING (
    bucket_id = 'main-grimoire-files'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  )
  WITH CHECK (
    bucket_id = 'main-grimoire-files'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

DROP POLICY IF EXISTS "main_grimoire_files_delete" ON storage.objects;
CREATE POLICY "main_grimoire_files_delete"
  ON storage.objects
  FOR DELETE
  TO anon, authenticated
  USING (
    bucket_id = 'main-grimoire-files'
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR (auth.uid() IS NULL AND (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001')
    )
  );

-- Step 7: Final Verification (All Study + Economy + Main tables must report rls_enabled = true)
SELECT tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
