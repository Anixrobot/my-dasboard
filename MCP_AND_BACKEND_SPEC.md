# MCP & BACKEND ARCHITECTURE SPECIFICATION — AEUX OS (PHASE 1)

## 1. TECH STACK & REQUIRED PACKAGES
- **Framework:** React 18/19 + TypeScript + Vite
- **Styling:** Tailwind CSS + `clsx` + `tailwind-merge`
- **Icons:** `lucide-react`
- **Routing:** `react-router-dom` (Routes: `/study`, `/economy`, `/coding`, fallback redirect to `/study`)
- **Backend & Database:** `@supabase/supabase-js` (PostgreSQL + Auth + Private Storage + Realtime)
- **Charts:** `recharts` (KPI Sparkline, Subject Neon Bar Chart, Planned vs Completed Area Chart; custom CSS Grid for Activity Heatmap)
- **Markdown & Syntax Highlighting:** `react-markdown`, `remark-gfm`, `react-syntax-highlighter`, `@types/react-syntax-highlighter` (VS Code Dark+ theme)
- **DOCX Client-Side Viewer:** `mammoth`
- **Fonts:** Load `Plus Jakarta Sans`, `JetBrains Mono`, and `Press Start 2P` via Google Fonts in `index.html`.

---

## 2. MCP AGENT EXECUTION PROTOCOL (FOR ANTIGRAVITY)

### 2.1 Database & Supabase Rules
1. **Strict Table & Bucket Alignment:** Every Supabase query in `src/services/*` MUST strictly use the 8 Phase 1 table names (`study_course_schedules`, `study_daily_tasks`, `study_weekly_goals`, `study_sessions`, `grimoire_books`, `grimoire_pages`, `grimoire_attachments`, `study_web_modules`) and private bucket `grimoire-files` defined in `PRD_AEUX_OS_PHASE1_STUDY.md` Section 3.8.
2. **Zero Legacy References:** NEVER reference, query, or import legacy tables (`blocks`, `daily_tasks`, `pages`, `growtopia*`) anywhere in the codebase.
3. **Security First:** Never hardcode Supabase URLs or keys. Always use `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`, and provide `.env.example`.
4. **No Fake Fallback Data:** When authenticated, if Supabase returns empty arrays, render clean Obsidian empty states with clear action buttons (plus an optional **"Load Sample Study Data"** button that inserts real sample rows into the user's Supabase tables for instant testing).

### 2.2 Code Organization & Quality Rules
- Strict TypeScript interfaces centralized in `src/types/study.ts`.
- All Supabase interactions isolated inside `src/services/*.ts` using the named query contract in Section 5.
- Clean separation of layout shell, modals, and Study Workspace row components.
- Verify `npm run build` passes with zero TypeScript or Vite bundling errors before generating the final SQL script.

---

## 3. RECOMMENDED FOLDER STRUCTURE

```text
src/
├── lib/
│   └── supabase.ts                  # Typed Supabase client instance
├── types/
│   └── study.ts                     # All TypeScript interfaces & DB row types
├── services/
│   ├── authService.ts               # Email/Password auth & session listener
│   ├── plannerService.ts            # q_getCourseSchedules, q_syncAndFetchDailyTasks, q_getMonthCalendarDots, q_getWeeklyProgress
│   ├── analyticsService.ts          # q_logFocusSession, q_getStudyKpisAndStreak, Heatmap, Subject Hours, Target Trend
│   ├── grimoireService.ts           # q_listGrimoireBooks, q_autoSaveBookPage, q_uploadBookAttachment, q_getAttachmentSignedUrl
│   ├── webModulesService.ts         # q_listWebModules, q_upsertWebModule, q_deleteWebModule
│   └── seedService.ts               # Optional one-click real sample data seeder for authenticated user
├── components/
│   ├── auth/
│   │   └── LoginGate.tsx            # Minimal Obsidian Auth Screen
│   ├── layout/
│   │   ├── AppShell.tsx             # Sidebar + Sticky TopBar + Main Scrollable Container
│   │   ├── Sidebar.tsx              # Collapsible 240px/72px Nav + On Progress / Soon Badges
│   │   ├── TopBar.tsx               # Breadcrumb + Ctrl+K Trigger + Streak Pill + Bell + Quick Add
│   │   ├── CommandPalette.tsx       # Ctrl+K Global Quick Jump & Create Modal
│   │   └── WorkspaceOnProgress.tsx  # Polished Phase 2 (Economy) & Phase 3 (Coding) Preview Page
│   └── study/
│       ├── KpiStrip.tsx             # Row 1: 3 Top KPI Bento Cards
│       ├── CalendarPlannerCard.tsx  # Row 2 Left (8 cols): Square Aspect-Square Calendar + Daily Targets
│       ├── ScheduleManagerModal.tsx # Recurring Weekly Course Schedule Editor
│       ├── WeeklyTargetCard.tsx     # Row 2 Right Top: Violet Weekly Ring & Deadlines
│       ├── FocusTimerCard.tsx       # Row 2 Right Bottom: Cyan Pomodoro + Auto-Log
│       ├── AnalyticsRow.tsx         # Row 3: Activity Heatmap + Multi-Color Bar + Target Trend
│       ├── GrimoireBookshelf.tsx    # Row 4: Dark-Oak Textured Shelf + Vertical 3:4 Jewel Books
│       ├── CreateBookModal.tsx      # Create/Edit Grimoire Book & Cover Theme
│       ├── BookQuillModal.tsx       # Minecraft Two-Page Parchment Book & Quill GUI + Auto-Save
│       ├── DocumentViewerModal.tsx  # Inline Signed-URL PDF Iframe + Mammoth DOCX HTML Reader
│       ├── WebModulesShelf.tsx      # Row 5: Hybrid HTML / Embed URL Shelf + Course Filter Pills
│       ├── CreateWebModuleModal.tsx # Add/Edit Raw HTML or Embed URL Web Module
│       └── FullscreenWebReader.tsx  # 100vw x 100vh Reader with P1-P7 Meeting Switcher
└── pages/
    └── StudyWorkspacePage.tsx       # Unified Single-Page Scrollable Bento Composition

    