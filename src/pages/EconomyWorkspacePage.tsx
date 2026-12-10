import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Database, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import MasterNetWorthHero from '../components/economy/MasterNetWorthHero';
import LiveMarketRateCard from '../components/economy/LiveMarketRateCard';
import StackedWalletsCard from '../components/economy/StackedWalletsCard';
import MarketTradingChart from '../components/economy/MarketTradingChart';
import ConverterCashoutCard from '../components/economy/ConverterCashoutCard';
import NetWorthGrowthChart from '../components/economy/NetWorthGrowthChart';
import ProfitBreakdownCard from '../components/economy/ProfitBreakdownCard';
import VaultInventoryCard from '../components/economy/VaultInventoryCard';
import RealtimeGoalsCard from '../components/economy/RealtimeGoalsCard';
import MutationHistoryTable from '../components/economy/MutationHistoryTable';

import WalletSyncModal from '../components/economy/modals/WalletSyncModal';
import CashflowModal from '../components/economy/modals/CashflowModal';
import CategoryManagerModal from '../components/economy/modals/CategoryManagerModal';
import AddVaultItemModal from '../components/economy/modals/AddVaultItemModal';
import SellVaultItemModal from '../components/economy/modals/SellVaultItemModal';
import CreateGoalModal from '../components/economy/modals/CreateGoalModal';

import {
  q_eco_getWallets,
  q_eco_upsertWalletBalance,
  q_eco_convertLocks,
  q_eco_executeCashOut,
} from '../services/economyWalletService';
import {
  q_eco_getLatestMarketPrices,
  q_eco_logMarketPrice,
  q_eco_deleteMarketPriceLog,
  q_eco_getMarketPriceHistory,
} from '../services/economyMarketService';
import {
  q_eco_listCategories,
  q_eco_upsertCategory,
  q_eco_deleteCategory,
  q_eco_recordCashflow,
  q_eco_listTransactions,
  q_eco_deleteTransaction,
} from '../services/economyCashflowService';
import {
  q_eco_listVaultItems,
  q_eco_addVaultItem,
  q_eco_updateVaultValuation,
  q_eco_sellVaultItem,
  q_eco_deleteVaultItem,
} from '../services/economyVaultService';
import {
  q_eco_captureNetWorthSnapshot,
  q_eco_getNetWorthSnapshots,
  q_eco_get24hChangePct,
  q_eco_listGoals,
  q_eco_upsertGoal,
  q_eco_deleteGoal,
} from '../services/economyAnalyticsService';
import { seedSampleEconomyData } from '../services/economySeedService';
import {
  BGL_PER_BLACK,
  gtpsLiquidValueIdr,
  resolveEffectiveMarketRates,
  roundDecimals,
  walletBalancesToBgl,
  walletBalancesToDl,
} from '../utils/economyMath';
import type {
  AddVaultItemInput,
  CategoryType,
  EconomyCategory,
  EconomyComputedTotals,
  EconomyGoal,
  EconomyMarketPriceLog,
  EconomyNetWorthSnapshot,
  EconomyTransaction,
  EconomyVaultItem,
  GtpsCurrency,
  LatestMarketRates,
  MarketRateCurrency,
  NetWorthRange,
  SellVaultItemInput,
  UpsertCategoryInput,
  UpsertGoalInput,
  WalletBalancesMap,
  WalletCurrencyCode,
} from '../types/economy';

export interface PendingEconomyCommand {
  type:
    | 'eco_income'
    | 'eco_expense'
    | 'eco_cashout'
    | 'eco_market_price'
    | 'eco_vault_item'
    | 'eco_goal'
    | 'jump_chart'
    | 'jump_vault';
  nonce: number;
}

interface EconomyWorkspacePageProps {
  userId: string;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
  pendingAction?: PendingEconomyCommand | null;
  onConsumePendingAction?: () => void;
  onSummarySync?: (summary: {
    liveBglRateIdr: number;
    vaultItems: EconomyVaultItem[];
    categories: EconomyCategory[];
  }) => void;
}

const DEFAULT_WALLETS: WalletBalancesMap = {
  GTPS_WL: 0,
  GTPS_DL: 0,
  GTPS_BGL: 0,
  GTPS_BLACK: 0,
  BANK_IDR: 0,
};

