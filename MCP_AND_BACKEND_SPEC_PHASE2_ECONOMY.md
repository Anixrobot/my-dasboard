# MCP & BACKEND ARCHITECTURE SPECIFICATION — AEUX OS (PHASE 2: ECONOMY)

## 1. TECH STACK ADDITIONS & DEPENDENCIES
Phase 1 packages (`react`, `typescript`, `vite`, `tailwindcss`, `@supabase/supabase-js`, `lucide-react`, `recharts`, `react-router-dom`) are already installed.
- **New Required Package for Phase 2:**
  - `lightweight-charts` (TradingView Lightweight Charts v4/v5) — strictly used for the **Row 2 Live Market Price Candlestick & Area Trading Chart** (`BGL/IDR` & `BLACK/IDR`) with responsive `ResizeObserver` support.
- **Existing Package Reused:**
  - `recharts` — used for **Row 3 Net Worth 3-Line Area Chart** and **Custom Category Profit Donut / Cashflow Bar Chart**.

---

## 2. MCP AGENT EXECUTION PROTOCOL (NON-DESTRUCTIVE PHASE 2 RULES)

### 2.1 Strict Phase 1 Preservation Rules
1. **Do NOT Break Study Workspace:** Do NOT delete, rename, or alter existing Phase 1 tables (`study_*`, `grimoire_*`), `src/pages/StudyWorkspacePage.tsx`, `src/services/plannerService.ts`, `analyticsService.ts`, `grimoireService.ts`, or `webModulesService.ts`.
2. **Surgical Shell Updates Only:** Only update `Sidebar.tsx`, `TopBar.tsx`, `CommandPalette.tsx`, and the router (`App.tsx`) to activate `/economy`, remove Economy's `On Progress` badge, enable `Live BGL/BLACK Chart` quick access, and wire Economy quick actions.
3. **Strict Table Registry Alignment:** Every Economy query in `src/services/economy*.ts` MUST use the exact 7 new `economy_*` table names defined in `PRD_AEUX_OS_PHASE2_ECONOMY.md` Section 4.1.
4. **Numeric Precision & Currency Helpers:** Centralize all GTPS lock math (`1 BLACK = 100 BGL = 10,000 DL = 1,000,000 WL`) and IDR formatting (`Rp 14.850.000`) in `src/utils/economyMath.ts` to avoid floating-point drift.

---

## 3. FOLDER STRUCTURE ADDITIONS (PHASE 2)

```text
src/
├── types/
│   └── economy.ts                        # All Economy TypeScript interfaces & DB row types
├── utils/
│   ├── economyMath.ts                    # GTPS Lock <-> DL/BGL/BLACK <-> IDR conversions & Rupiah formatter
│   └── ohlcAggregator.ts                 # Transforms append-only market_price_logs into chained OHLC candles (5m..1W)
├── services/
│   ├── economyWalletService.ts           # q_eco_getWallets, q_eco_upsertWalletBalance, q_eco_convertLocks, q_eco_executeCashOut
│   ├── economyMarketService.ts           # q_eco_getLatestMarketPrices, q_eco_logMarketPrice, q_eco_getMarketPriceHistory
│   ├── economyCashflowService.ts         # q_eco_recordCashflow, q_eco_listTransactions, q_eco_listCategories, q_eco_upsertCategory
│   ├── economyVaultService.ts            # q_eco_listVaultItems, q_eco_addVaultItem, q_eco_updateVaultValuation, q_eco_sellVaultItem
│   ├── economyAnalyticsService.ts        # q_eco_getNetWorthSnapshots, q_eco_captureNetWorthSnapshot, q_eco_listGoals, q_eco_upsertGoal
│   └── economySeedService.ts             # One-click real sample data seeder for /economy empty state
├── components/
│   └── economy/
│       ├── MasterNetWorthHero.tsx        # Row 1 Left (5 cols): Ethereal Mint-Lime Hero Card + Quick Actions
│       ├── LiveMarketRateCard.tsx        # Row 1 Middle (3 cols): BGL/BLACK Rates + Inline Update Price Form
│       ├── StackedWalletsCard.tsx        # Row 1 Right (4 cols): 3D Frosted Glass Wallets + Quick Sync Modal
│       ├── MarketTradingChart.tsx        # Row 2 Left (8 cols): TradingView Lightweight Charts Candlestick/Area
│       ├── ConverterCashoutCard.tsx      # Row 2 Right (4 cols): Convert Lock | Cairkan ke IDR (Anti-Double-Count)
│       ├── NetWorthGrowthChart.tsx       # Row 3 Left (7 cols): 3-Line Growth Area Chart + PEAK Badge
│       ├── ProfitBreakdownCard.tsx       # Row 3 Right (5 cols): Net Profit + Income/Expense Bar + Custom Category Donut
│       ├── VaultInventoryCard.tsx        # Row 4 Left (7 cols): HOLD/SOLD Table + Inline Valuation + Auto-Sell Trigger
│       ├── RealtimeGoalsCard.tsx         # Row 4 Right (5 cols): Live-Bound Numerical Economic Goals
│       ├── MutationHistoryTable.tsx      # Row 5 Full Width: Filterable Ledger
│       └── modals/
│           ├── CashflowModal.tsx         # + Uang Masuk / - Uang Keluar
│           ├── CategoryManagerModal.tsx  # Custom Category CRUD (name, type, color, icon)
│           ├── AddVaultItemModal.tsx     # Add new HOLD asset to Vault
│           ├── SellVaultItemModal.tsx    # Auto-Sell flow calculating Realized PnL & ROI
│           ├── CreateGoalModal.tsx       # Create live-bound numerical economic goal
│           └── WalletSyncModal.tsx       # Direct balance calibration for GTPS / Bank IDR
└── pages/
    └── EconomyWorkspacePage.tsx          # Unified Single-Page Scrollable 5-Row Bento Composition