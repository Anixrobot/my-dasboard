-- ============================================================================
-- AEUX OS — SYNC & REPAIR STUDY WORKSPACE RLS FOR SINGLE-OWNER DEV MODE
-- Safe, Strictly Non-Destructive / Zero DROP TABLE statements.
-- Preserves all 15 existing tables (Study, Grimoire & Economy) intact!
-- ============================================================================

-- ----------------------------------------------------------------------------
-- STEP 1: Drop legacy auth.users FK constraints & set PERSONAL_OWNER_ID default
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  fk RECORD;
  tbl text;
  study_tables text[] := ARRAY[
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
      AND rel.relname = ANY(study_tables)
  ) LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I;', fk.relname, fk.conname);
  END LOOP;

  FOREACH tbl IN ARRAY study_tables LOOP
    EXECUTE format(
      'ALTER TABLE public.%I ALTER COLUMN user_id SET DEFAULT %L::uuid;',
      tbl,
      '00000000-0000-4000-8000-000000000001'
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- STEP 2: Dynamically drop ALL old/conflicting policies on the 8 Study tables
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  pol RECORD;
  study_tables text[] := ARRAY[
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
      AND tablename = ANY(study_tables)
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- STEP 3: Enable RLS & recreate single-owner + Auth-compatible policies
-- Matches 002_phase2_economy_setup.sql & PERSONAL_OWNER_ID in src/lib/supabase.ts
-- ----------------------------------------------------------------------------
ALTER TABLE public.study_course_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_weekly_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grimoire_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_web_modules ENABLE ROW LEVEL SECURITY;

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

-- ----------------------------------------------------------------------------
-- STEP 4: Repair Private Storage Bucket (grimoire-files) & storage.objects RLS
-- ----------------------------------------------------------------------------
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

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN (
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND (
        policyname ILIKE '%grimoire%'
        OR qual::text ILIKE '%grimoire-files%'
        OR with_check::text ILIKE '%grimoire-files%'
      )
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', pol.policyname);
  END LOOP;
END $$;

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

-- ----------------------------------------------------------------------------
-- STEP 5: Verification Query (Expected: 15 tables with rls_enabled = true)
-- ----------------------------------------------------------------------------
SELECT tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
