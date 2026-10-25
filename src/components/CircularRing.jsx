import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function CircularRing({
  size = 72,
  strokeWidth = 7,
  percentage = 76.2,
  displayText = "76.2",
  subLabel = "%",
  ringType = "dual", // "dual" or "emerald"
}) {
  const { isMidnight } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (circumference * clamped) / 100;

  const dualGradId = isMidnight ? 'dualRingMidnight' : 'dualRingForest';
  const accentGradId = isMidnight ? 'accentRingMidnight' : 'accentRingForest';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          {/* Forest Gradients */}
          <linearGradient id="dualRingForest" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="50%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="accentRingForest" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>

          {/* Midnight Gradients (Biru Tua - Ungu) */}
          <linearGradient id="dualRingMidnight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id="accentRingMidnight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={
            ringType === 'dual'
              ? 'rgba(255,255,255,0.12)'
              : isMidnight
              ? 'rgba(99,102,241,0.15)'
              : 'rgba(13,46,43,0.1)'
          }
          strokeWidth={strokeWidth}
        />

        {/* Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringType === 'dual' ? `url(#${dualGradId})` : `url(#${accentGradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="gauge-arc"
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`text-xs font-bold leading-tight ${
            ringType === 'dual' ? 'text-white' : isMidnight ? 'text-[#1e1b4b]' : 'text-[#0d2e2b]'
          }`}
        >
          {displayText}
        </span>
        {subLabel && (
          <span
            className={`text-[9px] font-medium leading-none ${
              ringType === 'dual'
                ? isMidnight
                  ? 'text-purple-300'
                  : 'text-emerald-300'
                : isMidnight
                ? 'text-indigo-600'
                : 'text-emerald-700'
            }`}
          >
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}
