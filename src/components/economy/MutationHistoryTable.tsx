import React, { useState, useMemo } from 'react';
import {
  ScrollText,
  Search,
  Trash2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatIDR } from '../../utils/economyMath';
import type {
  EconomyCategory,
  EconomyTxType,
  EconomyTransaction,
  TxFilterType,
} from '../../types/economy';

interface MutationHistoryTableProps {
  transactions: EconomyTransaction[];
  categories?: EconomyCategory[];
  onDeleteTransaction: (
    tx: EconomyTransaction,
    rollbackBalance: boolean
  ) => Promise<void>;
}

const FILTER_PILLS: Array<{ id: TxFilterType; label: string }> = [
  { id: 'ALL', label: 'Semua' },
  { id: 'INCOME', label: 'Masuk' },
  { id: 'EXPENSE', label: 'Keluar' },
  { id: 'CONVERT', label: 'Convert' },
  { id: 'CASHOUT', label: 'Cash-Out' },
  { id: 'VAULT', label: 'Vault Sell' },
];

const TX_BADGE_MAP: Record<
  EconomyTxType,
  { label: string; badgeClass: string; prefix: string; amountClass: string }
> = {
  INCOME: {
    label: 'MASUK',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    prefix: '+',
    amountClass: 'text-emerald-400',
  },
  EXPENSE: {
    label: 'KELUAR',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    prefix: '-',
    amountClass: 'text-rose-400',
  },
  CONVERT: {
    label: 'CONVERT',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    prefix: '',
    amountClass: 'text-cyan-300',
  },
  CASHOUT: {
    label: 'CASH-OUT',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    prefix: '',
    amountClass: 'text-amber-300',
  },
  VAULT_BUY: {
    label: 'VAULT BUY',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
    prefix: '',
    amountClass: 'text-indigo-300',
  },
  VAULT_SELL: {
    label: 'VAULT SELL',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
    prefix: '+',
    amountClass: 'text-violet-300',
  },
};

function formatWalletShort(wallet: string | null): string {
  if (!wallet) return '-';
  return wallet.replace('GTPS_', '').replace('BANK_IDR', 'BANK IDR');
}

