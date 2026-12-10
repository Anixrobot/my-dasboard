import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatCompactIDR, formatIDR } from '../../utils/economyMath';
import type {
  EconomyComputedTotals,
  EconomyNetWorthSnapshot,
  NetWorthRange,
} from '../../types/economy';

interface NetWorthGrowthChartProps {
  snapshots: EconomyNetWorthSnapshot[];
  range: NetWorthRange;
  onChangeRange: (r: NetWorthRange) => void;
  currentLiveTotals?: EconomyComputedTotals;
}

const RANGES: NetWorthRange[] = ['1D', '1W', '1M', 'ALL'];

export default function NetWorthGrowthChart({
  snapshots,
  range,
  onChangeRange,
  currentLiveTotals,
}: NetWorthGrowthChartProps) {
  const chartData = useMemo(() => {
    const pts = snapshots.map((s) => {
      const d = new Date(s.recorded_at);
      const label =
        range === '1D'
          ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
          : `${d.getDate()}/${d.getMonth() + 1}`;
      return {
        label,
        total: Number(s.total_net_worth_idr) || 0,
        gtpsTotal: (Number(s.gtps_liquid_idr) || 0) + (Number(s.gtps_vault_idr) || 0),
        bankIdr: Number(s.bank_idr) || 0,
      };
    });

    if (currentLiveTotals) {
      const liveTotal = currentLiveTotals.masterNetWorthIdr;
      const liveGtps =
        currentLiveTotals.gtpsLiquidIdr + currentLiveTotals.gtpsVaultIdr;
      const liveBank = currentLiveTotals.bankIdr;
      const last = pts[pts.length - 1];
      const differs =
        !last ||
        last.total !== liveTotal ||
        last.gtpsTotal !== liveGtps ||
        last.bankIdr !== liveBank;
      if (differs && (liveTotal > 0 || pts.length > 0)) {
        pts.push({
          label: 'Live',
          total: liveTotal,
          gtpsTotal: liveGtps,
          bankIdr: liveBank,
        });
      }
    }

    return pts;
  }, [snapshots, range, currentLiveTotals]);

  const peakIdr = useMemo(() => {
    if (chartData.length === 0) return 0;
    return Math.max(...chartData.map((d) => d.total));
  }, [chartData]);

  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-4 h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Net Worth &amp; Asset Growth (3-Line)
            </h3>
            <p className="text-[11px] text-slate-400">
              Total Net Worth vs Total GTPS Assets vs Bank IDR
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#0B0E16] border border-emerald-500/35 text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
            PEAK: {formatIDR(peakIdr)}
          </span>

          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-xl p-0.5">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRange(r)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all',
                  range === r
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-[220px] w-full">
        {chartData.length === 0 ? (
          <div className="h-full rounded-xl bg-[#0B0E16] border border-dashed border-[#1E2536] flex items-center justify-center text-xs text-slate-500 px-4 text-center">
            Belum ada snapshot pertumbuhan Net Worth. Catat saldo, harga pasar, atau muat sample data.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="nwMintGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34D399" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#34D399" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2536" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={{ stroke: '#1E2536' }}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatCompactIDR(Number(v)).replace('Rp ', '')}
                width={52}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B0E16',
                  borderColor: '#262D3E',
                  borderRadius: '12px',
                  fontSize: '11px',
                }}
                formatter={(val, name) => [formatIDR(Number(val ?? 0)), String(name)]}
              />
              <Area
                type="monotone"
                dataKey="total"
                name="Total Net Worth"
                stroke="#34D399"
                strokeWidth={2.5}
                fill="url(#nwMintGrad)"
                dot={chartData.length <= 2 ? { r: 4, fill: '#34D399' } : false}
              />
              <Line
                type="monotone"
                dataKey="gtpsTotal"
                name="Total GTPS Assets"
                stroke="#A78BFA"
                strokeWidth={2}
                dot={chartData.length <= 2 ? { r: 3.5, fill: '#A78BFA' } : false}
              />
              <Line
                type="monotone"
                dataKey="bankIdr"
                name="Bank IDR"
                stroke="#06B6D4"
                strokeWidth={2}
                dot={chartData.length <= 2 ? { r: 3.5, fill: '#06B6D4' } : false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend */}
      <div className="pt-2 border-t border-[#1E2536] flex flex-wrap items-center gap-4 text-[11px]">
        <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
          <span className="w-3 h-0.5 bg-[#34D399] rounded-full" />
          <span>Total Net Worth</span>
        </span>
        <span className="flex items-center gap-1.5 text-violet-300 font-semibold">
          <span className="w-3 h-0.5 bg-[#A78BFA] rounded-full" />
          <span>Total GTPS Assets (Liquid + Vault)</span>
        </span>
        <span className="flex items-center gap-1.5 text-cyan-300 font-semibold">
          <span className="w-3 h-0.5 bg-[#06B6D4] rounded-full" />
          <span>Bank IDR</span>
        </span>
      </div>
    </div>
  );
}
