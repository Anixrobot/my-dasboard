import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  Code2,
  Bot,
  BookMarked,
  CandlestickChart,
  Bug,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userDisplayName: string;
  userSubtitle: string;
  hasActiveGrimoire: boolean;
  onOpenActiveGrimoire: () => void;
  onOpenLiveChart: () => void;
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  userDisplayName,
  userSubtitle,
  hasActiveGrimoire,
  onOpenActiveGrimoire,
  onOpenLiveChart,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);

  const initials = userDisplayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'RF';

  const handleNavigate = (path: string) => {
    navigate(path);
    onCloseMobile();
  };

  const renderSidebarInner = (isMobileDrawer = false) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col justify-between h-full bg-[#090C13] border-r border-[#262D3E] select-none">
        {/* Top Brand Header + Navigation */}
        <div className="p-3.5 space-y-5">
          {/* Brand Row */}
          <div className={cn('flex items-center justify-between', isCompact && 'justify-center')}>
            <button
              type="button"
              onClick={() => handleNavigate('/main')}
              className={cn('flex items-center gap-3 text-left group', isCompact && 'justify-center')}
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-[#041410] font-extrabold text-sm tracking-tight shadow-glow-emerald shrink-0">
                AX
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <div className="text-sm font-extrabold tracking-tight text-white flex items-center gap-1.5">
                    <span>AEUX OS</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">Personal Command Center</div>
                </div>
              )}
            </button>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926]"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              !isCompact && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926] transition-colors"
                  title="Collapse Sidebar"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )
            )}
          </div>

          {isCompact && !isMobileDrawer && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-full flex items-center justify-center py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926] transition-colors"
              title="Expand Sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {/* WORKSPACES Group */}
          <div>
            {!isCompact && (
              <div className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                WORKSPACES
              </div>
            )}
            <nav className="space-y-1">
              {/* Main Workspace */}
              <button
                type="button"
                onClick={() => handleNavigate('/main')}
                title={isCompact ? 'Main Workspace' : undefined}
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isCompact && 'justify-center px-0',
                  location.pathname === '/main' || location.pathname === '/'
                    ? 'bg-gradient-to-r from-violet-500/20 via-emerald-500/10 to-transparent text-white border border-violet-500/40 shadow-[0_0_16px_rgba(124,58,237,0.16)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#141926] border border-transparent'
                )}
              >
                <LayoutDashboard
                  className={cn(
                    'w-4 h-4 shrink-0',
                    location.pathname === '/main' || location.pathname === '/'
                      ? 'text-violet-400'
                      : 'text-slate-400'
                  )}
                />
                {!isCompact && <span className="flex-1 text-left truncate">Main Workspace</span>}
                {!isCompact &&
                  (location.pathname === '/main' || location.pathname === '/') && (
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_#A78BFA]" />
                  )}
              </button>

              {/* Study Workspace */}
              <button
                type="button"
                onClick={() => handleNavigate('/study')}
                title={isCompact ? 'Study Workspace' : undefined}
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isCompact && 'justify-center px-0',
                  location.pathname === '/study'
                    ? 'bg-gradient-to-r from-emerald-500/15 via-violet-500/10 to-transparent text-white border border-emerald-500/35 shadow-[0_0_16px_rgba(16,185,129,0.12)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#141926] border border-transparent'
                )}
              >
                <BookOpen
                  className={cn(
                    'w-4 h-4 shrink-0',
                    location.pathname === '/study' ? 'text-emerald-400' : 'text-slate-400'
                  )}
                />
                {!isCompact && <span className="flex-1 text-left truncate">Study Workspace</span>}
                {!isCompact && location.pathname === '/study' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]" />
                )}
              </button>

              {/* Economy Workspace (ACTIVE Phase 2) */}
              <button
                type="button"
                onClick={() => handleNavigate('/economy')}
                title={isCompact ? 'Economy Workspace' : undefined}
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isCompact && 'justify-center px-0',
                  location.pathname === '/economy'
                    ? 'bg-gradient-to-r from-emerald-500/20 via-lime-400/10 to-transparent text-white border border-emerald-400/40 shadow-[0_0_16px_rgba(16,185,129,0.16)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#141926] border border-transparent'
                )}
              >
                <Briefcase
                  className={cn(
                    'w-4 h-4 shrink-0',
                    location.pathname === '/economy' ? 'text-emerald-400' : 'text-slate-400'
                  )}
                />
                {!isCompact && <span className="flex-1 text-left truncate">Economy Workspace</span>}
                {!isCompact && location.pathname === '/economy' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]" />
                )}
              </button>

              {/* Coding Workspace (On Progress) */}
              <button
                type="button"
                onClick={() => handleNavigate('/coding')}
                title={isCompact ? 'Coding Workspace (On Progress)' : undefined}
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-all',
                  isCompact && 'justify-center px-0',
                  location.pathname === '/coding'
                    ? 'bg-gradient-to-r from-cyan-500/15 via-indigo-500/10 to-transparent text-white border border-cyan-500/35'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#141926] border border-transparent'
                )}
              >
                <Code2
                  className={cn(
                    'w-4 h-4 shrink-0',
                    location.pathname === '/coding' ? 'text-cyan-400' : 'text-slate-400'
                  )}
                />
                {!isCompact && (
                  <>
                    <span className="flex-1 text-left truncate">Coding Workspace</span>
                    <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                      On Progress
                    </span>
                  </>
                )}
              </button>

              {/* AI Agent (Disabled Soon) */}
              <div
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-slate-500 opacity-60 cursor-not-allowed border border-transparent',
                  isCompact && 'justify-center px-0'
                )}
                title="AI Agent — Segera Hadir (Phase 4)"
                aria-disabled="true"
              >
                <Bot className="w-4 h-4 shrink-0 text-indigo-400/70" />
                {!isCompact && (
                  <>
                    <span className="flex-1 text-left truncate">AI Agent</span>
                    <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
                      Soon
                    </span>
                  </>
                )}
              </div>
            </nav>
          </div>

          {/* QUICK ACCESS Group */}
          <div>
            {!isCompact && (
              <div className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                QUICK ACCESS
              </div>
            )}
            <div className="space-y-1">
              {/* Active Grimoire */}
              <button
                type="button"
                onClick={() => {
                  onOpenActiveGrimoire();
                  onCloseMobile();
                }}
                title={
                  hasActiveGrimoire
                    ? 'Buka Active Grimoire di Book & Quill GUI'
                    : 'Buat atau pilih buku di Grimoire Bookshelf'
                }
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-amber-200/90 hover:text-amber-200 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/25 transition-all',
                  isCompact && 'justify-center px-0'
                )}
              >
                <BookMarked className="w-4 h-4 shrink-0 text-amber-400" />
                {!isCompact && <span className="flex-1 text-left truncate">Active Grimoire</span>}
              </button>

              {/* Enabled: Live BGL/BLACK Chart */}
              <button
                type="button"
                onClick={() => {
                  onOpenLiveChart();
                  onCloseMobile();
                }}
                title="Buka Live BGL/BLACK Trading Chart di Economy Workspace"
                className={cn(
                  'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-emerald-200/90 hover:text-emerald-200 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/25 transition-all',
                  isCompact && 'justify-center px-0'
                )}
              >
                <CandlestickChart className="w-4 h-4 shrink-0 text-emerald-400" />
                {!isCompact && (
                  <span className="flex-1 text-left truncate">Live BGL/BLACK Chart</span>
                )}
              </button>

              {/* Disabled: Bug Graveyard */}
              <div
                className="relative"
                onMouseEnter={() => setHoveredTooltip('bug')}
                onMouseLeave={() => setHoveredTooltip(null)}
              >
                <button
                  type="button"
                  disabled
                  title="Tersedia di Coding Phase 2/3"
                  className={cn(
                    'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-500 opacity-55 cursor-not-allowed',
                    isCompact && 'justify-center px-0'
                  )}
                >
                  <Bug className="w-4 h-4 shrink-0" />
                  {!isCompact && <span className="flex-1 text-left truncate">Bug Graveyard</span>}
                </button>
                {hoveredTooltip === 'bug' && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#0B0E16] border border-[#262D3E] text-[11px] text-cyan-300 shadow-obsidian pointer-events-none">
                    Tersedia di Coding Phase 2/3
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom User Profile Card */}
        <div className="p-3 border-t border-[#1E2536]">
          <div
            className={cn(
              'p-2.5 rounded-2xl bg-[#0F131C] border border-[#262D3E] flex items-center gap-2.5',
              isCompact && 'flex-col p-2'
            )}
          >
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-xs font-extrabold text-[#041410]">
                {initials}
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0F131C] absolute bottom-0 right-0 shadow-[0_0_6px_#10B981]" />
            </div>

            {!isCompact && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{userDisplayName}</div>
                <div className="text-[10px] text-emerald-400 font-medium truncate">
                  Online • Informatics
                </div>
                <div className="text-[9px] text-slate-500 truncate">{userSubtitle}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={cn(
          'hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-300 z-40',
          collapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        {renderSidebarInner(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative w-[248px] max-w-[82vw] h-full z-10">
            {renderSidebarInner(true)}
          </div>
        </div>
      )}
    </>
  );
}
