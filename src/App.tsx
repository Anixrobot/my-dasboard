import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import AppShell from './components/layout/AppShell';
import WorkspaceOnProgress from './components/layout/WorkspaceOnProgress';
import type { QuickAddAction } from './components/layout/TopBar';
import ScheduleManagerModal from './components/study/ScheduleManagerModal';
import CreateBookModal from './components/study/CreateBookModal';
import BookQuillModal from './components/study/BookQuillModal';
import DocumentViewerModal from './components/study/DocumentViewerModal';
import CreateWebModuleModal from './components/study/CreateWebModuleModal';
import FullscreenWebReader from './components/study/FullscreenWebReader';
import MainWorkspacePage, {
  type PendingMainCommand,
} from './pages/MainWorkspacePage';
import StudyWorkspacePage from './pages/StudyWorkspacePage';
import EconomyWorkspacePage, {
  type PendingEconomyCommand,
} from './pages/EconomyWorkspacePage';
import { q_eco_getLatestMarketPrices } from './services/economyMarketService';
import { q_eco_listVaultItems } from './services/economyVaultService';
import { q_eco_listCategories } from './services/economyCashflowService';
import { resolveEffectiveMarketRates } from './utils/economyMath';
import type { EconomyCategory, EconomyVaultItem } from './types/economy';

import { PERSONAL_OWNER_ID } from './lib/supabase';
import {
  mainPlannerService,
  q_getCourseSchedules,
  q_upsertCourseSchedule,
  q_deleteCourseSchedule,
  q_syncAndFetchDailyTasks,
  q_toggleDailyTask,
  q_createManualDailyTask,
  q_deleteDailyTask,
  q_getMonthCalendarDots,
  q_getWeeklyProgress,
  q_upsertWeeklyGoal,
  q_toggleWeeklyGoal,
  q_deleteWeeklyGoal,
} from './services/plannerService';
import {
  q_logFocusSession,
  q_getStudyKpisAndStreak,
  q_getAnalyticsHeatmap,
  q_getHoursBySubject,
  q_getTargetTrend,
} from './services/analyticsService';
import {
  mainGrimoireService,
  q_listGrimoireBooks,
  q_createGrimoireBook,
  q_deleteGrimoireBook,
} from './services/grimoireService';
import {
  q_listWebModules,
  q_upsertWebModule,
  q_deleteWebModule,
  groupWebModulesByCollection,
} from './services/webModulesService';
import { seedSampleStudyData } from './services/seedService';
import { formatLocalDateISO, getErrorMessage, getWeekStartISO } from './lib/utils';
import type {
  CreateGrimoireBookInput,
  GrimoireAttachment,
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
  ToastItem,
  UpsertCourseScheduleInput,
  UpsertWebModuleInput,
  WeeklyProgressSummary,
} from './types/study';

