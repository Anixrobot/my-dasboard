import React, { useState, useEffect, useMemo } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, Tags } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { formatIDR } from '../../../utils/economyMath';
import type {
  CategoryType,
  EconomyCategory,
  LatestMarketRates,
  WalletBalancesMap,
  WalletCurrencyCode,
} from '../../../types/economy';

interface CashflowModalProps {
  isOpen: boolean;
  initialMode: CategoryType;
  wallets: WalletBalancesMap;
  categories: EconomyCategory[];
  rates: LatestMarketRates;
  onClose: () => void;
  onOpenCategoryManager: () => void;
  onSubmitCashflow: (input: {
    tx_type: CategoryType;
    wallet_code: WalletCurrencyCode;
    amount: number;
    category_id: string | null;
    category_name: string | null;
    title: string;
    notes: string | null;
  }) => Promise<void>;
}

const WALLET_OPTIONS: Array<{
  code: WalletCurrencyCode;
  label: string;
  unit: string;
}> = [
  { code: 'BANK_IDR', label: 'Bank IDR / Digital Wallet', unit: 'IDR' },
  { code: 'GTPS_BGL', label: 'GTPS Blue Gem Lock', unit: 'BGL' },
  { code: 'GTPS_BLACK', label: 'GTPS Black Gem Lock', unit: 'BLACK' },
  { code: 'GTPS_DL', label: 'GTPS Diamond Lock', unit: 'DL' },
  { code: 'GTPS_WL', label: 'GTPS World Lock', unit: 'WL' },
];

export default function CashflowModal({
  isOpen,
  initialMode,
  wallets,
  categories,
  rates,
  onClose,
  onOpenCategoryManager,
  onSubmitCashflow,
}: CashflowModalProps) {
  const [mode, setMode] = useState<CategoryType>(initialMode);
  const [walletCode, setWalletCode] = useState<WalletCurrencyCode>('BANK_IDR');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === mode),
    [categories, mode]
  );

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setWalletCode(initialMode === 'INCOME' ? 'GTPS_BGL' : 'BANK_IDR');
    setAmount('');
    setTitle('');
    setNotes('');
  }, [isOpen, initialMode]);

  useEffect(() => {
    const first = filteredCategories[0]?.id || '';
    if (!filteredCategories.some((c) => c.id === categoryId)) {
      setCategoryId(first);
    }
  }, [filteredCategories, categoryId]);

  if (!isOpen) return null;

  const numAmount = Number(amount) || 0;
  let estimatedIdr = 0;
  if (walletCode === 'BANK_IDR') estimatedIdr = Math.round(numAmount);
  else if (walletCode === 'GTPS_BLACK')
    estimatedIdr = Math.round(numAmount * rates.blackRateIdr);
  else if (walletCode === 'GTPS_BGL')
    estimatedIdr = Math.round(numAmount * rates.bglRateIdr);
  else if (walletCode === 'GTPS_DL')
    estimatedIdr = Math.round((numAmount / 100) * rates.bglRateIdr);
  else if (walletCode === 'GTPS_WL')
    estimatedIdr = Math.round((numAmount / 10000) * rates.bglRateIdr);

  const selectedWalletMeta =
    WALLET_OPTIONS.find((w) => w.code === walletCode) || WALLET_OPTIONS[0];
  const currentBalance = wallets[walletCode] ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !Number.isFinite(numAmount) || numAmount <= 0 || saving) {
      return;
    }
    const matchedCat = categories.find((c) => c.id === categoryId);
    setSaving(true);
    try {
      await onSubmitCashflow({
        tx_type: mode,
        wallet_code: walletCode,
        amount: numAmount,
        category_id: matchedCat ? matchedCat.id : null,
        category_name: matchedCat ? matchedCat.name : null,
        title: title.trim(),
        notes: notes.trim() || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md obsidian-card p-6 border border-[#262D3E]">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2536]">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'w-9 h-9 rounded-xl border flex items-center justify-center',
                mode === 'INCOME'
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
              )}
            >
              {mode === 'INCOME' ? (
                <ArrowDownLeft className="w-4 h-4" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {mode === 'INCOME' ? 'Catat Uang / Lock Masuk' : 'Catat Pengeluaran'}
              </h3>
              <p className="text-xs text-slate-400">
                Langsung mengupdate saldo dompet &amp; profit analytics
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#171C2B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B0E14] border border-[#1E2536] mb-4">
          <button
            type="button"
            onClick={() => setMode('INCOME')}
            className={cn(
              'py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              mode === 'INCOME'
                ? 'bg-emerald-500 text-[#07090E]'
                : 'text-slate-400 hover:text-white'
            )}
          >
            + Uang Masuk (INCOME)
          </button>
          <button
            type="button"
            onClick={() => setMode('EXPENSE')}
            className={cn(
              'py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              mode === 'EXPENSE'
                ? 'bg-rose-500 text-white'
                : 'text-slate-400 hover:text-white'
            )}
          >
            - Uang Keluar (EXPENSE)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Dompet Tujuan / Sumber
              </label>
              <span className="text-[11px] font-mono text-slate-400">
                Saldo:{' '}
                <strong className="text-slate-200">
                  {walletCode === 'BANK_IDR'
                    ? formatIDR(currentBalance)
                    : `${currentBalance} ${selectedWalletMeta.unit}`}
                </strong>
              </span>
            </div>
            <select
              value={walletCode}
              onChange={(e) => setWalletCode(e.target.value as WalletCurrencyCode)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white focus:outline-none focus:border-emerald-500/60"
            >
              {WALLET_OPTIONS.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Nominal ({selectedWalletMeta.unit})
              </label>
              {numAmount > 0 && walletCode !== 'BANK_IDR' && (
                <span className="text-[11px] font-mono text-emerald-300">
                  ≈ {formatIDR(estimatedIdr)}
                </span>
              )}
            </div>
            <input
              type="number"
              step="any"
              min="0.0001"
              required
              placeholder={walletCode === 'BANK_IDR' ? '150000' : '12.5'}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Kategori
              </label>
              <button
                type="button"
                onClick={onOpenCategoryManager}
                className="inline-flex items-center gap-1 text-[11px] text-violet-300 hover:text-violet-200 cursor-pointer"
              >
                <Tags className="w-3 h-3" />
                Kelola Kategori
              </button>
            </div>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white focus:outline-none focus:border-emerald-500/60"
            >
              {filteredCategories.length === 0 ? (
                <option value="">Tanpa Kategori (Uncategorized)</option>
              ) : (
                filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              Judul Transaksi
            </label>
            <input
              type="text"
              required
              placeholder={
                mode === 'INCOME'
                  ? 'Contoh: Profit Harvest Chandelier / Komisi Script'
                  : 'Contoh: Beli Kopi & Paket Data / Restock Seed'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Detail world, client, atau keterangan tambahan"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#171C2B] text-slate-300 text-xs font-medium hover:text-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50',
                mode === 'INCOME'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#07090E]'
                  : 'bg-rose-500 hover:bg-rose-400 text-white'
              )}
            >
              {saving
                ? 'Memproses...'
                : mode === 'INCOME'
                ? 'Simpan Uang Masuk'
                : 'Simpan Pengeluaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
