import { supabase } from '../lib/supabase';
import { roundDecimals } from '../utils/economyMath';
import {
  q_eco_getWallets,
  q_eco_upsertWalletBalance,
} from './economyWalletService';
import { q_eco_captureNetWorthSnapshot } from './economyAnalyticsService';
import type {
  AddVaultItemInput,
  EconomyVaultItem,
  SellVaultItemInput,
  VaultItemStatus,
} from '../types/economy';

/**
 * q_eco_listVaultItems — Fetch vault items (optionally filtered by HOLD / SOLD)
 */
export async function q_eco_listVaultItems(
  userId: string,
  status?: VaultItemStatus
): Promise<EconomyVaultItem[]> {
  let query = supabase
    .from('economy_vault_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as EconomyVaultItem[];
}

/**
 * q_eco_addVaultItem — Adds a HOLD asset to Vault, optionally deducting purchase BGL
 * from GTPS Liquid Wallet and logging VAULT_BUY.
 */
export async function q_eco_addVaultItem(
  userId: string,
  input: AddVaultItemInput,
  bglRateIdr: number
): Promise<EconomyVaultItem> {
  const qty = Math.max(1, Math.round(input.quantity));
  const buyBgl = roundDecimals(Number(input.buy_price_bgl), 4);
  const currentBgl = roundDecimals(Number(input.current_price_bgl), 4);

  if (input.deduct_from_wallet) {
    const wallets = await q_eco_getWallets(userId);
    const totalCostBgl = roundDecimals(qty * buyBgl, 4);
    if ((wallets.GTPS_BGL || 0) < totalCostBgl) {
      throw new Error(
        `Saldo GTPS_BGL tidak mencukupi untuk membeli aset (${totalCostBgl} BGL dibutuhkan, tersedia ${wallets.GTPS_BGL} BGL).`
      );
    }
    await q_eco_upsertWalletBalance(
      userId,
      'GTPS_BGL',
      roundDecimals(wallets.GTPS_BGL - totalCostBgl, 4),
      true
    );
  }

  const { data: created, error } = await supabase
    .from('economy_vault_items')
    .insert({
      user_id: userId,
      item_name: input.item_name.trim(),
      category_label: input.category_label?.trim() || 'GTPS Relic',
      quantity: qty,
      buy_price_bgl: buyBgl,
      current_price_bgl: currentBgl,
      status: 'HOLD',
      notes: input.notes?.trim() || null,
    })
    .select()
    .single();

  if (error) throw error;

  if (input.deduct_from_wallet) {
    const totalCostBgl = roundDecimals(qty * buyBgl, 4);
    await supabase.from('economy_transactions').insert({
      user_id: userId,
      tx_type: 'VAULT_BUY',
      category_id: null,
      category_name: 'Pembelian Aset Vault',
      title: `Beli Vault: ${qty}x ${input.item_name.trim()}`,
      notes: input.notes?.trim() || 'Pembelian aset dari GTPS Liquid BGL',
      source_wallet: 'GTPS_BGL',
      target_wallet: 'VAULT',
      amount_numeric: totalCostBgl,
      currency_code: 'BGL',
      amount_idr: Math.round(totalCostBgl * bglRateIdr),
      rate_idr_per_unit: Math.round(bglRateIdr),
      source_amount: totalCostBgl,
      source_currency: 'BGL',
      vault_item_id: created.id,
      metadata: { quantity: qty, unit_buy_bgl: buyBgl },
    });
  }

  await q_eco_captureNetWorthSnapshot(userId);
  return created as EconomyVaultItem;
}

/**
 * q_eco_updateVaultValuation — Inline update of current market BGL price per unit
 */
export async function q_eco_updateVaultValuation(
  userId: string,
  itemId: string,
  newCurrentPriceBgl: number
): Promise<EconomyVaultItem> {
  const cleanPrice = roundDecimals(Math.max(0, newCurrentPriceBgl), 4);

  const { data, error } = await supabase
    .from('economy_vault_items')
    .update({ current_price_bgl: cleanPrice })
    .eq('id', itemId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;

  await q_eco_captureNetWorthSnapshot(userId);
  return data as EconomyVaultItem;
}

/**
 * q_eco_sellVaultItem — Automated Sell Flow:
 * 1. Marks item SOLD (or splits partial quantity into a SOLD record & decrements HOLD).
 * 2. Computes Realized PnL (BGL) and ROI %.
 * 3. Credits destination wallet (GTPS_BGL or BANK_IDR).
 * 4. Logs VAULT_SELL record into economy_transactions with ROI metadata.
 * 5. Captures Net Worth snapshot.
 */
export async function q_eco_sellVaultItem(
  userId: string,
  input: SellVaultItemInput,
  bglRateIdr: number
): Promise<void> {
  const { item, sell_quantity, sell_price_amount, sell_price_currency, destination_wallet } =
    input;

  const qty = Math.max(1, Math.min(item.quantity, Math.round(sell_quantity)));
  if (!Number.isFinite(sell_price_amount) || sell_price_amount <= 0) {
    throw new Error('Harga jual harus lebih besar dari 0.');
  }

  const totalSellBgl =
    sell_price_currency === 'BGL'
      ? roundDecimals(sell_price_amount, 4)
      : bglRateIdr > 0
      ? roundDecimals(sell_price_amount / bglRateIdr, 4)
      : 0;

  const totalSellIdr =
    sell_price_currency === 'IDR'
      ? Math.round(sell_price_amount)
      : Math.round(sell_price_amount * bglRateIdr);

  const costBasisBgl = roundDecimals(item.buy_price_bgl * qty, 4);
  const realizedPnlBgl = roundDecimals(totalSellBgl - costBasisBgl, 4);
  const roiPercent =
    costBasisBgl > 0
      ? roundDecimals((realizedPnlBgl / costBasisBgl) * 100, 2)
      : 0;

  const soldAt = new Date().toISOString();
  let soldItemId = item.id;

  if (qty >= item.quantity) {
    const { error } = await supabase
      .from('economy_vault_items')
      .update({
        status: 'SOLD',
        sell_price_bgl: totalSellBgl,
        sell_price_idr: totalSellIdr,
        sold_to_wallet: destination_wallet,
        realized_pnl_bgl: realizedPnlBgl,
        roi_percent: roiPercent,
        sold_at: soldAt,
      })
      .eq('id', item.id)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    // Partial sell: decrement HOLD row and record a SOLD row for sold batch
    const { error: decErr } = await supabase
      .from('economy_vault_items')
      .update({ quantity: item.quantity - qty })
      .eq('id', item.id)
      .eq('user_id', userId);
    if (decErr) throw decErr;

    const { data: soldBatch, error: soldErr } = await supabase
      .from('economy_vault_items')
      .insert({
        user_id: userId,
        item_name: item.item_name,
        category_label: item.category_label,
        quantity: qty,
        buy_price_bgl: item.buy_price_bgl,
        current_price_bgl: roundDecimals(totalSellBgl / qty, 4),
        sell_price_bgl: totalSellBgl,
        sell_price_idr: totalSellIdr,
        sold_to_wallet: destination_wallet,
        realized_pnl_bgl: realizedPnlBgl,
        roi_percent: roiPercent,
        status: 'SOLD',
        notes: item.notes,
        sold_at: soldAt,
      })
      .select()
      .single();
    if (soldErr) throw soldErr;
    soldItemId = soldBatch.id;
  }

  // Credit destination wallet
  const wallets = await q_eco_getWallets(userId);
  if (destination_wallet === 'GTPS_BGL') {
    await q_eco_upsertWalletBalance(
      userId,
      'GTPS_BGL',
      roundDecimals((wallets.GTPS_BGL || 0) + totalSellBgl, 4),
      true
    );
  } else {
    await q_eco_upsertWalletBalance(
      userId,
      'BANK_IDR',
      Math.round((wallets.BANK_IDR || 0) + totalSellIdr),
      true
    );
  }

  // Insert VAULT_SELL transaction with ROI metadata
  const { error: txErr } = await supabase.from('economy_transactions').insert({
    user_id: userId,
    tx_type: 'VAULT_SELL',
    category_id: null,
    category_name: 'Vault Auto-Sell',
    title: `Jual Vault: ${qty}x ${item.item_name}`,
    notes: `Realized PnL: ${realizedPnlBgl >= 0 ? '+' : ''}${realizedPnlBgl} BGL (${roiPercent >= 0 ? '+' : ''}${roiPercent}% ROI)`,
    source_wallet: 'VAULT',
    target_wallet: destination_wallet,
    amount_numeric: destination_wallet === 'BANK_IDR' ? totalSellIdr : totalSellBgl,
    currency_code: destination_wallet === 'BANK_IDR' ? 'IDR' : 'BGL',
    amount_idr: totalSellIdr,
    rate_idr_per_unit: Math.round(bglRateIdr),
    source_amount: qty,
    source_currency: 'ITEM',
    vault_item_id: soldItemId,
    metadata: {
      quantity: qty,
      cost_basis_bgl: costBasisBgl,
      sell_price_bgl: totalSellBgl,
      sell_price_idr: totalSellIdr,
      realized_pnl_bgl: realizedPnlBgl,
      roi_percent: roiPercent,
    },
  });

  if (txErr) throw txErr;

  await q_eco_captureNetWorthSnapshot(userId);
}

/**
 * q_eco_deleteVaultItem — Removes an erroneous vault item and recaptures Net Worth snapshot.
 */
export async function q_eco_deleteVaultItem(
  userId: string,
  itemId: string
): Promise<void> {
  const { error } = await supabase
    .from('economy_vault_items')
    .delete()
    .eq('id', itemId)
    .eq('user_id', userId);

  if (error) throw error;
  await q_eco_captureNetWorthSnapshot(userId);
}
