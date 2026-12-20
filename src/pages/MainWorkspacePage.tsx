import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Loader2, Database } from 'lucide-react';
import CalendarPlannerCard from '../components/study/CalendarPlannerCard';
import WeeklyTargetCard from '../components/study/WeeklyTargetCard';
import TargetTrendCard from '../components/study/TargetTrendCard';
import GrimoireBookshelf from '../components/study/GrimoireBookshelf';
import ScheduleManagerModal from '../components/study/ScheduleManagerModal';
import CreateBookModal from '../components/study/CreateBookModal';
import BookQuillModal from '../components/study/BookQuillModal';
import DocumentViewerModal from '../components/study/DocumentViewerModal';
import { mainPlannerService } from '../services/plannerService';
import { mainGrimoireService } from '../services/grimoireService';
import { q_getTargetTrendFromTable } from '../services/analyticsService';
import { seedSampleMainData } from '../services/mainSeedService';
import { formatLocalDateISO, getErrorMessage, getWeekStartISO } from '../lib/utils';
import type {
  CreateGrimoireBookInput,
  GrimoireAttachment,
  GrimoireBook,
  MonthCalendarDotsMap,
  StudyCourseSchedule,
  StudyDailyTask,
  StudyWeeklyGoal,
  TargetTrendPoint,
  UpsertCourseScheduleInput,
  WeeklyProgressSummary,
} from '../types/study';

export interface PendingMainCommand {
  type:
    | 'main_task'
    | 'main_schedule'
    | 'main_book'
    | 'main_open_active_book'
    | 'main_open_book'
    | 'main_toggle_task'
    | 'main_jump_planner';
  nonce: number;
  book?: GrimoireBook;
  task?: StudyDailyTask;
}

interface MainWorkspacePageProps {
  userId: string;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
  pendingAction?: PendingMainCommand | null;
  onConsumePendingAction?: () => void;
  onSummarySync?: (summary: {
    books: GrimoireBook[];
    todayTasks: StudyDailyTask[];
    weeklyDeadlines: StudyWeeklyGoal[];
  }) => void;
}