const DEFAULT_RATES: LatestMarketRates = {
  bglRateIdr: 0,
  bglDeltaPct: 0,
  bglLastUpdated: null,
  blackRateIdr: 0,
  blackDeltaPct: 0,
  blackLastUpdated: null,
};

export default function EconomyWorkspacePage({
  userId,
  onNotify,
  pendingAction,
  onConsumePendingAction,
  onSummarySync,
}: EconomyWorkspacePageProps) {
  const [loading, setLoading] = useState(true);
  const [seedingSample, setSeedingSample] = useState(false);
  const [dismissSampleBanner, setDismissSampleBanner] = useState(false);
  const notify = onNotify;

  // Core DB State
  const [wallets, setWallets] = useState<WalletBalancesMap>(DEFAULT_WALLETS);
  const [rates, setRates] = useState<LatestMarketRates>(DEFAULT_RATES);
  const [bglLogs, setBglLogs] = useState<EconomyMarketPriceLog[]>([]);
  const [blackLogs, setBlackLogs] = useState<EconomyMarketPriceLog[]>([]);
  const [categories, setCategories] = useState<EconomyCategory[]>([]);
  const [vaultItems, setVaultItems] = useState<EconomyVaultItem[]>([]);
  const [transactions, setTransactions] = useState<EconomyTransaction[]>([]);
  const [goals, setGoals] = useState<EconomyGoal[]>([]);
  const [snapshots, setSnapshots] = useState<EconomyNetWorthSnapshot[]>([]);
  const [snapshotRange, setSnapshotRange] = useState<NetWorthRange>('ALL');
  const [change24hPct, setChange24hPct] = useState(0);

  // Interactive UI State
  const [activeMarketPair, setActiveMarketPair] = useState<MarketRateCurrency>('BGL');
  const [converterMode, setConverterMode] = useState<'convert' | 'cashout'>('convert');
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [cashflowModal, setCashflowModal] = useState<{
    open: boolean;
    mode: CategoryType;
  }>({ open: false, mode: 'INCOME' });
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [addVaultOpen, setAddVaultOpen] = useState(false);
  const [sellingItem, setSellingItem] = useState<EconomyVaultItem | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<EconomyGoal | null>(null);

  const rateInputRef = useRef<HTMLInputElement | null>(null);

  const loadAllEconomyData = useCallback(
    async (rangeOverride?: NetWorthRange) => {
      const targetRange = rangeOverride ?? snapshotRange;
      try {
        const [
          walletMap,
          latestRates,
          bglHistory,
          blackHistory,
          catList,
          vaultList,
          txList,
          goalList,
          snapshotList,
        ] = await Promise.all([
          q_eco_getWallets(userId),
          q_eco_getLatestMarketPrices(userId),
          q_eco_getMarketPriceHistory(userId, 'BGL', '1D'),
          q_eco_getMarketPriceHistory(userId, 'BLACK', '1D'),
          q_eco_listCategories(userId),
          q_eco_listVaultItems(userId),
          q_eco_listTransactions(userId, 'ALL'),
          q_eco_listGoals(userId),
          q_eco_getNetWorthSnapshots(userId, targetRange),
        ]);

        setWallets(walletMap);
        setRates(latestRates);
        setBglLogs(bglHistory.logs);
        setBlackLogs(blackHistory.logs);
        setCategories(catList);
        setVaultItems(vaultList);
        setTransactions(txList);
        setGoals(goalList);
        setSnapshots(snapshotList);

        // Compute live current Net Worth using effective rates (1 BLACK = 100 BGL parity fallback)
        const resolved = resolveEffectiveMarketRates(latestRates);
        const liqIdr = gtpsLiquidValueIdr(
          walletMap,
          resolved.effectiveBglRateIdr,
          resolved.effectiveBlackRateIdr
        );
        const holdVaultBgl = vaultList
          .filter((i) => i.status === 'HOLD')
          .reduce((s, i) => s + i.quantity * i.current_price_bgl, 0);
        const curNetIdr =
          liqIdr +
          Math.round(holdVaultBgl * resolved.effectiveBglRateIdr) +
          Math.round(walletMap.BANK_IDR || 0);

        const pct24 = await q_eco_get24hChangePct(userId, curNetIdr);
        setChange24hPct(pct24);

        onSummarySync?.({
          liveBglRateIdr: resolved.effectiveBglRateIdr,
          vaultItems: vaultList,
          categories: catList,
        });
      } catch (err: unknown) {
        onNotify(
          err instanceof Error ? err.message : 'Gagal memuat data Economy.',
          'error'
        );
      } finally {
        setLoading(false);
      }
    },
    [userId, snapshotRange, onNotify, onSummarySync]
  );

  useEffect(() => {
    void loadAllEconomyData();
  }, [loadAllEconomyData]);

  // Handle cross-route TopBar / Sidebar / CommandPalette jumps & Quick Actions
  useEffect(() => {
    if (!pendingAction) return;
    const t = window.setTimeout(() => {
      switch (pendingAction.type) {
        case 'eco_income':
          setCashflowModal({ open: true, mode: 'INCOME' });
          break;
        case 'eco_expense':
          setCashflowModal({ open: true, mode: 'EXPENSE' });
          break;
        case 'eco_cashout':
          setConverterMode('cashout');
          document
            .getElementById('economy-cashout-bridge')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
        case 'eco_market_price':
          rateInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          rateInputRef.current?.focus();
          break;
        case 'eco_vault_item':
          setAddVaultOpen(true);
          break;
        case 'eco_goal':
          setEditingGoal(null);
          setGoalModalOpen(true);
          break;
        case 'jump_chart':
          document
            .getElementById('economy-trading-chart')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
        case 'jump_vault':
          document
            .getElementById('economy-vault-section')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
      }
      onConsumePendingAction?.();
    }, 90);
    return () => window.clearTimeout(t);
  }, [pendingAction, onConsumePendingAction]);

  const resolvedRates = useMemo(
    () => resolveEffectiveMarketRates(rates),
    [rates]
  );

  const effectiveRates: LatestMarketRates = useMemo(
    () => ({
      ...rates,
      bglRateIdr: resolvedRates.effectiveBglRateIdr,
      blackRateIdr: resolvedRates.effectiveBlackRateIdr,
    }),
    [rates, resolvedRates]
  );

  const totals: EconomyComputedTotals = useMemo(() => {
    const gtpsLiquidBgl = walletBalancesToBgl(wallets);
    const gtpsLiquidDl = walletBalancesToDl(wallets);
    const gtpsLiquidIdr = gtpsLiquidValueIdr(
      wallets,
      effectiveRates.bglRateIdr,
      effectiveRates.blackRateIdr
    );

    const holdItems = vaultItems.filter((it) => it.status === 'HOLD');
    const gtpsVaultBgl = roundDecimals(
      holdItems.reduce((sum, it) => sum + it.quantity * it.current_price_bgl, 0),
      4
    );
    const vaultCostBgl = roundDecimals(
      holdItems.reduce((sum, it) => sum + it.quantity * it.buy_price_bgl, 0),
      4
    );
    const gtpsVaultIdr = Math.round(gtpsVaultBgl * effectiveRates.bglRateIdr);
    const gtpsTotalBgl = roundDecimals(gtpsLiquidBgl + gtpsVaultBgl, 4);
    const gtpsTotalBlack = roundDecimals(gtpsTotalBgl / BGL_PER_BLACK, 4);
    const bankIdr = Math.round(wallets.BANK_IDR || 0);
    const masterNetWorthIdr = gtpsLiquidIdr + gtpsVaultIdr + bankIdr;
    const unrealizedPnlBgl = roundDecimals(gtpsVaultBgl - vaultCostBgl, 2);
    const unrealizedPnlIdr = Math.round(unrealizedPnlBgl * effectiveRates.bglRateIdr);

    return {
      gtpsLiquidBgl,
      gtpsLiquidDl,
      gtpsLiquidIdr,
      gtpsVaultBgl,
      gtpsVaultIdr,
      gtpsTotalBgl,
      gtpsTotalBlack,
      bankIdr,
      masterNetWorthIdr,
      unrealizedPnlBgl,
      unrealizedPnlIdr,
      change24hPct,
    };
  }, [wallets, effectiveRates, vaultItems, change24hPct]);

  const activeVaultCount = useMemo(
    () => vaultItems.filter((i) => i.status === 'HOLD').length,
    [vaultItems]
  );

  const isEmptyWorkspace =
    !loading &&
    bglLogs.length === 0 &&
    blackLogs.length === 0 &&
    transactions.length === 0 &&
    vaultItems.length === 0 &&
    totals.masterNetWorthIdr === 0;

  // Handlers
  const handleLoadSampleEconomy = async () => {
    setSeedingSample(true);
    try {
      await seedSampleEconomyData(userId);
      await loadAllEconomyData('ALL');
      notify('Sample Economy Data GTPS & Bank IDR berhasil dimuat ke Supabase!');
    } catch (err: unknown) {
      notify(
        err instanceof Error ? err.message : 'Gagal memuat sample Economy.',
        'error'
      );
    } finally {
      setSeedingSample(false);
    }
  };

  const handleLogMarketPrice = async (
    currency: MarketRateCurrency,
    priceIdr: number
  ) => {
    try {
      await q_eco_logMarketPrice(userId, { currency, price_idr: priceIdr });
      setActiveMarketPair(currency);
      await loadAllEconomyData();
      notify(`Harga pasar ${currency}/IDR diperbarui & snapshot Net Worth dicatat.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal update harga.', 'error');
    }
  };

  const handleDeletePriceLog = async (logId: string) => {
    try {
      await q_eco_deleteMarketPriceLog(userId, logId);
      await loadAllEconomyData();
      notify('Log harga pasar dihapus & Net Worth disinkronkan.', 'info');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal hapus log harga.', 'error');
    }
  };

  const handleSaveWallets = async (next: WalletBalancesMap) => {
    try {
      const codes: WalletCurrencyCode[] = [
        'GTPS_BLACK',
        'GTPS_BGL',
        'GTPS_DL',
        'GTPS_WL',
        'BANK_IDR',
      ];
      for (const code of codes) {
        await q_eco_upsertWalletBalance(userId, code, next[code] || 0, true);
      }
      await q_eco_captureNetWorthSnapshot(userId);
      await loadAllEconomyData();
      notify('Saldo seluruh dompet berhasil disinkronkan!');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal sync saldo.', 'error');
    }
  };

  const handleConvertLocks = async (input: {
    amount: number;
    from: GtpsCurrency;
    to: GtpsCurrency;
  }) => {
    try {
      await q_eco_convertLocks(userId, {
        ...input,
        bglRateIdr: effectiveRates.bglRateIdr,
        blackRateIdr: effectiveRates.blackRateIdr,
      });
      await loadAllEconomyData();
      notify(`Konversi ${input.amount} ${input.from} → ${input.to} berhasil!`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal convert Lock.', 'error');
      throw err;
    }
  };

  const handleExecuteCashOut = async (input: {
    currency: MarketRateCurrency;
    amount: number;
    actual_rate_idr: number;
    market_rate_idr: number;
    notes?: string;
  }) => {
    try {
      await q_eco_executeCashOut(userId, input);
      await loadAllEconomyData();
      notify('Cash-Out berhasil dicatat sebagai internal swap (anti double-counting).');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal Cash-Out.', 'error');
      throw err;
    }
  };

  const handleRecordCashflow = async (input: {
    tx_type: CategoryType;
    wallet_code: WalletCurrencyCode;
    amount: number;
    category_id: string | null;
    category_name: string | null;
    title: string;
    notes: string | null;
  }) => {
    try {
      await q_eco_recordCashflow(userId, {
        ...input,
        bglRateIdr: effectiveRates.bglRateIdr,
        blackRateIdr: effectiveRates.blackRateIdr,
      });
      await loadAllEconomyData();
      notify(
        input.tx_type === 'INCOME'
          ? 'Uang masuk tercatat & saldo bertambah.'
          : 'Pengeluaran tercatat & saldo terpotong.'
      );
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal mencatat cashflow.', 'error');
      throw err;
    }
  };

  const handleUpsertCategory = async (input: UpsertCategoryInput) => {
    try {
      await q_eco_upsertCategory(userId, input);
      await loadAllEconomyData();
      notify(`Kategori "${input.name}" tersimpan.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal simpan kategori.', 'error');
      throw err;
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await q_eco_deleteCategory(userId, id);
      await loadAllEconomyData();
      notify('Kategori dihapus.', 'info');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal hapus kategori.', 'error');
    }
  };

  const handleAddVaultItem = async (input: AddVaultItemInput) => {
    try {
      await q_eco_addVaultItem(userId, input, effectiveRates.bglRateIdr);
      await loadAllEconomyData();
      notify(`Aset "${input.item_name}" masuk ke GTPS Vault.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal tambah aset Vault.', 'error');
      throw err;
    }
  };

  const handleUpdateValuation = async (itemId: string, newPriceBgl: number) => {
    try {
      await q_eco_updateVaultValuation(userId, itemId, newPriceBgl);
      await loadAllEconomyData();
      notify('Valuasi aset Vault diperbarui.');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal update valuasi.', 'error');
    }
  };

  const handleSellVaultItem = async (input: SellVaultItemInput) => {
    try {
      await q_eco_sellVaultItem(userId, input, effectiveRates.bglRateIdr);
      await loadAllEconomyData();
      notify(`Penjualan "${input.item.item_name}" berhasil direalisasikan!`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal menjual aset.', 'error');
      throw err;
    }
  };

  const handleDeleteVaultItem = async (itemId: string) => {
    try {
      await q_eco_deleteVaultItem(userId, itemId);
      await loadAllEconomyData();
      notify('Item Vault dihapus & Net Worth disinkronkan.', 'info');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal hapus item Vault.', 'error');
    }
  };

  const handleSaveGoal = async (input: UpsertGoalInput) => {
    try {
      await q_eco_upsertGoal(userId, input);
      await loadAllEconomyData();
      notify(`Target "${input.title}" berhasil disimpan.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal simpan target.', 'error');
      throw err;
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      await q_eco_deleteGoal(userId, goalId);
      await loadAllEconomyData();
      notify('Target dihapus.', 'info');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal hapus target.', 'error');
    }
  };

  const handleDeleteTransaction = async (
    tx: EconomyTransaction,
    rollbackBalance: boolean
  ) => {
    try {
      await q_eco_deleteTransaction(userId, tx, rollbackBalance);
      await loadAllEconomyData();
      notify(
        rollbackBalance
          ? 'Mutasi dihapus & saldo dompet dikembalikan.'
          : 'Baris mutasi dihapus.',
        'info'
      );
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Gagal hapus mutasi.', 'error');
    }
  };

  const handleChangeSnapshotRange = (nextRange: NetWorthRange) => {
    setSnapshotRange(nextRange);
    void loadAllEconomyData(nextRange);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Sample Empty State Banner (matches Phase 1 Study Workspace) */}
      {isEmptyWorkspace && !dismissSampleBanner && (
        <div className="obsidian-card p-4 sm:p-5 border border-emerald-500/35 bg-gradient-to-r from-emerald-500/10 via-violet-500/10 to-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Economy Workspace Masih Kosong</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Klik tombol di kanan untuk langsung mengisi contoh saldo GTPS
                (BLACK/BGL/DL), Bank IDR, candlestick market price history,
                aset Vault, kategori custom, target, dan mutasi ke Supabase.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDismissSampleBanner(true)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
            >
              Nanti Saja
            </button>
            <button
              type="button"
              onClick={handleLoadSampleEconomy}
              disabled={seedingSample}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#07090E] text-xs font-bold transition-colors cursor-pointer shadow-lg shadow-emerald-950/50"
            >
              {seedingSample ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Memuat Sample...
                </>
              ) : (
                <>
                  <Database className="w-3.5 h-3.5" />
                  Load Sample Economy Data
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Subtle Sync Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono">
            AEUX TREASURY OS • GTPS VAULT &amp; BANK IDR SYNCED
          </span>
        </div>
        <button
          type="button"
          onClick={() => void loadAllEconomyData()}
          className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh Ledger
        </button>
      </div>

      {/* ROW 1: Master Net Worth Hero (5) + Live Market Rates (3) + Stacked Wallets (4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5">
          <MasterNetWorthHero
            totals={totals}
            bglRateIdr={effectiveRates.bglRateIdr}
            onOpenIncome={() => setCashflowModal({ open: true, mode: 'INCOME' })}
            onOpenExpense={() => setCashflowModal({ open: true, mode: 'EXPENSE' })}
            onFocusCashOut={() => {
              setConverterMode('cashout');
              document
                .getElementById('economy-cashout-bridge')
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          />
        </div>

        <div className="xl:col-span-3">
          <LiveMarketRateCard
            rates={rates}
            effectiveBglRateIdr={resolvedRates.effectiveBglRateIdr}
            effectiveBlackRateIdr={resolvedRates.effectiveBlackRateIdr}
            isBglDerived={resolvedRates.isBglDerived}
            isBlackDerived={resolvedRates.isBlackDerived}
            selectedCurrency={activeMarketPair}
            onSelectCurrency={setActiveMarketPair}
            onLogMarketPrice={handleLogMarketPrice}
            rateInputRef={rateInputRef}
          />
        </div>

        <div className="xl:col-span-4">
          <StackedWalletsCard
            wallets={wallets}
            totals={totals}
            activeVaultCount={activeVaultCount}
            onOpenSyncModal={() => setSyncModalOpen(true)}
            onJumpToVault={() => {
              document
                .getElementById('economy-vault-section')
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          />
        </div>
      </div>

      {/* ROW 2: TradingView Market Chart (8) + GTPS Converter & Cash-Out Bridge (4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-8">
          <MarketTradingChart
            bglLogs={bglLogs}
            blackLogs={blackLogs}
            latestRates={rates}
            pair={activeMarketPair}
            onChangePair={setActiveMarketPair}
            onDeleteLog={handleDeletePriceLog}
          />
        </div>

        <div className="xl:col-span-4">
          <ConverterCashoutCard
            activeMode={converterMode}
            onModeChange={setConverterMode}
            wallets={wallets}
            rates={effectiveRates}
            onConvertLocks={handleConvertLocks}
            onExecuteCashOut={handleExecuteCashOut}
          />
        </div>
      </div>

      {/* ROW 3: Net Worth Multi-Line Trajectory (7) + Net Profit & Custom Category Donut (5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7">
          <NetWorthGrowthChart
            snapshots={snapshots}
            range={snapshotRange}
            onChangeRange={handleChangeSnapshotRange}
            currentLiveTotals={totals}
          />
        </div>

        <div className="xl:col-span-5">
          <ProfitBreakdownCard
            transactions={transactions}
            categories={categories}
            onOpenCategoryManager={() => setCategoryModalOpen(true)}
          />
        </div>
      </div>

      {/* ROW 4: Automated GTPS Vault Inventory (7) + Realtime Numerical Goals (5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7">
          <VaultInventoryCard
            items={vaultItems}
            bglRateIdr={effectiveRates.bglRateIdr}
            onOpenAddModal={() => setAddVaultOpen(true)}
            onSelectSellItem={(item) => setSellingItem(item)}
            onUpdateValuation={handleUpdateValuation}
            onDeleteVaultItem={handleDeleteVaultItem}
          />
        </div>

        <div className="xl:col-span-5">
          <RealtimeGoalsCard
            goals={goals}
            totals={totals}
            wallets={wallets}
            transactions={transactions}
            categories={categories}
            onOpenCreateGoal={() => {
              setEditingGoal(null);
              setGoalModalOpen(true);
            }}
            onEditGoal={(goal) => {
              setEditingGoal(goal);
              setGoalModalOpen(true);
            }}
            onDeleteGoal={handleDeleteGoal}
          />
        </div>
      </div>

      {/* ROW 5: Full-Width Mutation History Ledger */}
      <MutationHistoryTable
        transactions={transactions}
        categories={categories}
        onDeleteTransaction={handleDeleteTransaction}
      />

      {/* Economy Modals */}
      <WalletSyncModal
        isOpen={syncModalOpen}
        wallets={wallets}
        onClose={() => setSyncModalOpen(false)}
        onSaveWallets={handleSaveWallets}
      />

      <CashflowModal
        isOpen={cashflowModal.open}
        initialMode={cashflowModal.mode}
        wallets={wallets}
        categories={categories}
        rates={effectiveRates}
        onClose={() => setCashflowModal((prev) => ({ ...prev, open: false }))}
        onOpenCategoryManager={() => setCategoryModalOpen(true)}
        onSubmitCashflow={handleRecordCashflow}
      />

      <CategoryManagerModal
        isOpen={categoryModalOpen}
        categories={categories}
        onClose={() => setCategoryModalOpen(false)}
        onUpsertCategory={handleUpsertCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <AddVaultItemModal
        isOpen={addVaultOpen}
        availableBgl={wallets.GTPS_BGL}
        onClose={() => setAddVaultOpen(false)}
        onAddVaultItem={handleAddVaultItem}
      />

      <SellVaultItemModal
        item={sellingItem}
        bglRateIdr={effectiveRates.bglRateIdr}
        onClose={() => setSellingItem(null)}
        onSellConfirm={handleSellVaultItem}
      />

      <CreateGoalModal
        isOpen={goalModalOpen}
        editingGoal={editingGoal}
        categories={categories}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSaveGoal={handleSaveGoal}
      />
    </div>
  );
}
