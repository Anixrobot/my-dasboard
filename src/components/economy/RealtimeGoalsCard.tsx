import React from 'react';
import {
  Target,
  Plus,
  Pencil,
  Trash2,
  CalendarClock,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatIDR, roundDecimals } from '../../utils/economyMath';
import type {
  EconomyCategory,
  EconomyComputedTotals,
  EconomyGoal,
  EconomyTransaction,
  GoalMetricSource,
  WalletBalancesMap,
} from '../../types/economy';

interface RealtimeGoalsCardProps {
  goals: EconomyGoal[];
  totals: EconomyComputedTotals;
  wallets: WalletBalancesMap;
  transactions: EconomyTransaction[];
  categories: EconomyCategory[];
  onOpenCreateGoal: () => void;
  onEditGoal: (goal: EconomyGoal) => void;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

const ACCENT_MAP: Record<
  EconomyGoal['accent_color'],
  { bar: string; badge: string; text: string }
> = {
  emerald: {
    bar: 'bg-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-300',
  },
  violet: {
    bar: 'bg-violet-400',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    text: 'text-violet-300',
  },
  cyan: {
    bar: 'bg-cyan-400',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    text: 'text-cyan-300',
  },
  amber: {
    bar: 'bg-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    text: 'text-amber-300',
  },
};

const SOURCE_LABELS: Record<GoalMetricSource, string> = {
  total_net_worth_idr: 'Master Net Worth (IDR)',
  bank_idr_balance: 'Saldo Bank IDR',
  gtps_total_black: 'Total GTPS BLACK',
  gtps_total_bgl: 'Total GTPS BGL',
  category_profit_idr: 'Profit Kategori',
};

function resolveCurrentGoalValue(
  goal: EconomyGoal,
  totals: EconomyComputedTotals,
  wallets: WalletBalancesMap,
  transactions: EconomyTransaction[]
): number {
  switch (goal.metric_source) {
    case 'total_net_worth_idr':
      return Math.max(0, totals.masterNetWorthIdr);
    case 'bank_idr_balance':
      return Math.max(0, wallets.BANK_IDR);
    case 'gtps_total_black':
      return Math.max(0, totals.gtpsTotalBlack);
    case 'gtps_total_bgl':
      return Math.max(0, totals.gtpsTotalBgl);
    case 'category_profit_idr': {
      if (!goal.category_id) return 0;
      const net = transactions.reduce((sum, tx) => {
        if (tx.category_id !== goal.category_id) return sum;
        if (tx.tx_type === 'INCOME' || tx.tx_type === 'VAULT_SELL') {
          return sum + tx.amount_idr;
        }
        if (tx.tx_type === 'EXPENSE' || tx.tx_type === 'VAULT_BUY') {
          return sum - tx.amount_idr;
        }
        return sum;
      }, 0);
      return Math.max(0, net);
    }
    default:
      return 0;
  }
}

function formatGoalValue(value: number, source: GoalMetricSource): string {
  switch (source) {
    case 'total_net_worth_idr':
    case 'bank_idr_balance':
    case 'category_profit_idr':
      return formatIDR(value);
    case 'gtps_total_black':
      return `${roundDecimals(value, 2).toFixed(2)} BLACK`;
    case 'gtps_total_bgl':
      return `${roundDecimals(value, 2).toFixed(2)} BGL`;
  }
}

export default function RealtimeGoalsCard({
  goals,
  totals,
  wallets,
  transactions,
  categories,
  onOpenCreateGoal,
  onEditGoal,
  onDeleteGoal,
}: RealtimeGoalsCardProps) {
  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-4 border border-[#262D3E]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-300">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Realtime Economic Goals
            </h3>
            <p className="text-xs text-slate-400">
              Progres terikat langsung ke saldo &amp; profit database
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreateGoal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#07090E] text-xs font-bold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah Target
        </button>
      </div>

      {/* Goals List */}
      <div className="space-y-3 max-h-[385px] overflow-y-auto pr-1 custom-scrollbar">
        {goals.length === 0 ? (
          <div className="py-10 px-4 rounded-xl bg-[#0B0E14] border border-dashed border-[#262D3E] text-center">
            <p className="text-sm text-slate-300 font-medium">
              Belum ada target ekonomi aktif
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Buat target seperti 1 BLACK Asset atau Rp 10 Juta Bank IDR dan
              pantau progresnya otomatis.
            </p>
          </div>
        ) : (
          goals.map((goal) => {
            const currentVal = resolveCurrentGoalValue(
              goal,
              totals,
              wallets,
              transactions
            );
            const rawPct =
              goal.target_value > 0 ? (currentVal / goal.target_value) * 100 : 0;
            const clampedPct = Math.min(100, Math.max(0, roundDecimals(rawPct, 1)));
            const isCompleted = rawPct >= 100;
            const palette = ACCENT_MAP[goal.accent_color] || ACCENT_MAP.emerald;
            const matchedCategory =
              goal.metric_source === 'category_profit_idr' && goal.category_id
                ? categories.find((c) => c.id === goal.category_id)
                : null;

            return (
              <div
                key={goal.id}
                className="rounded-xl bg-[#0B0E14] border border-[#1E2536] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white truncate">
                        {goal.title}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                          <Sparkles className="w-2.5 h-2.5" />
                          Tercapai
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-md border text-[10px] font-medium',
                          palette.badge
                        )}
                      >
                        {matchedCategory
                          ? `Kategori: ${matchedCategory.name}`
                          : SOURCE_LABELS[goal.metric_source]}
                      </span>
                      {goal.deadline && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                          <CalendarClock className="w-3 h-3 text-slate-500" />
                          {new Date(goal.deadline).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditGoal(goal)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#171C2B] transition-colors cursor-pointer"
                      title="Edit Target"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Hapus Target"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-[#171C2B] overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        palette.bar
                      )}
                      style={{ width: `${clampedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="text-slate-300">
                      {formatGoalValue(currentVal, goal.metric_source)}{' '}
                      <span className="text-slate-500">
                        / {formatGoalValue(goal.target_value, goal.metric_source)}
                      </span>
                    </span>
                    <span className={cn('font-bold', palette.text)}>
                      {clampedPct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
