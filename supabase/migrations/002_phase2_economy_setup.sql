-- ============================================================================
-- AEUX OS — PHASE 2: ECONOMY WORKSPACE (GTPS VAULT & DIGITAL WALLET)
-- Strictly ADDITIVE migration script for Supabase SQL Editor
-- Preserves all 8 Phase 1 Study/Grimoire tables & grimoire-files Storage untouched!
-- ZERO DROP TABLE statements.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- STEP 1: Ensure Extensions & Updated-At Trigger Function
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- STEP 2: Create All 7 Economy Tables (1:1 with src/types/economy.ts)
-- Single-owner dev UUID default matches PERSONAL_OWNER_ID in src/lib/supabase.ts
-- ----------------------------------------------------------------------------

-- 2.1 economy_wallets (GTPS_WL, GTPS_DL, GTPS_BGL, GTPS_BLACK, BANK_IDR)
CREATE TABLE IF NOT EXISTS public.economy_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  currency_code text NOT NULL CHECK (
    currency_code IN ('GTPS_WL', 'GTPS_DL', 'GTPS_BGL', 'GTPS_BLACK', 'BANK_IDR')
  ),
  balance numeric(18, 4) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT economy_wallets_user_currency_unique UNIQUE (user_id, currency_code)
);

-- 2.2 economy_categories (Custom User INCOME & EXPENSE categories)
CREATE TABLE IF NOT EXISTS public.economy_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
  color text NOT NULL DEFAULT '#10B981',
  icon text NOT NULL DEFAULT 'coins',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.3 economy_vault_items (Non-liquid GTPS Vault inventory items & realized ROI)
CREATE TABLE IF NOT EXISTS public.economy_vault_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  item_name text NOT NULL,
  category_label text,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  buy_price_bgl numeric(14, 4) NOT NULL DEFAULT 0 CHECK (buy_price_bgl >= 0),
  current_price_bgl numeric(14, 4) NOT NULL DEFAULT 0 CHECK (current_price_bgl >= 0),
  sell_price_bgl numeric(14, 4),
  sell_price_idr numeric(18, 2),
  sold_to_wallet text CHECK (
    sold_to_wallet IS NULL OR sold_to_wallet IN ('GTPS_BGL', 'BANK_IDR')
  ),
  realized_pnl_bgl numeric(14, 4),
  roi_percent numeric(8, 2),
  status text NOT NULL DEFAULT 'HOLD' CHECK (status IN ('HOLD', 'SOLD')),
  notes text,
  sold_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.4 economy_transactions (Mutation ledger with anti-double-counting CASHOUT/CONVERT)
CREATE TABLE IF NOT EXISTS public.economy_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  tx_type text NOT NULL CHECK (
    tx_type IN ('INCOME', 'EXPENSE', 'CONVERT', 'CASHOUT', 'VAULT_BUY', 'VAULT_SELL')
  ),
  category_id uuid REFERENCES public.economy_categories(id) ON DELETE SET NULL,
  category_name text,
  title text NOT NULL,
  notes text,
  source_wallet text CHECK (
    source_wallet IS NULL
    OR source_wallet IN ('GTPS_WL', 'GTPS_DL', 'GTPS_BGL', 'GTPS_BLACK', 'BANK_IDR', 'VAULT')
  ),
  target_wallet text CHECK (
    target_wallet IS NULL
    OR target_wallet IN ('GTPS_WL', 'GTPS_DL', 'GTPS_BGL', 'GTPS_BLACK', 'BANK_IDR', 'VAULT')
  ),
  amount_numeric numeric(18, 4) NOT NULL,
  currency_code text NOT NULL,
  amount_idr numeric(18, 2) NOT NULL DEFAULT 0,
  rate_idr_per_unit numeric(18, 2),
  source_amount numeric(18, 4),
  source_currency text,
  vault_item_id uuid REFERENCES public.economy_vault_items(id) ON DELETE SET NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.5 economy_market_price_logs (Append-only market rates for BGL & BLACK OHLC candles)
CREATE TABLE IF NOT EXISTS public.economy_market_price_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  currency text NOT NULL CHECK (currency IN ('BGL', 'BLACK')),
  price_idr numeric(18, 2) NOT NULL CHECK (price_idr > 0),
  notes text,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.6 economy_goals (Realtime numerical targets live-bound to database metrics)
