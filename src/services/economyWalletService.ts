import { supabase } from '../lib/supabase';
import {
  convertGtpsUnits,
  gtpsCurrencyToWalletCode,
  roundDecimals,
} from '../utils/economyMath';
import { q_eco_captureNetWorthSnapshot } from './economyAnalyticsService';
import type {
  EconomyTransaction,
  GtpsCurrency,
  MarketRateCurrency,
  WalletBalancesMap,
  WalletCurrencyCode,
} from '../types/economy';

const ALL_WALLET_CODES: WalletCurrencyCode[] = [
  'GTPS_WL',
  'GTPS_DL',
  'GTPS_BGL',
  'GTPS_BLACK',
  'BANK_IDR',
];

/**
 * q_eco_getWallets — Returns normalized balances for all 5 wallet currencies
 */
export async function q_eco_getWallets(
  userId: string
): Promise<WalletBalancesMap> {
  const { data, error } = await supabase
    .from('economy_wallets')
    .select('currency_code, balance')
    .eq('user_id', userId);

  if (error) throw error;

  const map: WalletBalancesMap = {
    GTPS_WL: 0,
    GTPS_DL: 0,
    GTPS_BGL: 0,
    GTPS_BLACK: 0,
    BANK_IDR: 0,
  };

  for (const row of data ?? []) {
    const code = row.currency_code as WalletCurrencyCode;
    if (ALL_WALLET_CODES.includes(code)) {
      map[code] = Number(row.balance) || 0;
    }
  }

  return map;
}

/**
 * q_eco_upsertWalletBalance — Directly sets/calibrates balance for one currency row
 * and records an updated Net Worth snapshot.
 */
export async function q_eco_upsertWalletBalance(
  userId: string,
  currencyCode: WalletCurrencyCode,
  balance: number,
  skipSnapshot = false
): Promise<void> {
  const cleanBalance =
    currencyCode === 'BANK_IDR'
      ? Math.max(0, Math.round(balance))
      : Math.max(0, roundDecimals(balance, 4));

  const { error } = await supabase
    .from('economy_wallets')
    .upsert(
      {
        user_id: userId,
        currency_code: currencyCode,
        balance: cleanBalance,
      },
      { onConflict: 'user_id,currency_code' }
    );

  if (error) throw error;

  if (!skipSnapshot) {
    await q_eco_captureNetWorthSnapshot(userId);
  }
}

/**
 * q_eco_convertLocks — Internal GTPS denomination swap (WL <-> DL <-> BGL <-> BLACK).
 * Validates sufficient balance, updates both wallet rows, logs CONVERT mutation, and captures snapshot.
 */
export async function q_eco_convertLocks(
  userId: string,
  input: {
    amount: number;
    from: GtpsCurrency;
    to: GtpsCurrency;
    bglRateIdr: number;
    blackRateIdr: number;
  }
): Promise<EconomyTransaction> {
  if (input.from === input.to) {
    throw new Error('Mata uang asal dan tujuan konversi harus berbeda.');
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error('Nominal konversi harus lebih besar dari 0.');
  }

  const wallets = await q_eco_getWallets(userId);
  const sourceCode = gtpsCurrencyToWalletCode(input.from);
  const targetCode = gtpsCurrencyToWalletCode(input.to);
  const currentSource = wallets[sourceCode] || 0;

  if (currentSource < input.amount) {
    throw new Error(
      `Saldo ${input.from} tidak mencukupi (Tersedia: ${currentSource} ${input.from}).`
    );
  }

  const convertedAmount = convertGtpsUnits(input.amount, input.from, input.to);
  const nextSourceBalance = roundDecimals(currentSource - input.amount, 4);
  const nextTargetBalance = roundDecimals(
    (wallets[targetCode] || 0) + convertedAmount,
    4
  );

  await q_eco_upsertWalletBalance(userId, sourceCode, nextSourceBalance, true);
  await q_eco_upsertWalletBalance(userId, targetCode, nextTargetBalance, true);

  // IDR equivalent for ledger readability
  const unitValueIdr =
    input.from === 'BLACK'
      ? input.blackRateIdr
      : input.from === 'BGL'
      ? input.bglRateIdr
      : input.from === 'DL'
      ? input.bglRateIdr / 100
      : input.bglRateIdr / 10000;
  const amountIdr = Math.round(input.amount * unitValueIdr);

  const { data: tx, error: txErr } = await supabase
    .from('economy_transactions')
    .insert({
      user_id: userId,
      tx_type: 'CONVERT',
      category_id: null,
      category_name: 'Internal Lock Swap',
      title: `Convert ${input.amount} ${input.from} → ${convertedAmount} ${input.to}`,
      notes: 'Konversi pecahan internal GTPS Liquid Wallet',
      source_wallet: sourceCode,
      target_wallet: targetCode,
      amount_numeric: convertedAmount,
      currency_code: input.to,
      amount_idr: amountIdr,
      rate_idr_per_unit: null,
      source_amount: input.amount,
      source_currency: input.from,
      vault_item_id: null,
      metadata: { internal_transfer: true },
    })
    .select()
    .single();

  if (txErr) throw txErr;

  await q_eco_captureNetWorthSnapshot(userId);
  return tx as EconomyTransaction;
}

