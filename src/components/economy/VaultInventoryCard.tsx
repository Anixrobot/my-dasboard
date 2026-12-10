import React, { useState } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Check,
  X,
  TrendingUp,
  TrendingDown,
  Coins,
  History,
  Trash2,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatIDR, roundDecimals } from '../../utils/economyMath';
import type { EconomyVaultItem, VaultItemStatus } from '../../types/economy';

interface VaultInventoryCardProps {
  items: EconomyVaultItem[];
  bglRateIdr: number;
  onOpenAddModal: () => void;
  onSelectSellItem: (item: EconomyVaultItem) => void;
  onUpdateValuation: (itemId: string, newPriceBgl: number) => Promise<void>;
  onDeleteVaultItem?: (itemId: string) => Promise<void>;
}

export default function VaultInventoryCard({
  items,
  bglRateIdr,
  onOpenAddModal,
  onSelectSellItem,
  onUpdateValuation,
  onDeleteVaultItem,
}: VaultInventoryCardProps) {
  const [activeTab, setActiveTab] = useState<VaultItemStatus>('HOLD');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValueBgl, setEditValueBgl] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const activeItems = items.filter((it) => it.status === 'HOLD');
  const soldItems = items.filter((it) => it.status === 'SOLD');

  const totalCostBgl = roundDecimals(
    activeItems.reduce((sum, it) => sum + it.quantity * it.buy_price_bgl, 0),
    4
  );
  const totalCurrentBgl = roundDecimals(
    activeItems.reduce((sum, it) => sum + it.quantity * it.current_price_bgl, 0),
    4
  );
  const unrealizedPnlBgl = roundDecimals(totalCurrentBgl - totalCostBgl, 2);
  const unrealizedPnlIdr = Math.round(unrealizedPnlBgl * bglRateIdr);
  const isPositivePnl = unrealizedPnlBgl >= 0;

  const startEdit = (item: EconomyVaultItem) => {
    setEditingId(item.id);
    setEditValueBgl(String(item.current_price_bgl));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValueBgl('');
  };

  const confirmEdit = async (itemId: string) => {
    const parsed = Number(editValueBgl);
    if (!Number.isFinite(parsed) || parsed < 0 || savingEdit) return;
    setSavingEdit(true);
    try {
      await onUpdateValuation(itemId, parsed);
      setEditingId(null);
      setEditValueBgl('');
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async (itemId: string) => {
    if (!onDeleteVaultItem || deletingId) return;
    setDeletingId(itemId);
    try {
      await onDeleteVaultItem(itemId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      id="economy-vault-section"
      className="obsidian-card p-5 flex flex-col justify-between gap-4 border border-[#262D3E]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/35 flex items-center justify-center text-violet-300">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              GTPS Vault Inventory &amp; P&amp;L
            </h3>
            <p className="text-xs text-slate-400">
              Aset non-liquid di world/inventory dengan valuasi live BGL
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Unrealized PnL Pill */}
          <div
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-medium border tabular-nums',
              isPositivePnl
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            )}
          >
            {isPositivePnl ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>
              Unrealized: {isPositivePnl ? '+' : ''}
              {unrealizedPnlBgl.toFixed(2)} BGL
            </span>
            <span className="text-slate-400">
              ({formatIDR(unrealizedPnlIdr, true)})
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold transition-colors cursor-pointer shadow-lg shadow-violet-950/50"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Aset
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center justify-between gap-3 border-b border-[#1E2536] pb-3">
        <div className="inline-flex p-1 rounded-xl bg-[#0B0E14] border border-[#1E2536]">
          <button
            type="button"
            onClick={() => setActiveTab('HOLD')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5',
              activeTab === 'HOLD'
                ? 'bg-[#171C2B] text-white shadow-sm border border-[#262D3E]'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <span>Active (HOLD)</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-violet-500/20 text-violet-300">
              {activeItems.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SOLD')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5',
              activeTab === 'SOLD'
                ? 'bg-[#171C2B] text-white shadow-sm border border-[#262D3E]'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <History className="w-3 h-3" />
            <span>Sold History</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300">
              {soldItems.length}
            </span>
          </button>
        </div>

        <div className="text-xs font-mono text-slate-400 tabular-nums">
          Total Vault:{' '}
          <span className="text-white font-semibold">
            {totalCurrentBgl.toFixed(2)} BGL
          </span>{' '}
          <span className="text-slate-500">
            ({formatIDR(Math.round(totalCurrentBgl * bglRateIdr))})
          </span>
        </div>
      </div>

      {/* Item List */}
      <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
        {activeTab === 'HOLD' ? (
          activeItems.length === 0 ? (
            <div className="py-10 px-4 rounded-xl bg-[#0B0E14] border border-dashed border-[#262D3E] text-center">
              <p className="text-sm text-slate-300 font-medium">
                Belum ada aset GTPS di Vault Inventory
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tambahkan Magplant, Rayman&apos;s Fist, atau item langka untuk
                melacak unrealized PnL secara realtime.
              </p>
            </div>
          ) : (
            activeItems.map((item) => {
              const costTotal = roundDecimals(item.quantity * item.buy_price_bgl, 4);
              const curTotal = roundDecimals(
                item.quantity * item.current_price_bgl,
                4
              );
              const itemPnlBgl = roundDecimals(curTotal - costTotal, 2);
              const roiPct =
                costTotal > 0 ? roundDecimals((itemPnlBgl / costTotal) * 100, 1) : 0;
              const isGain = itemPnlBgl >= 0;
              const isEditing = editingId === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#0B0E14] border border-[#1E2536] hover:border-[#2C354C] p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {item.item_name}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#171C2B] text-slate-300 border border-[#262D3E]">
                        x{item.quantity}
                      </span>
                      {item.category_label && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-violet-500/10 text-violet-300 border border-violet-500/25">
                          {item.category_label}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono tabular-nums">
                      <span>
                        BUY @{' '}
                        <strong className="text-slate-200">
                          {item.buy_price_bgl} BGL
                        </strong>
                        /u
                      </span>

                      {isEditing ? (
                        <span className="inline-flex items-center gap-1">
                          <span className="text-cyan-300">CUR:</span>
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={editValueBgl}
                            onChange={(e) => setEditValueBgl(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') confirmEdit(item.id);
                              if (e.key === 'Escape') cancelEdit();
                            }}
                            autoFocus
                            className="w-20 px-2 py-0.5 rounded bg-[#141926] border border-cyan-500/60 text-white text-xs focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => confirmEdit(item.id)}
                            disabled={savingEdit}
                            className="p-1 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                            title="Simpan valuasi"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                            title="Batal"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer group"
                          title="Edit harga market terkini (Current Valuation)"
                        >
                          <span>
                            CUR @{' '}
                            <strong className="text-cyan-300">
                              {item.current_price_bgl} BGL
                            </strong>
                            /u
                          </span>
                          <Pencil className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                        </button>
                      )}

                      <span className="text-slate-500">
                        Val: {curTotal.toFixed(2)} BGL (
                        {formatIDR(Math.round(curTotal * bglRateIdr))})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right font-mono tabular-nums">
                      <div
                        className={cn(
                          'text-xs font-bold',
                          isGain ? 'text-emerald-400' : 'text-rose-400'
                        )}
                      >
                        {isGain ? '+' : ''}
                        {itemPnlBgl.toFixed(2)} BGL
                      </div>
                      <div
                        className={cn(
                          'text-[10px]',
                          isGain ? 'text-emerald-300/80' : 'text-rose-300/80'
                        )}
                      >
                        ROI {roiPct >= 0 ? '+' : ''}
                        {roiPct}%
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSellItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      Jual
                    </button>

                    {onDeleteVaultItem &&
                      (confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void confirmDelete(item.id)}
                            disabled={deletingId === item.id}
                            className="px-2 py-1 rounded bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-bold cursor-pointer"
                          >
                            {deletingId === item.id ? '...' : 'Hapus'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-1 rounded bg-slate-800 text-slate-300 text-[10px] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Hapus aset dari Vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ))}
                  </div>
                </div>
              );
            })
          )
        ) : soldItems.length === 0 ? (
          <div className="py-10 px-4 rounded-xl bg-[#0B0E14] border border-dashed border-[#262D3E] text-center">
            <p className="text-sm text-slate-300 font-medium">
              Belum ada histori penjualan aset Vault
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Saat aset di tab Active dijual, Realized PnL &amp; ROI otomatis
              tercatat di sini.
            </p>
          </div>
        ) : (
          soldItems.map((item) => {
            const pnl = item.realized_pnl_bgl ?? 0;
            const roi = item.roi_percent ?? 0;
            const isGain = pnl >= 0;

            return (
              <div
                key={item.id}
                className="rounded-xl bg-[#0B0E14] border border-[#1E2536] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {item.item_name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-[#171C2B] text-slate-300">
                      x{item.quantity}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      SOLD → {item.sold_to_wallet === 'BANK_IDR' ? 'Bank IDR' : 'GTPS BGL'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono tabular-nums">
                    <span>Modal: {roundDecimals(item.buy_price_bgl * item.quantity, 2)} BGL</span>
                    <span>
                      Terjual:{' '}
                      <strong className="text-white">
                        {item.sell_price_bgl ?? 0} BGL
                      </strong>{' '}
                      ({formatIDR(item.sell_price_idr ?? 0)})
                    </span>
                    {item.sold_at && (
                      <span className="text-slate-500">
                        {new Date(item.sold_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right font-mono tabular-nums">
                    <div
                      className={cn(
                        'text-xs font-bold',
                        isGain ? 'text-emerald-400' : 'text-rose-400'
                      )}
                    >
                      {isGain ? '+' : ''}
                      {Number(pnl).toFixed(2)} BGL
                    </div>
                    <div
                      className={cn(
                        'text-[10px]',
                        isGain ? 'text-emerald-300/80' : 'text-rose-300/80'
                      )}
                    >
                      Realized ROI {roi >= 0 ? '+' : ''}
                      {Number(roi).toFixed(1)}%
                    </div>
                  </div>
                  {onDeleteVaultItem &&
                    (confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void confirmDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="px-2 py-1 rounded bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-bold cursor-pointer"
                        >
                          {deletingId === item.id ? '...' : 'Hapus'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1.5 py-1 rounded bg-slate-800 text-slate-300 text-[10px] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Hapus histori item ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
