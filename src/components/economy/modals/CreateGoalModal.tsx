import React, { useState, useEffect } from 'react';
import { X, Target } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type {
  EconomyCategory,
  EconomyGoal,
  GoalMetricSource,
  UpsertGoalInput,
} from '../../../types/economy';

interface CreateGoalModalProps {
  isOpen: boolean;
  editingGoal: EconomyGoal | null;
  categories: EconomyCategory[];
  onClose: () => void;
  onSaveGoal: (input: UpsertGoalInput) => Promise<void>;
}

const SOURCE_OPTIONS: Array<{
  value: GoalMetricSource;
  label: string;
  unitHint: string;
}> = [
  {
    value: 'total_net_worth_idr',
    label: 'Total Master Net Worth (IDR)',
    unitHint: 'Target nominal dalam Rupiah (IDR)',
  },
  {
    value: 'bank_idr_balance',
    label: 'Saldo Bank IDR',
    unitHint: 'Target nominal Rupiah di Dompet Digital',
  },
  {
    value: 'gtps_total_black',
    label: 'Total Kekayaan GTPS (BLACK)',
    unitHint: 'Target dalam jumlah BLACK (Liquid + Vault)',
  },
  {
    value: 'gtps_total_bgl',
    label: 'Total Kekayaan GTPS (BGL)',
    unitHint: 'Target dalam jumlah BGL (Liquid + Vault)',
  },
  {
    value: 'category_profit_idr',
    label: 'Profit Kategori Tertentu (IDR)',
    unitHint: 'Mengikuti total profit kategori terpilih (IDR)',
  },
];

const ACCENTS: EconomyGoal['accent_color'][] = [
  'emerald',
  'violet',
  'cyan',
  'amber',
];

export default function CreateGoalModal({
  isOpen,
  editingGoal,
  categories,
  onClose,
  onSaveGoal,
}: CreateGoalModalProps) {
  const [title, setTitle] = useState('');
  const [metricSource, setMetricSource] =
    useState<GoalMetricSource>('total_net_worth_idr');
  const [categoryId, setCategoryId] = useState<string>('');
  const [targetValue, setTargetValue] = useState('');
  const [deadline, setDeadline] = useState('');
  const [accentColor, setAccentColor] =
    useState<EconomyGoal['accent_color']>('emerald');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setMetricSource(editingGoal.metric_source);
      setCategoryId(editingGoal.category_id || '');
      setTargetValue(String(editingGoal.target_value));
      setDeadline(editingGoal.deadline ? editingGoal.deadline.slice(0, 10) : '');
      setAccentColor(editingGoal.accent_color || 'emerald');
    } else {
      setTitle('');
      setMetricSource('total_net_worth_idr');
      setCategoryId(categories[0]?.id || '');
      setTargetValue('10000000');
      setDeadline('');
      setAccentColor('emerald');
    }
  }, [isOpen, editingGoal, categories]);

  if (!isOpen) return null;

  const activeSourceMeta =
    SOURCE_OPTIONS.find((s) => s.value === metricSource) || SOURCE_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(targetValue);
    if (!title.trim() || !Number.isFinite(numericTarget) || numericTarget <= 0 || saving) {
      return;
    }
    setSaving(true);
    try {
      await onSaveGoal({
        id: editingGoal?.id,
        title: title.trim(),
        metric_source: metricSource,
        category_id:
          metricSource === 'category_profit_idr' && categoryId ? categoryId : null,
        target_value: numericTarget,
        deadline: deadline || null,
        accent_color: accentColor,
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
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {editingGoal ? 'Edit Economic Goal' : 'Buat Target Ekonomi Baru'}
              </h3>
              <p className="text-xs text-slate-400">
                Terhubung realtime dengan kalkulasi database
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Nama Target
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Dana Darurat Rp 15 Juta / 2 BLACK Asset"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Sumber Metrik Live (Database)
            </label>
            <select
              value={metricSource}
              onChange={(e) => {
                const next = e.target.value as GoalMetricSource;
                setMetricSource(next);
                if (next === 'gtps_total_black') setTargetValue('1');
                else if (next === 'gtps_total_bgl') setTargetValue('100');
                else if (
                  metricSource === 'gtps_total_black' ||
                  metricSource === 'gtps_total_bgl'
                ) {
                  setTargetValue('5000000');
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white focus:outline-none focus:border-emerald-500/60"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              {activeSourceMeta.unitHint}
            </p>
          </div>

          {metricSource === 'category_profit_idr' && (
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Pilih Kategori Custom
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm text-white focus:outline-none focus:border-emerald-500/60"
              >
                {categories.length === 0 ? (
                  <option value="">Belum ada kategori</option>
                ) : (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.type})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Nominal Target
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm font-mono text-white focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Deadline (Opsional)
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-[#262D3E] text-sm font-mono text-white focus:outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Warna Aksen Progress
            </label>
            <div className="flex items-center gap-2">
              {ACCENTS.map((acc) => (
                <button
                  key={acc}
                  type="button"
                  onClick={() => setAccentColor(acc)}
                  className={cn(
                    'flex-1 py-2 rounded-xl border text-xs font-mono uppercase cursor-pointer transition-all',
                    accentColor === acc
                      ? 'border-white bg-[#171C2B] text-white font-bold'
                      : 'border-[#262D3E] bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                  )}
                >
                  {acc}
                </button>
              ))}
            </div>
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
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#07090E] text-xs font-bold cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editingGoal ? 'Update Target' : 'Simpan Target'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
