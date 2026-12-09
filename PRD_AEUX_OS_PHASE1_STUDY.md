# PRODUCT REQUIREMENTS DOCUMENT (PRD) — AEUX OS
**Document Version:** 2.1 (Full Master Scope — Execution Phase 1: Global Shell + Study Workspace)
**Platform:** Desktop Web Application (1440px+ Primary, Responsive Desktop/Tablet)
**Owner:** Rafie Armansyah
**Visual Source of Truth:** Approved Google Stitch Designs (`Study Workspace`, `Book & Quill GUI`, `Economy Workspace`, `Coding Workspace`)

---

## 1. PRODUCT OVERVIEW & MULTI-WORKSPACE ARCHITECTURE

**AEUX OS** is a 4-in-1 Personal Command Center unifying academic learning, GTPS & real-world digital wealth management, software engineering workflows, and AI agent orchestration under one cohesive Dark Obsidian Bento interface.

### 1.1 Workspace Release Roadmap & Phase 1 Behavior
| Workspace | Route | Phase 1 Status | Sidebar Badge | Phase 1 Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Study Workspace** | `/study` (Default) | **ACTIVE (Build Full)** | Active Highlight | Full production implementation of all 5 Bento rows, Book & Quill GUI, PDF/DOCX Viewer, and Hybrid Fullscreen Web Reader. |
| **Economy Workspace** | `/economy` | **ON PROGRESS** | `On Progress` (Amber/Violet) | Clickable route rendering a polished Obsidian "On Progress — Phase 2" roadmap preview screen inside the App Shell. |
| **Coding Workspace** | `/coding` | **ON PROGRESS** | `On Progress` (Cyan) | Clickable route rendering a polished Obsidian "On Progress — Phase 3" roadmap preview screen inside the App Shell. |
| **AI Agent Workspace** | `/ai-agent` | **SOON** | `Soon` (Indigo) | Muted/disabled sidebar item indicating upcoming Phase 4 module. |

---

## 2. GLOBAL DESIGN SYSTEM & PERSISTENT APP SHELL

### 2.1 Visual Aesthetic & Color Tokens (Strict Stitch Compliance)
- **Theme:** Dark-First Obsidian Modern UI combining Sapphire UI dark bento cards, Ethereal luminous accents, and Crypto Terminal analytical density.
- **Layout Philosophy:** Unified Single-Page Scrollable Bento Grid per workspace (**NO hidden sub-tabs** separating core sections inside a workspace).
- **Canvas & Surfaces:**
  - Main Canvas Background: Deep Obsidian (`#07090E`) with subtle multi-tone radial ambient glow matching the active workspace.
  - Card Surface: Dark Slate Glass (`#0F131C` to `#141926`) with crisp `1px solid #262D3E` borders and `16px–20px` border radius.
  - Elevated / Inner Input Surface: `#0B0E16` with `1px solid #1E2536` border.
- **Dynamic Workspace Accent Colors:**
  - **Study Workspace (Phase 1):** Multi-color neon palette combining Emerald Mint (`#10B981`), Electric Violet (`#A78BFA` / `#7C3AED`), Electric Cyan (`#06B6D4`), Soft Indigo (`#818CF8`), and Warm Gold (`#F59E0B`) exclusively for Grimoire Bookshelf elements.
  - **Economy Workspace (Phase 2 Reference):** Luminous Mint-Lime Gradient (`#6EE7B7` → `#BEF264`), Electric Violet (`#A78BFA`), Bullish Green (`#22C55E`), Bearish Rose (`#FB7185`).
  - **Coding Workspace (Phase 3 Reference):** Electric Cyan (`#06B6D4`), GitHub Emerald (`#22C55E`), Electric Violet (`#A78BFA`).
  - **AI Agent Workspace (Phase 4 Reference):** Soft Indigo (`#818CF8`).