export default function MutationHistoryTable({
  transactions,
  categories = [],
  onDeleteTransaction,
}: MutationHistoryTableProps) {
  const [filter, setFilter] = useState<TxFilterType>('ALL');
  const [search, setSearch] = useState('');
  const [confirmTxId, setConfirmTxId] = useState<string | null>(null);
  const [rollbackChecked, setRollbackChecked] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const catById = useMemo(() => {
    const map = new Map<string, EconomyCategory>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filter === 'INCOME' && tx.tx_type !== 'INCOME') return false;
      if (filter === 'EXPENSE' && tx.tx_type !== 'EXPENSE') return false;
      if (filter === 'CONVERT' && tx.tx_type !== 'CONVERT') return false;
      if (filter === 'CASHOUT' && tx.tx_type !== 'CASHOUT') return false;
      if (
        filter === 'VAULT' &&
        tx.tx_type !== 'VAULT_SELL' &&
        tx.tx_type !== 'VAULT_BUY'
      ) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        tx.title,
        tx.category_name || '',
        tx.notes || '',
        tx.currency_code,
        tx.tx_type,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [transactions, filter, search]);

  const handleConfirmDelete = async (tx: EconomyTransaction) => {
    if (deletingId) return;
    const canRollback =
      tx.tx_type === 'INCOME' ||
      tx.tx_type === 'EXPENSE' ||
      tx.tx_type === 'CONVERT' ||
      tx.tx_type === 'CASHOUT';
    setDeletingId(tx.id);
    try {
      await onDeleteTransaction(tx, canRollback && rollbackChecked);
      setConfirmTxId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="obsidian-card p-5 border border-[#262D3E] space-y-4">
      {/* Header + Search + Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-300">
            <ScrollText className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">
                Mutation Ledger &amp; Audit History
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#171C2B] text-slate-300 border border-[#262D3E] tabular-nums">
                {filtered.length} baris
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Audit trail lengkap pemasukan, pengeluaran, convert, cash-out
              internal, dan penjualan vault
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari judul, kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/60"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B0E14] border border-[#1E2536]">
            {FILTER_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer',
                  filter === pill.id
                    ? 'bg-[#171C2B] text-white border border-[#262D3E]'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-xl border border-[#1E2536] bg-[#0B0E14]">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-[#1E2536] text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-[#0D111A]">
              <th className="py-3 px-4">Waktu</th>
              <th className="py-3 px-3">Tipe</th>
              <th className="py-3 px-3">Transaksi &amp; Kategori</th>
              <th className="py-3 px-3">Alur Dompet</th>
              <th className="py-3 px-3 text-right">Nominal</th>
              <th className="py-3 px-3 text-right">Valuasi IDR</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171C2B] text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400">
                  Tidak ada mutasi transaksi yang sesuai filter.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const badge = TX_BADGE_MAP[tx.tx_type] || TX_BADGE_MAP.INCOME;
                const canRollback =
                  tx.tx_type === 'INCOME' ||
                  tx.tx_type === 'EXPENSE' ||
                  tx.tx_type === 'CONVERT' ||
                  tx.tx_type === 'CASHOUT';
                const liveCatName =
                  (tx.category_id && catById.get(tx.category_id)?.name) ||
                  tx.category_name;
                const isConfirming = confirmTxId === tx.id;

                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-[#111622] transition-colors group"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(tx.created_at).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border',
                          badge.badgeClass
                        )}
                      >
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-3 px-3 max-w-[280px]">
                      <div className="font-medium text-white truncate">
                        {tx.title}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {liveCatName && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#171C2B] text-slate-300 border border-[#262D3E]">
                            {liveCatName}
                          </span>
                        )}
                        {tx.tx_type === 'CASHOUT' && (
                          <span className="text-[10px] text-amber-300/80 font-mono">
                            Internal Asset Swap (Non-Profit)
                          </span>
                        )}
                        {tx.notes && (
                          <span className="text-[11px] text-slate-500 truncate max-w-[190px]">
                            {tx.notes}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {tx.source_wallet && tx.target_wallet ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="text-slate-400">
                            {formatWalletShort(tx.source_wallet)}
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-500" />
                          <span className="text-white font-medium">
                            {formatWalletShort(tx.target_wallet)}
                          </span>
                        </span>
                      ) : tx.target_wallet ? (
                        <span className="text-emerald-300">
                          → {formatWalletShort(tx.target_wallet)}
                        </span>
                      ) : tx.source_wallet ? (
                        <span className="text-rose-300">
                          {formatWalletShort(tx.source_wallet)} →
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    <td
                      className={cn(
                        'py-3 px-3 text-right font-mono font-semibold whitespace-nowrap tabular-nums',
                        badge.amountClass
                      )}
                    >
                      {tx.currency_code === 'IDR' ? (
                        <>
                          {badge.prefix}
                          {formatIDR(tx.amount_numeric)}
                        </>
                      ) : (
                        <>
                          {badge.prefix}
                          {tx.amount_numeric} {tx.currency_code}
                        </>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-slate-200 whitespace-nowrap tabular-nums">
                      {formatIDR(tx.amount_idr)}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5 bg-[#141926] border border-[#262D3E] rounded-lg px-2 py-1">
                          {canRollback && (
                            <label
                              className="inline-flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer mr-1"
                              title="Kembalikan saldo dompet"
                            >
                              <input
                                type="checkbox"
                                checked={rollbackChecked}
                                onChange={(e) =>
                                  setRollbackChecked(e.target.checked)
                                }
                                className="accent-emerald-500"
                              />
                              <RotateCcw className="w-2.5 h-2.5" />
                              Rollback
                            </label>
                          )}
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(tx)}
                            disabled={deletingId === tx.id}
                            className="px-2 py-0.5 rounded bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-semibold cursor-pointer"
                          >
                            {deletingId === tx.id ? '...' : 'Hapus'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmTxId(null)}
                            className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRollbackChecked(true);
                            setConfirmTxId(tx.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Hapus mutasi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
