import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  TrendingUp,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import {
  formatBglToReadableLocks,
  formatIDR,
} from '../../utils/economyMath';
import type { EconomyComputedTotals } from '../../types/economy';

interface MasterNetWorthHeroProps {
  totals: EconomyComputedTotals;
  bglRateIdr: number;
  onOpenIncome: () => void;
  onOpenExpense: () => void;
  onFocusCashOut: () => void;
}

export default function MasterNetWorthHero({
  totals,
  bglRateIdr,
  onOpenIncome,
  onOpenExpense,
  onFocusCashOut,
}: MasterNetWorthHeroProps) {
  const isPositive24h = totals.change24hPct >= 0;
  const totalBglEquivalent =
    bglRateIdr > 0 ? totals.masterNetWorthIdr / bglRateIdr : totals.gtpsTotalBgl;

  return (
    <div
      className="rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden shadow-[0_18px_42px_-14px_rgba(110,231,183,0.35)] border border-emerald-200/60"
      style={{
        background:
          'linear-gradient(135deg, #6EE7B7 0%, #86EFAC 50%, #BEF264 100%)',
      }}
    >
      {/* Subtle decorative radial sheen */}
      <div className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full bg-white/30 blur-2xl" />

      {/* Top Row: Label & 24h Change Pill */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#07090E]/80">
          <Wallet className="w-3.5 h-3.5 text-[#07090E]" />
          <span>TOTAL KESELURUHAN ASET (MASTER NET WORTH)</span>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold tabular-nums ${
            isPositive24h
              ? 'bg-[#07090E]/12 text-[#064E3B] border border-[#064E3B]/20'
              : 'bg-rose-950/15 text-rose-950 border border-rose-900/25'
          }`}
        >
          {isPositive24h ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          <span>
            {isPositive24h ? '+' : ''}
            {totals.change24hPct}% (24h)
          </span>
        </span>
      </div>

      {/* Main Balance */}
      <div className="relative z-10">
        <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[#07090E] tracking-tight leading-none">
          {formatIDR(totals.masterNetWorthIdr)}
        </div>
        <div className="text-xs font-mono font-bold text-[#07090E]/75 mt-1.5">
          ≈ {formatBglToReadableLocks(totalBglEquivalent)}
        </div>
      </div>

      {/* 3 Breakdown Pills */}
      <div className="relative z-10 grid grid-cols-3 gap-2">
        <div className="px-2.5 py-2 rounded-xl bg-[#07090E]/10 border border-[#07090E]/15 backdrop-blur-sm">
          <div className="text-[10px] font-bold uppercase text-[#07090E]/70">
            GTPS Liquid
          </div>
          <div className="text-xs font-mono font-extrabold text-[#07090E] truncate tabular-nums mt-0.5">
            {formatIDR(totals.gtpsLiquidIdr)}
          </div>
        </div>

        <div className="px-2.5 py-2 rounded-xl bg-[#07090E]/10 border border-[#07090E]/15 backdrop-blur-sm">
          <div className="text-[10px] font-bold uppercase text-[#07090E]/70">
            Vault Items
          </div>
          <div className="text-xs font-mono font-extrabold text-[#07090E] truncate tabular-nums mt-0.5">
            {formatIDR(totals.gtpsVaultIdr)}
          </div>
        </div>

        <div className="px-2.5 py-2 rounded-xl bg-[#07090E]/10 border border-[#07090E]/15 backdrop-blur-sm">
          <div className="text-[10px] font-bold uppercase text-[#07090E]/70">
            Bank IDR
          </div>
          <div className="text-xs font-mono font-extrabold text-[#07090E] truncate tabular-nums mt-0.5">
            {formatIDR(totals.bankIdr)}
          </div>
        </div>
      </div>

      {/* Bottom 3 Action Buttons */}
      <div className="relative z-10 flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onOpenIncome}
          className="flex-1 min-w-[115px] py-2 px-3 rounded-xl bg-[#07090E]/12 hover:bg-[#07090E]/20 border border-[#07090E]/20 text-[#07090E] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95"
        >
          <ArrowDownLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>+ Uang Masuk</span>
        </button>

        <button
          type="button"
          onClick={onOpenExpense}
          className="flex-1 min-w-[115px] py-2 px-3 rounded-xl bg-[#07090E]/12 hover:bg-[#07090E]/20 border border-[#07090E]/20 text-[#07090E] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95"
        >
          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>- Uang Keluar</span>
        </button>

        <button
          type="button"
          onClick={onFocusCashOut}
          className="flex-1 min-w-[130px] py-2 px-3.5 rounded-xl bg-[#07090E] hover:bg-[#111622] text-[#86EFAC] text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95"
        >
          <Banknote className="w-3.5 h-3.5" />
          <span>Cairkan ke IDR</span>
        </button>
      </div>
    </div>
  );
}
