# PRODUCT REQUIREMENTS DOCUMENT (PRD) — AEUX OS (PHASE 2)
**Document Version:** 2.2 (Full Execution Phase 2: Economy Workspace — GTPS Vault & Digital Wallet)
**Platform:** Desktop Web Application (1440px+ Primary, Responsive Desktop/Tablet)
**Owner:** Rafie Armansyah
**Visual Source of Truth:** Approved Google Stitch Design (`AEUX OS — Economy Workspace`) & Existing Phase 1 App Shell

---

## 1. PHASE 2 SCOPE & SHELL INTEGRATION

Phase 2 upgrades the `/economy` route from its Phase 1 `On Progress` placeholder into a full **GTPS Asset Vault, Trading-Style Market Terminal, and Personal Digital Bank Cashflow Engine**, seamlessly integrated into the existing AEUX OS Obsidian Bento shell without breaking any Phase 1 Study Workspace functionality.

### 1.1 Shell & Global Navigation Updates
1. **Left Sidebar (`Sidebar.tsx`):**
   - **Economy Workspace (`/economy`):** Remove the `On Progress` badge; enable full active emerald/mint highlight styling.
   - **Quick Access (`Live BGL/BLACK Chart`):** Enable click action to navigate directly to `/economy` and smoothly scroll to the Trading Chart section (`#economy-trading-chart`).
   - **Study Workspace (`/study`):** Remains 100% intact and active.
   - **Coding Workspace (`/coding`):** Keeps its `On Progress` badge and preview view.
   - **AI Agent (`/ai-agent`):** Remains muted with `Soon` badge.
2. **Top Header Bar (`TopBar.tsx` — Context-Aware on `/economy`):**
   - **Left:** Breadcrumb `AEUX OS / Economy Workspace` + bold page title `GTPS Vault & Digital Wallet`.
   - **Center:** Global `Ctrl + K` Command Palette (upgraded to also search Vault items, Economy categories, and trigger quick Economy actions like *Catat Transaksi*, *Cairkan ke IDR*, *Update Price*).
   - **Right:** Live Market Rate Pill (`1 BGL = Rp 18.500` dynamically pulled from latest `economy_market_price_logs`), Notification Bell, and emerald `+ Quick Add` popover featuring:
     - `+ Uang Masuk`
     - `- Uang Keluar`
     - `Cairkan ke IDR (Cash-Out)`
     - `Update Market Price`
     - `+ Tambah Aset Vault`
     - `+ Tambah Target Ekonomi`

---

## 2. VISUAL DESIGN SYSTEM (ECONOMY WORKSPACE TOKENS)

Inherits the Phase 1 Obsidian Bento foundation (`#07090E` canvas, `#0F131C`–`#141926` Dark Slate Glass cards, `1px solid #262D3E` borders, `16px–20px` radius, `Plus Jakarta Sans` UI + `JetBrains Mono` `tabular-nums` for all balances, prices, PnL, and timestamps) with Economy-specific accents:

- **Master Net Worth Hero Card (Ethereal Luminous Style):** Vibrant neon mint-to-lime gradient (`linear-gradient(135deg, #6EE7B7 0%, #86EFAC 50%, #BEF264 100%)`) with crisp high-contrast dark obsidian typography (`#07090E`).
- **Trading & PnL Colors:** Bullish / Income (`#22C55E` / `#10B981`), Bearish / Expense (`#FB7185` / `#F43F5E`), Electric Violet (`#A78BFA` / `#7C3AED`), Electric Cyan (`#06B6D4`), Amber/Gold (`#F59E0B`).
- **Layout Rule:** Unified Single-Page Scrollable Bento Grid (5 cohesive rows, **NO hidden sub-tabs** separating core Economy sections).

---

## 3. ECONOMY WORKSPACE — DETAILED FUNCTIONAL SPECIFICATION

