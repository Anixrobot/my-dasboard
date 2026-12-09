import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar, { type QuickAddAction } from './TopBar';
import CommandPalette from './CommandPalette';
import type { GrimoireBook, StudyDailyTask, StudyWebModule, StudyWeeklyGoal } from '../../types/study';

interface AppShellProps {
  children: React.ReactNode;
  userDisplayName: string;
  userEmail: string;
  streakDays: number;
  incompleteTodayTasks: StudyDailyTask[];
  upcomingDeadlines: StudyWeeklyGoal[];
  books: GrimoireBook[];
  webModules: StudyWebModule[];
  todayTasks: StudyDailyTask[];
  onOpenBook: (book: GrimoireBook) => void;
  onOpenActiveGrimoire: () => void;
  onOpenWebModule: (mod: StudyWebModule) => void;
  onQuickAddAction: (action: QuickAddAction) => void;
  onToggleTask: (task: StudyDailyTask) => void;
  onJumpToStudySection?: () => void;
  onSignOut: () => void;
}

export default function AppShell({
  children,
  userDisplayName,
  userEmail,
  streakDays,
  incompleteTodayTasks,
  upcomingDeadlines,
  books,
  webModules,
  todayTasks,
  onOpenBook,
  onOpenActiveGrimoire,
  onOpenWebModule,
  onQuickAddAction,
  onToggleTask,
  onJumpToStudySection,
  onSignOut,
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

  const ambientGlow = (() => {
    if (location.pathname === '/economy') {
      return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.08),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(167,139,250,0.07),_transparent_55%)]';
    }
    if (location.pathname === '/coding') {
      return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(6,182,212,0.09),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.07),_transparent_55%)]';
    }
    return 'bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.09),_transparent_50%),radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.07),_transparent_45%),radial-gradient(ellipse_at_bottom_center,_rgba(6,182,212,0.06),_transparent_50%)]';
  })();

  return (
    <div className="min-h-screen w-full bg-[#07090E] text-[#F1F5F9] flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userDisplayName={userDisplayName}
        userEmail={userEmail}
        hasActiveGrimoire={books.length > 0}
        onOpenActiveGrimoire={onOpenActiveGrimoire}
        onSignOut={onSignOut}
      />

      <div className={`flex-1 min-w-0 flex flex-col min-h-screen relative ${ambientGlow}`}>
        <TopBar
          streakDays={streakDays}
          incompleteTodayTasks={incompleteTodayTasks}
          upcomingDeadlines={upcomingDeadlines}
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onQuickAddAction={onQuickAddAction}
          onJumpToStudySection={onJumpToStudySection}
        />

        <main className="flex-1 w-full px-4 sm:px-6 py-5 sm:py-6">{children}</main>
      </div>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        books={books}
        webModules={webModules}
        todayTasks={todayTasks}
        onOpenBook={onOpenBook}
        onOpenWebModule={onOpenWebModule}
        onQuickAddAction={onQuickAddAction}
        onToggleTask={onToggleTask}
      />
    </div>
  );
}