export default function MainWorkspacePage({
  userId,
  onNotify,
  pendingAction,
  onConsumePendingAction,
  onSummarySync,
}: MainWorkspacePageProps) {
  const today = new Date();
  const todayStr = formatLocalDateISO(today);
  const currentWeekStartStr = getWeekStartISO(today);

  // Calendar & Targets State
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [schedules, setSchedules] = useState<StudyCourseSchedule[]>([]);
  const [monthDots, setMonthDots] = useState<MonthCalendarDotsMap>({});
  const [dailyTasks, setDailyTasks] = useState<StudyDailyTask[]>([]);
  const [todayTasks, setTodayTasks] = useState<StudyDailyTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgressSummary>({
    weekStart: currentWeekStartStr,
    weekEnd: currentWeekStartStr,
    dailyTotal: 0,
    dailyDone: 0,
    goalsTotal: 0,
    goalsDone: 0,
    totalTasks: 0,
    completedTasks: 0,
    percentage: 0,
    previousWeekPercentage: 0,
    deltaPercentage: 0,
    goals: [],
  });

  // Target Trend State
  const [targetTrend, setTargetTrend] = useState<TargetTrendPoint[]>([]);
  const [trendRange, setTrendRange] = useState<7 | 30>(7);

  // Grimoire & Notes State
  const [books, setBooks] = useState<GrimoireBook[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [createBookOpen, setCreateBookOpen] = useState(false);
  const [activeBook, setActiveBook] = useState<GrimoireBook | null>(null);
  const [viewerAttachment, setViewerAttachment] =
    useState<GrimoireAttachment | null>(null);

  const [seedingSample, setSeedingSample] = useState(false);
  const [dismissSampleBanner, setDismissSampleBanner] = useState(false);

  const taskInputRef = useRef<HTMLInputElement>(null);
  const plannerRef = useRef<HTMLDivElement>(null);

  const refreshTrend = useCallback(
    async (range = trendRange) => {
      try {
        const res = await q_getTargetTrendFromTable(
          userId,
          range,
          'main_daily_tasks'
        );
        setTargetTrend(res);
      } catch (err: unknown) {
        onNotify(getErrorMessage(err, 'Gagal memuat Target Trend.'), 'error');
      }
    },
    [userId, trendRange, onNotify]
  );

  const refreshPlanner = useCallback(
    async (dateStr = selectedDate, yr = calendarYear, mo = calendarMonth) => {
      setLoadingTasks(true);
      try {
        const [weeklyRes, schedRes] = await Promise.all([
          mainPlannerService.q_getWeeklyProgress(userId, currentWeekStartStr),
          mainPlannerService.q_getCourseSchedules(userId),
        ]);
        setWeeklyProgress(weeklyRes);
        setSchedules(schedRes);

        const [tasksRes, todayRes, dotsRes] = await Promise.all([
          mainPlannerService.q_syncAndFetchDailyTasks(userId, dateStr),
          dateStr === todayStr
            ? Promise.resolve(null)
            : mainPlannerService.q_syncAndFetchDailyTasks(userId, todayStr),
          mainPlannerService.q_getMonthCalendarDots(userId, yr, mo),
        ]);

        const resolvedToday = todayRes ?? tasksRes;
        setDailyTasks(tasksRes);
        setTodayTasks(resolvedToday);
        setMonthDots(dotsRes);
      } catch (err: unknown) {
        onNotify(
          getErrorMessage(err, 'Gagal menyinkronkan jadwal & target Main.'),
          'error'
        );
      } finally {
        setLoadingTasks(false);
      }
    },
    [
      userId,
      selectedDate,
      calendarYear,
      calendarMonth,
      currentWeekStartStr,
      todayStr,
      onNotify,
    ]
  );

  const refreshBooks = useCallback(async () => {
    setBooksLoading(true);
    try {
      const data = await mainGrimoireService.q_listGrimoireBooks(userId);
      setBooks(data);
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal memuat Grimoire Main Workspace.'),
        'error'
      );
    } finally {
      setBooksLoading(false);
    }
  }, [userId, onNotify]);

  // Initial load
  useEffect(() => {
    void Promise.all([
      refreshPlanner(todayStr, today.getFullYear(), today.getMonth()),
      refreshTrend(trendRange),
      refreshBooks(),
    ]);
  }, [userId]);

  // Keep AppShell Bell & Command Palette synced with Main Workspace live state
  useEffect(() => {
    onSummarySync?.({
      books,
      todayTasks,
      weeklyDeadlines: weeklyProgress.goals.filter((g) => !g.is_completed),
    });
  }, [books, todayTasks, weeklyProgress.goals, onSummarySync]);

  // Re-fetch trend when 7D / 30D changes
  useEffect(() => {
    void q_getTargetTrendFromTable(userId, trendRange, 'main_daily_tasks')
      .then(setTargetTrend)
      .catch(() => {});
  }, [userId, trendRange]);

  // Handlers
  const handleSelectDate = async (dateStr: string) => {
    setSelectedDate(dateStr);
    setLoadingTasks(true);
    try {
      const tasks = await mainPlannerService.q_syncAndFetchDailyTasks(
        userId,
        dateStr
      );
      setDailyTasks(tasks);
      if (dateStr === todayStr) setTodayTasks(tasks);
      const dots = await mainPlannerService.q_getMonthCalendarDots(
        userId,
        calendarYear,
        calendarMonth
      );
      setMonthDots(dots);
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal memuat target tanggal ini.'), 'error');
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleChangeMonth = async (year: number, monthIndex: number) => {
    setCalendarYear(year);
    setCalendarMonth(monthIndex);
    try {
      const dots = await mainPlannerService.q_getMonthCalendarDots(
        userId,
        year,
        monthIndex
      );
      setMonthDots(dots);
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal memuat kalender.'), 'error');
    }
  };

  const handleToggleTask = useCallback(
    async (task: StudyDailyTask) => {
      try {
        await mainPlannerService.q_toggleDailyTask(
          userId,
          task.id,
          !task.is_completed
        );
        await Promise.all([
          refreshPlanner(selectedDate, calendarYear, calendarMonth),
          refreshTrend(trendRange),
        ]);
      } catch (err: unknown) {
        onNotify(getErrorMessage(err, 'Gagal update status target.'), 'error');
      }
    },
    [
      userId,
      selectedDate,
      calendarYear,
      calendarMonth,
      trendRange,
      refreshPlanner,
      refreshTrend,
      onNotify,
    ]
  );

  // Handle cross-route Quick Add / Sidebar / Bell / Command Palette triggers
  useEffect(() => {
    if (!pendingAction) return;
    const t = window.setTimeout(() => {
      switch (pendingAction.type) {
        case 'main_task':
          plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          taskInputRef.current?.focus();
          break;
        case 'main_schedule':
          setScheduleModalOpen(true);
          break;
        case 'main_book':
          setCreateBookOpen(true);
          break;
        case 'main_open_active_book':
          if (books.length > 0) setActiveBook(books[0]);
          else setCreateBookOpen(true);
          break;
        case 'main_open_book':
          if (pendingAction.book) setActiveBook(pendingAction.book);
          break;
        case 'main_toggle_task':
          if (pendingAction.task) void handleToggleTask(pendingAction.task);
          break;
        case 'main_jump_planner':
          plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          break;
      }
      onConsumePendingAction?.();
    }, 60);
    return () => window.clearTimeout(t);
  }, [pendingAction, books, handleToggleTask, onConsumePendingAction]);

  const handleCreateManualTask = async (title: string) => {
    try {
      await mainPlannerService.q_createManualDailyTask(userId, {
        task_date: selectedDate,
        title,
      });
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshTrend(trendRange),
      ]);
      onNotify('Target harian berhasil ditambahkan!');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menambah target.'), 'error');
      throw err;
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await mainPlannerService.q_deleteDailyTask(userId, taskId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshTrend(trendRange),
      ]);
      onNotify('Target harian dihapus.', 'info');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menghapus target.'), 'error');
    }
  };

  const handleUpsertSchedule = async (input: UpsertCourseScheduleInput) => {
    try {
      await mainPlannerService.q_upsertCourseSchedule(userId, input);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshTrend(trendRange),
      ]);
      onNotify('Jadwal rutin mingguan tersimpan & tersinkronisasi!');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menyimpan jadwal rutin.'), 'error');
      throw err;
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    try {
      await mainPlannerService.q_deleteCourseSchedule(userId, scheduleId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshTrend(trendRange),
      ]);
      onNotify('Jadwal rutin & target kalender terkait dihapus.', 'info');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menghapus jadwal rutin.'), 'error');
    }
  };

  const handleAddWeeklyGoal = async (title: string, dueDate: string | null) => {
    try {
      await mainPlannerService.q_upsertWeeklyGoal(userId, {
        week_start: currentWeekStartStr,
        title,
        due_date: dueDate,
      });
      const weeklyRes = await mainPlannerService.q_getWeeklyProgress(
        userId,
        currentWeekStartStr
      );
      setWeeklyProgress(weeklyRes);
      onNotify('Target mingguan ditambahkan!');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menambah target mingguan.'), 'error');
      throw err;
    }
  };

  const handleToggleWeeklyGoal = async (goal: StudyWeeklyGoal) => {
    try {
      await mainPlannerService.q_toggleWeeklyGoal(
        userId,
        goal.id,
        !goal.is_completed
      );
      const weeklyRes = await mainPlannerService.q_getWeeklyProgress(
        userId,
        currentWeekStartStr
      );
      setWeeklyProgress(weeklyRes);
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal mengubah status target.'), 'error');
    }
  };

  const handleDeleteWeeklyGoal = async (goalId: string) => {
    try {
      await mainPlannerService.q_deleteWeeklyGoal(userId, goalId);
      const weeklyRes = await mainPlannerService.q_getWeeklyProgress(
        userId,
        currentWeekStartStr
      );
      setWeeklyProgress(weeklyRes);
      onNotify('Target mingguan dihapus.', 'info');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menghapus target mingguan.'), 'error');
    }
  };

  const handleCreateBook = async (input: CreateGrimoireBookInput) => {
    try {
      const created = await mainGrimoireService.q_createGrimoireBook(userId, input);
      await refreshBooks();
      setActiveBook(created);
      onNotify(`Buku "${created.title}" berhasil dibuat!`);
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal membuat buku baru.'), 'error');
      throw err;
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await mainGrimoireService.q_deleteGrimoireBook(userId, bookId);
      await refreshBooks();
      onNotify('Buku Grimoire dihapus.', 'info');
    } catch (err: unknown) {
      onNotify(getErrorMessage(err, 'Gagal menghapus buku.'), 'error');
    }
  };

  const handleLoadSampleData = async () => {
    setSeedingSample(true);
    try {
      await seedSampleMainData(userId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshTrend(trendRange),
        refreshBooks(),
      ]);
      onNotify('Sample Main Workspace data berhasil dimuat ke Supabase!');
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal memuat sample data Main Workspace.'),
        'error'
      );
    } finally {
      setSeedingSample(false);
    }
  };

  const isEmptyWorkspace =
    !booksLoading &&
    !loadingTasks &&
    books.length === 0 &&
    schedules.length === 0 &&
    dailyTasks.length === 0 &&
    weeklyProgress.totalTasks === 0;

  return (
    <div className="space-y-5 pb-10">
      {/* Optional Sample Data Banner when fresh */}
      {isEmptyWorkspace && !dismissSampleBanner && (
        <div className="obsidian-card p-4 sm:p-5 border border-violet-500/35 bg-gradient-to-r from-violet-500/10 via-emerald-500/10 to-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Main Workspace Masih Kosong</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Klik tombol di kanan untuk langsung mengisi contoh target harian, target mingguan, data Target Trend, dan buku Grimoire Markdown ke tabel Main Supabase Anda.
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
              onClick={() => void handleLoadSampleData()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {seedingSample ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {seedingSample ? 'Mengisi Supabase...' : 'Load Sample Main Data'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ROW 1: Kalender + Target Harian (8 cols) & Target Mingguan + Target Trend (4 cols) */}
      <section
        ref={plannerRef}
        className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch"
      >
        <div className="xl:col-span-8">
          <CalendarPlannerCard
            selectedDate={selectedDate}
            onSelectDate={(d) => void handleSelectDate(d)}
            calendarYear={calendarYear}
            calendarMonth={calendarMonth}
            onChangeMonth={(y, m) => void handleChangeMonth(y, m)}
            monthDots={monthDots}
            dailyTasks={dailyTasks}
            loadingTasks={loadingTasks}
            onToggleTask={(t) => void handleToggleTask(t)}
            onCreateManualTask={handleCreateManualTask}
            onDeleteTask={(id) => void handleDeleteTask(id)}
            onOpenScheduleManager={() => setScheduleModalOpen(true)}
            taskInputRef={taskInputRef}
            titleLabel="Kalender Utama"
            scheduleButtonLabel="Atur Jadwal Rutin"
            autoBadgeLabel="AUTO • JADWAL RUTIN"
            manualBadgeLabel="MANUAL • TARGET"
          />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <WeeklyTargetCard
            weeklyProgress={weeklyProgress}
            onAddGoal={handleAddWeeklyGoal}
            onToggleGoal={handleToggleWeeklyGoal}
            onDeleteGoal={handleDeleteWeeklyGoal}
          />
          <TargetTrendCard
            className="flex-1"
            targetTrend={targetTrend}
            trendRange={trendRange}
            onChangeTrendRange={setTrendRange}
          />
        </div>
      </section>

      {/* ROW 2: Grimoire Bookshelf + Notes GUI (Full Width) */}
      <GrimoireBookshelf
        books={books}
        loading={booksLoading}
        onSelectBook={(book) => setActiveBook(book)}
        onOpenCreateBook={() => setCreateBookOpen(true)}
      />

      {/* Main Workspace Modals (all scoped 100% to main_* Supabase tables) */}
      <ScheduleManagerModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        schedules={schedules}
        onUpsertSchedule={handleUpsertSchedule}
        onDeleteSchedule={handleDeleteSchedule}
        modalTitle="Atur Jadwal Rutin Mingguan"
        nameLabel="Nama Jadwal / Aktivitas *"
        namePlaceholder="Contoh: Deep Work & Review Prioritas"
        codeLabel="Kategori / Tag"
        codePlaceholder="MAIN"
      />

      <CreateBookModal
        isOpen={createBookOpen}
        onClose={() => setCreateBookOpen(false)}
        onCreateBook={handleCreateBook}
      />

      <BookQuillModal
        isOpen={Boolean(activeBook)}
        userId={userId}
        book={activeBook}
        service={mainGrimoireService}
        onClose={() => setActiveBook(null)}
        onBookDataChanged={() => void refreshBooks()}
        onDeleteBook={handleDeleteBook}
        onOpenAttachmentViewer={(att) => setViewerAttachment(att)}
        onNotify={onNotify}
      />

      <DocumentViewerModal
        attachment={viewerAttachment}
        getSignedUrl={mainGrimoireService.q_getAttachmentSignedUrl}
        onClose={() => setViewerAttachment(null)}
      />
    </div>
  );
}