### 3.1 Empty State & Sample Data Seeder
- When an authenticated user opens `/economy` for the first time with zero wallets/logs, display a sleek top banner (matching the Phase 1 Study banner style) with a **`Load Sample Economy Data`** button that populates realistic GTPS wallet balances, initial BGL/BLACK price history (for instant candlestick chart rendering), default custom categories, sample held vault items, realtime goals, and mutation history into Supabase.

### 3.2 Row 1: Master Asset Vault, Live Market Rate & Stacked Wallets (12-Column Grid)

#### A. Master Net Worth Hero Card (5 Columns — Ethereal Luminous Gradient)
- **Auto-Computed Formula (Real-Time):**
  $$\text{Master Net Worth (IDR)} = \text{GTPS Liquid Value (IDR)} + \text{Active Vault Value (IDR)} + \text{Bank IDR Balance}$$
  - Where `GTPS Liquid Value (IDR)` converts `WL`, `DL`, `BGL`, and `BLACK` using the latest logged `BGL/IDR` and `BLACK/IDR` rates (`1 BLACK = 100 BGL = 10,000 DL = 1,000,000 WL`).
- **Displays:**
  - Label `TOTAL KESELURUHAN ASET (MASTER NET WORTH)` + 24h percentage change pill (e.g., `+6.4% (24h)` comparing against snapshot 24h ago).
  - Big bold IDR balance (`Rp 14.850.000`) + equivalent GTPS subtitle (`≈ 802 BGL • 65 DL`).
  - 3 translucent dark-tinted breakdown pills inside the hero card: `GTPS Liquid`, `Vault Items`, `Bank IDR`.
  - 3 primary action buttons along the bottom:
    - `+ Uang Masuk` (opens Cashflow Modal pre-set to `INCOME`)
    - `- Uang Keluar` (opens Cashflow Modal pre-set to `EXPENSE`)
    - `Cairkan ke IDR` (high-contrast dark obsidian pill opening/focusing the Cash-Out Bridge).

#### B. Live Market Rate & Inline Update Price Widget (3 Columns)
- Displays two live currency cards:
  1. **1 BGL (Blue Gem Lock):** Current IDR price + percentage delta badge vs previous log (green `+` / rose `-`).
  2. **1 BLACK (Black Gem):** Current IDR price + percentage delta badge vs previous log.
- **Inline `UPDATE MARKET PRICE` Form:**
  - Dropdown (`BGL` | `BLACK`), numeric IDR input, and emerald `Log` button.
  - **Append-Only Rule:** Clicking `Log` NEVER overwrites old prices. It appends a new timestamped row into `economy_market_price_logs`, immediately recalculates Master Net Worth, records a Net Worth snapshot, and updates the Candlestick Chart live.

#### C. My Wallets (3) — Stacked 3D Frosted Glass Cards (4 Columns)
- Visual overlapping glass cards (Ethereal style) with subtle hover lift and click-to-focus / quick-adjust balance button (`Sync Saldo`):
  1. **GTPS LIQUID WALLET (Emerald Glass):** Displays exact holdings (`X BLACK • Y BGL • Z DL` + optional `WL`) and quick edit icon to sync manual in-game lock count.
  2. **GTPS VAULT INVENTORY (Violet Glass):** Displays active held count & estimated BGL/IDR value (`N Item Aktif • Est. X BGL`).
  3. **DOMPET DIGITAL UTAMA — BANK IDR (Cyan/Deep Slate Glass):** Single primary real-world bank cashflow account displaying exact `Rp ...` balance.

---

### 3.3 Row 2: Trading-Style Analytics Terminal & Converter/Cash-Out Engine (12-Column Grid)

#### A. Live Market Price Trading Chart (`#economy-trading-chart`, 8 Columns)
- Built using **TradingView Lightweight Charts (`lightweight-charts`)** on a deep obsidian chart canvas.
- **Controls Header:**
  - Pair toggle: **`BGL/IDR`** | **`BLACK/IDR`**.
  - Live price readout with nominal & `%` change.
  - Chart mode toggle: **`Candlestick`** | **`Area`**.
  - Timeframe selector pills: **`5m`**, **`15m`**, **`1H`**, **`4H`**, **`1D`**, **`1W`**.
