import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Timer, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FocusTimerCardProps {
  subjects: string[];
  onLogSession: (input: {
    subject: string;
    duration_minutes: number;
    started_at: string;
    ended_at: string;
  }) => Promise<void>;
}

const PRESETS = [25, 45, 60];

export default function FocusTimerCard({ subjects, onLogSession }: FocusTimerCardProps) {
  const uniqueSubjects = useMemo(() => {
    const base = Array.from(new Set(subjects.filter(Boolean)));
    return base.length > 0 ? base : ['Algoritma & Struktur Data', 'Sistem Operasi', 'General Study'];
  }, [subjects]);

  const [selectedSubject, setSelectedSubject] = useState(uniqueSubjects[0]);
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customInput, setCustomInput] = useState('30');
  const [showCustom, setShowCustom] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [saving, setSaving] = useState(false);

  const startedAtRef = useRef<string | null>(null);

  useEffect(() => {
    if (!uniqueSubjects.includes(selectedSubject) && uniqueSubjects.length > 0) {
      setSelectedSubject(uniqueSubjects[0]);
    }
  }, [uniqueSubjects, selectedSubject]);

  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const canFinishAndSave = elapsedSeconds >= 60 && !saving;

  const handleCompleteLog = async (minutesToLog: number) => {
    if (minutesToLog < 1 || saving) return;
    setSaving(true);
    const endedAt = new Date().toISOString();
    const startedAt =
      startedAtRef.current ||
      new Date(Date.now() - minutesToLog * 60000).toISOString();
    try {
      await onLogSession({
        subject: selectedSubject,
        duration_minutes: minutesToLog,
        started_at: startedAt,
        ended_at: endedAt,
      });
    } catch {
      // Error surfaced via parent toast
    } finally {
      setIsRunning(false);
      setSecondsLeft(durationMinutes * 60);
      startedAtRef.current = null;
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void handleCompleteLog(durationMinutes);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, durationMinutes]);

  const handleSelectPreset = (mins: number) => {
    setShowCustom(false);
    setIsRunning(false);
    startedAtRef.current = null;
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Math.max(1, Math.min(240, parseInt(customInput, 10) || 25));
    setIsRunning(false);
    startedAtRef.current = null;
    setDurationMinutes(val);
    setSecondsLeft(val * 60);
    setShowCustom(false);
  };

  const handleToggleRun = () => {
    if (!isRunning && !startedAtRef.current) {
      startedAtRef.current = new Date().toISOString();
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    startedAtRef.current = null;
    setSecondsLeft(durationMinutes * 60);
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  // SVG Ring progress
  const size = 112;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? secondsLeft / totalSeconds : 1;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Focus Session
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-semibold text-cyan-300">
          <Sparkles className="w-2.5 h-2.5" />
          <span>Auto-log to Analytics</span>
        </span>
      </div>

      {/* Subject Dropdown + Preset Pills */}
      <div className="space-y-2">
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          disabled={isRunning}
          className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-semibold text-white focus:outline-none focus:border-cyan-500/70 disabled:opacity-60"
        >
          {uniqueSubjects.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={cn(
                'flex-1 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all',
                !showCustom && durationMinutes === p
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                  : 'bg-[#0B0E16] border-[#1E2536] text-slate-400 hover:text-white'
              )}
            >
              {p}m
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowCustom((prev) => !prev)}
            className={cn(
              'px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all',
              showCustom
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                : 'bg-[#0B0E16] border-[#1E2536] text-slate-400 hover:text-white'
            )}
          >
            Custom
          </button>
        </div>

        {showCustom && (
          <form onSubmit={handleApplyCustom} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={240}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="flex-1 px-2.5 py-1 rounded-lg bg-[#0B0E16] border border-cyan-500/40 text-xs font-mono text-white focus:outline-none"
              placeholder="Menit..."
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-cyan-500 text-[#041410] text-xs font-bold"
            >
              Set
            </button>
          </form>
        )}
      </div>

      {/* Cyan Circular Ring + Large JetBrains Mono Countdown */}
      <div className="flex items-center justify-center py-1">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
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
              stroke="#06B6D4"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.65)]"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-xl font-extrabold tabular-nums text-white tracking-tight">
              {minsDisplay}:{secsDisplay}
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-wider text-cyan-400">
              {isRunning ? 'FOCUSING' : elapsedSeconds >= 60 ? `${elapsedMinutes}m LOGGABLE` : 'READY'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleToggleRun}
          className={cn(
            'col-span-2 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-glow-cyan',
            isRunning
              ? 'bg-amber-500 hover:bg-amber-400 text-[#1A110B]'
              : 'bg-cyan-500 hover:bg-cyan-400 text-[#041410]'
          )}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="py-2 px-2.5 rounded-xl bg-[#0B0E16] hover:bg-[#141926] border border-[#262D3E] text-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <button
        type="button"
        disabled={!canFinishAndSave}
        onClick={() => void handleCompleteLog(Math.max(1, elapsedMinutes))}
        className="w-full py-1.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>
          {saving
            ? 'Menyimpan ke Analytics...'
            : canFinishAndSave
            ? `Finish & Save (${elapsedMinutes} Menit)`
            : 'Finish & Save (Min 1 Menit)'}
        </span>
      </button>
    </div>
  );
}
