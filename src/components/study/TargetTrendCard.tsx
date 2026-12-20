import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { TargetTrendPoint } from '../../types/study';

interface TargetTrendCardProps {
  targetTrend: TargetTrendPoint[];
  trendRange: 7 | 30;
  onChangeTrendRange: (days: 7 | 30) => void;
  className?: string;
}

export default function TargetTrendCard({
  targetTrend,
  trendRange,
  onChangeTrendRange,
  className,
}: TargetTrendCardProps) {
  return (
    <div
      className={cn(
        'obsidian-card p-5 flex flex-col justify-between gap-3',
        className
      )}
    >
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
          <AreaChart
            data={targetTrend}
            margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
          >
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
  );
}