- **Manual-Log OHLC Candle Aggregation Logic:**
  - Groups timestamped rows from `economy_market_price_logs` into buckets matching the selected timeframe.
  - To ensure smooth, gap-free trading candlesticks even when updates are entered manually, each bucket's `open` chains continuously from the previous bucket's `close` (with `high = max`, `low = min`, `close = last entry in bucket`).
- **Footer Bar:** Displays `24h High`, `24h Low`, and `Total Price Logs` for the active pair.

#### B. Instant Converter & Cash-Out Bridge (4 Columns)
- Segmented tab toggle: **`Convert Lock`** | **`Cairkan ke IDR`**.
- **Mode 1 — `Convert Lock` (Internal GTPS Denomination Swap):**
  - Convert between `WL`, `DL`, `BGL`, and `BLACK` using standard GTPS ratios (`100 WL = 1 DL`, `100 DL = 1 BGL`, `100 BGL = 1 BLACK`).
  - Validates sufficient source balance, updates both currency rows in `economy_wallets`, and logs a `CONVERT` entry in `economy_transactions`.
- **Mode 2 — `Cairkan ke IDR` (GTPS → Bank IDR Cash-Out Bridge):**
  - Inputs: Currency to cash out (`BGL` | `BLACK`), Amount sold, and **Actual Buyer Rate (IDR / unit)** (pre-filled with latest market rate, editable for real deal price).
  - Live Preview Box: Displays exact IDR credited to `BANK_IDR` + spread difference vs market rate + subtle note: *"Transfer internal — tidak double-count income"*.
  - **CRITICAL ACCOUNTING RULE (Anti-Double-Counting):** Executing Cash-Out deducts the GTPS Liquid balance, adds the exact IDR amount to `BANK_IDR`, logs a `CASHOUT` mutation (NOT `INCOME`), and writes a Net Worth snapshot so Total Net Worth only reflects the actual spread/rate difference rather than inflating artificially.

---

### 3.4 Row 3: Net Worth Growth & Custom Category Profit Breakdown (12-Column Grid)

#### A. Net Worth & Asset Growth Chart (7 Columns)
- Multi-line glowing Area/Line chart comparing 3 series from `economy_net_worth_snapshots`:
  1. **Total Net Worth** (Luminous Mint `#34D399`)
  2. **Total GTPS Assets** (`Liquid + Vault` in IDR — Electric Violet `#A78BFA`)
  3. **Bank IDR** (Electric Cyan `#06B6D4`)
- Header includes `PEAK: Rp ...` badge and timeframe filter pills (`1D`, `1W`, `1M`, `ALL`).

#### B. Profit & Cashflow Breakdown + Custom Category Manager (5 Columns)
- **Header:** Title `Profit & Cashflow`, calculated **Net Profit** (`Total Income - Total Expense` in IDR, excluding internal `CONVERT` and `CASHOUT` transfers), period toggle (`7D` / `30D` / `ALL`), and **`+ Kelola Kategori`** button.
- **Visualizations:**
  - Compact **Income vs Expense Volume Bar** (Green incoming vs Rose outgoing).
  - **Glowing Donut Chart** breaking down cashflow percentages by the user's **Custom Categories** (e.g., *Farming & Trading*, *Rental World*, *Jasa Web Dev*, *Pengeluaran*), with interactive legend.
- **Custom Category Manager Modal (`CategoryManagerModal`):**
  - Lets the user freely create, edit (name, type `INCOME` | `EXPENSE`, color token, icon), and delete their own income/expense categories without touching code.

---

### 3.5 Row 4: Automated Vault Asset Inventory & Realtime Economic Goals (12-Column Grid)

