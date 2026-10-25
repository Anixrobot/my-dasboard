import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ArchGauge({
  title = "TARGET HARIAN",
  percentage = 75,
  subtitle = "Pencapaian Target Hari Ini",
  activeTab = "day",
  onTabChange,
  items = [],
  onToggleItem,
  onAddItem,
}) {
  const { isMidnight } = useTheme();
  const [newText, setNewText] = useState("");
  const [newTag, setNewTag] = useState("");

  const radius = 70;
  const strokeWidth = 14;
  const arcLength = Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = arcLength - (arcLength * clamped) / 100;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddItem?.(newText.trim(), newTag.trim() || 'Umum');
    setNewText("");
    setNewTag("");
  };

  const gradientId = isMidnight ? 'archGradientMidnight' : 'archGradientForest';

  return (
    <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full transition-all duration-300 hover:shadow-bento-hover">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            {title}
          </span>
          {/* Day / Week Switcher Tabs */}
          <div className="flex items-center bg-[#f0f5f3] rounded-lg p-0.5 border border-[#e2ece9]">
            <button
              onClick={() => onTabChange?.('day')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'day'
                  ? isMidnight
                    ? 'bg-[#1e1b4b] text-white shadow-sm'
                    : 'bg-[#0d2e2b] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => onTabChange?.('week')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'week'
                  ? isMidnight
                    ? 'bg-[#1e1b4b] text-white shadow-sm'
                    : 'bg-[#0d2e2b] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Week
            </button>
          </div>
        </div>

        {/* Semi-Circle Gauge Visual */}
        <div className="relative flex flex-col items-center justify-center my-1">
          <svg width="180" height="105" viewBox="0 0 180 105" className="overflow-visible">
            <defs>
              <linearGradient id="archGradientForest" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#16a34a" />
              </linearGradient>
              <linearGradient id="archGradientMidnight" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            {/* Background Arch */}
            <path
              d="M 20 95 A 70 70 0 0 1 160 95"
              fill="none"
              stroke={isMidnight ? '#e2e8f8' : '#e6f2ed'}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            {/* Active Arc */}
            <path
              d="M 20 95 A 70 70 0 0 1 160 95"
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={strokeDashoffset}
              className="gauge-arc"
            />
          </svg>

          {/* Percentage Value inside arch */}
          <div className="absolute bottom-1 flex flex-col items-center text-center">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#0f2926] tracking-tight">
              {Math.round(clamped)}%
            </span>
            <span className="text-[11px] font-medium text-slate-500 -mt-0.5">
              {subtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Target Checklist */}
      <div className="mt-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => onToggleItem?.(item.id)}
              className={`group flex items-start gap-2.5 p-2 rounded-xl border text-xs cursor-pointer transition-all duration-200 ${
                item.done
                  ? 'bg-[#f4f8f6] border-[#e2ece9] text-slate-400'
                  : 'bg-white border-[#e6eee9] text-slate-800 hover:border-emerald-300 hover:bg-[#fafdfb]'
              }`}
            >
              <div
                className={`w-4 h-4 mt-0.5 rounded flex items-center justify-center border transition-colors ${
                  item.done
                    ? isMidnight
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'bg-emerald-500 border-emerald-500 text-white'
                    : 'border-slate-300 group-hover:border-emerald-500'
                }`}
              >
                {item.done && (
                  <span className="material-symbols-outlined text-[13px] font-bold">check</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`leading-snug truncate ${item.done ? 'line-through' : 'font-medium'}`}>
                  {item.text}
                </p>
                {item.tag && (
                  <span
                    className={`inline-block mt-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                      isMidnight
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {item.tag}
                  </span>
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="text-center py-4 text-xs text-slate-400">
              Belum ada target di tab ini.
            </div>
          )}
        </div>

        {/* Add Target Form */}
        <form onSubmit={handleAdd} className="mt-3 pt-2 border-t border-[#edf3f0] flex gap-1.5">
          <input
            type="text"
            placeholder="+ Target baru..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#d6e4df] focus:outline-none focus:border-purple-500 bg-[#fafcfb]"
          />
          <button
            type="submit"
            className={`px-2.5 py-1.5 text-white text-xs font-semibold rounded-lg transition-colors ${
              isMidnight
                ? 'bg-[#1e1b4b] hover:bg-[#312e81]'
                : 'bg-[#0d2e2b] hover:bg-[#134e48]'
            }`}
          >
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
