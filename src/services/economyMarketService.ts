import { supabase } from '../lib/supabase';
import { aggregatePriceLogsToOHLC } from '../utils/ohlcAggregator';
import { q_eco_captureNetWorthSnapshot } from './economyAnalyticsService';
import type {
  EconomyMarketPriceLog,
  LatestMarketRates,
  MarketRateCurrency,
  MarketTimeframe,
  OhlcCandlePoint,
} from '../types/economy';

/**
 * q_eco_getLatestMarketPrices — Fetch latest BGL/IDR and BLACK/IDR rates + delta vs previous log
 */
export async function q_eco_getLatestMarketPrices(
  userId: string
): Promise<LatestMarketRates> {
  const [bglRes, blackRes] = await Promise.all([
    supabase
      .from('economy_market_price_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('currency', 'BGL')
      .order('recorded_at', { ascending: false })
      .limit(2),
    supabase
      .from('economy_market_price_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('currency', 'BLACK')
      .order('recorded_at', { ascending: false })
      .limit(2),
  ]);

  if (bglRes.error) throw bglRes.error;
  if (blackRes.error) throw blackRes.error;

  const bglRows = (bglRes.data ?? []) as EconomyMarketPriceLog[];
  const blackRows = (blackRes.data ?? []) as EconomyMarketPriceLog[];

  const calcDelta = (rows: EconomyMarketPriceLog[]) => {
    if (rows.length < 2 || rows[1].price_idr <= 0) return 0;
    return (
      Math.round(
        ((rows[0].price_idr - rows[1].price_idr) / rows[1].price_idr) * 1000
      ) / 10
    );
  };

  return {
    bglRateIdr: bglRows[0] ? Number(bglRows[0].price_idr) : 0,
    bglDeltaPct: calcDelta(bglRows),
    bglLastUpdated: bglRows[0]?.recorded_at ?? null,
    blackRateIdr: blackRows[0] ? Number(blackRows[0].price_idr) : 0,
    blackDeltaPct: calcDelta(blackRows),
    blackLastUpdated: blackRows[0]?.recorded_at ?? null,
  };
}

/**
 * q_eco_logMarketPrice — Strictly APPEND-ONLY insert of a new market price log,
 * immediately capturing a new Net Worth snapshot so Master Net Worth updates live.
 */
export async function q_eco_logMarketPrice(
  userId: string,
  input: {
    currency: MarketRateCurrency;
    price_idr: number;
    notes?: string | null;
  }
): Promise<EconomyMarketPriceLog> {
  const price = Math.round(Number(input.price_idr));
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Harga pasar (IDR) harus lebih besar dari 0.');
  }

  const { data, error } = await supabase
    .from('economy_market_price_logs')
    .insert({
      user_id: userId,
      currency: input.currency,
      price_idr: price,
      notes: input.notes?.trim() || null,
      recorded_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;

  await q_eco_captureNetWorthSnapshot(userId);
  return data as EconomyMarketPriceLog;
}

/**
 * q_eco_deleteMarketPriceLog — Deletes an erroneous/typo price log and recaptures Net Worth snapshot.
 */
export async function q_eco_deleteMarketPriceLog(
  userId: string,
  logId: string
): Promise<void> {
  const { error } = await supabase
    .from('economy_market_price_logs')
    .delete()
    .eq('id', logId)
    .eq('user_id', userId);

  if (error) throw error;
  await q_eco_captureNetWorthSnapshot(userId);
}

/**
 * q_eco_getMarketPriceHistory — Fetch append-only logs for currency & aggregate into chained OHLC candles
 */
export async function q_eco_getMarketPriceHistory(
  userId: string,
  currency: MarketRateCurrency,
  timeframe: MarketTimeframe
): Promise<{
  logs: EconomyMarketPriceLog[];
  candles: OhlcCandlePoint[];
  areaPoints: Array<{ time: number; value: number }>;
  high24h: number;
  low24h: number;
  totalLogs: number;
}> {
  const { data, error } = await supabase
    .from('economy_market_price_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('currency', currency)
    .order('recorded_at', { ascending: true });

  if (error) throw error;

  const logs = (data ?? []) as EconomyMarketPriceLog[];
  const { candles, areaPoints } = aggregatePriceLogsToOHLC(logs, timeframe);

  const dayAgoMs = Date.now() - 24 * 60 * 60 * 1000;
  const recent24h = logs.filter(
    (l) => new Date(l.recorded_at).getTime() >= dayAgoMs
  );
  const scope = recent24h.length > 0 ? recent24h : logs;
  const high24h =
    scope.length > 0 ? Math.max(...scope.map((l) => Number(l.price_idr))) : 0;
  const low24h =
    scope.length > 0 ? Math.min(...scope.map((l) => Number(l.price_idr))) : 0;

  return {
    logs,
    candles,
    areaPoints,
    high24h,
    low24h,
    totalLogs: logs.length,
  };
}
