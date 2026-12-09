import React from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Clock, Flame, Target, Library, TrendingUp, TrendingDown } from 'lucide-react';
import type { StudyKpiSummary, WeeklyProgressSummary } from '../../types/study';

interface KpiStripProps {
  kpi: StudyKpiSummary;
  weeklyProgress: WeeklyProgressSummary;
  booksCount: number;
  webModulesCount: number;
  onJumpToBookshelf?: () => void;
  onJumpToWebModules?: () => void;
}

export default function KpiStrip({
  kpi,
  weeklyProgress,
  booksCount,
  webModulesCount,
  onJumpToBookshelf,
  onJumpToWebModules,
}: KpiStripProps) {
  const deltaPositive = weeklyProgress.deltaPercentage >= 0;

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Card 1: Total Jam & Sesi Belajar */}
      <div className="obsidian-card p-5 flex items-center justify-between gap-4 relative overflow-hidden">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">Total Jam &amp; Sesi Belajar</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono tabular-nums text-white tracking-tight">
              {kpi.totalHours.toFixed(1)}
            </span>
            <span className="text-sm font-bold text-emerald-400">Jam</span>
          </div>

          <p className="text-xs text-slate-400 tabular-nums">
            {kpi.monthlySessionsCount} Sesi tercatat bulan ini
          </p>

          <div className="pt-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold tabular-nums">
              <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>Streak: {kpi.streakDays} Hari</span>
            </span>
          </div>
        </div>

        {/* Mini Emerald Sparkline */}
        <div className="w-28 h-20 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={kpi.sparkline}>
              <defs>
                <linearGradient id="kpiEmeraldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Tooltip
                cursor={{ stroke: '#262D3E', strokeWidth: 1 }}
                contentStyle={{
                  backgroundColor: '#0B0E16',
                  borderColor: '#262D3E',
                  borderRadius: '10px',
                  fontSize: '11px',
                  padding: '4px 8px',
                }}
                labelStyle={{ color: '#94A3B8' }}
                formatter={(val) => [`${val ?? 0} mnt`, 'Fokus']}
              />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#kpiEmeraldGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Card 2: Progress Target Mingguan */}
      <div className="obsidian-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Target className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              <span className="truncate">Progress Target Mingguan</span>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-white tracking-tight">
                {weeklyProgress.percentage}%
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tabular-nums border ${
                  deltaPositive
                    ? 'bg-violet-500/15 text-violet-300 border-violet-500/35'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                }`}
              >
                {deltaPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>
                  {deltaPositive ? '+' : ''}
                  {weeklyProgress.deltaPercentage}% vs minggu lalu
                </span>
              </span>
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              {weeklyProgress.completedTasks} dari {weeklyProgress.totalTasks} target selesai
            </p>
          </div>
        </div>

        {/* 4-Segment Multi-Color Neon Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {[
            { threshold: 25, cls: 'from-violet-600 to-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.45)]' },
            { threshold: 50, cls: 'from-indigo-500 to-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.45)]' },
            { threshold: 75, cls: 'from-cyan-500 to-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.45)]' },
            { threshold: 95, cls: 'from-emerald-500 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.45)]' },
          ].map((seg, idx) => {
            const pct = weeklyProgress.percentage;
            const prevThresh = idx * 25;
            const segFill = Math.max(0, Math.min(100, ((pct - prevThresh) / 25) * 100));
            return (
              <div
                key={seg.threshold}
                className="h-2 rounded-full bg-[#0B0E16] border border-[#1E2536] overflow-hidden"
              >
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${seg.cls}`}
                  style={{ width: `${segFill}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 3: Koleksi Grimoire & Web Modul */}
      <div className="obsidian-card p-5 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Library className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">Koleksi Grimoire &amp; Web Modul</span>
          </div>

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-extrabold font-mono tabular-nums text-white tracking-tight">
              {booksCount} <span className="text-lg font-bold text-slate-200 font-sans">Buku</span>
            </span>
            <span className="text-xl text-slate-600 font-mono">/</span>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-cyan-400 tracking-tight">
              {webModulesCount}{' '}
              <span className="text-lg font-bold text-cyan-300 font-sans">Web Modul</span>
            </span>
          </div>

          <p className="text-xs text-slate-400">
            PDF, Word &amp; HTML Interaktif siap baca
          </p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onJumpToBookshelf}
            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-semibold text-amber-300 transition-colors"
          >
            Grimoire Shelf
          </button>
          <button
            type="button"
            onClick={onJumpToWebModules}
            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 transition-colors"
          >
            Web Modules
          </button>
        </div>
      </div>
    </section>
  );
}
