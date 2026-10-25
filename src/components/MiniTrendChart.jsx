import React from 'react';

export default function MiniTrendChart({
  data = [40, 55, 48, 65, 60, 80, 95],
  color = '#22c55e',
  width = 90,
  height = 42,
  isPositive = true,
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - 4 - ((val - min) / range) * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  const gradientId = `trendGrad_${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="shrink-0 relative group cursor-pointer" title={isPositive ? 'Trend Naik (+)' : 'Trend Turun (-)'}>
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Filled Area */}
        <polygon points={areaPoints} fill={`url(#${gradientId})`} />

        {/* Line Stroke */}
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          className="transition-all duration-300 group-hover:stroke-width-3"
        />

        {/* End pulse dot */}
        {data.length > 0 && (
          <circle
            cx={width}
            cy={height - 4 - ((data[data.length - 1] - min) / range) * (height - 8)}
            r="3.5"
            fill={color}
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        )}
      </svg>
    </div>
  );
}

