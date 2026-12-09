import React from 'react';
import { RefreshCw, Coins, Shield, Landmark, Edit2 } from 'lucide-react';
import { formatBglNumber, formatIDR } from '../../utils/economyMath';
import type { EconomyComputedTotals, WalletBalancesMap } from '../../types/economy';

interface StackedWalletsCardProps {
  wallets: WalletBalancesMap;
  totals: EconomyComputedTotals;
  activeVaultCount: number;
  onOpenSyncModal: () => void;
  onJumpToVault?: () => void;
}

export default function StackedWalletsCard({
  wallets,
  totals,
  activeVaultCount,
  onOpenSyncModal,
  onJumpToVault,
}: StackedWalletsCardProps) {
  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-3 h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            My Wallets (3)
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenSyncModal}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0E16] hover:bg-[#141926] border border-[#262D3E] text-[11px] font-semibold text-emerald-300 transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Sync Saldo</span>
        </button>
      </div>

      {/* 3D Stacked Frosted Glass Cards */}
      <div className="flex-1 flex flex-col justify-center -space-y-2.5 pt-1 pb-1">
        {/* Card 1: GTPS Liquid Wallet (Emerald Glass) */}
        <div
          onClick={onOpenSyncModal}
          className="relative z-10 rounded-2xl p-3.5 bg-gradient-to-br from-emerald-500/20 via-[#0F1E1A]/90 to-[#0B1316]/95 border border-emerald-400/35 backdrop-blur-md shadow-[0_10px_24px_rgba(0,0,0,0.45)] cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:z-40"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              <Coins className="w-3.5 h-3.5" />
              <span>GTPS LIQUID WALLET</span>
            </span>
            <Edit2 className="w-3 h-3 text-emerald-300/70" />
          </div>

          <div className="text-xs sm:text-sm font-mono font-extrabold text-white tabular-nums">
            {formatBglNumber(wallets.GTPS_BLACK)} BLACK •{' '}
            {formatBglNumber(wallets.GTPS_BGL)} BGL •{' '}
            {formatBglNumber(wallets.GTPS_DL)} DL
          </div>
          <div className="flex items-center justify-between text-[10px] text-emerald-200/75 font-mono mt-1">
            <span>{Math.round(wallets.GTPS_WL).toLocaleString()} WL</span>
            <span>{formatIDR(totals.gtpsLiquidIdr)}</span>
          </div>
        </div>

        {/* Card 2: GTPS Vault Inventory (Violet Glass) */}
        <div
          onClick={onJumpToVault}
          className="relative z-20 rounded-2xl p-3.5 bg-gradient-to-br from-violet-500/20 via-[#161229]/92 to-[#0C0F1C]/95 border border-violet-400/35 backdrop-blur-md shadow-[0_12px_26px_rgba(0,0,0,0.5)] cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:z-40"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-300">
              <Shield className="w-3.5 h-3.5" />
              <span>GTPS VAULT INVENTORY</span>
            </span>
            <span className="text-[10px] font-mono text-violet-200/80">
              {activeVaultCount} HOLD
            </span>
          </div>

          <div className="text-xs sm:text-sm font-mono font-extrabold text-white tabular-nums">
            {activeVaultCount} Item Aktif • Est. {formatBglNumber(totals.gtpsVaultBgl)} BGL
          </div>
          <div className="flex items-center justify-between text-[10px] text-violet-200/75 font-mono mt-1">
            <span>Unrealized: {totals.unrealizedPnlBgl >= 0 ? '+' : ''}{formatBglNumber(totals.unrealizedPnlBgl)} BGL</span>
            <span>{formatIDR(totals.gtpsVaultIdr)}</span>
          </div>
        </div>

        {/* Card 3: Dompet Digital Utama — Bank IDR (Cyan/Deep Slate Glass) */}
        <div
          onClick={onOpenSyncModal}
          className="relative z-30 rounded-2xl p-3.5 bg-gradient-to-br from-cyan-500/20 via-[#0E1B26]/95 to-[#090F18]/98 border border-cyan-400/40 backdrop-blur-md shadow-[0_14px_28px_rgba(0,0,0,0.6)] cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:z-40"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
              <Landmark className="w-3.5 h-3.5" />
              <span>DOMPET DIGITAL UTAMA (BANK IDR)</span>
            </span>
            <Edit2 className="w-3 h-3 text-cyan-300/70" />
          </div>

          <div className="text-base sm:text-lg font-mono font-extrabold text-white tabular-nums">
            {formatIDR(wallets.BANK_IDR)}
          </div>
          <div className="text-[10px] text-cyan-200/75 mt-0.5">
            Saldo cashflow Rupiah utama
          </div>
        </div>
      </div>
    </div>
  );
}
