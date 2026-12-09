import React, { useState } from 'react';
import { X, PackagePlus } from 'lucide-react';
import type { AddVaultItemInput } from '../../../types/economy';

interface AddVaultItemModalProps {
  isOpen: boolean;
  availableBgl: number;
  onClose: () => void;
  onAddVaultItem: (input: AddVaultItemInput) => Promise<void>;
}

export default function AddVaultItemModal({
  isOpen,
  availableBgl,
  onClose,
  onAddVaultItem,
}: AddVaultItemModalProps) {
  const [itemName, setItemName] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('Farming Machine');
  const [quantity, setQuantity] = useState('1');
  const [buyPriceBgl, setBuyPriceBgl] = useState('10');
  const [currentPriceBgl, setCurrentPriceBgl] = useState('12');
  const [notes, setNotes] = useState('');
  const [deductFromWallet, setDeductFromWallet] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const totalBuyBgl = (Number(quantity) || 0) * (Number(buyPriceBgl) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || saving) return;
    setSaving(true);
    try {
      await onAddVaultItem({
        item_name: itemName.trim(),
        category_label: categoryLabel.trim() || 'GTPS Relic',
        quantity: Math.max(1, parseInt(quantity, 10) || 1),
        buy_price_bgl: Number(buyPriceBgl) || 0,
        current_price_bgl: Number(currentPriceBgl) || 0,
        notes: notes.trim() || null,
        deduct_from_wallet: deductFromWallet,
      });
      setItemName('');
      setNotes('');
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
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/35 flex items-center justify-center text-violet-300">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Tambah Aset Vault (HOLD)</h3>
              <p className="text-xs text-slate-400">
                Simpan item berharga GTPS beserta modal beli &amp; valuasi pasar.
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
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Nama Item / World *
            </label>
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Contoh: Rayman's Fist, Magplant 5000"
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-violet-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Kategori
              </label>
              <select
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-violet-400"
              >
                <option value="Farming Machine">Farming Machine</option>
                <option value="Legendary Hand">Legendary Hand</option>
                <option value="Auto Collector">Auto Collector</option>
                <option value="Cosmetic Relic">Cosmetic Relic</option>
                <option value="World Property">World Property</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Jumlah (Qty) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-violet-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Harga Beli / Unit (BGL) *
              </label>
              <input
                type="number"
                min={0}
                step="any"
                required
                value={buyPriceBgl}
                onChange={(e) => setBuyPriceBgl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-violet-400"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Valuasi Sekarang / Unit (BGL) *
              </label>
              <input
                type="number"
                min={0}
                step="any"
                required
                value={currentPriceBgl}
                onChange={(e) => setCurrentPriceBgl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-violet-400"
              />
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan lokasi world / sumber (opsional)..."
            className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-400"
          />

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0B0E16] border border-[#1E2536] cursor-pointer">
            <input
              type="checkbox"
              checked={deductFromWallet}
              onChange={(e) => setDeductFromWallet(e.target.checked)}
              className="mt-0.5 accent-emerald-500"
            />
            <div className="text-xs">
              <div className="font-semibold text-slate-200">
                Potong modal beli ({totalBuyBgl} BGL) dari GTPS Liquid BGL
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                Saldo BGL tersedia: {availableBgl} BGL
              </div>
            </div>
          </label>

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
              disabled={saving || !itemName.trim()}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : '+ Simpan ke Vault'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