#### A. Vault Asset Inventory (`HOLD` & Auto-Sell, 7 Columns)
- **Header:** `Vault Asset Inventory`, toggle `Active (HOLD)` | `Sold History`, total **Unrealized PnL** badge (`+X BGL`), and emerald **`+ Tambah Aset`** button.
- **Active Table Columns:** `ITEM`, `QTY`, `BUY (BGL)`, `CURRENT (BGL)`, `UNREALIZED PNL`, `ACTION`.
  - Clicking `CURRENT` allows quick inline valuation updates to recalculate Unrealized PnL & Master Net Worth in real time.
- **Automated Sell Flow (`SellVaultItemModal`):**
  - Clicking **`Jual`** on any held item opens a modal asking for: Quantity to sell (full or partial), Actual Sell Price (in BGL or IDR), and Destination Wallet (`GTPS Liquid` or `Bank IDR`).
  - On confirm, atomically:
    1. Marks item `SOLD` (or decrements qty if partial) and stores `realized_pnl_bgl` & `roi_percent`.
    2. Credits the chosen destination wallet (`GTPS_BGL` or `BANK_IDR`).
    3. Inserts a `VAULT_SELL` record into `economy_transactions` with ROI metadata.
    4. Captures a new `economy_net_worth_snapshots` row.

#### B. Realtime Economic Goals (5 Columns)
- Live-bound numerical progress cards (NOT static text checklists) with `+ Tambah Target` button.
- When creating a goal (`CreateGoalModal`), the user defines: Title, Target Value, Deadline (optional), Accent Color, and **Live Metric Source**:
  - `total_net_worth_idr` — Tracks live Master Net Worth in IDR.
  - `bank_idr_balance` — Tracks live Bank IDR wallet balance.
  - `gtps_total_black` — Tracks total GTPS Liquid + Vault converted to BLACK equivalent.
  - `gtps_total_bgl` — Tracks total GTPS Liquid + Vault converted to BGL equivalent.
  - `category_profit_idr` — Tracks cumulative income of a specific custom category (e.g., *Rental & Jasa bulan ini*).
- Every transaction, vault sale, or market price update automatically advances the goal progress bars and percentages in real time.

---

### 3.6 Row 5: History Mutasi Asset (Full Width Ledger)
- **Header:** `History Mutasi Asset`, search input, and filter pills: **`Semua`** | **`Masuk`** (`INCOME`) | **`Keluar`** (`EXPENSE`) | **`Convert`** (`CONVERT`) | **`Cash-Out`** (`CASHOUT`) | **`Vault Sell`** (`VAULT_SELL` & `VAULT_BUY`).
- **Table Columns:**
  - `TIMESTAMP` (formatted `DD MMM YYYY • HH:mm` in `JetBrains Mono`)
  - `TIPE` (color-coded pill badge)
  - `KATEGORI & KETERANGAN` (custom category name + user note)
  - `WALLET SOURCE` (e.g., `GTPS Liquid → Bank IDR`, `Bank IDR`, `Vault → GTPS Liquid`)
  - `AMOUNT` (tabular mono, green `+` for inflows/sales, rose `-` for outflows, violet/cyan for conversions).
- Supports deleting/undoing erroneous entries (with optional wallet balance rollback confirmation).

---

## 4. DATABASE GOVERNANCE, ADDITIVE TABLE REGISTRY & NAMED QUERIES (SUPABASE)

> **CRITICAL NON-DESTRUCTIVE RULE:** Phase 2 is strictly **ADDITIVE**. NEVER drop, alter, or touch any of the 8 existing Phase 1 Study tables (`study_course_schedules`, `study_daily_tasks`, `study_weekly_goals`, `study_sessions`, `grimoire_books`, `grimoire_pages`, `grimoire_attachments`, `study_web_modules`) or bucket `grimoire-files`.
> **Post-Build SQL Rule:** Generate the exact 1:1 additive Supabase SQL Editor script (`002_phase2_economy_setup.sql`) **after** finalizing `src/types/economy.ts` and `src/services/economy*.ts` and passing `npm run build`.

