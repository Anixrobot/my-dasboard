import type {
  EconomyMarketPriceLog,
  MarketTimeframe,
  OhlcCandlePoint,
} from '../types/economy';

const TIMEFRAME_SECONDS: Record<MarketTimeframe, number> = {
  '5m': 300,
  '15m': 900,
  '1H': 3600,
  '4H': 14400,
  '1D': 86400,
  '1W': 604800,
};

/**
 * Transforms append-only economy_market_price_logs into chained OHLC candlestick buckets
 * following MCP_AND_BACKEND_SPEC_PHASE2_ECONOMY.md Section 4:
 * 1. Sort ascending by recorded_at.
 * 2. Floor each log's Unix timestamp (seconds) into its timeframe bucket.
 * 3. First bucket open = firstLog.price_idr.
 * 4. Subsequent buckets: open = previousBucket.close, high = max(open, ...prices),
 *    low = min(open, ...prices), close = lastLogInBucket.price_idr.
 * 5. Strictly ascending deduplicated time values for lightweight-charts.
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

  const bucketSize = TIMEFRAME_SECONDS[timeframe];

  // 1. Sort ascending by recorded_at
  const sorted = [...logs].sort(
    (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
  );

  // 2. Group into timeframe buckets
  const bucketMap = new Map<number, number[]>();

  for (const log of sorted) {
    const unixSec = Math.floor(new Date(log.recorded_at).getTime() / 1000);
    if (!Number.isFinite(unixSec)) continue;
    const bucketTime = Math.floor(unixSec / bucketSize) * bucketSize;
    const existing = bucketMap.get(bucketTime);
    if (existing) {
      existing.push(Number(log.price_idr));
    } else {
      bucketMap.set(bucketTime, [Number(log.price_idr)]);
    }
  }

  // Sort bucket keys strictly ascending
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
