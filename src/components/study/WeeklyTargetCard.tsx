import React, { useState } from 'react';
import { Target, Plus, Check, Trash2, CalendarClock } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { StudyWeeklyGoal, WeeklyProgressSummary } from '../../types/study';

interface WeeklyTargetCardProps {
  weeklyProgress: WeeklyProgressSummary;
  onAddGoal: (title: string, dueDate: string | null) => Promise<void>;
  onToggleGoal: (goal: StudyWeeklyGoal) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

export default function WeeklyTargetCard({
  weeklyProgress,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal,
}: WeeklyTargetCardProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const size = 94;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, weeklyProgress.percentage));
  const strokeDashoffset = circumference - (circumference * pct) / 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onAddGoal(title.trim(), dueDate || null);
      setTitle('');
      setDueDate('');
      setShowForm(false);
    } catch {
      // Error surfaced via toast; keep form open
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-violet-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Target Mingguan
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/35 text-[11px] font-semibold text-violet-300 transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>Target mingguan</span>
        </button>
      </div>

      {/* Violet Circular Ring + Summary */}
      <div className="flex items-center gap-4 py-1">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <defs>
              <linearGradient id="weeklyVioletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#1E2536"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="url(#weeklyVioletGrad)"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-extrabold font-mono tabular-nums text-white">
              {pct}%
            </span>
            <span className="text-[9px] uppercase tracking-wider text-violet-300 font-bold">
              WEEK
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-xs font-bold text-white">
            {weeklyProgress.completedTasks} / {weeklyProgress.totalTasks} Tugas Tuntas
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Gabungan tugas harian minggu ini ({weeklyProgress.dailyDone}/{weeklyProgress.dailyTotal}) &amp; target mingguan ({weeklyProgress.goalsDone}/{weeklyProgress.goalsTotal}).
          </p>
          <div className="text-[10px] font-mono text-slate-500">
            {weeklyProgress.weekStart} s/d {weeklyProgress.weekEnd}
          </div>
        </div>
      </div>

      {/* Inline Add Weekly Goal Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-3 rounded-xl bg-[#0B0E16] border border-violet-500/35 space-y-2"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Target mingguan atau deadline baru..."
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F131C] border border-[#262D3E] text-xs text-white focus:outline-none focus:border-violet-400"
          />
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0F131C] border border-[#262D3E] text-[11px] font-mono text-slate-200 focus:outline-none focus:border-violet-400"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* Standalone Weekly Goals List */}
      <div className="space-y-1.5 max-h-[126px] overflow-y-auto pr-1">
        {weeklyProgress.goals.length === 0 ? (
          <div className="py-3 text-center text-[11px] text-slate-500 bg-[#0B0E16] rounded-xl border border-dashed border-[#1E2536]">
            Belum ada target mingguan khusus.
          </div>
        ) : (
          weeklyProgress.goals.map((goal) => (
            <div
              key={goal.id}
              className="group flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] hover:border-violet-500/35 transition-colors"
            >
              <button
                type="button"
                onClick={() => onToggleGoal(goal)}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
              >
                <span
                  className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                    goal.is_completed
                      ? 'bg-violet-500 border-violet-500 text-white'
                      : 'border-slate-600 group-hover:border-violet-400'
                  )}
                >
                  {goal.is_completed && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span
                  className={cn(
                    'text-xs truncate',
                    goal.is_completed ? 'line-through text-slate-500' : 'text-slate-200 font-medium'
                  )}
                >
                  {goal.title}
                </span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {goal.due_date && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#141926] text-[10px] font-mono text-amber-300">
                    <CalendarClock className="w-2.5 h-2.5" />
                    {goal.due_date.slice(5)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteGoal(goal.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 opacity-70 group-hover:opacity-100"
                  title="Hapus target"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
