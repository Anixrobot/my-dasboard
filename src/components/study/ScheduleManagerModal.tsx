import React, { useState } from 'react';
import { X, CalendarPlus, Trash2, Power, Clock, MapPin } from 'lucide-react';
import { DAY_OF_WEEK_LABELS, cn } from '../../lib/utils';
import type {
  AccentTheme,
  StudyCourseSchedule,
  UpsertCourseScheduleInput,
} from '../../types/study';

interface ScheduleManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedules: StudyCourseSchedule[];
  onUpsertSchedule: (input: UpsertCourseScheduleInput) => Promise<void>;
  onDeleteSchedule: (scheduleId: string) => Promise<void>;
  modalTitle?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  codeLabel?: string;
  codePlaceholder?: string;
}

const ACCENT_OPTIONS: { value: AccentTheme; label: string; dot: string }[] = [
  { value: 'emerald', label: 'Emerald', dot: 'bg-emerald-400' },
  { value: 'violet', label: 'Violet', dot: 'bg-violet-400' },
  { value: 'cyan', label: 'Cyan', dot: 'bg-cyan-400' },
  { value: 'indigo', label: 'Indigo', dot: 'bg-indigo-400' },
  { value: 'gold', label: 'Gold', dot: 'bg-amber-400' },
];

export default function ScheduleManagerModal({
  isOpen,
  onClose,
  schedules,
  onUpsertSchedule,
  onDeleteSchedule,
  modalTitle = 'Atur Jadwal Matkul Mingguan',
  nameLabel = 'Nama Mata Kuliah *',
  namePlaceholder = 'Contoh: Algoritma & Struktur Data',
  codeLabel = 'Kode Matkul',
  codePlaceholder = 'IF204',
}: ScheduleManagerModalProps) {
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('');
  const [accentColor, setAccentColor] = useState<AccentTheme>('emerald');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim() || saving) return;
    setSaving(true);
    try {
      await onUpsertSchedule({
        course_name: courseName.trim(),
        course_code: courseCode.trim() || null,
        day_of_week: dayOfWeek,
        start_time: startTime,
        end_time: endTime || null,
        room: room.trim() || null,
        accent_color: accentColor,
        is_active: true,
      });
      setCourseName('');
      setCourseCode('');
      setRoom('');
    } catch {
      // Error surfaced via toast; preserve fields
    } finally {
      setSaving(false);
    }
  };

  const getDayLabel = (dow: number) =>
    DAY_OF_WEEK_LABELS.find((d) => d.value === dow)?.label || 'Hari';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl obsidian-card p-6 border border-[#262D3E] max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2536]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/35 flex items-center justify-center text-violet-300">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {modalTitle}
              </h3>
              <p className="text-xs text-slate-400">
                Jadwal aktif otomatis ter-generate ke Target Harian saat tanggal dipilih.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141926]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-2xl bg-[#0B0E16] border border-[#1E2536] space-y-3 mb-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                {nameLabel}
              </label>
              <input
                type="text"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder={namePlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                {codeLabel}
              </label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder={codePlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Hari
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs text-white focus:outline-none focus:border-violet-500"
              >
                {DAY_OF_WEEK_LABELS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Mulai
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Selesai
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Ruangan
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Lab 3"
                className="w-full px-3 py-2 rounded-xl bg-[#0F131C] border border-[#262D3E] text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-slate-400">Warna:</span>
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAccentColor(opt.value)}
                  className={cn(
                    'flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] border transition-all',
                    accentColor === opt.value
                      ? 'bg-[#141926] border-violet-400 text-white'
                      : 'bg-transparent border-[#1E2536] text-slate-400'
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full', opt.dot)} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-bold shadow-glow-emerald transition-all disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : '+ Simpan Jadwal Matkul'}
            </button>
          </div>
        </form>

        {/* Existing Schedules List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {schedules.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Belum ada jadwal matkul rutin. Tambahkan di atas!
            </div>
          ) : (
            schedules.map((sched) => (
              <div
                key={sched.id}
                className={cn(
                  'p-3 rounded-xl border flex items-center justify-between gap-3 transition-all',
                  sched.is_active
                    ? 'bg-[#0B0E16] border-[#1E2536]'
                    : 'bg-[#0B0E16]/50 border-[#1E2536] opacity-55'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-[10px] font-bold text-violet-300">
                      {getDayLabel(sched.day_of_week)}
                    </span>
                    {sched.course_code && (
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        [{sched.course_code}]
                      </span>
                    )}
                    <span className="text-xs font-bold text-white truncate">
                      {sched.course_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      {sched.start_time}
                      {sched.end_time ? ` - ${sched.end_time}` : ''}
                    </span>
                    {sched.room && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-400" />
                        {sched.room}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpsertSchedule({
                        id: sched.id,
                        course_name: sched.course_name,
                        course_code: sched.course_code,
                        day_of_week: sched.day_of_week,
                        start_time: sched.start_time,
                        end_time: sched.end_time,
                        room: sched.room,
                        accent_color: sched.accent_color,
                        is_active: !sched.is_active,
                      })
                    }
                    className={cn(
                      'p-1.5 rounded-lg border text-xs transition-colors',
                      sched.is_active
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                    )}
                    title={sched.is_active ? 'Nonaktifkan sementara' : 'Aktifkan kembali'}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSchedule(sched.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Hapus jadwal"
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