### 4.1 Phase 2 New Table Registry (Strict RLS Enabled — Zero `UNRESTRICTED` Tables)
| Table Name | Type | Core Responsibility |
| :--- | :--- | :--- |
| `public.economy_wallets` | Table (RLS) | Menyimpan saldo aktif per mata uang per user (`GTPS_WL`, `GTPS_DL`, `GTPS_BGL`, `GTPS_BLACK`, `BANK_IDR`) dengan unique constraint `(user_id, currency_code)`. |
| `public.economy_categories` | Table (RLS) | Daftar kategori pemasukan (`INCOME`) dan pengeluaran (`EXPENSE`) custom buatan user (nama, warna, ikon). |
| `public.economy_transactions` | Table (RLS) | Log mutasi terpadu (`INCOME`, `EXPENSE`, `CONVERT`, `CASHOUT`, `VAULT_BUY`, `VAULT_SELL`) termasuk rate aktual, wallet asal/tujuan, dan kategori. |
| `public.economy_vault_items` | Table (RLS) | Inventaris aset/item GTPS bernilai tinggi (`HOLD` / `SOLD`), harga beli, estimasi nilai pasar, harga jual, PnL & ROI. |
| `public.economy_market_price_logs` | Table (RLS) | Riwayat append-only harga pasar `BGL` & `BLACK` dalam IDR beserta `recorded_at` sebagai sumber data Candlestick & Area Trading Chart. |
| `public.economy_goals` | Table (RLS) | Target ekonomi realtime berbasis angka yang terikat langsung ke `metric_source` (Net Worth, Bank IDR, BLACK/BGL, atau profit kategori). |
| `public.economy_net_worth_snapshots` | Table (RLS) | Snapshot otomatis kekayaan (`total_net_worth_idr`, `gtps_liquid_idr`, `gtps_vault_idr`, `bank_idr`) tiap ada perubahan saldo/kurs untuk grafik 3-Line Growth. |

### 4.2 Required Named Queries / Service Operations (`q_eco_*`)
1. `q_eco_getWallets` / `q_eco_upsertWalletBalance` — Ambil dan sinkronkan saldo 5 mata uang (`GTPS_WL/DL/BGL/BLACK` + `BANK_IDR`).
2. `q_eco_getLatestMarketPrices` / `q_eco_logMarketPrice` / `q_eco_getMarketPriceHistory(currency, timeframe)` — Ambil harga terakhir, catat update harga baru (append-only), dan bentuk OHLC candles (`5m`, `15m`, `1H`, `4H`, `1D`, `1W`).
3. `q_eco_recordCashflow` — Catat `INCOME` atau `EXPENSE` ke wallet pilihan (GTPS atau Bank IDR), update saldo wallet, dan buat Net Worth snapshot.
4. `q_eco_convertLocks` — Konversi internal antar `WL / DL / BGL / BLACK` dengan validasi saldo dan log `CONVERT`.
5. `q_eco_executeCashOut` — Eksekusi pencairan `BGL / BLACK → BANK_IDR` dengan rate aktual buyer (anti-double-count, log `CASHOUT`, update kedua wallet + snapshot).
6. `q_eco_listCategories` / `q_eco_upsertCategory` / `q_eco_deleteCategory` — CRUD kategori custom buatan user.
7. `q_eco_listVaultItems` / `q_eco_addVaultItem` / `q_eco_updateVaultValuation` / `q_eco_sellVaultItem` — Siklus penuh Vault Inventory (Beli/Hold → Update Valuasi → Auto-Sell dengan Realized PnL & ROI).
8. `q_eco_listGoals` / `q_eco_upsertGoal` / `q_eco_deleteGoal` — CRUD Target Ekonomi Realtime.
9. `q_eco_getNetWorthSnapshots(range)` / `q_eco_captureNetWorthSnapshot` — Data grafik 3-Line Growth (`1D / 1W / 1M / ALL`) + `PEAK` & `24h % change`.
10. `q_eco_listTransactions(filter)` / `q_eco_deleteTransaction` — Ambil dan filter History Mutasi Asset (`Semua`, `Masuk`, `Keluar`, `Convert`, `Cash-Out`, `Vault Sell`).