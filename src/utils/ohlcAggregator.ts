import type {
  EconomyMarketPriceLog,
  MarketTimeframe,
  OhlcCandlePoint,
} from '../types/economy';

const BUCKET_SECONDS: Record<Exclude<MarketTimeframe, 'LIVE'>, number> = {
  '5m': 300,
  '15m': 900,
  '1H': 3600,
  '4H': 14400,
  '1D': 86400,
  '1W': 604800,
};

/**
 * Transforms append-only economy_market_price_logs into chained OHLC candlestick data.
 * - LIVE mode: plots every individual log chronologically (deduplicating identical seconds
 *   with +1s offsets) so consecutive manual price updates always advance forward on the chart.
 * - Interval modes ('5m'..'1W'): groups into floored Unix buckets with continuous candle
 *   chaining (open = previousBucket.close, high = max, low = min, close = last log in bucket).
 */
export function aggregatePriceLogsToOHLC(
  logs: EconomyMarketPriceLog[],
  timeframe: MarketTimeframe
): {
  candles: OhlcCandlePoint[];
  areaPoints: Array<{ time: number; value: number }>;
} {
  if (!logs || logs.length === 0) {
    return { candles: [], areaPoints: [] };
  }

  // Sort ascending by recorded_at (stable secondary key: created_at / id)
  const sorted = [...logs].sort((a, b) => {
    const tDiff =
      new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime();
    if (tDiff !== 0) return tDiff;
    return a.id.localeCompare(b.id);
  });

  if (timeframe === 'LIVE') {
    const candles: OhlcCandlePoint[] = [];
    const areaPoints: Array<{ time: number; value: number }> = [];

    for (let i = 0; i < sorted.length; i++) {
      const price = Number(sorted[i].price_idr);
      if (!Number.isFinite(price) || price <= 0) continue;

      let time = Math.floor(new Date(sorted[i].recorded_at).getTime() / 1000);
      if (!Number.isFinite(time)) continue;

      // Guarantee strictly ascending timestamps for lightweight-charts even on rapid logs
      const prevCandle = candles[candles.length - 1];
      if (prevCandle && time <= prevCandle.time) {
        time = prevCandle.time + 1;
      }

      const open = prevCandle ? prevCandle.close : price;
      const close = price;
      const high = Math.max(open, close);
      const low = Math.min(open, close);

      candles.push({ time, open, high, low, close });
      areaPoints.push({ time, value: close });
    }

    return { candles, areaPoints };
  }

  const bucketSize = BUCKET_SECONDS[timeframe];
  const bucketMap = new Map<number, number[]>();

  for (const log of sorted) {
    const unixSec = Math.floor(new Date(log.recorded_at).getTime() / 1000);
    const price = Number(log.price_idr);
    if (!Number.isFinite(unixSec) || !Number.isFinite(price) || price <= 0) {
      continue;
    }
    const bucketTime = Math.floor(unixSec / bucketSize) * bucketSize;
    const existing = bucketMap.get(bucketTime);
    if (existing) {
      existing.push(price);
    } else {
      bucketMap.set(bucketTime, [price]);
    }
  }

  const bucketTimes = Array.from(bucketMap.keys()).sort((a, b) => a - b);

  const candles: OhlcCandlePoint[] = [];
  const areaPoints: Array<{ time: number; value: number }> = [];

  for (let i = 0; i < bucketTimes.length; i++) {
    const time = bucketTimes[i];
    const prices = bucketMap.get(time)!;
    const open = i === 0 ? prices[0] : candles[i - 1].close;
    const close = prices[prices.length - 1];
    const high = Math.max(open, ...prices);
    const low = Math.min(open, ...prices);

    candles.push({ time, open, high, low, close });
    areaPoints.push({ time, value: close });
  }

  return { candles, areaPoints };
}
