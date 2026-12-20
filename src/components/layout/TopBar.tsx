import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  Flame,
  Menu,
  CalendarPlus,
  CheckSquare,
  BookPlus,
  Globe,
  Clock,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  TrendingUp,
  PackagePlus,
  Target,
} from 'lucide-react';
import { formatIDR } from '../../utils/economyMath';
import type { StudyDailyTask, StudyWeeklyGoal } from '../../types/study';

export type QuickAddAction =
  | 'main_task'
  | 'main_schedule'
  | 'main_book'
  | 'daily_task'
  | 'schedule'
  | 'book'
  | 'web_module'
  | 'eco_income'
  | 'eco_expense'
  | 'eco_cashout'
  | 'eco_market_price'
  | 'eco_vault_item'
  | 'eco_goal';

interface TopBarProps {
  streakDays: number;
  liveBglRateIdr?: number;
  mainTodayTasksCount?: { done: number; total: number };
  incompleteTodayTasks: StudyDailyTask[];
  upcomingDeadlines: StudyWeeklyGoal[];
  onOpenMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
  onQuickAddAction: (action: QuickAddAction) => void;
  onJumpToMainSection?: () => void;
  onJumpToStudySection?: () => void;
  onJumpToEconomyChart?: () => void;
}

export default function TopBar({
  streakDays,
  liveBglRateIdr = 0,
  mainTodayTasksCount,
  incompleteTodayTasks,
  upcomingDeadlines,
  onOpenMobileSidebar,
  onOpenCommandPalette,
  onQuickAddAction,
  onJumpToMainSection,
  onJumpToStudySection,
  onJumpToEconomyChart,
}: TopBarProps) {
  const location = useLocation();
  const [bellOpen, setBellOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) {
        setQuickAddOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isMain = location.pathname === '/main' || location.pathname === '/';
  const isEconomy = location.pathname === '/economy';

  const routeMeta = (() => {
    if (isMain) {
      return {
        breadcrumb: 'Main Workspace',
        title: 'Main Command Center',
        accentClass: 'text-violet-400',
      };
    }
    if (isEconomy) {
      return {
        breadcrumb: 'Economy Workspace',
        title: 'GTPS Vault & Digital Wallet',
        accentClass: 'text-emerald-400',
      };
    }
    if (location.pathname === '/coding') {
      return {
        breadcrumb: 'Coding Workspace',
        title: 'Coding Command Center (Phase 3)',
        accentClass: 'text-cyan-400',
      };
    }
    return {
      breadcrumb: 'Study Workspace',
      title: 'Study Command Center',
      accentClass: 'text-emerald-400',
    };
  })();

  const notificationCount = incompleteTodayTasks.length + upcomingDeadlines.length;

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#07090E]/85 backdrop-blur-md border-b border-[#262D3E] flex items-center justify-between gap-3">
      {/* Left: Mobile Trigger + Breadcrumb & Active Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-slate-300 hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <span>AEUX OS</span>
            <span>/</span>
            <span className={routeMeta.accentClass}>{routeMeta.breadcrumb}</span>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-white truncate tracking-tight">
            {routeMeta.title}
          </h1>
        </div>
      </div>

      {/* Center: Global Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="hidden md:flex items-center justify-between gap-3 w-full max-w-md px-3.5 py-2 rounded-xl bg-[#0B0E16] hover:bg-[#0F131C] border border-[#1E2536] hover:border-[#2E3852] text-xs text-slate-400 transition-all group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-violet-400 transition-colors shrink-0" />
          <span className="truncate">
            {isEconomy
              ? 'Cari item vault, kategori, atau aksi economy...'
              : 'Search books, tasks, web modules...'}
          </span>
        </div>
        <kbd className="px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-300 bg-[#141926] border border-[#262D3E] rounded-md shrink-0">
          Ctrl + K
        </kbd>
      </button>

      {/* Right: Context Status Pill + Notification Bell + Quick Add */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Mobile Search Icon */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="md:hidden p-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-slate-300 hover:text-white"
          title="Command Palette (Ctrl + K)"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Live Market Rate Pill on /economy, Main Target Pill on /main, Live Streak Pill on /study */}
        {isEconomy ? (
          <button
            type="button"
            onClick={onJumpToEconomyChart}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-xs font-semibold tabular-nums transition-colors"
            title="Klik untuk lompat ke Live Market Trading Chart"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono font-bold">
              1 BGL = {liveBglRateIdr > 0 ? formatIDR(liveBglRateIdr) : 'Belum di-log'}
            </span>
          </button>
        ) : isMain ? (
          <button
            type="button"
            onClick={onJumpToMainSection}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/35 text-violet-200 text-xs font-semibold tabular-nums transition-colors"
            title="Target harian selesai vs total di Main Workspace"
          >
            <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
            <span className="font-mono font-bold">
              {mainTodayTasksCount?.done ?? 0}/{mainTodayTasksCount?.total ?? 0}
            </span>
            <span>Target Hari Ini</span>
          </button>
        ) : (
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tabular-nums"
            title="Consecutive days with >= 1 completed task or >= 15m focus session"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-mono font-bold">{streakDays}</span>
            <span>Hari Streak</span>
          </div>
        )}

        {/* Notification Bell Popover */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((prev) => !prev)}
            className="relative p-2 rounded-xl bg-[#0F131C] hover:bg-[#141926] border border-[#262D3E] text-slate-300 hover:text-white transition-colors"
            title="Notifikasi Target & Deadline"
          >
            <Bell className="w-4 h-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-500 text-white text-[10px] font-mono font-bold flex items-center justify-center shadow-glow-violet">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 obsidian-card p-4 z-50 shadow-obsidian border border-[#262D3E]">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#1E2536]">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Pengingat &amp; Deadline
                </span>
                <span className="text-[11px] font-mono text-violet-300">
                  {notificationCount} Aktif
                </span>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {upcomingDeadlines.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Deadline Mingguan Terdekat</span>
                    </div>
                    <div className="space-y-1.5">
                      {upcomingDeadlines.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            setBellOpen(false);
                            (isMain ? onJumpToMainSection : onJumpToStudySection)?.();
                          }}
                          className="w-full text-left p-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] hover:border-amber-500/40 transition-colors"
                        >
                          <div className="text-xs font-semibold text-slate-100 truncate">
                            {g.title}
                          </div>
                          <div className="text-[10px] text-amber-300/90 font-mono mt-0.5">
                            Due: {g.due_date || g.week_start}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {incompleteTodayTasks.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-1.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Target Hari Ini Belum Selesai</span>
                    </div>
                    <div className="space-y-1.5">
                      {incompleteTodayTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setBellOpen(false);
                            (isMain ? onJumpToMainSection : onJumpToStudySection)?.();
                          }}
                          className="w-full text-left p-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] hover:border-cyan-500/40 transition-colors"
                        >
                          <div className="text-xs font-semibold text-slate-100 truncate">
                            {t.title}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between">
                            <span>
                              {t.source === 'auto'
                                ? isMain
                                  ? 'AUTO • RUTINITAS'
                                  : 'AUTO • JADWAL MATKUL'
                                : isMain
                                ? 'MANUAL • TARGET HARIAN'
                                : 'MANUAL • PR/TUGAS'}
                            </span>
                            {t.time_slot && (
                              <span className="font-mono">{t.time_slot}</span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {notificationCount === 0 && (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Semua target hari ini &amp; deadline minggu ini sudah tuntas!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* + Quick Add Emerald CTA */}
        <div className="relative" ref={quickAddRef}>
          <button
            type="button"
            onClick={() => setQuickAddOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-bold shadow-glow-emerald transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
            <span>Quick Add</span>
          </button>

          {quickAddOpen && (
            <div className="absolute right-0 mt-2 w-64 obsidian-card p-2 z-50 shadow-obsidian border border-[#262D3E]">
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isEconomy
                  ? 'Aksi Cepat Economy Workspace'
                  : isMain
                  ? 'Aksi Cepat Main Workspace'
                  : 'Aksi Cepat Study Workspace'}
              </div>

              {isEconomy ? (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_income');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-emerald-300 transition-colors text-left"
                  >
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>+ Uang Masuk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_expense');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-rose-300 transition-colors text-left"
                  >
                    <ArrowUpRight className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>- Uang Keluar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_cashout');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-cyan-300 transition-colors text-left"
                  >
                    <Banknote className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Cairkan ke IDR (Cash-Out)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_market_price');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-amber-300 transition-colors text-left"
                  >
                    <TrendingUp className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Update Market Price</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_vault_item');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-violet-300 transition-colors text-left"
                  >
                    <PackagePlus className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>+ Tambah Aset Vault</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('eco_goal');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-emerald-300 transition-colors text-left"
                  >
                    <Target className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>+ Tambah Target Ekonomi</span>
                  </button>
                </div>
              ) : isMain ? (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('main_task');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-emerald-300 transition-colors text-left"
                  >
                    <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Tambah Target Harian</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('main_schedule');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-violet-300 transition-colors text-left"
                  >
                    <CalendarPlus className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Atur Jadwal Rutin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('main_book');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-amber-300 transition-colors text-left"
                  >
                    <BookPlus className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Buat Buku Grimoire</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('daily_task');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-emerald-300 transition-colors text-left"
                  >
                    <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Tambah Target Harian</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('schedule');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-violet-300 transition-colors text-left"
                  >
                    <CalendarPlus className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Atur Jadwal Matkul</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('book');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-amber-300 transition-colors text-left"
                  >
                    <BookPlus className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Buat Buku Grimoire</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen(false);
                      onQuickAddAction('web_module');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-[#141926] hover:text-cyan-300 transition-colors text-left"
                  >
                    <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Tambah Web Modul</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
