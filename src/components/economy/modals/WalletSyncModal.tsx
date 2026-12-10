import React, { useState, useEffect } from 'react';
import { X, RefreshCw } from 'lucide-react';
import type { WalletBalancesMap, WalletCurrencyCode } from '../../../types/economy';

interface WalletSyncModalProps {
  isOpen: boolean;
  wallets: WalletBalancesMap;
  onClose: () => void;
  onSaveWallets: (next: WalletBalancesMap) => Promise<void>;
}

const FIELDS: Array<{
  code: WalletCurrencyCode;
  label: string;
  hint: string;
  step: string;
}> = [
  { code: 'GTPS_BLACK', label: 'Black Gem Lock (BLACK)', hint: '1 BLACK = 100 BGL', step: 'any' },
  { code: 'GTPS_BGL', label: 'Blue Gem Lock (BGL)', hint: '1 BGL = 100 DL', step: 'any' },
  { code: 'GTPS_DL', label: 'Diamond Lock (DL)', hint: '1 DL = 100 WL', step: 'any' },
  { code: 'GTPS_WL', label: 'World Lock (WL)', hint: 'Satuan dasar GTPS', step: '1' },
  { code: 'BANK_IDR', label: 'Dompet Digital Utama (Bank IDR)', hint: 'Rupiah', step: '1000' },
];

export default function WalletSyncModal({
  isOpen,
  wallets,
  onClose,
  onSaveWallets,
}: WalletSyncModalProps) {
  const [draft, setDraft] = useState<Record<WalletCurrencyCode, string>>({
    GTPS_BLACK: String(wallets.GTPS_BLACK),
    GTPS_BGL: String(wallets.GTPS_BGL),
    GTPS_DL: String(wallets.GTPS_DL),
    GTPS_WL: String(wallets.GTPS_WL),
    BANK_IDR: String(wallets.BANK_IDR),
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft({
        GTPS_BLACK: String(wallets.GTPS_BLACK),
        GTPS_BGL: String(wallets.GTPS_BGL),
        GTPS_DL: String(wallets.GTPS_DL),
        GTPS_WL: String(wallets.GTPS_WL),
        BANK_IDR: String(wallets.BANK_IDR),
      });
    }
  }, [isOpen, wallets]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const parsed: WalletBalancesMap = {
        GTPS_BLACK: Math.max(0, Number(draft.GTPS_BLACK) || 0),
        GTPS_BGL: Math.max(0, Number(draft.GTPS_BGL) || 0),
        GTPS_DL: Math.max(0, Number(draft.GTPS_DL) || 0),
        GTPS_WL: Math.max(0, Number(draft.GTPS_WL) || 0),
        BANK_IDR: Math.max(0, Number(draft.BANK_IDR) || 0),
      };
      await onSaveWallets(parsed);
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
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Sync Saldo Dompet</h3>
              <p className="text-xs text-slate-400">
                Kalibrasi saldo aktual GTPS Liquid &amp; Bank IDR Anda.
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

        <form onSubmit={handleSubmit} className="space-y-3">
          {FIELDS.map((field) => (
            <div key={field.code}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-300">
                  {field.label}
                </label>
                <span className="text-[10px] font-mono text-slate-500">{field.hint}</span>
              </div>
              <input
                type="number"
                min={0}
                step={field.step}
                value={draft[field.code]}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    [field.code]: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          ))}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#1E2536]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Kalibrasi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
