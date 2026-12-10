import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  createChart,
  CandlestickSeries,
  AreaSeries,
  ColorType,
  CrosshairMode,
  TickMarkType,
  type IChartApi,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import {
  CandlestickChart,
  LineChart,
  ListFilter,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatIDR } from '../../utils/economyMath';
import { aggregatePriceLogsToOHLC } from '../../utils/ohlcAggregator';
import type {
  EconomyMarketPriceLog,
  LatestMarketRates,
  MarketRateCurrency,
  MarketTimeframe,
} from '../../types/economy';

interface MarketTradingChartProps {
  bglLogs: EconomyMarketPriceLog[];
  blackLogs: EconomyMarketPriceLog[];
  latestRates: LatestMarketRates;
  pair?: MarketRateCurrency;
  onChangePair?: (pair: MarketRateCurrency) => void;
  onDeleteLog?: (logId: string) => Promise<void>;
}

const TIMEFRAMES: MarketTimeframe[] = ['LIVE', '5m', '15m', '1H', '4H', '1D', '1W'];

function toLocalDate(time: Time): Date | null {
  if (typeof time === 'number') return new Date(time * 1000);
  if (typeof time === 'string') return new Date(time);
  if (time && typeof time === 'object' && 'year' in time) {
    return new Date(time.year, time.month - 1, time.day);
  }
  return null;
}

