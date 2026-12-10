import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { PieChart as PieIcon, Tags } from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatIDR } from '../../utils/economyMath';
import type {
  EconomyCategory,
  EconomyTransaction,
  ProfitPeriod,
} from '../../types/economy';

interface ProfitBreakdownCardProps {
  transactions: EconomyTransaction[];
  categories: EconomyCategory[];
  onOpenCategoryManager: () => void;
}

const PERIODS: ProfitPeriod[] = ['7D', '30D', 'ALL'];

export default function ProfitBreakdownCard({
  transactions,
  categories,
  onOpenCategoryManager,
}: ProfitBreakdownCardProps) {
  const [period, setPeriod] = useState<ProfitPeriod>('30D');

  const scopedTransactions = useMemo(() => {
    if (period === 'ALL') return transactions;
    const days = period === '7D' ? 7 : 30;
    const cutoff = Date.now() - days * 86400000;
    return transactions.filter(
      (tx) => new Date(tx.created_at).getTime() >= cutoff
    );
  }, [transactions, period]);

  const { totalIncome, totalExpense, netProfit, donutData } = useMemo(() => {
    // Strictly exclude internal transfers (CONVERT & CASHOUT) from Profit!
    let inc = 0;
    let exp = 0;

    const catById = new Map<string, EconomyCategory>();
    const catByName = new Map<string, EconomyCategory>();
    for (const c of categories) {
      catById.set(c.id, c);
      catByName.set(c.name, c);
    }

    const breakdownMap = new Map<
      string,
      { name: string; value: number; color: string; type: 'INCOME' | 'EXPENSE' }
    >();

    for (const tx of scopedTransactions) {
      if (tx.tx_type === 'CONVERT' || tx.tx_type === 'CASHOUT') continue;

      const resolvedCat =
        (tx.category_id && catById.get(tx.category_id)) ||
        (tx.category_name && catByName.get(tx.category_name)) ||
        null;

      if (tx.tx_type === 'INCOME' || tx.tx_type === 'VAULT_SELL') {
        const amt = Number(tx.amount_idr) || 0;
        inc += amt;
        const catName =
          resolvedCat?.name ||
          tx.category_name ||
          (tx.tx_type === 'VAULT_SELL' ? 'Vault Auto-Sell' : 'Pemasukan');
        const col =
          resolvedCat?.color ||
          (tx.tx_type === 'VAULT_SELL' ? '#A78BFA' : '#10B981');
        const existing = breakdownMap.get(catName);
        if (existing) existing.value += amt;
        else breakdownMap.set(catName, { name: catName, value: amt, color: col, type: 'INCOME' });
      } else if (tx.tx_type === 'EXPENSE' || tx.tx_type === 'VAULT_BUY') {
        const amt = Number(tx.amount_idr) || 0;
        exp += amt;
        const catName = resolvedCat?.name || tx.category_name || 'Pengeluaran';
        const col = resolvedCat?.color || '#FB7185';
        const existing = breakdownMap.get(catName);
        if (existing) existing.value += amt;
        else breakdownMap.set(catName, { name: catName, value: amt, color: col, type: 'EXPENSE' });
      }
    }

    const sorted = Array.from(breakdownMap.values())
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    return {
      totalIncome: inc,
      totalExpense: exp,
      netProfit: inc - exp,
      donutData: sorted,
    };
  }, [scopedTransactions, categories]);

  const totalVolume = totalIncome + totalExpense;
  const incomePct = totalVolume > 0 ? Math.round((totalIncome / totalVolume) * 100) : 50;
  const expensePct = totalVolume > 0 ? 100 - incomePct : 50;

  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-4 h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-violet-400" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Profit &amp; Cashflow
            </h3>
            <div
              className={cn(
                'text-sm font-mono font-extrabold tabular-nums',
                netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              Net: {formatIDR(netProfit, true)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-lg p-0.5">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all',
                  period === p
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCategoryManager}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B0E16] hover:bg-[#141926] border border-[#262D3E] text-[11px] font-semibold text-slate-200 transition-colors"
          >
            <Tags className="w-3 h-3 text-violet-400" />
            <span>+ Kelola Kategori</span>
          </button>
        </div>
      </div>

      {/* Income vs Expense Volume Bar */}
      <div className="p-3 rounded-xl bg-[#0B0E16] border border-[#1E2536] space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-emerald-400 font-bold">
            Masuk: {formatIDR(totalIncome)}
          </span>
          <span className="text-rose-400 font-bold">
            Keluar: {formatIDR(totalExpense)}
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#141926] overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-500"
            style={{ width: `${incomePct}%` }}
          />
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-500"
            style={{ width: `${expensePct}%` }}
          />
        </div>
      </div>

      {/* Glowing Donut Chart + Interactive Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
        <div className="sm:col-span-5 h-[155px]">
          {donutData.length === 0 ? (
            <div className="h-full rounded-xl bg-[#0B0E16] border border-dashed border-[#1E2536] flex items-center justify-center text-[11px] text-slate-500 text-center px-2">
              Belum ada mutasi profit
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={66}
                  paddingAngle={3}
                  stroke="#07090E"
                  strokeWidth={2}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0E16',
                    borderColor: '#262D3E',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                  formatter={(val) => formatIDR(Number(val ?? 0))}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="sm:col-span-7 space-y-1.5 max-h-[155px] overflow-y-auto pr-1">
          {donutData.map((item) => {
            const pct =
              totalVolume > 0 ? Math.round((item.value / totalVolume) * 100) : 0;
            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0B0E16] border border-[#1E2536] text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-slate-200 font-medium">
                    {item.name}
                  </span>
                </div>
                <div className="shrink-0 font-mono text-[11px] text-slate-300 tabular-nums">
                  {pct}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