function PersonalCommandCenter() {
  const userId = PERSONAL_OWNER_ID;
  const userDisplayName = 'Rafie Armansyah';
  const userSubtitle = 'Personal Dev Workspace';

  const navigate = useNavigate();

  const today = new Date();
  const todayStr = formatLocalDateISO(today);
  const currentWeekStartStr = getWeekStartISO(today);

  // Calendar & Planner States
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [schedules, setSchedules] = useState<StudyCourseSchedule[]>([]);
  const [monthDots, setMonthDots] = useState<MonthCalendarDotsMap>({});
  const [dailyTasks, setDailyTasks] = useState<StudyDailyTask[]>([]);
  const [todayTasks, setTodayTasks] = useState<StudyDailyTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Weekly Progress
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

  // KPI & Analytics States
  const [kpi, setKpi] = useState<StudyKpiSummary>({
    totalHours: 0,
    monthlySessionsCount: 0,
    streakDays: 0,
    sparkline: [],
  });
  const [heatmapCells, setHeatmapCells] = useState<HeatmapCell[]>([]);
  const [subjectHours, setSubjectHours] = useState<SubjectHoursPoint[]>([]);
  const [targetTrend, setTargetTrend] = useState<TargetTrendPoint[]>([]);
  const [subjectRange, setSubjectRange] = useState<7 | 30>(30);
  const [trendRange, setTrendRange] = useState<7 | 30>(7);

  // Grimoire & Web Modules States
  const [books, setBooks] = useState<GrimoireBook[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [webModules, setWebModules] = useState<StudyWebModule[]>([]);
  const [webModulesLoading, setWebModulesLoading] = useState(true);

  // Modals & Overlays
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [createBookOpen, setCreateBookOpen] = useState(false);
  const [activeBook, setActiveBook] = useState<GrimoireBook | null>(null);
  const [viewerAttachment, setViewerAttachment] = useState<GrimoireAttachment | null>(null);

  const [webModuleModalOpen, setWebModuleModalOpen] = useState(false);
  const [editingWebModule, setEditingWebModule] = useState<StudyWebModule | null>(null);
  const [readerState, setReaderState] = useState<{
    active: StudyWebModule | null;
    collection: StudyWebModule[];
  }>({ active: null, collection: [] });

  const [seedingSample, setSeedingSample] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Economy Shell Summary States (keeps TopBar, Sidebar & Cmd+K live across routes)
  const [liveBglRateIdr, setLiveBglRateIdr] = useState(0);
  const [vaultItemsSummary, setVaultItemsSummary] = useState<EconomyVaultItem[]>([]);
  const [economyCategoriesSummary, setEconomyCategoriesSummary] = useState<
    EconomyCategory[]
  >([]);
  const [pendingEconomyAction, setPendingEconomyAction] =
    useState<PendingEconomyCommand | null>(null);

  // Main Workspace Shell Summary States
  const [mainBooksSummary, setMainBooksSummary] = useState<GrimoireBook[]>([]);
  const [mainTodayTasksSummary, setMainTodayTasksSummary] = useState<StudyDailyTask[]>([]);
  const [mainWeeklyDeadlinesSummary, setMainWeeklyDeadlinesSummary] = useState<
    StudyWeeklyGoal[]
  >([]);
  const [pendingMainAction, setPendingMainAction] =
    useState<PendingMainCommand | null>(null);

  // Section refs for smooth scroll / focus
  const taskInputRef = useRef<HTMLInputElement>(null);
  const plannerRef = useRef<HTMLDivElement>(null);
  const bookshelfRef = useRef<HTMLDivElement>(null);
  const webModulesRef = useRef<HTMLDivElement>(null);

  const notify = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Load Analytics + KPIs
  const refreshAnalytics = useCallback(async () => {
    try {
      const [kpiRes, heatRes, subjRes, trendRes] = await Promise.all([
        q_getStudyKpisAndStreak(userId),
        q_getAnalyticsHeatmap(userId, 12),
        q_getHoursBySubject(userId, subjectRange),
        q_getTargetTrend(userId, trendRange),
      ]);
      setKpi(kpiRes);
      setHeatmapCells(heatRes);
      setSubjectHours(subjRes);
      setTargetTrend(trendRes);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal memuat data analitik.'), 'error');
    }
  }, [userId, subjectRange, trendRange, notify]);

  // Load Planner (Schedules, Weekly Progress, Month Dots, Selected Date Tasks)
  const refreshPlanner = useCallback(
    async (dateStr = selectedDate, yr = calendarYear, mo = calendarMonth) => {
      setLoadingTasks(true);
      try {
        // Weekly progress runs syncWeekAutoTasks first so recurring classes are synced
        const [weeklyRes, schedRes] = await Promise.all([
          q_getWeeklyProgress(userId, currentWeekStartStr),
          q_getCourseSchedules(userId),
        ]);
        setWeeklyProgress(weeklyRes);
        setSchedules(schedRes);

        const [tasksRes, todayRes, dotsRes] = await Promise.all([
          q_syncAndFetchDailyTasks(userId, dateStr),
          dateStr === todayStr
            ? Promise.resolve(null)
            : q_syncAndFetchDailyTasks(userId, todayStr),
          q_getMonthCalendarDots(userId, yr, mo),
        ]);

        setDailyTasks(tasksRes);
        setTodayTasks(todayRes ?? tasksRes);
        setMonthDots(dotsRes);
      } catch (err: unknown) {
        notify(
          getErrorMessage(err, 'Gagal menyinkronkan jadwal & tugas.'),
          'error'
        );
      } finally {
        setLoadingTasks(false);
      }
    },
    [userId, selectedDate, calendarYear, calendarMonth, currentWeekStartStr, todayStr, notify]
  );

  const refreshBooks = useCallback(async () => {
    setBooksLoading(true);
    try {
      const data = await q_listGrimoireBooks(userId);
      setBooks(data);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal memuat koleksi Grimoire.'), 'error');
    } finally {
      setBooksLoading(false);
    }
  }, [userId, notify]);

  const refreshWebModules = useCallback(async () => {
    setWebModulesLoading(true);
    try {
      const data = await q_listWebModules(userId);
      setWebModules(data);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal memuat Web Modules.'), 'error');
    } finally {
      setWebModulesLoading(false);
    }
  }, [userId, notify]);

  // Initial load on authentication
  useEffect(() => {
    void Promise.all([
      refreshPlanner(todayStr, today.getFullYear(), today.getMonth()),
      refreshAnalytics(),
      refreshBooks(),
      refreshWebModules(),
      q_eco_getLatestMarketPrices(userId)
        .then((r) => setLiveBglRateIdr(resolveEffectiveMarketRates(r).effectiveBglRateIdr))
        .catch(() => {}),
      q_eco_listVaultItems(userId)
        .then(setVaultItemsSummary)
        .catch(() => {}),
      q_eco_listCategories(userId)
        .then(setEconomyCategoriesSummary)
        .catch(() => {}),
      mainPlannerService
        .q_syncAndFetchDailyTasks(userId, todayStr)
        .then(setMainTodayTasksSummary)
        .catch(() => {}),
      mainPlannerService
        .q_getWeeklyProgress(userId, currentWeekStartStr)
        .then((w) =>
          setMainWeeklyDeadlinesSummary(w.goals.filter((g) => !g.is_completed))
        )
        .catch(() => {}),
      mainGrimoireService
        .q_listGrimoireBooks(userId)
        .then(setMainBooksSummary)
        .catch(() => {}),
    ]);
  }, [userId]);

  // Re-fetch subject hours when 7D/30D range changes
  useEffect(() => {
    void q_getHoursBySubject(userId, subjectRange).then(setSubjectHours).catch(() => {});
  }, [userId, subjectRange]);

  // Re-fetch target trend when 7D/30D range changes
  useEffect(() => {
    void q_getTargetTrend(userId, trendRange).then(setTargetTrend).catch(() => {});
  }, [userId, trendRange]);

  // Handlers
  const handleSelectDate = async (dateStr: string) => {
    setSelectedDate(dateStr);
    setLoadingTasks(true);
    try {
      const tasks = await q_syncAndFetchDailyTasks(userId, dateStr);
      setDailyTasks(tasks);
      if (dateStr === todayStr) setTodayTasks(tasks);
      const dots = await q_getMonthCalendarDots(userId, calendarYear, calendarMonth);
      setMonthDots(dots);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal memuat tugas tanggal ini.'), 'error');
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleChangeMonth = async (year: number, monthIndex: number) => {
    setCalendarYear(year);
    setCalendarMonth(monthIndex);
    try {
      const dots = await q_getMonthCalendarDots(userId, year, monthIndex);
      setMonthDots(dots);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal memuat kalender.'), 'error');
    }
  };

  const handleToggleTask = async (task: StudyDailyTask) => {
    const nextCompleted = !task.is_completed;
    try {
      await q_toggleDailyTask(userId, task.id, nextCompleted);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
      ]);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal update status tugas.'), 'error');
    }
  };

  const handleCreateManualTask = async (title: string) => {
    try {
      await q_createManualDailyTask(userId, {
        task_date: selectedDate,
        title,
      });
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
      ]);
      notify('Target harian berhasil ditambahkan!');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menambah target.'), 'error');
      throw err;
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await q_deleteDailyTask(userId, taskId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
      ]);
      notify('Tugas dihapus.', 'info');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menghapus tugas.'), 'error');
    }
  };

  const handleUpsertSchedule = async (input: UpsertCourseScheduleInput) => {
    try {
      await q_upsertCourseSchedule(userId, input);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
      ]);
      notify('Jadwal matkul mingguan tersimpan & tersinkronisasi!');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menyimpan jadwal.'), 'error');
      throw err;
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    try {
      await q_deleteCourseSchedule(userId, scheduleId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
      ]);
      notify('Jadwal matkul & task kalender terkait berhasil dihapus.', 'info');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menghapus jadwal.'), 'error');
    }
  };

  const handleAddWeeklyGoal = async (title: string, dueDate: string | null) => {
    try {
      await q_upsertWeeklyGoal(userId, {
        week_start: currentWeekStartStr,
        title,
        due_date: dueDate,
      });
      const weeklyRes = await q_getWeeklyProgress(userId, currentWeekStartStr);
      setWeeklyProgress(weeklyRes);
      notify('Target mingguan ditambahkan!');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menambah target mingguan.'), 'error');
      throw err;
    }
  };

  const handleToggleWeeklyGoal = async (goal: StudyWeeklyGoal) => {
    try {
      await q_toggleWeeklyGoal(userId, goal.id, !goal.is_completed);
      const weeklyRes = await q_getWeeklyProgress(userId, currentWeekStartStr);
      setWeeklyProgress(weeklyRes);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal mengubah status target.'), 'error');
    }
  };

  const handleDeleteWeeklyGoal = async (goalId: string) => {
    try {
      await q_deleteWeeklyGoal(userId, goalId);
      const weeklyRes = await q_getWeeklyProgress(userId, currentWeekStartStr);
      setWeeklyProgress(weeklyRes);
      notify('Target mingguan dihapus.', 'info');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menghapus target.'), 'error');
    }
  };

  const handleLogFocusSession = async (input: {
    subject: string;
    duration_minutes: number;
    started_at: string;
    ended_at: string;
  }) => {
    try {
      await q_logFocusSession(userId, input);
      await refreshAnalytics();
      notify(`Sesi fokus "${input.subject}" (${input.duration_minutes} menit) tercatat!`);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal mencatat sesi fokus.'), 'error');
      throw err;
    }
  };

  const handleCreateBook = async (input: CreateGrimoireBookInput) => {
    try {
      const created = await q_createGrimoireBook(userId, input);
      await refreshBooks();
      setActiveBook(created);
      notify(`Buku "${created.title}" berhasil dibuat!`);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal membuat buku baru.'), 'error');
      throw err;
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await q_deleteGrimoireBook(userId, bookId);
      await refreshBooks();
      notify('Buku Grimoire dihapus.', 'info');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menghapus buku.'), 'error');
    }
  };

  const handleSaveWebModule = async (input: UpsertWebModuleInput) => {
    try {
      const saved = await q_upsertWebModule(userId, input);
      await refreshWebModules();
      // Update reader state if editing active reader module
      setReaderState((prev) => {
        if (!prev.active || prev.active.id !== saved.id) return prev;
        return {
          active: saved,
          collection: prev.collection.map((m) => (m.id === saved.id ? saved : m)),
        };
      });
      notify(`Web Modul "${saved.meeting_title}" tersimpan!`);
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menyimpan Web Modul.'), 'error');
      throw err;
    }
  };

  const handleDeleteWebModule = async (moduleId: string) => {
    try {
      await q_deleteWebModule(userId, moduleId);
      await refreshWebModules();
      setReaderState((prev) =>
        prev.active?.id === moduleId ? { active: null, collection: [] } : prev
      );
      notify('Web Modul dihapus.', 'info');
    } catch (err: unknown) {
      notify(getErrorMessage(err, 'Gagal menghapus Web Modul.'), 'error');
    }
  };

  const handleOpenActiveGrimoire = () => {
    navigate('/study');
    if (books.length > 0) {
      setActiveBook(books[0]);
    } else {
      setCreateBookOpen(true);
    }
  };

  const handleOpenActiveMainGrimoire = () => {
    setPendingMainAction({ type: 'main_open_active_book', nonce: Date.now() });
    navigate('/main');
  };

  const handleQuickAddAction = (action: QuickAddAction) => {
    if (
      action === 'main_task' ||
      action === 'main_schedule' ||
      action === 'main_book'
    ) {
      setPendingMainAction({ type: action, nonce: Date.now() });
      navigate('/main');
    } else if (action === 'daily_task') {
      navigate('/study');
      window.setTimeout(() => {
        plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        taskInputRef.current?.focus();
      }, 60);
    } else if (action === 'schedule') {
      navigate('/study');
      setScheduleModalOpen(true);
    } else if (action === 'book') {
      navigate('/study');
      setCreateBookOpen(true);
    } else if (action === 'web_module') {
      navigate('/study');
      setEditingWebModule(null);
      setWebModuleModalOpen(true);
    } else if (
      action === 'eco_income' ||
      action === 'eco_expense' ||
      action === 'eco_cashout' ||
      action === 'eco_market_price' ||
      action === 'eco_vault_item' ||
      action === 'eco_goal'
    ) {
      setPendingEconomyAction({ type: action, nonce: Date.now() });
      navigate('/economy');
    }
  };

  const handleOpenLiveChart = () => {
    setPendingEconomyAction({ type: 'jump_chart', nonce: Date.now() });
    navigate('/economy');
  };

  const handleJumpToEconomySection = (section: 'chart' | 'vault' | 'cashout') => {
    const mapped =
      section === 'chart'
        ? 'jump_chart'
        : section === 'vault'
        ? 'jump_vault'
        : 'eco_cashout';
    setPendingEconomyAction({ type: mapped, nonce: Date.now() });
    navigate('/economy');
  };

  const handleConsumePendingEconomyAction = useCallback(() => {
    setPendingEconomyAction(null);
  }, []);

  const handleConsumePendingMainAction = useCallback(() => {
    setPendingMainAction(null);
  }, []);

  const handleMainSummarySync = useCallback(
    (summary: {
      books: GrimoireBook[];
      todayTasks: StudyDailyTask[];
      weeklyDeadlines: StudyWeeklyGoal[];
    }) => {
      setMainBooksSummary(summary.books);
      setMainTodayTasksSummary(summary.todayTasks);
      setMainWeeklyDeadlinesSummary(summary.weeklyDeadlines);
    },
    []
  );

  const handleEconomySummarySync = useCallback(
    (summary: {
      liveBglRateIdr: number;
      vaultItems: EconomyVaultItem[];
      categories: EconomyCategory[];
    }) => {
      setLiveBglRateIdr(summary.liveBglRateIdr);
      setVaultItemsSummary(summary.vaultItems);
      setEconomyCategoriesSummary(summary.categories);
    },
    []
  );

  const handleLoadSampleData = async () => {
    setSeedingSample(true);
    try {
      await seedSampleStudyData(userId);
      await Promise.all([
        refreshPlanner(selectedDate, calendarYear, calendarMonth),
        refreshAnalytics(),
        refreshBooks(),
        refreshWebModules(),
      ]);
      notify('Sample Study Data berhasil dimuat ke Supabase Anda!');
    } catch (err: unknown) {
      notify(
        getErrorMessage(err, 'Gagal memuat sample data ke Supabase.'),
        'error'
      );
    } finally {
      setSeedingSample(false);
    }
  };

  const incompleteTodayTasks = todayTasks.filter((t) => !t.is_completed);
  const upcomingDeadlines = weeklyProgress.goals.filter((g) => !g.is_completed);
  const mainIncompleteTodayTasks = mainTodayTasksSummary.filter(
    (t) => !t.is_completed
  );

  return (
    <AppShell
      userDisplayName={userDisplayName}
      userSubtitle={userSubtitle}
      streakDays={kpi.streakDays}
      liveBglRateIdr={liveBglRateIdr}
      incompleteTodayTasks={incompleteTodayTasks}
      upcomingDeadlines={upcomingDeadlines}
      books={books}
      webModules={webModules}
      todayTasks={todayTasks}
      mainBooks={mainBooksSummary}
      mainTodayTasks={mainTodayTasksSummary}
      mainIncompleteTodayTasks={mainIncompleteTodayTasks}
      mainUpcomingDeadlines={mainWeeklyDeadlinesSummary}
      vaultItems={vaultItemsSummary}
      economyCategories={economyCategoriesSummary}
      onOpenBook={(book) => setActiveBook(book)}
      onOpenMainBook={(book) => {
        setPendingMainAction({ type: 'main_open_book', book, nonce: Date.now() });
        navigate('/main');
      }}
      onOpenActiveGrimoire={handleOpenActiveGrimoire}
      onOpenActiveMainGrimoire={handleOpenActiveMainGrimoire}
      onOpenLiveChart={handleOpenLiveChart}
      onOpenWebModule={(mod) => {
        const group = groupWebModulesByCollection(webModules).find(
          (g) => g.collection_title === mod.collection_title
        );
        setReaderState({
          active: mod,
          collection: group?.modules || [mod],
        });
      }}
      onQuickAddAction={handleQuickAddAction}
      onToggleTask={(t) => void handleToggleTask(t)}
      onToggleMainTask={(t) => {
        setPendingMainAction({ type: 'main_toggle_task', task: t, nonce: Date.now() });
        navigate('/main');
      }}
      onJumpToMainSection={() => {
        setPendingMainAction({ type: 'main_jump_planner', nonce: Date.now() });
        navigate('/main');
      }}
      onJumpToStudySection={() => {
        navigate('/study');
        window.setTimeout(() => {
          plannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }}
      onJumpToEconomySection={handleJumpToEconomySection}
    >
      <Routes>
        <Route path="/" element={<Navigate to="/main" replace />} />
        <Route
          path="/main"
          element={
            <MainWorkspacePage
              userId={userId}
              onNotify={notify}
              pendingAction={pendingMainAction}
              onConsumePendingAction={handleConsumePendingMainAction}
              onSummarySync={handleMainSummarySync}
            />
          }
        />
        <Route
          path="/study"
          element={
            <StudyWorkspacePage
              kpi={kpi}
              weeklyProgress={weeklyProgress}
              books={books}
              booksLoading={booksLoading}
              webModules={webModules}
              webModulesLoading={webModulesLoading}
              schedules={schedules}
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
              onAddWeeklyGoal={handleAddWeeklyGoal}
              onToggleWeeklyGoal={handleToggleWeeklyGoal}
              onDeleteWeeklyGoal={handleDeleteWeeklyGoal}
              onLogFocusSession={handleLogFocusSession}
              heatmapCells={heatmapCells}
              subjectHours={subjectHours}
              targetTrend={targetTrend}
              subjectRange={subjectRange}
              onChangeSubjectRange={setSubjectRange}
              trendRange={trendRange}
              onChangeTrendRange={setTrendRange}
              onSelectBook={(book) => setActiveBook(book)}
              onOpenCreateBook={() => setCreateBookOpen(true)}
              onOpenWebReader={(mod, collectionMods) =>
                setReaderState({ active: mod, collection: collectionMods })
              }
              onOpenCreateWebModule={() => {
                setEditingWebModule(null);
                setWebModuleModalOpen(true);
              }}
              onOpenEditWebModule={(mod) => {
                setEditingWebModule(mod);
                setWebModuleModalOpen(true);
              }}
              onLoadSampleData={handleLoadSampleData}
              seedingSample={seedingSample}
              taskInputRef={taskInputRef}
              bookshelfRef={bookshelfRef}
              webModulesRef={webModulesRef}
              plannerRef={plannerRef}
            />
          }
        />
        <Route
          path="/economy"
          element={
            <EconomyWorkspacePage
              userId={userId}
              onNotify={notify}
              pendingAction={pendingEconomyAction}
              onConsumePendingAction={handleConsumePendingEconomyAction}
              onSummarySync={handleEconomySummarySync}
            />
          }
        />
        <Route path="/coding" element={<WorkspaceOnProgress workspace="coding" />} />
        <Route path="*" element={<Navigate to="/main" replace />} />
      </Routes>

      {/* Study Modals & Overlays */}
      <ScheduleManagerModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        schedules={schedules}
        onUpsertSchedule={handleUpsertSchedule}
        onDeleteSchedule={handleDeleteSchedule}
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
        onClose={() => setActiveBook(null)}
        onBookDataChanged={() => void refreshBooks()}
        onDeleteBook={handleDeleteBook}
        onOpenAttachmentViewer={(att) => setViewerAttachment(att)}
        onNotify={notify}
      />

      <DocumentViewerModal
        attachment={viewerAttachment}
        onClose={() => setViewerAttachment(null)}
      />

      <CreateWebModuleModal
        isOpen={webModuleModalOpen}
        editingModule={editingWebModule}
        onClose={() => {
          setWebModuleModalOpen(false);
          setEditingWebModule(null);
        }}
        onSaveModule={handleSaveWebModule}
        onDeleteModule={handleDeleteWebModule}
      />

      <FullscreenWebReader
        activeModule={readerState.active}
        collectionModules={readerState.collection}
        onSelectModule={(mod) =>
          setReaderState((prev) => ({ ...prev, active: mod }))
        }
        onEditModule={(mod) => {
          setEditingWebModule(mod);
          setWebModuleModalOpen(true);
        }}
        onClose={() => setReaderState({ active: null, collection: [] })}
      />

      {/* Obsidian Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-[80] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto obsidian-card px-4 py-3 flex items-center justify-between gap-3 border border-[#262D3E] shadow-2xl"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {toast.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                ) : toast.type === 'info' ? (
                  <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <span className="text-xs font-medium text-slate-100 leading-snug">
                  {toast.message}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                }
                className="text-slate-400 hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PersonalCommandCenter />
    </BrowserRouter>
  );
}
