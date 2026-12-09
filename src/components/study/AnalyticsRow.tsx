import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
} from 'recharts';
import { Activity, BarChart3, TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import type {
  HeatmapCell,
  SubjectHoursPoint,
  TargetTrendPoint,
} from '../../types/study';

interface AnalyticsRowProps {
  heatmapCells: HeatmapCell[];
  subjectHours: SubjectHoursPoint[];
  targetTrend: TargetTrendPoint[];
  subjectRange: 7 | 30;
  onChangeSubjectRange: (days: 7 | 30) => void;
  trendRange: 7 | 30;
  onChangeTrendRange: (days: 7 | 30) => void;
}

const HEATMAP_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#0B0E16] border-[#1E2536]',
  1: 'bg-indigo-950/80 border-indigo-700/50',
  2: 'bg-indigo-700/80 border-indigo-400/50',
  3: 'bg-violet-600 border-violet-300/60 shadow-[0_0_8px_rgba(124,58,237,0.4)]',
  4: 'bg-[#A78BFA] border-violet-200 shadow-[0_0_12px_rgba(167,139,250,0.65)]',
};

export default function AnalyticsRow({
  heatmapCells,
  subjectHours,
  targetTrend,
  subjectRange,
  onChangeSubjectRange,
  trendRange,
  onChangeTrendRange,
}: AnalyticsRowProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* 1. Activity Heatmap (5 Columns) */}
      <div className="lg:col-span-5 obsidian-card p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-violet-400" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Activity Heatmap
              </h3>
              <p className="text-[11px] text-slate-400">
                Intensitas belajar 12 minggu terakhir
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span>Low</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={cn('w-2.5 h-2.5 rounded-[4px] border', HEATMAP_COLORS[lvl])}
              />
            ))}
            <span>Peak</span>
          </div>
        </div>

        {/* 12-week x 7-day Matrix (Mon-Sun vertical rows, weeks horizontal) */}
        <div className="flex items-stretch gap-2.5 overflow-x-auto py-1">
          <div className="grid grid-rows-7 gap-1.5 text-[9px] font-mono text-slate-500 py-0.5 shrink-0">
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
            <span>Min</span>
          </div>

          <div className="grid grid-flow-col grid-rows-7 gap-1.5 flex-1 min-w-[260px]">
            {heatmapCells.map((cell) => (
              <div
                key={cell.date}
                onMouseEnter={() => setHoveredCell(cell)}
                onMouseLeave={() => setHoveredCell(null)}
                className={cn(
                  'aspect-square min-w-[14px] rounded-[5px] border transition-transform hover:scale-110 cursor-pointer',
                  HEATMAP_COLORS[cell.level]
                )}
                title={`${cell.label} (${cell.date}): ${cell.minutes} menit • ${cell.tasksCompleted} tugas selesai`}
              />
            ))}
          </div>
        </div>

        {/* Interactive Hover Readout Strip */}
        <div className="px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] flex items-center justify-between text-[11px] min-h-[34px]">
          {hoveredCell ? (
            <>
              <span className="font-mono font-semibold text-violet-300">
                {hoveredCell.label} ({hoveredCell.date})
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                <strong className="text-cyan-300">{hoveredCell.minutes} mnt</strong> •{' '}
                <strong className="text-emerald-300">{hoveredCell.tasksCompleted} tugas</strong>
              </span>
            </>
          ) : (
            <span className="text-slate-500">
              Arahkan kursor ke kotak tanggal untuk melihat detail menit &amp; tugas.
            </span>
          )}
        </div>
      </div>

      {/* 2. Jam per Mata Kuliah (4 Columns) */}
      <div className="lg:col-span-4 obsidian-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Jam per Mata Kuliah
              </h3>
              <p className="text-[11px] text-slate-400">Akumulasi jam fokus</p>
            </div>
          </div>

          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-lg p-0.5">
            {([7, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeSubjectRange(d)}
                className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all',
                  subjectRange === d
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>

        <div className="h-[205px] w-full">
          {subjectHours.length === 0 ? (
            <div className="h-full rounded-xl bg-[#0B0E16] border border-dashed border-[#1E2536] flex items-center justify-center text-xs text-slate-500 px-4 text-center">
              Belum ada sesi Focus Timer tercatat dalam {subjectRange} hari terakhir.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectHours} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2536" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={{ stroke: '#1E2536' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  unit="j"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    backgroundColor: '#0B0E16',
                    borderColor: '#262D3E',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                  formatter={(value, _name, item) => [
                    `${value ?? 0} Jam (${(item?.payload as SubjectHoursPoint)?.minutes ?? 0} mnt)`,
                    (item?.payload as SubjectHoursPoint)?.subject ?? 'Mata Kuliah',
                  ]}
                />
                <Bar dataKey="hours" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  {subjectHours.map((entry) => (
                    <Cell key={entry.subject} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 3. Target Trend (3 Columns) */}
      <div className="lg:col-span-3 obsidian-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 truncate">
                Target Trend
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                Planned vs Completed
              </p>
            </div>
          </div>

          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-lg p-0.5 shrink-0">
            {([7, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeTrendRange(d)}
                className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all',
                  trendRange === d
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>

        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={targetTrend} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="trendCyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2536" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={{ stroke: '#1E2536' }}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B0E16',
                  borderColor: '#262D3E',
                  borderRadius: '10px',
                  fontSize: '11px',
                }}
              />
              {/* Planned Tasks: dashed violet */}
              <Line
                type="monotone"
                dataKey="planned"
                name="Planned"
                stroke="#A78BFA"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
              {/* Completed Tasks: solid electric cyan area */}
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#06B6D4"
                strokeWidth={2.5}
                fill="url(#trendCyanGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[#1E2536]">
          <span className="flex items-center gap-1.5 text-cyan-300 font-semibold">
            <span className="w-3 h-0.5 bg-cyan-400 rounded-full" />
            <span>Completed</span>
          </span>
          <span className="flex items-center gap-1.5 text-violet-300 font-semibold">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-violet-400" />
            <span>Planned</span>
          </span>
        </div>
      </div>
    </section>
  );
}