CREATE TABLE IF NOT EXISTS public.economy_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  title text NOT NULL,
  metric_source text NOT NULL CHECK (
    metric_source IN (
      'total_net_worth_idr',
      'bank_idr_balance',
      'gtps_total_black',
      'gtps_total_bgl',
      'category_profit_idr'
    )
  ),
  category_id uuid REFERENCES public.economy_categories(id) ON DELETE SET NULL,
  target_value numeric(18, 4) NOT NULL CHECK (target_value > 0),
  deadline date,
  accent_color text NOT NULL DEFAULT 'emerald' CHECK (
    accent_color IN ('emerald', 'violet', 'cyan', 'amber')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.7 economy_net_worth_snapshots (3-line trajectory history: Net Worth, GTPS, Bank IDR)
CREATE TABLE IF NOT EXISTS public.economy_net_worth_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'::uuid,
  total_net_worth_idr numeric(18, 2) NOT NULL DEFAULT 0,
  gtps_liquid_idr numeric(18, 2) NOT NULL DEFAULT 0,
  gtps_vault_idr numeric(18, 2) NOT NULL DEFAULT 0,
  bank_idr numeric(18, 2) NOT NULL DEFAULT 0,
  bgl_rate_idr numeric(18, 2) NOT NULL DEFAULT 0,
  black_rate_idr numeric(18, 2) NOT NULL DEFAULT 0,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- STEP 3: Performance Indexes & Updated-At Triggers
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_economy_market_price_logs_user_currency_time
  ON public.economy_market_price_logs (user_id, currency, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_economy_transactions_user_created
  ON public.economy_transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_economy_transactions_user_type
  ON public.economy_transactions (user_id, tx_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_economy_net_worth_snapshots_user_time
  ON public.economy_net_worth_snapshots (user_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_economy_vault_items_user_status
  ON public.economy_vault_items (user_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_economy_categories_user_type
  ON public.economy_categories (user_id, type);

CREATE INDEX IF NOT EXISTS idx_economy_goals_user
  ON public.economy_goals (user_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_economy_wallets_updated_at ON public.economy_wallets;
CREATE TRIGGER trg_economy_wallets_updated_at
  BEFORE UPDATE ON public.economy_wallets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_economy_categories_updated_at ON public.economy_categories;
CREATE TRIGGER trg_economy_categories_updated_at
  BEFORE UPDATE ON public.economy_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_economy_vault_items_updated_at ON public.economy_vault_items;
CREATE TRIGGER trg_economy_vault_items_updated_at
  BEFORE UPDATE ON public.economy_vault_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_economy_goals_updated_at ON public.economy_goals;
CREATE TRIGGER trg_economy_goals_updated_at
  BEFORE UPDATE ON public.economy_goals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- STEP 4: Enable Strict Row Level Security (Zero UNRESTRICTED Tables)
-- Supports Supabase Auth owner (auth.uid() = user_id) and single-owner Personal
-- Dev Mode (PERSONAL_OWNER_ID) used when LoginGate is disabled.
-- ----------------------------------------------------------------------------
ALTER TABLE public.economy_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_vault_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_market_price_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.economy_net_worth_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner access economy_wallets" ON public.economy_wallets;
CREATE POLICY "Owner access economy_wallets"
  ON public.economy_wallets
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_categories" ON public.economy_categories;
CREATE POLICY "Owner access economy_categories"
  ON public.economy_categories
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_vault_items" ON public.economy_vault_items;
CREATE POLICY "Owner access economy_vault_items"
  ON public.economy_vault_items
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_transactions" ON public.economy_transactions;
CREATE POLICY "Owner access economy_transactions"
  ON public.economy_transactions
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_market_price_logs" ON public.economy_market_price_logs;
CREATE POLICY "Owner access economy_market_price_logs"
  ON public.economy_market_price_logs
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_goals" ON public.economy_goals;
CREATE POLICY "Owner access economy_goals"
  ON public.economy_goals
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

DROP POLICY IF EXISTS "Owner access economy_net_worth_snapshots" ON public.economy_net_worth_snapshots;
CREATE POLICY "Owner access economy_net_worth_snapshots"
  ON public.economy_net_worth_snapshots
  FOR ALL
  TO anon, authenticated
  USING (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (auth.uid() IS NULL AND user_id = '00000000-0000-4000-8000-000000000001'::uuid)
  );

-- ----------------------------------------------------------------------------
-- STEP 5: Verification Query (Expected: 15 total tables with rls_enabled = true)
-- (8 Phase 1 Study/Grimoire tables + 7 Phase 2 Economy tables)
-- ----------------------------------------------------------------------------
SELECT tablename, rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
