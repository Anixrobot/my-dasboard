import React, { useState, useEffect } from 'react';
import { X, BadgeDollarSign } from 'lucide-react';
import {
  formatBglNumber,
  formatIDR,
  roundDecimals,
} from '../../../utils/economyMath';
import type { EconomyVaultItem, SellVaultItemInput } from '../../../types/economy';

interface SellVaultItemModalProps {
  item: EconomyVaultItem | null;
  bglRateIdr: number;
  onClose: () => void;
  onSellConfirm: (input: SellVaultItemInput) => Promise<void>;
}

export default function SellVaultItemModal({
  item,
  bglRateIdr,
  onClose,
  onSellConfirm,
}: SellVaultItemModalProps) {
  const [sellQty, setSellQty] = useState('1');
  const [sellCurrency, setSellCurrency] = useState<'BGL' | 'IDR'>('BGL');
  const [sellPriceAmount, setSellPriceAmount] = useState('');
  const [destinationWallet, setDestinationWallet] = useState<'GTPS_BGL' | 'BANK_IDR'>(
    'GTPS_BGL'
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!item) return;
    setSellQty(String(item.quantity));
    setSellCurrency('BGL');
    setDestinationWallet('GTPS_BGL');
    setSellPriceAmount(
      String(roundDecimals(item.quantity * item.current_price_bgl, 4))
    );
  }, [item]);

  if (!item) return null;

  const qtyNum = Math.max(1, Math.min(item.quantity, parseInt(sellQty, 10) || 1));
  const priceNum = Number(sellPriceAmount) || 0;

  const totalSellBgl =
    sellCurrency === 'BGL'
      ? priceNum
      : bglRateIdr > 0
      ? roundDecimals(priceNum / bglRateIdr, 4)
      : 0;

  const totalSellIdr =
    sellCurrency === 'IDR'
      ? Math.round(priceNum)
      : Math.round(priceNum * bglRateIdr);

  const costBasisBgl = roundDecimals(item.buy_price_bgl * qtyNum, 4);
  const realizedPnlBgl = roundDecimals(totalSellBgl - costBasisBgl, 4);
  const roiPct =
    costBasisBgl > 0 ? roundDecimals((realizedPnlBgl / costBasisBgl) * 100, 2) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (priceNum <= 0 || saving) return;
    setSaving(true);
    try {
      await onSellConfirm({
        item,
        sell_quantity: qtyNum,
        sell_price_amount: priceNum,
        sell_price_currency: sellCurrency,
        destination_wallet: destinationWallet,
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
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-300">
              <BadgeDollarSign className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Auto-Sell Vault Item</h3>
              <p className="text-xs text-slate-400">
                {item.item_name} (Tersedia: {item.quantity}x)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Qty Dijual (Max {item.quantity})
              </label>
              <input
                type="number"
                min={1}
                max={item.quantity}
                required
                value={sellQty}
                onChange={(e) => {
                  const nextQ = Math.max(
                    1,
                    Math.min(item.quantity, parseInt(e.target.value, 10) || 1)
                  );
                  setSellQty(e.target.value);
                  if (sellCurrency === 'BGL') {
                    setSellPriceAmount(
                      String(roundDecimals(nextQ * item.current_price_bgl, 4))
                    );
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Mata Uang Harga Jual
              </label>
              <select
                value={sellCurrency}
                onChange={(e) => {
                  const nextCur = e.target.value as 'BGL' | 'IDR';
                  setSellCurrency(nextCur);
                  if (nextCur === 'IDR' && bglRateIdr > 0) {
                    setSellPriceAmount(
                      String(Math.round(qtyNum * item.current_price_bgl * bglRateIdr))
                    );
                    setDestinationWallet('BANK_IDR');
                  } else {
                    setSellPriceAmount(
                      String(roundDecimals(qtyNum * item.current_price_bgl, 4))
                    );
                    setDestinationWallet('GTPS_BGL');
                  }
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="BGL">BGL</option>
                <option value="IDR">IDR (Rupiah)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Total Harga Jual Aktual ({sellCurrency})
            </label>
            <input
              type="number"
              min="0.01"
              step="any"
              required
              value={sellPriceAmount}
              onChange={(e) => setSellPriceAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Masuk ke Destination Wallet
            </label>
            <select
              value={destinationWallet}
              onChange={(e) =>
                setDestinationWallet(e.target.value as 'GTPS_BGL' | 'BANK_IDR')
              }
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="GTPS_BGL">
                GTPS Liquid Wallet (+{formatBglNumber(totalSellBgl)} BGL)
              </option>
              <option value="BANK_IDR">
                Dompet Digital Utama (+{formatIDR(totalSellIdr)})
              </option>
            </select>
          </div>

          {/* Live PnL & ROI Preview */}
          <div className="p-3.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span>Modal Beli ({qtyNum}x):</span>
              <span>{formatBglNumber(costBasisBgl)} BGL</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Realized PnL:</span>
              <span
                className={
                  realizedPnlBgl >= 0
                    ? 'text-emerald-400 font-bold'
                    : 'text-rose-400 font-bold'
                }
              >
                {realizedPnlBgl >= 0 ? '+' : ''}
                {formatBglNumber(realizedPnlBgl)} BGL ({roiPct >= 0 ? '+' : ''}
                {roiPct}% ROI)
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1E2536]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || priceNum <= 0}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {saving ? 'Menjual...' : 'Konfirmasi Jual & Cairkan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
