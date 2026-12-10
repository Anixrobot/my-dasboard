import { supabase } from '../lib/supabase';
import {
  WL_PER_BGL,
  DL_PER_BGL,
  roundDecimals,
} from '../utils/economyMath';
import {
  q_eco_getWallets,
  q_eco_upsertWalletBalance,
} from './economyWalletService';
import { q_eco_captureNetWorthSnapshot } from './economyAnalyticsService';
import type {
  EconomyCategory,
  EconomyTransaction,
  TxFilterType,
  UpsertCategoryInput,
  WalletCurrencyCode,
} from '../types/economy';

/**
 * q_eco_listCategories — Fetch user's custom INCOME and EXPENSE categories
 */
export async function q_eco_listCategories(
  userId: string
): Promise<EconomyCategory[]> {
  const { data, error } = await supabase
    .from('economy_categories')
    .select('*')
    .eq('user_id', userId)
    .order('type', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return (data ?? []) as EconomyCategory[];
}

/**
 * q_eco_upsertCategory — Create or update a custom category
 */
export async function q_eco_upsertCategory(
  userId: string,
  input: UpsertCategoryInput
): Promise<EconomyCategory> {
  const payload = {
    user_id: userId,
    name: input.name.trim(),
    type: input.type,
    color: input.color || '#10B981',
    icon: input.icon || 'coins',
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('economy_categories')
      .update(payload)
      .eq('id', input.id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;

    // Keep category_name synchronized across existing ledger entries
    await supabase
      .from('economy_transactions')
      .update({ category_name: payload.name })
      .eq('category_id', input.id)
      .eq('user_id', userId);

    return data as EconomyCategory;
  }

  const { data, error } = await supabase
    .from('economy_categories')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as EconomyCategory;
}

export async function q_eco_deleteCategory(
  userId: string,
  categoryId: string
): Promise<void> {
  const { error } = await supabase
    .from('economy_categories')
    .delete()
    .eq('id', categoryId)
    .eq('user_id', userId);
  if (error) throw error;
}

function walletCodeToCurrencyShort(code: WalletCurrencyCode): string {
  switch (code) {
    case 'GTPS_WL':
      return 'WL';
    case 'GTPS_DL':
      return 'DL';
    case 'GTPS_BGL':
      return 'BGL';
    case 'GTPS_BLACK':
      return 'BLACK';
    case 'BANK_IDR':
      return 'IDR';
  }
}

function computeWalletAmountIdr(
  walletCode: WalletCurrencyCode,
  amount: number,
  bglRateIdr: number,
  blackRateIdr: number
): number {
  if (walletCode === 'BANK_IDR') return Math.round(amount);
  if (walletCode === 'GTPS_BLACK') return Math.round(amount * blackRateIdr);
  if (walletCode === 'GTPS_BGL') return Math.round(amount * bglRateIdr);
  if (walletCode === 'GTPS_DL') return Math.round((amount / DL_PER_BGL) * bglRateIdr);
  return Math.round((amount / WL_PER_BGL) * bglRateIdr);
}

/**
 * q_eco_recordCashflow — Records INCOME or EXPENSE into chosen wallet (GTPS or BANK_IDR),
 * updates wallet balance, and captures a Net Worth snapshot.
 */
export async function q_eco_recordCashflow(
  userId: string,
  input: {
    tx_type: 'INCOME' | 'EXPENSE';
    wallet_code: WalletCurrencyCode;
    amount: number;
    category_id?: string | null;
    category_name?: string | null;
    title: string;
    notes?: string | null;
    bglRateIdr: number;
    blackRateIdr: number;
  }
): Promise<EconomyTransaction> {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.');
  }

  const wallets = await q_eco_getWallets(userId);
  const currentBalance = wallets[input.wallet_code] || 0;

  if (input.tx_type === 'EXPENSE' && currentBalance < input.amount) {
    throw new Error(
      `Saldo ${walletCodeToCurrencyShort(input.wallet_code)} tidak mencukupi (Tersedia: ${currentBalance}).`
    );
  }

  const nextBalance =
    input.tx_type === 'INCOME'
      ? currentBalance + input.amount
      : currentBalance - input.amount;

  await q_eco_upsertWalletBalance(userId, input.wallet_code, nextBalance, true);

  const amountIdr = computeWalletAmountIdr(
    input.wallet_code,
    input.amount,
    input.bglRateIdr,
    input.blackRateIdr
  );

  const shortCur = walletCodeToCurrencyShort(input.wallet_code);

  const { data: tx, error: txErr } = await supabase
    .from('economy_transactions')
    .insert({
      user_id: userId,
      tx_type: input.tx_type,
      category_id: input.category_id || null,
      category_name: input.category_name || (input.tx_type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'),
      title: input.title.trim(),
      notes: input.notes?.trim() || null,
      source_wallet: input.tx_type === 'EXPENSE' ? input.wallet_code : null,
      target_wallet: input.tx_type === 'INCOME' ? input.wallet_code : null,
      amount_numeric:
        input.wallet_code === 'BANK_IDR'
          ? Math.round(input.amount)
          : roundDecimals(input.amount, 4),
      currency_code: shortCur,
      amount_idr: amountIdr,
      rate_idr_per_unit: null,
      source_amount: null,
      source_currency: null,
      vault_item_id: null,
      metadata: null,
    })
    .select()
    .single();

  if (txErr) throw txErr;

  await q_eco_captureNetWorthSnapshot(userId);
  return tx as EconomyTransaction;
}

/**
 * q_eco_listTransactions — Fetch mutation ledger filtered by type & search query
 */
export async function q_eco_listTransactions(
  userId: string,
  filter: TxFilterType = 'ALL',
  search = ''
): Promise<EconomyTransaction[]> {
  let query = supabase
    .from('economy_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(500);

  if (filter === 'INCOME') {
    query = query.eq('tx_type', 'INCOME');
  } else if (filter === 'EXPENSE') {
    query = query.eq('tx_type', 'EXPENSE');
  } else if (filter === 'CONVERT') {
    query = query.eq('tx_type', 'CONVERT');
  } else if (filter === 'CASHOUT') {
    query = query.eq('tx_type', 'CASHOUT');
  } else if (filter === 'VAULT') {
    query = query.in('tx_type', ['VAULT_BUY', 'VAULT_SELL']);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as EconomyTransaction[];
  const q = search.trim().toLowerCase();
  if (!q) return rows;

  return rows.filter(
    (r) =>
      r.title.toLowerCase().includes(q) ||
      (r.category_name && r.category_name.toLowerCase().includes(q)) ||
      (r.notes && r.notes.toLowerCase().includes(q)) ||
      r.currency_code.toLowerCase().includes(q)
  );
}

/**
 * q_eco_deleteTransaction — Deletes an erroneous ledger row, optionally rolling back wallet balance
 */
export async function q_eco_deleteTransaction(
  userId: string,
  tx: EconomyTransaction,
  rollbackBalance = false
): Promise<void> {
  if (rollbackBalance) {
    const wallets = await q_eco_getWallets(userId);
    if (tx.tx_type === 'INCOME' && tx.target_wallet && tx.target_wallet !== 'VAULT') {
      const code = tx.target_wallet;
      const next = Math.max(0, (wallets[code] || 0) - Number(tx.amount_numeric));
      await q_eco_upsertWalletBalance(userId, code, next, true);
    } else if (
      tx.tx_type === 'EXPENSE' &&
      tx.source_wallet &&
      tx.source_wallet !== 'VAULT'
    ) {
      const code = tx.source_wallet;
      const next = (wallets[code] || 0) + Number(tx.amount_numeric);
      await q_eco_upsertWalletBalance(userId, code, next, true);
    } else if (
      (tx.tx_type === 'CONVERT' || tx.tx_type === 'CASHOUT') &&
      tx.source_wallet &&
      tx.source_wallet !== 'VAULT' &&
      tx.target_wallet &&
      tx.target_wallet !== 'VAULT'
    ) {
      const srcCode = tx.source_wallet;
      const tgtCode = tx.target_wallet;
      const srcRefund = Number(tx.source_amount ?? 0);
      const tgtDeduct = Number(tx.amount_numeric ?? 0);
      if (srcRefund > 0) {
        await q_eco_upsertWalletBalance(
          userId,
          srcCode,
          (wallets[srcCode] || 0) + srcRefund,
          true
        );
      }
      if (tgtDeduct > 0) {
        await q_eco_upsertWalletBalance(
          userId,
          tgtCode,
          Math.max(0, (wallets[tgtCode] || 0) - tgtDeduct),
          true
        );
      }
    }
  }

  const { error } = await supabase
    .from('economy_transactions')
    .delete()
    .eq('id', tx.id)
    .eq('user_id', userId);

  if (error) throw error;
  await q_eco_captureNetWorthSnapshot(userId);
}
