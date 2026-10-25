import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function TradeChart({
  currentNetWorthDL = 75365,
  currentLiquidDL = 32465,
  currentVaultDL = 42900,
}) {
  const { isMidnight } = useTheme();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [chartMode, setChartMode] = useState('area'); // 'area' or 'candle'
  const [timeframe, setTimeframe] = useState('1M'); // '1D', '1W', '1M', 'ALL'
  const [hoverData, setHoverData] = useState(null);

  // 3-Line Toggles
  const [showTotal, setShowTotal] = useState(true);
  const [showLiquid, setShowLiquid] = useState(true);
  const [showVault, setShowVault] = useState(true);

  // Theme-aware colors
  const totalLineColor = isMidnight ? '#a855f7' : '#22c55e';
  const liquidLineColor = isMidnight ? '#38bdf8' : '#0ea5e9';
  const vaultLineColor = '#f59e0b';

  // Generate synchronized multi-line data points
  const dataPoints = useMemo(() => {
    let count = 28;
    let labelFormat = 'day';
    const now = new Date();

    if (timeframe === '1D') {
      count = 24;
      labelFormat = 'hour';
    } else if (timeframe === '1W') {
      count = 14;
      labelFormat = 'day';
    } else if (timeframe === '1M') {
      count = 30;
      labelFormat = 'day';
    } else if (timeframe === 'ALL') {
      count = 45;
      labelFormat = 'month';
    }

    const points = [];
    const baseTotal = currentNetWorthDL * 0.68;
    const baseLiquid = currentLiquidDL * 0.62;
    const baseVault = currentVaultDL * 0.74;

    for (let i = 0; i < count; i++) {
      const progress = i / (count - 1);
      const wave = Math.sin(i * 0.7) * 0.08 + (Math.sin(i * 1.5) * 0.04);
      
      let liquidVal = Math.round(baseLiquid + (currentLiquidDL - baseLiquid) * progress * (1 + wave));
      let vaultVal = Math.round(baseVault + (currentVaultDL - baseVault) * progress * (1 - wave * 0.7));

      if (i === count - 1) {
        liquidVal = currentLiquidDL;
        vaultVal = currentVaultDL;
      }

      const totalVal = liquidVal + vaultVal;

      const open = Math.round(totalVal * (1 + (Math.random() - 0.48) * 0.025));
      const close = totalVal;
      const high = Math.round(Math.max(open, close) * (1 + Math.random() * 0.015));
      const low = Math.round(Math.min(open, close) * (1 - Math.random() * 0.015));

      let label = '';
      if (labelFormat === 'hour') {
        label = `${(i % 24).toString().padStart(2, '0')}:00`;
      } else if (labelFormat === 'day') {
        const d = new Date(now.getTime() - (count - 1 - i) * 86400000);
        label = `${d.getDate()} Okt`;
      } else {
        const d = new Date(now.getTime() - (count - 1 - i) * 86400000 * 3);
        label = `${d.getDate()}/${d.getMonth() + 1}`;
      }

      points.push({
        index: i,
        label,
        total: totalVal,
        liquid: liquidVal,
        vault: vaultVal,
        open,
        close,
        high,
        low,
      });
    }

    return points;
  }, [timeframe, currentNetWorthDL, currentLiquidDL, currentVaultDL]);

  const peakNetWorth = useMemo(() => {
    return Math.max(...dataPoints.map((d) => (chartMode === 'candle' ? d.high : d.total)));
  }, [dataPoints, chartMode]);

  const formatDLToLocks = (dl) => {
    const black = Math.floor(dl / 10000);
    const rem1 = dl % 10000;
    const bgl = Math.floor(rem1 / 100);
    const remDL = rem1 % 100;
    return `${black > 0 ? `${black} BLACK ` : ''}${bgl > 0 ? `${bgl} BGL ` : ''}${remDL} DL`;
  };

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = rect.width;
    const height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (dataPoints.length < 2) return;

    const padLeft = 45;
    const padRight = 20;
    const padTop = 30;
    const padBottom = 28;
    const graphWidth = width - padLeft - padRight;
    const graphHeight = height - padTop - padBottom;

    let allVals = [];
    if (showTotal) allVals.push(...dataPoints.map((d) => (chartMode === 'candle' ? d.high : d.total)));
    if (showLiquid) allVals.push(...dataPoints.map((d) => d.liquid));
    if (showVault) allVals.push(...dataPoints.map((d) => d.vault));
    if (allVals.length === 0) allVals = [100, 1000];

    let minVal = Math.min(...allVals);
    let maxVal = Math.max(...allVals);
    minVal = Math.max(0, minVal * 0.9);
    maxVal = maxVal * 1.08;
    const valRange = maxVal - minVal || 1;

    const getX = (idx) => padLeft + (idx / (dataPoints.length - 1)) * graphWidth;
    const getY = (val) => padTop + graphHeight - ((val - minVal) / valRange) * graphHeight;

    // 1. Grid Lines
    ctx.strokeStyle = isMidnight ? '#f1f3fa' : '#f0f5f3';
    ctx.lineWidth = 1;
    const gridRows = 4;
    for (let r = 0; r <= gridRows; r++) {
      const y = padTop + (r / gridRows) * graphHeight;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      const rowVal = Math.round(maxVal - (r / gridRows) * valRange);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${(rowVal / 1000).toFixed(1)}k`, padLeft - 8, y + 3);
    }

    const drawCurve = (dataKey, strokeColor, fillColor = null, isDashed = false) => {
      if (fillColor) {
        ctx.beginPath();
        ctx.moveTo(getX(0), getY(dataPoints[0][dataKey]));
        for (let i = 1; i < dataPoints.length; i++) {
          const xc = (getX(i) + getX(i - 1)) / 2;
          const yc = (getY(dataPoints[i][dataKey]) + getY(dataPoints[i - 1][dataKey])) / 2;
          ctx.quadraticCurveTo(getX(i - 1), getY(dataPoints[i - 1][dataKey]), xc, yc);
        }
        ctx.lineTo(getX(dataPoints.length - 1), getY(dataPoints[dataPoints.length - 1][dataKey]));
        ctx.lineTo(getX(dataPoints.length - 1), padTop + graphHeight);
        ctx.lineTo(getX(0), padTop + graphHeight);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(getX(0), getY(dataPoints[0][dataKey]));
      for (let i = 1; i < dataPoints.length; i++) {
        const xc = (getX(i) + getX(i - 1)) / 2;
        const yc = (getY(dataPoints[i][dataKey]) + getY(dataPoints[i - 1][dataKey])) / 2;
        ctx.quadraticCurveTo(getX(i - 1), getY(dataPoints[i - 1][dataKey]), xc, yc);
      }
      ctx.lineTo(getX(dataPoints.length - 1), getY(dataPoints[dataPoints.length - 1][dataKey]));
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.5;
      if (isDashed) {
        ctx.setLineDash([5, 4]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      const lastX = getX(dataPoints.length - 1);
      const lastY = getY(dataPoints[dataPoints.length - 1][dataKey]);
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    // 2. Draw Active Chart
    if (chartMode === 'area') {
      if (showVault) {
        drawCurve('vault', vaultLineColor, null, true);
      }
      if (showLiquid) {
        drawCurve('liquid', liquidLineColor, null, false);
      }
      if (showTotal) {
        const gradient = ctx.createLinearGradient(0, padTop, 0, padTop + graphHeight);
        if (isMidnight) {
          gradient.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
          gradient.addColorStop(0.7, 'rgba(139, 92, 246, 0.05)');
          gradient.addColorStop(1, 'rgba(139, 92, 246, 0.0)');
        } else {
          gradient.addColorStop(0, 'rgba(34, 197, 94, 0.25)');
          gradient.addColorStop(0.7, 'rgba(74, 222, 128, 0.05)');
          gradient.addColorStop(1, 'rgba(74, 222, 128, 0.0)');
        }
        drawCurve('total', totalLineColor, gradient, false);
      }
    } else {
      const candleWidth = Math.max(3, (graphWidth / dataPoints.length) * 0.65);
      dataPoints.forEach((d) => {
        const x = getX(d.index);
        const yOpen = getY(d.open);
        const yClose = getY(d.close);
        const yHigh = getY(d.high);
        const yLow = getY(d.low);
        const isBull = d.close >= d.open;

        ctx.strokeStyle = isBull ? (isMidnight ? '#a855f7' : '#22c55e') : '#ef4444';
        ctx.fillStyle = isBull ? (isMidnight ? '#a855f7' : '#22c55e') : '#ef4444';
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        const topY = Math.min(yOpen, yClose);
        const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));
        ctx.fillRect(x - candleWidth / 2, topY, candleWidth, bodyHeight);
      });
    }

    // 3. Hover Tooltip
    if (hoverData) {
      const hx = getX(hoverData.index);
      const hy = getY(hoverData.total);

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, padTop);
      ctx.lineTo(hx, padTop + graphHeight);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padLeft, hy);
      ctx.lineTo(width - padRight, hy);
      ctx.stroke();
      ctx.setLineDash([]);

      if (showTotal) {
        ctx.beginPath();
        ctx.arc(hx, getY(hoverData.total), 5, 0, Math.PI * 2);
        ctx.fillStyle = totalLineColor;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (showLiquid) {
        ctx.beginPath();
        ctx.arc(hx, getY(hoverData.liquid), 4, 0, Math.PI * 2);
        ctx.fillStyle = liquidLineColor;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (showVault) {
        ctx.beginPath();
        ctx.arc(hx, getY(hoverData.vault), 4, 0, Math.PI * 2);
        ctx.fillStyle = vaultLineColor;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // 4. X-axis labels
    const stepLabel = Math.max(1, Math.floor(dataPoints.length / 6));
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    dataPoints.forEach((d, idx) => {
      if (idx % stepLabel === 0 || idx === dataPoints.length - 1) {
        ctx.fillText(d.label, getX(idx), height - 8);
      }
    });
  }, [dataPoints, chartMode, hoverData, showTotal, showLiquid, showVault, isMidnight, totalLineColor, liquidLineColor]);

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || dataPoints.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const padLeft = 45;
    const padRight = 20;
    const graphWidth = rect.width - padLeft - padRight;

    const ratio = Math.max(0, Math.min(1, (x - padLeft) / graphWidth));
    const closestIdx = Math.round(ratio * (dataPoints.length - 1));
    if (closestIdx >= 0 && closestIdx < dataPoints.length) {
      setHoverData(dataPoints[closestIdx]);
    }
  };

  const handleMouseLeave = () => {
    setHoverData(null);
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full relative transition-all duration-300 hover:shadow-bento-hover">
      {/* Top Header of Chart */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2 z-10">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isMidnight ? 'bg-purple-500 shadow-[0_0_8px_#a855f7]' : 'bg-emerald-500 shadow-[0_0_8px_#22c55e]'
            }`}
          ></div>
          <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
            3-LINE ASSETS COMPARISON CHART
          </span>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[#f0f5f3] rounded-lg p-0.5 border border-[#e2ece9]">
            <button
              onClick={() => setChartMode('area')}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-all flex items-center gap-1 ${
                chartMode === 'area'
                  ? isMidnight
                    ? 'bg-[#1e1b4b] text-white shadow-sm'
                    : 'bg-[#0d2e2b] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">show_chart</span>
              Area
            </button>
            <button
              onClick={() => setChartMode('candle')}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-all flex items-center gap-1 ${
                chartMode === 'candle'
                  ? isMidnight
                    ? 'bg-[#1e1b4b] text-white shadow-sm'
                    : 'bg-[#0d2e2b] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">candlestick_chart</span>
              Candle
            </button>
          </div>
        </div>

        {/* Timeframe Filter Buttons */}
        <div className="flex items-center bg-[#f0f5f3] rounded-lg p-0.5 border border-[#e2ece9]">
          {['1D', '1W', '1M', 'ALL'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                timeframe === tf
                  ? isMidnight
                    ? 'bg-[#1e1b4b] text-white shadow-sm'
                    : 'bg-[#0d2e2b] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Line Toggles Bar & Floating Peak Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 z-10 text-xs">
        {/* Interactive 3-Line Legend Toggles */}
        <div className="flex items-center gap-2">
          {/* Line 1: Total Assets */}
          <button
            onClick={() => setShowTotal(!showTotal)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
              showTotal
                ? isMidnight
                  ? 'bg-purple-50 border-purple-300 text-purple-900'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: totalLineColor }}
            ></span>
            <span>Total Keseluruhan</span>
          </button>

          {/* Line 2: Tabungan Dompet */}
          <button
            onClick={() => setShowLiquid(!showLiquid)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
              showLiquid
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: liquidLineColor }}
            ></span>
            <span>Tabungan Dompet</span>
          </button>

          {/* Line 3: Asset Growtopia */}
          <button
            onClick={() => setShowVault(!showVault)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
              showVault
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>Asset Growtopia</span>
          </button>
        </div>

        {/* Peak Badge */}
        <div
          className={`text-white px-2.5 py-1 rounded-lg border shadow-sm flex items-center gap-1.5 shrink-0 ${
            isMidnight ? 'bg-[#0b112c] border-purple-500/50' : 'bg-[#0d2e2b] border-emerald-500/40'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full animate-pulse ${
              isMidnight ? 'bg-purple-400' : 'bg-emerald-400'
            }`}
          ></span>
          <span
            className={`text-[10px] font-bold uppercase ${
              isMidnight ? 'text-purple-300' : 'text-emerald-300'
            }`}
          >
            PEAK:
          </span>
          <span className="text-xs font-mono font-bold text-white">
            {peakNetWorth.toLocaleString()} DL
          </span>
        </div>
      </div>

      {/* Canvas Chart Area */}
      <div
        ref={containerRef}
        className="flex-1 w-full min-h-[200px] relative cursor-crosshair mt-1"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Multi-Line Dynamic Tooltip on Hover */}
        {hoverData && (
          <div
            className={`absolute bottom-2 left-6 text-white backdrop-blur-md px-3.5 py-2 rounded-xl text-xs shadow-2xl pointer-events-none flex flex-col gap-1 border ${
              isMidnight
                ? 'bg-[#0e1538]/95 border-purple-500/50'
                : 'bg-[#0a2321]/95 border-emerald-500/50'
            }`}
          >
            <div
              className={`flex items-center justify-between gap-4 border-b pb-1 ${
                isMidnight ? 'border-indigo-800/60' : 'border-emerald-800/60'
              }`}
            >
              <span className="text-slate-300 font-mono text-[10px]">
                {hoverData.label}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {formatDLToLocks(hoverData.total)}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span
                className="font-bold"
                style={{ color: totalLineColor }}
              >
                Total: {hoverData.total.toLocaleString()} DL
              </span>
              <span
                className="font-semibold"
                style={{ color: liquidLineColor }}
              >
                Dompet: {hoverData.liquid.toLocaleString()} DL
              </span>
              <span className="text-amber-300 font-semibold">
                Vault: {hoverData.vault.toLocaleString()} DL
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
