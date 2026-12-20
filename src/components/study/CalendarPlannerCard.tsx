import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Settings2,
  Check,
  Trash2,
  Plus,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  cn,
  formatIndonesianFullDate,
  formatIndonesianMonthYear,
  formatLocalDateISO,
} from '../../lib/utils';
import type { MonthCalendarDotsMap, StudyDailyTask } from '../../types/study';

interface CalendarPlannerCardProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  calendarYear: number;
  calendarMonth: number; // 0-indexed
  onChangeMonth: (year: number, monthIndex: number) => void;
  monthDots: MonthCalendarDotsMap;
  dailyTasks: StudyDailyTask[];
  loadingTasks: boolean;
  onToggleTask: (task: StudyDailyTask) => void;
  onCreateManualTask: (title: string) => Promise<void>;
  onDeleteTask: (taskId: string) => void;
  onOpenScheduleManager: () => void;
  taskInputRef?: React.RefObject<HTMLInputElement | null>;
  titleLabel?: string;
  scheduleButtonLabel?: string;
  autoBadgeLabel?: string;
  manualBadgeLabel?: string;
}

export default function CalendarPlannerCard({
  selectedDate,
  onSelectDate,
  calendarYear,
  calendarMonth,
  onChangeMonth,
  monthDots,
  dailyTasks,
  loadingTasks,
  onToggleTask,
  onCreateManualTask,
  onDeleteTask,
  onOpenScheduleManager,
  taskInputRef,
  titleLabel = 'Kalender Studi',
  scheduleButtonLabel = 'Atur Jadwal Matkul',
  autoBadgeLabel = 'AUTO • JADWAL MATKUL',
  manualBadgeLabel = 'MANUAL • PR/TUGAS',
}: CalendarPlannerCardProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const todayStr = formatLocalDateISO(new Date());

  // Build Sunday-first 7-column calendar cells
  const firstDayDow = new Date(calendarYear, calendarMonth, 1).getDay(); // 0=Min..6=Sab
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  const cells: Array<{ day: number; dateStr: string } | null> = [];
  for (let i = 0; i < firstDayDow; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, dateStr });
  }

  const handlePrevMonth = () => {
    const d = new Date(calendarYear, calendarMonth - 1, 1);
    onChangeMonth(d.getFullYear(), d.getMonth());
  };

  const handleNextMonth = () => {
    const d = new Date(calendarYear, calendarMonth + 1, 1);
    onChangeMonth(d.getFullYear(), d.getMonth());
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreateManualTask(newTaskTitle.trim());
      setNewTaskTitle('');
    } catch {
      // Error surfaced via toast; preserve typed input
    } finally {
      setSubmitting(false);
    }
  };

  const doneCount = dailyTasks.filter((t) => t.is_completed).length;
  const totalCount = dailyTasks.length;

  useEffect(() => {
    // Keep month synced if selectedDate changes outside
  }, [selectedDate]);

  return (
    <div className="obsidian-card p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* LEFT HALF: Monthly Square Calendar (6 of 12 inside card) */}
      <div className="lg:col-span-6 flex flex-col justify-between gap-3 lg:border-r lg:border-[#1E2536] lg:pr-5">
        <div>
          {/* Month Header + Jadwal Matkul Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {titleLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenScheduleManager}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141926] hover:bg-[#1B2233] border border-[#262D3E] text-[11px] font-semibold text-violet-300 transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{scheduleButtonLabel}</span>
            </button>
          </div>

          {/* Month Switcher Bar */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926] transition-colors"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-white tracking-wide">
              {formatIndonesianMonthYear(calendarYear, calendarMonth)}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926] transition-colors"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <span key={d} className="text-[10px] font-bold uppercase text-slate-500">
                {d}
              </span>
            ))}
          </div>

          {/* Square Date Grid (aspect-square strictly enforced!) */}
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;
              const dots = monthDots[cell.dateStr];

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => onSelectDate(cell.dateStr)}
                  className={cn(
                    'aspect-square w-full rounded-xl flex flex-col items-center justify-center relative transition-all text-xs font-mono tabular-nums font-semibold',
                    isSelected
                      ? 'bg-[#7C3AED] text-white shadow-glow-violet border border-violet-300/60 scale-[1.03]'
                      : isToday
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25'
                      : 'bg-[#0B0E16] text-slate-300 border border-[#1E2536] hover:border-[#334155] hover:bg-[#141926]',
                    !isSelected && dots?.allDone && 'ring-1 ring-cyan-400/70'
                  )}
                >
                  <span>{cell.day}</span>

                  {/* Status Dots Row */}
                  {(dots?.hasAuto || dots?.hasManual || dots?.allDone) && (
                    <span className="flex items-center gap-0.5 mt-0.5">
                      {dots.hasAuto && (
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            isSelected ? 'bg-emerald-200' : 'bg-emerald-400'
                          )}
                          title="Jadwal Matkul Auto"
                        />
                      )}
                      {dots.hasManual && (
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            isSelected ? 'bg-amber-200' : 'bg-amber-400'
                          )}
                          title="PR / Tugas Manual"
                        />
                      )}
                      {dots.allDone && (
                        <span
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            isSelected ? 'bg-cyan-200' : 'bg-cyan-400'
                          )}
                          title="100% Selesai"
                        />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dot Legend */}
        <div className="pt-2 border-t border-[#1E2536] flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Auto Matkul</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>PR / Tugas</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 ring-1 ring-cyan-400/60" />
            <span>100% Done</span>
          </span>
        </div>
      </div>

      {/* RIGHT HALF: Realtime Target Harian Panel (6 of 12 inside card) */}
      <div className="lg:col-span-6 flex flex-col justify-between gap-3">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Selected Date Header & Ratio Badge */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#1E2536]">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <span>Target Harian</span>
                <Sparkles className="w-3 h-3 text-emerald-400" />
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5">
                {formatIndonesianFullDate(selectedDate)}
              </h3>
            </div>

            <span
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-mono font-bold tabular-nums border',
                totalCount > 0 && doneCount === totalCount
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-[#0B0E16] text-violet-300 border-[#262D3E]'
              )}
            >
              {doneCount}/{totalCount} Done
            </span>
          </div>

          {/* Tasks Scroll Area */}
          <div className="flex-1 space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {loadingTasks ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                <span>Menyinkronkan jadwal matkul &amp; tugas...</span>
              </div>
            ) : dailyTasks.length === 0 ? (
              <div className="py-10 px-4 rounded-xl bg-[#0B0E16] border border-dashed border-[#262D3E] text-center space-y-2">
                <p className="text-xs text-slate-400">
                  Belum ada jadwal matkul atau tugas di tanggal ini.
                </p>
                <button
                  type="button"
                  onClick={onOpenScheduleManager}
                  className="text-[11px] font-semibold text-violet-300 hover:text-violet-200 underline underline-offset-4"
                >
                  Atur Template Jadwal Matkul Mingguan
                </button>
              </div>
            ) : (
              dailyTasks.map((task) => {
                const isAuto = task.source === 'auto';
                return (
                  <div
                    key={task.id}
                    className={cn(
                      'group flex items-start gap-2.5 p-3 rounded-xl border transition-all',
                      task.is_completed
                        ? 'bg-[#0B0E16]/70 border-[#1E2536] opacity-70'
                        : 'bg-[#0B0E16] border-[#1E2536] hover:border-[#334155]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task)}
                      className={cn(
                        'w-[18px] h-[18px] mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-all',
                        task.is_completed
                          ? 'bg-emerald-500 border-emerald-500 text-[#041410]'
                          : 'border-slate-600 hover:border-emerald-400'
                      )}
                      aria-label="Toggle task"
                    >
                      {task.is_completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div
                      onClick={() => onToggleTask(task)}
                      className="flex-1 min-w-0 cursor-pointer"
                    >
                      <div
                        className={cn(
                          'text-xs font-semibold leading-snug',
                          task.is_completed ? 'line-through text-slate-500' : 'text-slate-100'
                        )}
                      >
                        {task.title}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border',
                            isAuto
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          )}
                        >
                          {isAuto ? autoBadgeLabel : manualBadgeLabel}
                        </span>
                        {task.time_slot && (
                          <span className="text-[10px] font-mono text-slate-400">
                            {task.time_slot}
                          </span>
                        )}
                      </div>
                    </div>

                    {(!isAuto || !task.schedule_id) && (
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-70 group-hover:opacity-100 transition-all shrink-0"
                        title="Hapus tugas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Inline Add Task Form */}
        <form onSubmit={handleAddSubmit} className="pt-2 border-t border-[#1E2536] flex gap-2">
          <input
            ref={taskInputRef}
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="+ Tambah target harian..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/70"
          />
          <button
            type="submit"
            disabled={submitting || !newTaskTitle.trim()}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