- **Book & Quill Modal Tokens:**
  - Outer Leather Frame: `#1B120C` with warm amber border glow (`rgba(245, 158, 11, 0.35)`).
  - Parchment Pages: `#F5EBD6` to `#EFE2C6` with dark ink `#1C1917` and muted brown `#57534E`.
  - Embedded Code Blocks inside Parchment: `#0B0E14` with VS Code Dark+ syntax highlighting.

### 2.2 Typography
- **Primary UI Font:** `Plus Jakarta Sans` (Weights: 400, 500, 600, 700, 800).
- **Numbers, Timers, Prices & Code:** `JetBrains Mono` with `font-variant-numeric: tabular-nums`.
- **Retro/Pixel Accent Font:** `Press Start 2P` **strictly scoped** to the Minecraft Book & Quill modal header and page badges.

### 2.3 Persistent App Shell (Rendered Across All Active & On-Progress Routes)
1. **Left Collapsible Sidebar (`240px` expanded / `72px` collapsed):**
   - **Top Brand Header:** Emerald rounded `AX` icon mark + **AEUX OS** + subtitle *"Personal Command Center"*.
   - **Group `WORKSPACES`:**
     - `Study Workspace` (Active route `/study`)
     - `Economy Workspace` (Clickable `/economy` + `On Progress` pill badge)
     - `Coding Workspace` (Clickable `/coding` + `On Progress` pill badge)
     - `AI Agent` (Disabled/muted + `Soon` pill badge)
   - **Group `QUICK ACCESS`:**
     - `Active Grimoire` (Immediately opens the most recently opened book in Book & Quill GUI)
     - `Live BGL/BLACK Chart` (Disabled with tooltip: *"Tersedia di Economy Phase 2"*)
     - `Bug Graveyard` (Disabled with tooltip: *"Tersedia di Coding Phase 2/3"*)
   - **Bottom User Profile Card:** Emerald avatar circle `RF`, **"Rafie Armansyah"**, green dot *"Online • Informatics"*, and Sign Out button.
