import { supabase } from '../lib/supabase';
import {
  gtpsLiquidValueIdr,
  resolveEffectiveMarketRates,
} from '../utils/economyMath';
import type {
  EconomyGoal,
  EconomyNetWorthSnapshot,
  NetWorthRange,
  UpsertGoalInput,
  WalletBalancesMap,
} from '../types/economy';

/**
 * q_eco_captureNetWorthSnapshot — Computes live Master Net Worth from
 * wallets + held vault items + latest market rates and appends a snapshot row.
 */
export async function q_eco_captureNetWorthSnapshot(
  userId: string
): Promise<EconomyNetWorthSnapshot> {
  const [walletsRes, vaultRes, bglLogRes, blackLogRes] = await Promise.all([
    supabase
      .from('economy_wallets')
      .select('currency_code, balance')
      .eq('user_id', userId),
    supabase
      .from('economy_vault_items')
      .select('quantity, current_price_bgl')
      .eq('user_id', userId)
      .eq('status', 'HOLD'),
    supabase
      .from('economy_market_price_logs')
      .select('price_idr')
      .eq('user_id', userId)
      .eq('currency', 'BGL')
      .order('recorded_at', { ascending: false })
      .limit(1),
    supabase
      .from('economy_market_price_logs')
      .select('price_idr')
      .eq('user_id', userId)
      .eq('currency', 'BLACK')
      .order('recorded_at', { ascending: false })
      .limit(1),
  ]);

  if (walletsRes.error) throw walletsRes.error;
  if (vaultRes.error) throw vaultRes.error;
  if (bglLogRes.error) throw bglLogRes.error;
  if (blackLogRes.error) throw blackLogRes.error;

  const balances: WalletBalancesMap = {
    GTPS_WL: 0,
    GTPS_DL: 0,
    GTPS_BGL: 0,
    GTPS_BLACK: 0,
    BANK_IDR: 0,
  };
  for (const row of walletsRes.data ?? []) {
    const code = row.currency_code as keyof WalletBalancesMap;
    if (code in balances) {
      balances[code] = Number(row.balance) || 0;
    }
  }

  const rawBglRate = Number(bglLogRes.data?.[0]?.price_idr ?? 0);
  const rawBlackRate = Number(blackLogRes.data?.[0]?.price_idr ?? 0);
  const { effectiveBglRateIdr: bglRate, effectiveBlackRateIdr: blackRate } =
    resolveEffectiveMarketRates({
      bglRateIdr: rawBglRate,
      blackRateIdr: rawBlackRate,
    });

  const gtpsLiquidIdr = gtpsLiquidValueIdr(balances, bglRate, blackRate);
  const totalVaultBgl = (vaultRes.data ?? []).reduce(
    (sum, item) =>
      sum + (Number(item.quantity) || 0) * (Number(item.current_price_bgl) || 0),
    0
  );
  const gtpsVaultIdr = Math.round(totalVaultBgl * bglRate);
  const bankIdr = Math.round(balances.BANK_IDR || 0);
  const totalNetWorthIdr = gtpsLiquidIdr + gtpsVaultIdr + bankIdr;

  const { data, error } = await supabase
    .from('economy_net_worth_snapshots')
    .insert({
      user_id: userId,
      total_net_worth_idr: totalNetWorthIdr,
      gtps_liquid_idr: gtpsLiquidIdr,
      gtps_vault_idr: gtpsVaultIdr,
      bank_idr: bankIdr,
      bgl_rate_idr: bglRate,
      black_rate_idr: blackRate,
      recorded_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as EconomyNetWorthSnapshot;
}

/**
 * q_eco_getNetWorthSnapshots — Fetches historical 3-line growth snapshots filtered by range
 */
export async function q_eco_getNetWorthSnapshots(
  userId: string,
  range: NetWorthRange
): Promise<EconomyNetWorthSnapshot[]> {
  let query = supabase
    .from('economy_net_worth_snapshots')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: true });

  if (range !== 'ALL') {
    const now = Date.now();
    const msBack =
      range === '1D'
        ? 24 * 60 * 60 * 1000
        : range === '1W'
        ? 7 * 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;
    const sinceIso = new Date(now - msBack).toISOString();
    query = query.gte('recorded_at', sinceIso);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as EconomyNetWorthSnapshot[];
}

export async function q_eco_get24hChangePct(
  userId: string,
  currentNetWorthIdr: number
): Promise<number> {
  const dayAgoIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from('economy_net_worth_snapshots')
    .select('total_net_worth_idr, recorded_at')
    .eq('user_id', userId)
    .lte('recorded_at', dayAgoIso)
    .order('recorded_at', { ascending: false })
    .limit(1);

  if (error) return 0;
  let baseline = Number(data?.[0]?.total_net_worth_idr ?? 0);

  if (!baseline) {
    // Fallback to earliest snapshot within the last 24h if account was just created
    const { data: earliest } = await supabase
      .from('economy_net_worth_snapshots')
      .select('total_net_worth_idr')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: true })
      .limit(1);
    baseline = Number(earliest?.[0]?.total_net_worth_idr ?? 0);
  }

  if (!baseline || baseline <= 0) return 0;
  return Math.round(((currentNetWorthIdr - baseline) / baseline) * 1000) / 10;
}

/**
 * q_eco_listGoals — Fetch all realtime numerical economic goals
 */
export async function q_eco_listGoals(userId: string): Promise<EconomyGoal[]> {
  const { data, error } = await supabase
    .from('economy_goals')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as EconomyGoal[];
}

/**
 * q_eco_upsertGoal — Create or edit a realtime numerical economic goal
 */
export async function q_eco_upsertGoal(
  userId: string,
  input: UpsertGoalInput
): Promise<EconomyGoal> {
  const payload = {
    user_id: userId,
    title: input.title.trim(),
    metric_source: input.metric_source,
    category_id:
      input.metric_source === 'category_profit_idr'
        ? input.category_id || null
        : null,
    target_value: Math.max(0.01, Number(input.target_value)),
    deadline: input.deadline || null,
    accent_color: input.accent_color || 'emerald',
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('economy_goals')
      .update(payload)
      .eq('id', input.id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data as EconomyGoal;
  }

  const { data, error } = await supabase
    .from('economy_goals')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as EconomyGoal;
}

/**
 * q_eco_deleteGoal — Delete an economic goal
 */
export async function q_eco_deleteGoal(
  userId: string,
  goalId: string
): Promise<void> {
  const { error } = await supabase
    .from('economy_goals')
    .delete()
    .eq('id', goalId)
    .eq('user_id', userId);
  if (error) throw error;
}
