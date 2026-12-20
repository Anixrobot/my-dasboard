import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar, { type QuickAddAction } from './TopBar';
import CommandPalette from './CommandPalette';
import type { GrimoireBook, StudyDailyTask, StudyWebModule, StudyWeeklyGoal } from '../../types/study';
import type { EconomyCategory, EconomyVaultItem } from '../../types/economy';

interface AppShellProps {
  children: React.ReactNode;
  userDisplayName: string;
  userSubtitle: string;
  streakDays: number;
  liveBglRateIdr?: number;
  incompleteTodayTasks: StudyDailyTask[];
  upcomingDeadlines: StudyWeeklyGoal[];
  books: GrimoireBook[];
  webModules: StudyWebModule[];
  todayTasks: StudyDailyTask[];
  mainBooks?: GrimoireBook[];
  mainTodayTasks?: StudyDailyTask[];
  mainIncompleteTodayTasks?: StudyDailyTask[];
  mainUpcomingDeadlines?: StudyWeeklyGoal[];
  vaultItems?: EconomyVaultItem[];
  economyCategories?: EconomyCategory[];
  onOpenBook: (book: GrimoireBook) => void;
  onOpenMainBook?: (book: GrimoireBook) => void;
  onOpenActiveGrimoire: () => void;
  onOpenActiveMainGrimoire?: () => void;
  onOpenLiveChart: () => void;
  onOpenWebModule: (mod: StudyWebModule) => void;
  onQuickAddAction: (action: QuickAddAction) => void;
  onToggleTask: (task: StudyDailyTask) => void;
  onToggleMainTask?: (task: StudyDailyTask) => void;
  onJumpToMainSection?: () => void;
  onJumpToStudySection?: () => void;
  onJumpToEconomySection?: (section: 'chart' | 'vault' | 'cashout') => void;
}

export default function AppShell({
  children,
  userDisplayName,
  userSubtitle,
  streakDays,
  liveBglRateIdr = 0,
  incompleteTodayTasks,
  upcomingDeadlines,
  books,
  webModules,
  todayTasks,
  mainBooks = [],
  mainTodayTasks = [],
  mainIncompleteTodayTasks = [],
  mainUpcomingDeadlines = [],
  vaultItems = [],
  economyCategories = [],
  onOpenBook,
  onOpenMainBook,
  onOpenActiveGrimoire,
  onOpenActiveMainGrimoire,
  onOpenLiveChart,
  onOpenWebModule,
  onQuickAddAction,
  onToggleTask,
  onToggleMainTask,
  onJumpToMainSection,
  onJumpToStudySection,
  onJumpToEconomySection,
}: AppShellProps) {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isMainRoute = location.pathname === '/main' || location.pathname === '/';

  const ambientGlow = (() => {
    if (isMainRoute) {
      return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.10),_transparent_50%),radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.08),_transparent_45%),radial-gradient(ellipse_at_bottom_center,_rgba(245,158,11,0.06),_transparent_50%)]';
    }
    if (location.pathname === '/economy') {
      return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.09),_transparent_50%),radial-gradient(ellipse_at_top_left,_rgba(190,242,100,0.06),_transparent_45%),radial-gradient(ellipse_at_bottom_center,_rgba(124,58,237,0.07),_transparent_50%)]';
    }
    if (location.pathname === '/coding') {
      return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(6,182,212,0.09),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.07),_transparent_55%)]';
    }
    return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.09),_transparent_50%),radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.07),_transparent_45%),radial-gradient(ellipse_at_bottom_center,_rgba(6,182,212,0.06),_transparent_50%)]';
  })();

  const mainDoneCount = mainTodayTasks.filter((t) => t.is_completed).length;

  return (
    <div className="min-h-screen w-full bg-[#07090E] text-[#F1F5F9] flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userDisplayName={userDisplayName}
        userSubtitle={userSubtitle}
        hasActiveGrimoire={isMainRoute ? mainBooks.length > 0 : books.length > 0}
        onOpenActiveGrimoire={
          isMainRoute
            ? onOpenActiveMainGrimoire || onOpenActiveGrimoire
            : onOpenActiveGrimoire
        }
        onOpenLiveChart={onOpenLiveChart}
      />

      <div className={`flex-1 min-w-0 flex flex-col min-h-screen relative ${ambientGlow}`}>
        <TopBar
          streakDays={streakDays}
          liveBglRateIdr={liveBglRateIdr}
          mainTodayTasksCount={{ done: mainDoneCount, total: mainTodayTasks.length }}
          incompleteTodayTasks={
            isMainRoute ? mainIncompleteTodayTasks : incompleteTodayTasks
          }
          upcomingDeadlines={isMainRoute ? mainUpcomingDeadlines : upcomingDeadlines}
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onQuickAddAction={onQuickAddAction}
          onJumpToMainSection={onJumpToMainSection}
          onJumpToStudySection={onJumpToStudySection}
          onJumpToEconomyChart={onOpenLiveChart}
        />

        <main className="flex-1 w-full px-4 sm:px-6 py-5 sm:py-6">{children}</main>
      </div>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        books={books}
        webModules={webModules}
        todayTasks={todayTasks}
        mainBooks={mainBooks}
        mainTodayTasks={mainTodayTasks}
        vaultItems={vaultItems}
        economyCategories={economyCategories}
        onOpenBook={onOpenBook}
        onOpenMainBook={onOpenMainBook}
        onOpenWebModule={onOpenWebModule}
        onQuickAddAction={onQuickAddAction}
        onToggleTask={onToggleTask}
        onToggleMainTask={onToggleMainTask}
        onJumpToEconomySection={onJumpToEconomySection}
      />
    </div>
  );
}
