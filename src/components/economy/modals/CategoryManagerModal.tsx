import React, { useState, useEffect } from 'react';
import { X, Tags, Trash2, Edit2, Plus } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type {
  CategoryType,
  EconomyCategory,
  UpsertCategoryInput,
} from '../../../types/economy';

interface CategoryManagerModalProps {
  isOpen: boolean;
  categories: EconomyCategory[];
  onClose: () => void;
  onUpsertCategory: (input: UpsertCategoryInput) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

const COLOR_SWATCHES = [
  '#10B981', // Emerald
  '#A78BFA', // Violet
  '#06B6D4', // Cyan
  '#F59E0B', // Gold
  '#FB7185', // Rose
  '#818CF8', // Indigo
];

const ICON_OPTIONS = [
  'sprout',
  'coins',
  'code',
  'shopping-bag',
  'gamepad',
  'sparkles',
  'wrench',
];

export default function CategoryManagerModal({
  isOpen,
  categories,
  onClose,
  onUpsertCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('INCOME');
  const [color, setColor] = useState('#10B981');
  const [icon, setIcon] = useState('coins');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEditingId(undefined);
      setName('');
      setType('INCOME');
      setColor('#10B981');
      setIcon('coins');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEdit = (cat: EconomyCategory) => {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onUpsertCategory({
        id: editingId,
        name: name.trim(),
        type,
        color,
        icon,
      });
      setEditingId(undefined);
      setName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl obsidian-card p-6 border border-[#262D3E] max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2536]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/35 flex items-center justify-center text-violet-300">
              <Tags className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Kelola Kategori Pemasukan &amp; Pengeluaran
              </h3>
              <p className="text-xs text-slate-400">
                Tambah, ubah, atau hapus kategori custom untuk Cashflow &amp; Donut Breakdown.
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

        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-2xl bg-[#0B0E16] border border-[#1E2536] space-y-3 mb-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Nama Kategori *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Jasa Web Dev / Farming World"
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs text-white focus:outline-none focus:border-violet-400"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Tipe
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CategoryType)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs font-bold text-white focus:outline-none focus:border-violet-400"
              >
                <option value="INCOME">INCOME (Masuk)</option>
                <option value="EXPENSE">EXPENSE (Keluar)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-slate-400">Warna:</span>
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  className={cn(
                    'w-6 h-6 rounded-full border-2 transition-transform',
                    color === swatch
                      ? 'border-white scale-110'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  )}
                  style={{ backgroundColor: swatch }}
                  aria-label={swatch}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-slate-400">Ikon:</span>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#0F131C] border border-[#262D3E] text-xs font-mono text-white"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(undefined);
                  setName('');
                }}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Batal Edit
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold transition-all disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
            </button>
          </div>
        </form>

        {/* Categories List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {categories.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Belum ada kategori custom. Tambahkan di atas!
            </div>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3 rounded-xl bg-[#0B0E16] border border-[#1E2536] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{cat.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {cat.type} • icon: {cat.icon}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-[#141926]"
                    title="Edit kategori"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteCategory(cat.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                    title="Hapus kategori"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