/**
 * q_eco_executeCashOut — Cairkan ke IDR (GTPS -> Bank IDR Bridge)
 * CRITICAL ACCOUNTING RULE: Recorded strictly as CASHOUT (NOT INCOME) so Net Worth
 * and Net Profit are NEVER double-counted!
 */
export async function q_eco_executeCashOut(
  userId: string,
  input: {
    currency: 'BGL' | 'BLACK';
    amount: number;
    actual_rate_idr: number;
    market_rate_idr: number;
    notes?: string | null;
  }
): Promise<EconomyTransaction> {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error('Jumlah lock yang dicairkan harus lebih dari 0.');
  }
  if (!Number.isFinite(input.actual_rate_idr) || input.actual_rate_idr <= 0) {
    throw new Error('Rate aktual buyer (IDR) harus lebih dari 0.');
  }

  const wallets = await q_eco_getWallets(userId);
  const sourceCode: WalletCurrencyCode =
    input.currency === 'BLACK' ? 'GTPS_BLACK' : 'GTPS_BGL';
  const currentSource = wallets[sourceCode] || 0;

  if (currentSource < input.amount) {
    throw new Error(
      `Saldo ${input.currency} tidak mencukupi (Tersedia: ${currentSource} ${input.currency}).`
    );
  }

  const idrCredited = Math.round(input.amount * input.actual_rate_idr);
  const marketValIdr = Math.round(input.amount * (input.market_rate_idr || input.actual_rate_idr));
  const spreadIdr = idrCredited - marketValIdr;

  const nextSourceBalance = roundDecimals(currentSource - input.amount, 4);
  const nextBankBalance = Math.round((wallets.BANK_IDR || 0) + idrCredited);

  await q_eco_upsertWalletBalance(userId, sourceCode, nextSourceBalance, true);
  await q_eco_upsertWalletBalance(userId, 'BANK_IDR', nextBankBalance, true);

  const { data: tx, error: txErr } = await supabase
    .from('economy_transactions')
    .insert({
      user_id: userId,
      tx_type: 'CASHOUT',
      category_id: null,
      category_name: 'Cash-Out ke Bank IDR',
      title: `Cairkan ${input.amount} ${input.currency} → Bank IDR`,
      notes:
        input.notes?.trim() ||
        'Transfer internal (Cash-Out) — tidak dihitung ganda sebagai income',
      source_wallet: sourceCode,
      target_wallet: 'BANK_IDR',
      amount_numeric: idrCredited,
      currency_code: 'IDR',
      amount_idr: idrCredited,
      rate_idr_per_unit: Math.round(input.actual_rate_idr),
      source_amount: input.amount,
      source_currency: input.currency,
      vault_item_id: null,
      metadata: {
        internal_transfer: true,
        market_rate_idr: input.market_rate_idr,
        spread_idr: spreadIdr,
      },
    })
    .select()
    .single();

  if (txErr) throw txErr;

  await q_eco_captureNetWorthSnapshot(userId);
  return tx as EconomyTransaction;
}
