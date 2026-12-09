import { supabase } from '../lib/supabase';
import { q_eco_captureNetWorthSnapshot } from './economyAnalyticsService';

/**
 * One-click realistic sample data seeder for /economy empty state.
 * Inserts real wallets, BGL/BLACK price logs across timeframes, custom categories,
 * held + sold vault items, transactions, goals, and multi-day net worth snapshots.
 */
export async function seedSampleEconomyData(userId: string): Promise<void> {
  const now = Date.now();

  // 1. Seed 5 Economy Wallets
  const walletsPayload = [
    { user_id: userId, currency_code: 'GTPS_WL', balance: 5000 },
    { user_id: userId, currency_code: 'GTPS_DL', balance: 65 },
    { user_id: userId, currency_code: 'GTPS_BGL', balance: 142 },
    { user_id: userId, currency_code: 'GTPS_BLACK', balance: 4 },
    { user_id: userId, currency_code: 'BANK_IDR', balance: 4850000 },
  ];
  const { error: walletErr } = await supabase
    .from('economy_wallets')
    .upsert(walletsPayload, { onConflict: 'user_id,currency_code' });
  if (walletErr) throw walletErr;

  // 2. Seed Custom Categories
  const { data: categories, error: catErr } = await supabase
    .from('economy_categories')
    .insert([
      { user_id: userId, name: 'Farming & Trading', type: 'INCOME', color: '#10B981', icon: 'sprout' },
      { user_id: userId, name: 'Rental World', type: 'INCOME', color: '#A78BFA', icon: 'coins' },
      { user_id: userId, name: 'Jasa Web Dev', type: 'INCOME', color: '#06B6D4', icon: 'code' },
      { user_id: userId, name: 'Restock Seed & Gear', type: 'EXPENSE', color: '#F59E0B', icon: 'wrench' },
      { user_id: userId, name: 'Pengeluaran Pribadi', type: 'EXPENSE', color: '#FB7185', icon: 'shopping-bag' },
    ])
    .select();
  if (catErr) throw catErr;

  const farmingCat = categories?.find((c) => c.name === 'Farming & Trading');
  const rentalCat = categories?.find((c) => c.name === 'Rental World');
  const jasaCat = categories?.find((c) => c.name === 'Jasa Web Dev');
  const restockCat = categories?.find((c) => c.name === 'Restock Seed & Gear');

  // 3. Seed Append-Only Market Price Logs (BGL & BLACK) for instant Candlestick rendering
  const bglSeries = [
    { minsAgo: 60 * 24 * 10, price: 16800, note: 'Pembukaan awal bulan' },
    { minsAgo: 60 * 24 * 8, price: 17200, note: 'Permintaan BGL naik' },
    { minsAgo: 60 * 24 * 6, price: 17050, note: 'Koreksi ringan siang' },
    { minsAgo: 60 * 24 * 5, price: 17500, note: 'Panen guild massal' },
    { minsAgo: 60 * 24 * 4, price: 17900, note: 'Buyer wholesale aktif' },
    { minsAgo: 60 * 24 * 3, price: 17650, note: 'Dump profit singkat' },
    { minsAgo: 60 * 24 * 2, price: 18100, note: 'Rebound cepat' },
    { minsAgo: 60 * 24 * 1, price: 18250, note: 'Breakout resistance 18k' },
    { minsAgo: 60 * 12, price: 18000, note: 'Retest support 18k' },
    { minsAgo: 60 * 6, price: 18300, note: 'Volume buyer tinggi' },
    { minsAgo: 60 * 2, price: 18450, note: 'Rate pasar malam' },
    { minsAgo: 35, price: 18350, note: 'Spread Vendo' },
    { minsAgo: 15, price: 18500, note: 'Rate closing terkini' },
  ];

  const blackSeries = [
    { minsAgo: 60 * 24 * 10, price: 1680000, note: 'Awal bulan BLACK' },
    { minsAgo: 60 * 24 * 7, price: 1730000, note: 'Akumulasi whales' },
    { minsAgo: 60 * 24 * 5, price: 1715000, note: 'Koreksi minor' },
    { minsAgo: 60 * 24 * 3, price: 1790000, note: 'Demand event mingguan' },
    { minsAgo: 60 * 24 * 1, price: 1820000, note: 'Rate BLACK stabil naik' },
    { minsAgo: 60 * 6, price: 1840000, note: 'Order P2P' },
    { minsAgo: 15, price: 1850000, note: 'Rate BLACK terkini' },
  ];

  const priceLogRows = [
    ...bglSeries.map((pt) => ({
      user_id: userId,
      currency: 'BGL',
      price_idr: pt.price,
      notes: pt.note,
      recorded_at: new Date(now - pt.minsAgo * 60000).toISOString(),
    })),
    ...blackSeries.map((pt) => ({
      user_id: userId,
      currency: 'BLACK',
      price_idr: pt.price,
      notes: pt.note,
      recorded_at: new Date(now - pt.minsAgo * 60000).toISOString(),
    })),
  ];

  const { error: priceErr } = await supabase
    .from('economy_market_price_logs')
    .insert(priceLogRows);
  if (priceErr) throw priceErr;

  // 4. Seed Vault Inventory Items (3 HOLD + 1 SOLD for instant Sold History)
  const { error: vaultErr } = await supabase.from('economy_vault_items').insert([
    {
      user_id: userId,
      item_name: 'Magplant 5000',
      category_label: 'Farming Machine',
      quantity: 1,
      buy_price_bgl: 42,
      current_price_bgl: 48,
      status: 'HOLD',
      notes: 'World HARVEST99',
    },
    {
      user_id: userId,
      item_name: "Rayman's Fist",
      category_label: 'Legendary Hand',
      quantity: 1,
      buy_price_bgl: 110,
      current_price_bgl: 125,
      status: 'HOLD',
      notes: 'Main character farming set',
    },
    {
      user_id: userId,
      item_name: "Gaia's Beacon",
      category_label: 'Auto Collector',
      quantity: 2,
      buy_price_bgl: 19.5,
      current_price_bgl: 22,
      status: 'HOLD',
      notes: 'Pasangan Magplant',
    },
    {
      user_id: userId,
      item_name: 'Golden Angel Wings',
      category_label: 'Cosmetic Relic',
      quantity: 1,
      buy_price_bgl: 26,
      current_price_bgl: 32,
      sell_price_bgl: 32,
      sell_price_idr: 592000,
      sold_to_wallet: 'GTPS_BGL',
      realized_pnl_bgl: 6,
      roi_percent: 23.08,
      status: 'SOLD',
      notes: 'Terjual ke buyer guild',
      sold_at: new Date(now - 2 * 86400000).toISOString(),
    },
  ]);
  if (vaultErr) throw vaultErr;

  // 5. Seed Sample Transactions (INCOME, EXPENSE, CONVERT, CASHOUT, VAULT_SELL)
  const { error: txErr } = await supabase.from('economy_transactions').insert([
    {
      user_id: userId,
      tx_type: 'INCOME',
      category_id: farmingCat?.id || null,
      category_name: farmingCat?.name || 'Farming & Trading',
      title: 'Panen Pepper Tree + Bonus Vendo World',
      notes: 'Profit bersih panen rutin 2 world',
      source_wallet: null,
      target_wallet: 'GTPS_BGL',
      amount_numeric: 18,
      currency_code: 'BGL',
      amount_idr: 333000,
      created_at: new Date(now - 5 * 3600000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'CASHOUT',
      category_id: null,
      category_name: 'Cash-Out ke Bank IDR',
      title: 'Cairkan 50 BGL → Bank IDR',
      notes: 'Transfer internal buyer @VexTrade rate Rp 18.400',
      source_wallet: 'GTPS_BGL',
      target_wallet: 'BANK_IDR',
      amount_numeric: 920000,
      currency_code: 'IDR',
      amount_idr: 920000,
      rate_idr_per_unit: 18400,
      source_amount: 50,
      source_currency: 'BGL',
      metadata: { internal_transfer: true, market_rate_idr: 18500, spread_idr: -5000 },
      created_at: new Date(now - 14 * 3600000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'INCOME',
      category_id: jasaCat?.id || null,
      category_name: jasaCat?.name || 'Jasa Web Dev',
      title: 'Komisi Landing Page Klien UI/UX',
      notes: 'Masuk langsung ke rekening Bank IDR',
      source_wallet: null,
      target_wallet: 'BANK_IDR',
      amount_numeric: 1450000,
      currency_code: 'IDR',
      amount_idr: 1450000,
      created_at: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'VAULT_SELL',
      category_id: null,
      category_name: 'Vault Auto-Sell',
      title: 'Jual Vault: 1x Golden Angel Wings',
      notes: 'Realized PnL: +6 BGL (+23.08% ROI)',
      source_wallet: 'VAULT',
      target_wallet: 'GTPS_BGL',
      amount_numeric: 32,
      currency_code: 'BGL',
      amount_idr: 592000,
      rate_idr_per_unit: 18500,
      source_amount: 1,
      source_currency: 'ITEM',
      created_at: new Date(now - 2 * 86400000 + 3600000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'INCOME',
      category_id: rentalCat?.id || null,
      category_name: rentalCat?.name || 'Rental World',
      title: 'Sewa World BUYMAGPLANT Mingguan',
      notes: 'Pembayaran sewa mingguan',
      source_wallet: null,
      target_wallet: 'GTPS_BGL',
      amount_numeric: 12,
      currency_code: 'BGL',
      amount_idr: 222000,
      created_at: new Date(now - 4 * 86400000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'EXPENSE',
      category_id: restockCat?.id || null,
      category_name: restockCat?.name || 'Restock Seed & Gear',
      title: 'Restock 8.000 Seed Laser Grid',
      notes: 'Modal tanam farm minggu ini',
      source_wallet: 'GTPS_BGL',
      target_wallet: null,
      amount_numeric: 4.5,
      currency_code: 'BGL',
      amount_idr: 83250,
      created_at: new Date(now - 3 * 86400000).toISOString(),
    },
    {
      user_id: userId,
      tx_type: 'CONVERT',
      category_id: null,
      category_name: 'Internal Lock Swap',
      title: 'Convert 100 BGL → 1 BLACK',
      notes: 'Kompresi saldo GTPS Liquid',
      source_wallet: 'GTPS_BGL',
      target_wallet: 'GTPS_BLACK',
      amount_numeric: 1,
      currency_code: 'BLACK',
      amount_idr: 1850000,
      source_amount: 100,
      source_currency: 'BGL',
      created_at: new Date(now - 5 * 86400000).toISOString(),
    },
  ]);
  if (txErr) throw txErr;

  // 6. Seed Historical Net Worth Snapshots (10 days back) + final live snapshot
  const historicalSnapshots = [];
  for (let d = 10; d >= 1; d--) {
    const progress = (10 - d) / 10;
    const gtpsLiquid = Math.round(7400000 + progress * 2550000);
    const gtpsVault = Math.round(3100000 + progress * 914500);
    const bankIdr = Math.round(3200000 + progress * 1600000);
    historicalSnapshots.push({
      user_id: userId,
      total_net_worth_idr: gtpsLiquid + gtpsVault + bankIdr,
      gtps_liquid_idr: gtpsLiquid,
      gtps_vault_idr: gtpsVault,
      bank_idr: bankIdr,
      bgl_rate_idr: 17000 + Math.round(progress * 1400),
      black_rate_idr: 1700000 + Math.round(progress * 140000),
      recorded_at: new Date(now - d * 86400000).toISOString(),
    });
  }

  const { error: snapErr } = await supabase
    .from('economy_net_worth_snapshots')
    .insert(historicalSnapshots);
  if (snapErr) throw snapErr;

  // Capture today's exact real snapshot
  await q_eco_captureNetWorthSnapshot(userId);

  // 7. Seed Realtime Economic Goals
  const nextMonth = new Date(now + 25 * 86400000).toISOString().split('T')[0];
  const { error: goalErr } = await supabase.from('economy_goals').insert([
    {
      user_id: userId,
      title: 'Target Master Net Worth Rp 25.000.000',
      metric_source: 'total_net_worth_idr',
      category_id: null,
      target_value: 25000000,
      deadline: nextMonth,
      accent_color: 'emerald',
    },
    {
      user_id: userId,
      title: 'Tabungan Darurat Bank IDR (Rp 10.000.000)',
      metric_source: 'bank_idr_balance',
      category_id: null,
      target_value: 10000000,
      deadline: nextMonth,
      accent_color: 'cyan',
    },
    {
      user_id: userId,
      title: 'Akumulasi 10 BLACK (Liquid + Vault)',
      metric_source: 'gtps_total_black',
      category_id: null,
      target_value: 10,
      deadline: null,
      accent_color: 'violet',
    },
    {
      user_id: userId,
      title: 'Profit Jasa Web Dev (Rp 3.000.000)',
      metric_source: 'category_profit_idr',
      category_id: jasaCat?.id || null,
      target_value: 3000000,
      deadline: nextMonth,
      accent_color: 'amber',
    },
  ]);
  if (goalErr) throw goalErr;
}
