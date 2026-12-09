import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  createChart,
  CandlestickSeries,
  AreaSeries,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import { CandlestickChart, LineChart } from 'lucide-react';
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
}

const TIMEFRAMES: MarketTimeframe[] = ['5m', '15m', '1H', '4H', '1D', '1W'];

export default function MarketTradingChart({
  bglLogs,
  blackLogs,
  latestRates,
}: MarketTradingChartProps) {
  const [pair, setPair] = useState<MarketRateCurrency>('BGL');
  const [chartMode, setChartMode] = useState<'candle' | 'area'>('candle');
  const [timeframe, setTimeframe] = useState<MarketTimeframe>('1D');

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<IChartApi | null>(null);

  const activeLogs = pair === 'BGL' ? bglLogs : blackLogs;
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

    // Clean up existing instance
    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove();
      chartInstanceRef.current = null;
    }

    if (candles.length === 0) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 290,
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
      },
      timeScale: {
        borderColor: '#262D3E',
        timeVisible: timeframe === '5m' || timeframe === '15m' || timeframe === '1H' || timeframe === '4H',
        secondsVisible: false,
      },
      localization: {
        priceFormatter: (price: number) =>
          `Rp ${Math.round(price).toLocaleString('id-ID')}`,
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
                onClick={() => setPair(p)}
                className={cn(
                  'px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all',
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
            <div className="flex items-baseline gap-2">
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
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all',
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
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all',
                chartMode === 'area'
                  ? 'bg-[#141926] text-emerald-300 border border-[#262D3E]'
                  : 'text-slate-400 hover:text-white border border-transparent'
              )}
            >
              <LineChart className="w-3.5 h-3.5" />
              <span>Area</span>
            </button>
          </div>

          <div className="flex items-center bg-[#0B0E16] border border-[#1E2536] rounded-xl p-0.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={cn(
                  'px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-all',
                  timeframe === tf
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                )}
              >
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
          <div ref={chartContainerRef} className="w-full h-full" />
        )}
      </div>

      {/* Footer Metrics */}
      <div className="pt-2 border-t border-[#1E2536] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-4">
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

        <span className="text-slate-400">
          Total Price Logs ({pair}):{' '}
          <strong className="text-white tabular-nums">{stats24h.total}</strong>
        </span>
      </div>
    </div>
  );
}
