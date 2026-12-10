export type GtpsCurrency = 'WL' | 'DL' | 'BGL' | 'BLACK';

export type MarketRateCurrency = 'BGL' | 'BLACK';

export type WalletCurrencyCode =
  | 'GTPS_WL'
  | 'GTPS_DL'
  | 'GTPS_BGL'
  | 'GTPS_BLACK'
  | 'BANK_IDR';

export type EconomyTxType =
  | 'INCOME'
  | 'EXPENSE'
  | 'CONVERT'
  | 'CASHOUT'
  | 'VAULT_BUY'
  | 'VAULT_SELL';

export type CategoryType = 'INCOME' | 'EXPENSE';

export type VaultItemStatus = 'HOLD' | 'SOLD';

export type GoalMetricSource =
  | 'total_net_worth_idr'
  | 'bank_idr_balance'
  | 'gtps_total_black'
  | 'gtps_total_bgl'
  | 'category_profit_idr';

export type MarketTimeframe = 'LIVE' | '5m' | '15m' | '1H' | '4H' | '1D' | '1W';

export type NetWorthRange = '1D' | '1W' | '1M' | 'ALL';

export type ProfitPeriod = '7D' | '30D' | 'ALL';

export type TxFilterType =
  | 'ALL'
  | 'INCOME'
  | 'EXPENSE'
  | 'CONVERT'
  | 'CASHOUT'
  | 'VAULT';

export interface EconomyWallet {
  id: string;
  user_id: string;
  currency_code: WalletCurrencyCode;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface WalletBalancesMap {
  GTPS_WL: number;
  GTPS_DL: number;
  GTPS_BGL: number;
  GTPS_BLACK: number;
  BANK_IDR: number;
}

export interface EconomyCategory {
  id: string;
  user_id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertCategoryInput {
  id?: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
}

export interface EconomyTransaction {
  id: string;
  user_id: string;
  tx_type: EconomyTxType;
  category_id: string | null;
  category_name: string | null;
  title: string;
  notes: string | null;
  source_wallet: WalletCurrencyCode | 'VAULT' | null;
  target_wallet: WalletCurrencyCode | 'VAULT' | null;
  amount_numeric: number;
  currency_code: string;
  amount_idr: number;
  rate_idr_per_unit: number | null;
  source_amount: number | null;
  source_currency: string | null;
  vault_item_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface EconomyVaultItem {
  id: string;
  user_id: string;
  item_name: string;
  category_label: string | null;
  quantity: number;
  buy_price_bgl: number;
  current_price_bgl: number;
  sell_price_bgl: number | null;
  sell_price_idr: number | null;
  sold_to_wallet: 'GTPS_BGL' | 'BANK_IDR' | null;
  realized_pnl_bgl: number | null;
  roi_percent: number | null;
  status: VaultItemStatus;
  notes: string | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AddVaultItemInput {
  item_name: string;
  category_label?: string | null;
  quantity: number;
  buy_price_bgl: number;
  current_price_bgl: number;
  notes?: string | null;
  deduct_from_wallet?: boolean;
}

export interface SellVaultItemInput {
  item: EconomyVaultItem;
  sell_quantity: number;
  sell_price_amount: number;
  sell_price_currency: 'BGL' | 'IDR';
  destination_wallet: 'GTPS_BGL' | 'BANK_IDR';
}

export interface EconomyMarketPriceLog {
  id: string;
  user_id: string;
  currency: MarketRateCurrency;
  price_idr: number;
  notes: string | null;
  recorded_at: string;
  created_at: string;
}

export interface LatestMarketRates {
  bglRateIdr: number;
  bglDeltaPct: number;
  bglLastUpdated: string | null;
  blackRateIdr: number;
  blackDeltaPct: number;
  blackLastUpdated: string | null;
}

export interface OhlcCandlePoint {
  time: number; // Unix timestamp in seconds (strictly ascending)
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface EconomyGoal {
  id: string;
  user_id: string;
  title: string;
  metric_source: GoalMetricSource;
  category_id: string | null;
  target_value: number;
  deadline: string | null;
  accent_color: 'emerald' | 'violet' | 'cyan' | 'amber';
  created_at: string;
  updated_at: string;
}

export interface UpsertGoalInput {
  id?: string;
  title: string;
  metric_source: GoalMetricSource;
  category_id?: string | null;
  target_value: number;
  deadline?: string | null;
  accent_color: 'emerald' | 'violet' | 'cyan' | 'amber';
}

export interface EconomyNetWorthSnapshot {
  id: string;
  user_id: string;
  total_net_worth_idr: number;
  gtps_liquid_idr: number;
  gtps_vault_idr: number;
  bank_idr: number;
  bgl_rate_idr: number;
  black_rate_idr: number;
  recorded_at: string;
}

export interface EconomyComputedTotals {
  gtpsLiquidBgl: number;
  gtpsLiquidDl: number;
  gtpsLiquidIdr: number;
  gtpsVaultBgl: number;
  gtpsVaultIdr: number;
  gtpsTotalBgl: number;
  gtpsTotalBlack: number;
  bankIdr: number;
  masterNetWorthIdr: number;
  unrealizedPnlBgl: number;
  unrealizedPnlIdr: number;
  change24hPct: number;
}
