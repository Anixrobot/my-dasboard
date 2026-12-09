import React, { useState } from 'react';
import { Sparkles, Loader2, Database } from 'lucide-react';
import KpiStrip from '../components/study/KpiStrip';
import CalendarPlannerCard from '../components/study/CalendarPlannerCard';
import WeeklyTargetCard from '../components/study/WeeklyTargetCard';
import FocusTimerCard from '../components/study/FocusTimerCard';
import AnalyticsRow from '../components/study/AnalyticsRow';
import GrimoireBookshelf from '../components/study/GrimoireBookshelf';
import WebModulesShelf from '../components/study/WebModulesShelf';
import type {
  GrimoireBook,
  HeatmapCell,
  MonthCalendarDotsMap,
  StudyCourseSchedule,
  StudyDailyTask,
  StudyKpiSummary,
  StudyWebModule,
  StudyWeeklyGoal,
  SubjectHoursPoint,
  TargetTrendPoint,
  WeeklyProgressSummary,
} from '../types/study';

interface StudyWorkspacePageProps {
  kpi: StudyKpiSummary;
  weeklyProgress: WeeklyProgressSummary;
  books: GrimoireBook[];
  booksLoading: boolean;
  webModules: StudyWebModule[];
  webModulesLoading: boolean;
  schedules: StudyCourseSchedule[];
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  calendarYear: number;
  calendarMonth: number;
  onChangeMonth: (year: number, monthIndex: number) => void;
  monthDots: MonthCalendarDotsMap;
  dailyTasks: StudyDailyTask[];
  loadingTasks: boolean;
  onToggleTask: (task: StudyDailyTask) => void;
  onCreateManualTask: (title: string) => Promise<void>;
  onDeleteTask: (taskId: string) => void;
  onOpenScheduleManager: () => void;
  onAddWeeklyGoal: (title: string, dueDate: string | null) => Promise<void>;
  onToggleWeeklyGoal: (goal: StudyWeeklyGoal) => Promise<void>;
  onDeleteWeeklyGoal: (goalId: string) => Promise<void>;
  onLogFocusSession: (input: {
    subject: string;
    duration_minutes: number;
    started_at: string;
    ended_at: string;
  }) => Promise<void>;
  heatmapCells: HeatmapCell[];
  subjectHours: SubjectHoursPoint[];
  targetTrend: TargetTrendPoint[];
  subjectRange: 7 | 30;
  onChangeSubjectRange: (days: 7 | 30) => void;
  trendRange: 7 | 30;
  onChangeTrendRange: (days: 7 | 30) => void;
  onSelectBook: (book: GrimoireBook) => void;
  onOpenCreateBook: () => void;
  onOpenWebReader: (mod: StudyWebModule, collectionModules: StudyWebModule[]) => void;
  onOpenCreateWebModule: () => void;
  onOpenEditWebModule: (mod: StudyWebModule) => void;
  onLoadSampleData: () => Promise<void>;
  seedingSample: boolean;
  taskInputRef: React.RefObject<HTMLInputElement | null>;
  bookshelfRef: React.RefObject<HTMLDivElement | null>;
  webModulesRef: React.RefObject<HTMLDivElement | null>;
  plannerRef: React.RefObject<HTMLDivElement | null>;
}