export default function MarketTradingChart({
  bglLogs,
  blackLogs,
  latestRates,
  pair: controlledPair,
  onChangePair,
  onDeleteLog,
}: MarketTradingChartProps) {
  const [internalPair, setInternalPair] = useState<MarketRateCurrency>('BGL');
  const pair = controlledPair ?? internalPair;
  const handleSelectPair = (next: MarketRateCurrency) => {
    setInternalPair(next);
    onChangePair?.(next);
  };

  const [chartMode, setChartMode] = useState<'candle' | 'area'>('candle');
  const [timeframe, setTimeframe] = useState<MarketTimeframe>('LIVE');
  const [logsPanelOpen, setLogsPanelOpen] = useState(false);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<IChartApi | null>(null);

  const activeLogs = useMemo(() => {
    const raw = pair === 'BGL' ? bglLogs : blackLogs;
    return [...raw].sort((a, b) => {
      const diff =
        new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime();
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
  }, [pair, bglLogs, blackLogs]);

  const activeRate = pair === 'BGL' ? latestRates.bglRateIdr : latestRates.blackRateIdr;
  const activeDelta = pair === 'BGL' ? latestRates.bglDeltaPct : latestRates.blackDeltaPct;

  const { candles, areaPoints } = useMemo(
    () => aggregatePriceLogsToOHLC(activeLogs, timeframe),
    [activeLogs, timeframe]
  );

  const stats24h = useMemo(() => {
    if (activeLogs.length === 0) return { high: 0, low: 0, total: 0 };
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recent = activeLogs.filter(
      (l) => new Date(l.recorded_at).getTime() >= dayAgo
    );
    const scope = recent.length > 0 ? recent : activeLogs;
    return {
      high: Math.max(...scope.map((l) => Number(l.price_idr))),
      low: Math.min(...scope.map((l) => Number(l.price_idr))),
      total: activeLogs.length,
    };
  }, [activeLogs]);

  // Initialize & update TradingView Lightweight Charts v5
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove();
      chartInstanceRef.current = null;
    }

    if (candles.length === 0) return;

    const initialWidth = Math.max(container.clientWidth || 0, 300);
    const initialHeight = Math.max(container.clientHeight || 0, 290);

    const chart = createChart(container, {
      width: initialWidth,
      height: initialHeight,
      layout: {
        background: { type: ColorType.Solid, color: '#0B0E16' },
        textColor: '#94A3B8',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: '#171E2E' },
        horzLines: { color: '#171E2E' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'rgba(167, 139, 250, 0.5)',
          labelBackgroundColor: '#1E293B',
        },
        horzLine: {
          color: 'rgba(16, 185, 129, 0.5)',
          labelBackgroundColor: '#1E293B',
        },
      },
      rightPriceScale: {
        borderColor: '#262D3E',
        autoScale: true,
        scaleMargins: {
          top: 0.14,
          bottom: 0.14,
        },
      },
      timeScale: {
        borderColor: '#262D3E',
        timeVisible: true,
        secondsVisible: timeframe === 'LIVE',
        rightOffset: 2,
        barSpacing: candles.length <= 6 ? 22 : 10,
        minBarSpacing: 4,
        tickMarkFormatter: (time: Time, tickMarkType: TickMarkType) => {
          const d = toLocalDate(time);
          if (!d) return '';
          if (tickMarkType === TickMarkType.Year) {
            return String(d.getFullYear());
          }
          if (tickMarkType === TickMarkType.Month) {
            return d.toLocaleDateString('id-ID', { month: 'short' });
          }
          if (tickMarkType === TickMarkType.DayOfMonth) {
            return d.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
            });
          }
          if (tickMarkType === TickMarkType.TimeWithSeconds || timeframe === 'LIVE') {
            return d.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: false,
            });
          }
          return d.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });
        },
      },
      localization: {
        priceFormatter: (price: number) =>
          `Rp ${Math.round(price).toLocaleString('id-ID')}`,
        timeFormatter: (time: Time) => {
          const d = toLocalDate(time);
          if (!d) return '';
          return d.toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          });
        },
      },
    });

    chartInstanceRef.current = chart;

    if (chartMode === 'candle') {
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#22C55E',
        downColor: '#FB7185',
        borderVisible: false,
        wickUpColor: '#22C55E',
        wickDownColor: '#FB7185',
      });
      candleSeries.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
    } else {
      const areaSeries = chart.addSeries(AreaSeries, {
        lineColor: '#10B981',
        topColor: 'rgba(16, 185, 129, 0.36)',
        bottomColor: 'rgba(16, 185, 129, 0.02)',
        lineWidth: 2,
        pointMarkersVisible: areaPoints.length <= 30,
        pointMarkersRadius: areaPoints.length === 1 ? 5 : 3,
      });
      areaSeries.setData(
        areaPoints.map((pt) => ({
          time: pt.time as UTCTimestamp,
          value: pt.value,
        }))
      );
    }

    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          chart.applyOptions({ width, height });
          chart.timeScale().fitContent();
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartInstanceRef.current = null;
    };
  }, [candles, areaPoints, chartMode, timeframe]);

  const nominalChange = useMemo(() => {
    if (activeLogs.length < 2) return 0;
    const last = activeLogs[activeLogs.length - 1];
    const prev = activeLogs[activeLogs.length - 2];
    return Number(last.price_idr) - Number(prev.price_idr);
  }, [activeLogs]);

  const handleDeleteClick = async (logId: string) => {
    if (!onDeleteLog || deletingLogId) return;
    setDeletingLogId(logId);
    try {
      await onDeleteLog(logId);
    } finally {
      setDeletingLogId(null);
    }
  };

  const singleBucketCollapsed =
    timeframe !== 'LIVE' && candles.length === 1 && activeLogs.length > 1;

  return (
    <div
      id="economy-trading-chart"
      className="obsidian-card p-5 flex flex-col justify-between gap-4 h-full"
    >
      {/* Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Pair Toggle */}
          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-xl p-1">
            {(['BGL', 'BLACK'] as MarketRateCurrency[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSelectPair(p)}
                className={cn(
                  'px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer',
                  pair === p
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {p}/IDR
              </button>
            ))}
          </div>

          {/* Live Price & Delta */}
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-lg font-extrabold font-mono tabular-nums text-white">
                {activeRate > 0 ? formatIDR(activeRate) : 'Belum ada data'}
              </span>
              {activeLogs.length >= 2 && (
                <span
                  className={cn(
                    'text-xs font-mono font-bold tabular-nums',
                    activeDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  )}
                >
                  {nominalChange >= 0 ? '+' : ''}
                  {formatIDR(nominalChange)} ({activeDelta >= 0 ? '+' : ''}
                  {activeDelta}%)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls: Candlestick/Area Toggle + Timeframe Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setChartMode('candle')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer',
                chartMode === 'candle'
                  ? 'bg-[#141926] text-emerald-300 border border-[#262D3E]'
                  : 'text-slate-400 hover:text-white border border-transparent'
              )}
            >
              <CandlestickChart className="w-3.5 h-3.5" />
              <span>Candlestick</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('area')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer',
                chartMode === 'area'
                  ? 'bg-[#141926] text-emerald-300 border border-[#262D3E]'
                  : 'text-slate-400 hover:text-white border border-transparent'
              )}
            >
              <LineChart className="w-3.5 h-3.5" />
              <span>Area</span>
            </button>
          </div>

          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-xl p-0.5 flex-wrap">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={cn(
                  'px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer inline-flex items-center gap-1',
                  timeframe === tf
                    ? tf === 'LIVE'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
                {tf === 'LIVE' && <Zap className="w-2.5 h-2.5" />}
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TradingView Lightweight Charts Canvas */}
      <div className="relative w-full h-[290px] rounded-xl overflow-hidden border border-[#1E2536] bg-[#0B0E16]">
        {candles.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-4 gap-2">
            <CandlestickChart className="w-8 h-8 text-slate-600" />
            <p className="text-xs font-semibold text-slate-400">
              Belum ada log harga untuk {pair}/IDR.
            </p>
            <p className="text-[11px] text-slate-500">
              Gunakan form Update Market Price di atas atau klik Load Sample Economy Data.
            </p>
          </div>
        ) : (
          <>
            <div ref={chartContainerRef} className="w-full h-full" />
            {singleBucketCollapsed && (
              <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F131C]/95 border border-amber-500/40 text-[11px] text-amber-200 shadow-lg backdrop-blur-md">
                <span>
                  Semua {activeLogs.length} log berada dalam 1 bucket {timeframe}.
                </span>
                <button
                  type="button"
                  onClick={() => setTimeframe('LIVE')}
                  className="px-2 py-0.5 rounded-md bg-emerald-500 text-[#041410] font-bold hover:bg-emerald-400 cursor-pointer"
                >
                  Lihat LIVE
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer Metrics + Log History Drawer Toggle */}
      <div className="space-y-3">
        <div className="pt-2 border-t border-[#1E2536] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-slate-400">
              24h High:{' '}
              <strong className="text-emerald-400 tabular-nums">
                {stats24h.high > 0 ? formatIDR(stats24h.high) : '-'}
              </strong>
            </span>
            <span className="text-slate-400">
              24h Low:{' '}
              <strong className="text-rose-400 tabular-nums">
                {stats24h.low > 0 ? formatIDR(stats24h.low) : '-'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">
              Total Price Logs ({pair}):{' '}
              <strong className="text-white tabular-nums">{stats24h.total}</strong>
            </span>
            {activeLogs.length > 0 && (
              <button
                type="button"
                onClick={() => setLogsPanelOpen((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B0E16] hover:bg-[#141926] border border-[#262D3E] text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                <ListFilter className="w-3 h-3 text-violet-400" />
                <span>{logsPanelOpen ? 'Tutup Log' : 'Kelola Log'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Price Log History Drawer (remove accidental typo logs like outlier prices) */}
        {logsPanelOpen && activeLogs.length > 0 && (
          <div className="rounded-xl bg-[#0B0E16] border border-[#1E2536] p-3 space-y-2 max-h-44 overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
              <span>Riwayat Append-Only {pair}/IDR (Terbaru di atas)</span>
              <button
                type="button"
                onClick={() => setLogsPanelOpen(false)}
                className="text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {[...activeLogs].reverse().map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0F131C] border border-[#1E2536] text-xs font-mono"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                    {new Date(log.recorded_at).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: false,
                    })}
                  </span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    {formatIDR(Number(log.price_idr))}
                  </span>
                  {log.notes && (
                    <span className="text-[11px] text-slate-500 truncate">
                      {log.notes}
                    </span>
                  )}
                </div>
                {onDeleteLog && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteClick(log.id)}
                    disabled={deletingLogId === log.id}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                    title="Hapus log harga ini (mis. jika salah input)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