2. **Top Header Bar (`64px` height, sticky glass blur `backdrop-blur-md`):**
   - **Left:** Workspace Breadcrumb (e.g., `AEUX OS / Study Workspace`) and active page title (`Study Command Center`).
   - **Center:** Global Command Palette trigger bar (`Search books, tasks, web modules...` + `Ctrl + K` badge). Pressing `Ctrl + K` opens a keyboard-navigable quick jump modal for Grimoire books, Web Modules, daily tasks, and quick creation actions.
   - **Right:** Live Streak Pill (`🔥 X Hari Streak`), Notification Bell (popover listing upcoming deadlines & incomplete today's tasks), and primary emerald CTA `+ Quick Add` (popover menu: *Tambah Target Harian*, *Atur Jadwal Matkul*, *Buat Buku Grimoire*, *Tambah Web Modul*).
3. **On-Progress Workspace View (`/economy` & `/coding`):**
   - Renders inside the exact same App Shell.
   - Displays a sleek Obsidian Bento status card with phase badge (`ON PROGRESS — PHASE 2` or `PHASE 3`), summary of all locked features from Section 4 below, progress indicator, and a CTA button `Kembali ke Study Workspace`.

---

## 3. PHASE 1 EXECUTION SPEC — STUDY WORKSPACE (SINGLE SCROLLABLE PAGE)

**Goal:** A Personal Learning OS combining automated recurring course schedules, real-time daily/weekly task tracking, Pomodoro focus logging, multi-color analytics, a richly textured Minecraft-inspired Grimoire bookshelf with PDF/DOCX document viewing, and a Hybrid Web Modules library.

### 3.1 Row 1: Top KPI Metric Strip (3 Equal Bento Cards)
1. **Total Jam & Sesi Belajar:**
   - Displays accumulated study hours from `study_sessions` (e.g., `42.5 Jam`), subtitle showing session count this month (`28 Sesi tercatat bulan ini`), emerald streak pill (`Streak: X Hari` calculated from consecutive active days with >= 1 completed task or >= 15m focus session), and a mini emerald sparkline chart.
2. **Progress Target Mingguan:**
   - Displays real-time completion percentage across the current ISO week (`Senin–Minggu`), subtitle (`X dari Y target selesai`), violet delta pill vs previous week, and a 4-segment multi-color neon progress bar (`Violet → Indigo → Cyan → Mint`).
3. **Koleksi Grimoire & Web Modul:**
   - Displays live counts: `X Buku` (white) `/` `Y Web Modul` (electric cyan), with subtitle `PDF, Word & HTML Interaktif siap baca`.

### 3.2 Row 2: Planning, Square Calendar & Focus Timer (12-Column Grid)

#### A. Kalender Studi Interaktif + Target Harian (8 Columns — Unified Split Card)
- **Left Half — Monthly Square Calendar:**
  - Month navigation (`< Desember 2026 >`) + button `Atur Jadwal Matkul` (opens `ScheduleManagerModal` to add/edit/toggle recurring weekly courses per day of week).
  - 7-column grid (`Min`–`Sab`) where **every date cell is a crisp square (`aspect-square`)** with rounded corners.
  - Selected date highlighted in Sapphire Violet (`#7C3AED` with subtle neon glow).
  - Color-coded status dots inside each date square:
    - Emerald dot = Contains `AUTO • JADWAL MATKUL` task(s)
    - Amber dot = Contains `MANUAL • PR/TUGAS` task(s)
    - Cyan/Green ring or dot = 100% of tasks on that date completed.
- **Right Half — Target Harian (Realtime Panel Inside Same Card):**
  - Header showing full selected date (e.g., `Senin, 7 Des 2026`) and live ratio badge (`2/4 Done`).
  - **Automatic Course Generation:** Selecting any date triggers idempotent sync against `study_course_schedules` matching that `day_of_week`. Missing scheduled classes are automatically inserted into `study_daily_tasks` with `source = 'auto'` (zero duplicates enforced by unique constraint).
  - Each task item displays: interactive realtime checkbox, task title, optional time slot, delete button (manual tasks), and colored source pill:
    - `AUTO • JADWAL MATKUL` (Emerald/Cyan)
    - `MANUAL • PR/TUGAS` (Amber/Gold)
  - Bottom inline form: `+ Tambah target harian...` input + emerald `Add` button.

#### B. Target Mingguan & Focus Session Timer (4 Columns — Stacked Vertically)
- **Top Card — Target Mingguan (Outside Calendar):**
  - Header `Target Mingguan` + `+ Target mingguan` button.
  - Electric violet circular progress ring showing overall real-time weekly completion `%` (aggregating all `study_daily_tasks` in the current week + standalone `study_weekly_goals`).
  - Compact scrollable list of standalone weekly goals and closest upcoming deadlines with realtime checkboxes.
- **Bottom Card — Focus Session Timer:**
  - Header `Focus Session` + `Auto-log to Analytics` badge.
  - Subject/Course dropdown selector (populated from schedules & Grimoire books) + duration preset pills (`25m`, `45m`, `60m`, custom).
  - Electric cyan circular progress ring around large `JetBrains Mono` countdown (`25:00`).
  - Controls: Electric cyan `Start Focus` / `Pause`, `Reset`, and `Finish & Save` (enabled once >= 1 minute has elapsed).
  - **Auto-Log Behavior:** Completing a session or clicking `Finish & Save` immediately inserts a row into `study_sessions` and refreshes KPI hours, streak, and Row 3 analytics charts in real time.

### 3.3 Row 3: Study Analytics Charts (12-Column Grid)
All charts pull real-time aggregated data from Supabase (`study_sessions` & `study_daily_tasks`):
1. **Activity Heatmap (5 Columns):** Sapphire UI violet/indigo neon intensity grid (`Low` → `Peak`) covering the last 10–12 weeks of daily study activity, with hover tooltips showing date, minutes studied, and tasks completed.
2. **Jam per Mata Kuliah (4 Columns):** Multi-color neon vertical bar chart (`Cyan`, `Violet`, `Emerald`, `Indigo`, `Gold`) comparing total study hours per subject with `7D / 30D` range toggle.
3. **Target Trend (3 Columns):** Smooth glowing area/line chart comparing **Completed Tasks** (solid electric cyan) vs **Planned Tasks** (dashed violet) over `7D / 30D`.

### 3.4 Row 4: Grimoire Bookshelf — Minecraft-Inspired Textured Library (Full Width)
- **Container Visual:** Deep dark-oak wooden bookshelf frame (`#1A110B` with subtle CSS wood-grain texture, warm top lantern ambient glow, and beveled wooden horizontal shelf ledge), header title `Grimoire Bookshelf`, and gold `+ Buat Buku Baru` button.
- **Book Items (Strict Visual Proportion):**
  - Books MUST be **vertical hardcover books (`aspect-[3/4]`)** standing cleanly on the wooden shelf — NEVER wide pale cards.
  - Selectable deep jewel leather themes: `emerald`, `indigo`, `crimson`, `teal`, `bronze`.
  - Visual craft: inner gold foil border frame, left vertical spine groove, bottom silk bookmark ribbon, top-left volume pill (`VOL. IX`), high-contrast white course title, topic subtitle, and bottom badge (`3 Hal • 2 PDF/DOCX`).
  - Clicking any book opens the **Minecraft Book & Quill GUI Modal**.

### 3.5 Row 5: Web Modules Shelf — Hybrid HTML & GitHub Pages Library (Full Width)
- **Header:** `Web Modules Shelf (Materi Interaktif)`, dynamic course filter pills (`Semua`, `Algoritma`, `Sistem Operasi`, `Web Dev`, etc.), and `+ Tambah Web Modul` button.
- **Hybrid Create/Edit Modal:**
  - Fields: Course Name, Collection Title (e.g., `Algoritma — Pertemuan 1 s/d 7`), Short Description, Meeting Number (`1`–`16`), Meeting Title, Card Accent (`emerald`, `violet`, `cyan`), and **Source Type Toggle**:
    - **`RAW HTML`:** Paste full standalone HTML/CSS/JS code generated by Gemini (or import a `.html` file).
    - **`EMBED URL`:** Paste a deployed GitHub Pages / Vercel / Cloudflare Pages URL.
- **Shelf Grid (3 Columns):**
  - Modules grouped cleanly by `collection_title`. Each card shows source badge (`RAW HTML` or `GITHUB PAGES / URL`), title, description, clickable meeting pills (`P1`, `P2`, ..., `P7`), and a prominent **`Buka Fullscreen Reader`** button.
- **Fullscreen Web Reader Overlay (`100vw × 100vh`):**
  - Top slim obsidian toolbar: `← Kembali ke Workspace`, Collection Title, clickable Meeting Switcher (`P1`–`P7`), `Edit Modul`, and `Buka di Tab Baru` (for URL mode).
  - Renders `raw_html` via `<iframe srcDoc={raw_html} sandbox="allow-scripts allow-forms allow-modals" />` and `embed_url` via `<iframe src={embed_url} />`.

### 3.6 Modal View: Minecraft Book & Quill GUI + PDF/Word Viewer
Triggered when clicking any Grimoire book or `Active Grimoire` quick shortcut:
- **Header Bar:** `Press Start 2P` title `BOOK & QUILL GUI • VOL. IX — Algoritma & Struktur Data`, realtime status pill (`Auto-Saved` green / `Saving...` amber), and `[X] Tutup` button.
- **Open Two-Page Book Layout (Warm Parchment `#F5EBD6`):**
  - **Left Page:**
    - Segmented toggle: **`Halaman Catatan`** | **`Lampiran (PDF / Word)`**.
    - Under *Halaman Catatan*: `Daftar Halaman & Bab` + `+ Halaman Baru` button; clickable chapter list (`P.1`, `P.2`, ...) with active highlight and delete option; bottom metadata (`VOL. IX • X Lampiran Aktif`).
    - Under *Lampiran (PDF / Word)*: Drag-and-drop uploader accepting `.pdf` and `.docx` (saved to private Supabase Storage bucket `grimoire-files`), file list with size, type icon, **`Buka Viewer`** button, and delete button.
  - **Right Page:**
    - Header `PAGE X OF Y` + `Markdown Preview` / `Edit Mode` toggle.
    - Full Markdown support (headings, lists, tables, inline code) + dark `#0B0E14` syntax-highlighted code blocks (C++, Python, JS/TS, SQL, etc.).
    - Debounced `1500ms` Auto-Save to Supabase + bottom `◀ PREV`, `NEXT ▶`, and emerald `Selesai & Simpan` controls.
- **Inline Document Viewer Overlay:**
  - **PDF (`.pdf`):** Opens via signed Supabase Storage URL inside a clean full-height PDF iframe viewer with download button.
  - **Word (`.docx`):** Fetches the private file blob via signed URL and converts it client-side using **`mammoth`** (`mammoth.convertToHtml`) into clean readable HTML inside a modal reader + `Download .docx` button.

### 3.7 Auth Gate (Personal Security)
- Minimal Obsidian **Login Gate** using Supabase Email & Password Auth before accessing AEUX OS, ensuring all tables enforce `auth.uid() = user_id` Row Level Security.

### 3.8 Database Governance, Legacy Cleanup, Table Registry & Named Queries (Supabase)
> **Strict Generation Rule:** Do NOT rely on pre-written hardcoded SQL DDL. Generate the exact SQL Editor script **after** finalizing `src/types/study.ts` and `src/services/*` so every table, column, constraint, index, and RLS policy matches the finished codebase 1:1.

#### A. Legacy Tables to Drop (Cleanup)
All obsolete `UNRESTRICTED` prototype tables in schema `public` MUST be dropped safely via `DROP TABLE IF EXISTS ... CASCADE`:
- `public.blocks`
- `public.daily_tasks`
- `public.pages`
- Any table matching `public.growtopia%` (dynamic cleanup via `pg_tables` DO block)

#### B. Phase 1 New Table & Storage Registry (Zero `UNRESTRICTED` Tables Allowed)
| Target Name | Type | Core Responsibility |
| :--- | :--- | :--- |
| `public.study_course_schedules` | Table (RLS) | Template jadwal kuliah rutin mingguan (`day_of_week`) untuk auto-generator |
| `public.study_daily_tasks` | Table (RLS) | Target harian gabungan (`auto` jadwal matkul + `manual` PR/tugas) |
| `public.study_weekly_goals` | Table (RLS) | Target mingguan umum di luar kalender |
| `public.study_sessions` | Table (RLS) | Log durasi Focus Session Timer untuk KPI, Streak, dan Chart |
| `public.grimoire_books` | Table (RLS) | Metadata buku pada Minecraft Grimoire Bookshelf |
| `public.grimoire_pages` | Table (RLS) | Halaman catatan Markdown tiap buku (Book & Quill auto-save) |
| `public.grimoire_attachments` | Table (RLS) | Metadata file lampiran `.pdf` & `.docx` tiap buku |
| `public.study_web_modules` | Table (RLS) | Koleksi Web Modules Hybrid (`raw_html` & `embed_url`) per pertemuan |
| `grimoire-files` | Private Bucket | Penyimpanan privat file `.pdf` & `.docx` dengan path `${user_id}/${book_id}/...` |

#### C. Required Named Queries / Service Operations
1. `q_getCourseSchedules` / `q_upsertCourseSchedule` / `q_deleteCourseSchedule` — Kelola jadwal matkul mingguan.
2. `q_syncAndFetchDailyTasks(date)` — Auto-generate tugas rutin sesuai hari (idempotent/anti-duplikat) lalu ambil semua target di tanggal tersebut.
3. `q_toggleDailyTask` / `q_createManualDailyTask` / `q_deleteDailyTask` — CRUD target harian realtime.
4. `q_getMonthCalendarDots(year, month)` — Agregasi indikator warna titik (`auto`, `manual`, `allDone`) per kotak tanggal kalender.
5. `q_getWeeklyProgress(weekStart)` / `q_upsertWeeklyGoal` — Agregasi progres mingguan (`study_daily_tasks` + `study_weekly_goals`).
6. `q_logFocusSession` / `q_getStudyKpisAndStreak` — Catat hasil timer & hitung total jam, jumlah sesi, dan streak harian.
7. `q_getAnalyticsHeatmap` / `q_getHoursBySubject` / `q_getTargetTrend` — Data teragregasi untuk 3 chart Row 3.
8. `q_listGrimoireBooks` / `q_createGrimoireBook` / `q_listBookPages` / `q_autoSaveBookPage` — CRUD rak buku & halaman Book & Quill.
9. `q_uploadBookAttachment` / `q_getAttachmentSignedUrl` / `q_deleteBookAttachment` — Upload & akses privat file PDF/DOCX.
10. `q_listWebModules` / `q_upsertWebModule` / `q_deleteWebModule` — CRUD Web Modules Hybrid (`raw_html` / `embed_url`).

---

## 4. FULL ECOSYSTEM REFERENCE SCOPE (UPCOMING PHASES — DISPLAYED IN "ON PROGRESS" PREVIEWS)

*Namespace Rule: Future tables will strictly use `economy_*` (Phase 2) and `coding_*` (Phase 3) prefixes.*

### 4.1 Phase 2 — Economy Workspace (GTPS Vault & Digital Wallet) — `[ON PROGRESS]`
- **Master Net Worth Hero & 3-Layer Wallets:** Unified Net Worth (IDR & BGL/DL equivalent) combining GTPS Liquid Wallet (`WL/DL/BGL/BLACK`), GTPS Vault Inventory, and Single Primary Digital Bank Wallet (`IDR`), bridged via a non-double-counting `Cairkan ke IDR (Cash-Out)` transfer engine.
- **Trading Terminal Analytics:** Live editable market rates (`BGL/IDR`, `BLACK/IDR`) powering a TradingView Lightweight Charts Candlestick/Area terminal (`5m, 15m, 1H, 4H, 1D, 1W`), 3-Line Net Worth Growth Chart, and Custom Category Profit/Cashflow Donut.
- **Automated Vault Inventory & Realtime Goals:** Hold/Sell workflow auto-calculating Realized PnL/ROI + live-bound numerical economic goals + filterable mutation ledger.

### 4.2 Phase 3 — Coding / Informatics Workspace — `[ON PROGRESS]`
- **GitHub Radar & Repo-to-Commit Heatmap:** GitHub GraphQL API integration displaying account-wide and per-repo green contribution heatmaps, coding streak, and language breakdown.
- **Project & Dev Command Center:** Project cards (Kuliah/Pribadi/Klien) featuring mini 14d/30d commit sparklines and internal task/bug progress rings.
- **Developer Tools & Knowledge Base:** Code Snippet & Terminal Command Vault (`1-Click Copy`), structured Error/Bug Graveyard, Informatics Skill Matrix & Algorithm Practice Log, and Built-in Dev Quick Tools (JSON Formatter, Tailwind Picker, Base64/JWT, Regex Tester).

### 4.3 Phase 4 — AI Agent Workspace — `[SOON]`
- Centralized PRD/MCP specification manager, reusable prompt vault, and AI workflow orchestration logs.