export default function StudyWorkspacePage({
  kpi,
  weeklyProgress,
  books,
  booksLoading,
  webModules,
  webModulesLoading,
  schedules,
  selectedDate,
  onSelectDate,
  calendarYear,
  calendarMonth,
  onChangeMonth,
  monthDots,
  dailyTasks,
  loadingTasks,
  onToggleTask,
  onCreateManualTask,
  onDeleteTask,
  onOpenScheduleManager,
  onAddWeeklyGoal,
  onToggleWeeklyGoal,
  onDeleteWeeklyGoal,
  onLogFocusSession,
  heatmapCells,
  subjectHours,
  targetTrend,
  subjectRange,
  onChangeSubjectRange,
  trendRange,
  onChangeTrendRange,
  onSelectBook,
  onOpenCreateBook,
  onOpenWebReader,
  onOpenCreateWebModule,
  onOpenEditWebModule,
  onLoadSampleData,
  seedingSample,
  taskInputRef,
  bookshelfRef,
  webModulesRef,
  plannerRef,
}: StudyWorkspacePageProps) {
  const [dismissSampleBanner, setDismissSampleBanner] = useState(false);

  const isEmptyWorkspace =
    !booksLoading &&
    !webModulesLoading &&
    books.length === 0 &&
    webModules.length === 0 &&
    schedules.length === 0 &&
    kpi.totalHours === 0;

  const focusSubjects = [
    ...schedules.map((s) => s.course_name),
    ...books.map((b) => b.title),
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* Optional One-Click Sample Study Data Banner for fresh empty Supabase accounts */}
      {isEmptyWorkspace && !dismissSampleBanner && (
        <div className="obsidian-card p-4 sm:p-5 border border-emerald-500/35 bg-gradient-to-r from-emerald-500/10 via-violet-500/10 to-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Workspace Studi Masih Kosong</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Klik tombol di kanan untuk langsung mengisi contoh jadwal matkul, sesi fokus, 3 buku Grimoire Markdown, dan modul HTML interaktif ke database Supabase Anda.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDismissSampleBanner(true)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Nanti Saja
            </button>
            <button
              type="button"
              disabled={seedingSample}
              onClick={() => void onLoadSampleData()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {seedingSample ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{seedingSample ? 'Mengisi Supabase...' : 'Load Sample Study Data'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ROW 1: Top KPI Metric Strip (3 Equal Bento Cards) */}
      <KpiStrip
        kpi={kpi}
        weeklyProgress={weeklyProgress}
        booksCount={books.length}
        webModulesCount={webModules.length}
        onJumpToBookshelf={() =>
          bookshelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        onJumpToWebModules={() =>
          webModulesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* ROW 2: Planning, Square Calendar & Focus Timer (12-Column Grid) */}
      <section ref={plannerRef} className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-8">
          <CalendarPlannerCard
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            calendarYear={calendarYear}
            calendarMonth={calendarMonth}
            onChangeMonth={onChangeMonth}
            monthDots={monthDots}
            dailyTasks={dailyTasks}
            loadingTasks={loadingTasks}
            onToggleTask={onToggleTask}
            onCreateManualTask={onCreateManualTask}
            onDeleteTask={onDeleteTask}
            onOpenScheduleManager={onOpenScheduleManager}
            taskInputRef={taskInputRef}
          />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <WeeklyTargetCard
            weeklyProgress={weeklyProgress}
            onAddGoal={onAddWeeklyGoal}
            onToggleGoal={onToggleWeeklyGoal}
            onDeleteGoal={onDeleteWeeklyGoal}
          />
          <FocusTimerCard subjects={focusSubjects} onLogSession={onLogFocusSession} />
        </div>
      </section>

      {/* ROW 3: Study Analytics Charts (12-Column Grid) */}
      <AnalyticsRow
        heatmapCells={heatmapCells}
        subjectHours={subjectHours}
        targetTrend={targetTrend}
        subjectRange={subjectRange}
        onChangeSubjectRange={onChangeSubjectRange}
        trendRange={trendRange}
        onChangeTrendRange={onChangeTrendRange}
      />

      {/* ROW 4: Grimoire Bookshelf (Full Width Dark-Oak Texture) */}
      <div ref={bookshelfRef}>
        <GrimoireBookshelf
          books={books}
          loading={booksLoading}
          onSelectBook={onSelectBook}
          onOpenCreateBook={onOpenCreateBook}
        />
      </div>

      {/* ROW 5: Web Modules Shelf (Full Width Hybrid HTML & Embed URL) */}
      <div ref={webModulesRef}>
        <WebModulesShelf
          modules={webModules}
          loading={webModulesLoading}
          onOpenReader={onOpenWebReader}
          onOpenCreate={onOpenCreateWebModule}
          onOpenEdit={onOpenEditWebModule}
        />
      </div>
    </div>
  );
}
