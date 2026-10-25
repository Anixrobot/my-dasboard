import React, { useState, useMemo } from 'react';
import ArchGauge from '../components/ArchGauge';
import CircularRing from '../components/CircularRing';
import TradeChart from '../components/TradeChart';
import MiniTrendChart from '../components/MiniTrendChart';
import GTPSPriceSection from '../components/GTPSPriceSection';
import { useTheme } from '../context/ThemeContext';

export default function EconomyPage({
  wallet,
  vault,
  history,
  targets,
  onAutoCompress,
  onConvertCurrency,
  onSellVaultItem,
  onOpenCashIn,
  onOpenCashOut,
  onOpenAddVault,
  onToggleTarget,
  onAddTarget,
}) {
  const { isMidnight } = useTheme();
  const [activeTargetTab, setActiveTargetTab] = useState('day');
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all', 'masuk', 'keluar'

  // Convert form states
  const [convertAmount, setConvertAmount] = useState('1');
  const [fromCur, setFromCur] = useState('BGL');
  const [toCur, setToCur] = useState('DL');

  // 1. Calculate Total Liquid DL
  const totalLiquidDL = useMemo(() => {
    return (wallet.black || 0) * 10000 + (wallet.bgl || 0) * 100 + (wallet.dl || 0);
  }, [wallet]);

  // 2. Calculate Total Vault DL
  const totalVaultDL = useMemo(() => {
    return vault.reduce((acc, item) => acc + (item.unitValDL || 0) * (item.count || 1), 0);
  }, [vault]);

  // 3. Total Net Worth
  const totalNetWorthDL = totalLiquidDL + totalVaultDL;

  // Format DL to locks text
  const formatDLDecomposed = (dl) => {
    const black = Math.floor(dl / 10000);
    const rem1 = dl % 10000;
    const bgl = Math.floor(rem1 / 100);
    const remDL = rem1 % 100;
    return `${black} BLACK • ${bgl} BGL • ${remDL} DL`;
  };

  // Target items for active tab
  const currentTargets = targets[activeTargetTab] || [];
  const completedTargetsCount = currentTargets.filter((t) => t.done).length;
  const targetPercentage =
    currentTargets.length > 0
      ? Math.round((completedTargetsCount / currentTargets.length) * 100)
      : 0;

  // Wealth ratio percentages in liquid wallet
  const ratioBlack = totalLiquidDL > 0 ? Math.round(((wallet.black * 10000) / totalLiquidDL) * 100) : 0;
  const ratioBgl = totalLiquidDL > 0 ? Math.round(((wallet.bgl * 100) / totalLiquidDL) * 100) : 0;
  const ratioDl = Math.max(0, 100 - ratioBlack - ratioBgl);

  // Conversion rate preview
  const convertPreview = useMemo(() => {
    const amt = parseFloat(convertAmount) || 0;
    if (amt <= 0) return 0;
    let inDL = amt;
    if (fromCur === 'BGL') inDL = amt * 100;
    if (fromCur === 'BLACK') inDL = amt * 10000;

    if (toCur === 'DL') return inDL;
    if (toCur === 'BGL') return inDL / 100;
    if (toCur === 'BLACK') return inDL / 10000;
    return 0;
  }, [convertAmount, fromCur, toCur]);

  const handleExecuteConvert = (e) => {
    e.preventDefault();
    const amt = parseFloat(convertAmount);
    if (!amt || amt <= 0) return;
    onConvertCurrency?.(amt, fromCur, toCur, convertPreview);
  };

  // Filter history
  const filteredHistory = history.filter((item) => {
    if (historyFilter === 'masuk') return item.type === 'masuk' || item.type === 'jual';
    if (historyFilter === 'keluar') return item.type === 'keluar';
    return true;
  });

  return (
    <div className="space-y-5 animate-fade-in w-full">
      {/* ======================================================== */}
      {/* ROW 1: TOP 3-COLUMN METRICS BANNER WITH MINI TREND CHARTS */}
      {/* ======================================================== */}
      <div className="bg-white rounded-2xl shadow-bento border border-[#e2ece9] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e2ece9] overflow-hidden">
        {/* Metric 1: Total Keseluruhan Assets (Net Worth) */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase block mb-1">
              TOTAL KESELURUHAN ASSETS
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2926] tracking-tight">
                {totalNetWorthDL.toLocaleString()}
              </span>
              <span
                className={`text-xs font-bold font-mono ${
                  isMidnight ? 'text-purple-600' : 'text-emerald-600'
                }`}
              >
                DL
              </span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1 font-medium">
              ≈ {formatDLDecomposed(totalNetWorthDL)}
            </div>
            <div
              className={`flex items-center gap-1 text-[11px] font-semibold mt-1.5 ${
                isMidnight ? 'text-purple-600' : 'text-emerald-600'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              <span>+18.4% Naik (Net Worth Peak)</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[42000, 48000, 53000, 61000, 68000, 75365]}
              color={isMidnight ? '#a855f7' : '#22c55e'}
              width={95}
              height={44}
              isPositive={true}
            />
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isMidnight
                  ? 'bg-purple-50 text-purple-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              Trend: Naik ↗
            </span>
          </div>
        </div>

        {/* Metric 2: Tabungan / Dompet Utama (Liquid Wallet) */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                TABUNGAN / DOMPET UTAMA
              </span>
              {/* Auto-Compress Button */}
              <button
                onClick={onAutoCompress}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all shadow-sm flex items-center gap-1 active:scale-95 ${
                  isMidnight
                    ? 'bg-purple-100 hover:bg-purple-200 text-purple-900'
                    : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                }`}
                title="Gabungkan DL >= 100 ke BGL, dan BGL >= 100 ke BLACK secara instan"
              >
                <span>⚡</span>
                <span>Auto-Compress</span>
              </button>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2926] tracking-tight">
                {totalLiquidDL.toLocaleString()}
              </span>
              <span
                className={`text-xs font-bold font-mono ${
                  isMidnight ? 'text-indigo-600' : 'text-emerald-600'
                }`}
              >
                DL
              </span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1 font-medium">
              Saldo cair aktif siap transaksi
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-sky-600 mt-1.5">
              <span className="material-symbols-outlined text-[14px]">account_balance_wallet</span>
              <span>Liquid Rate 100% Ready</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[21000, 24500, 29000, 28000, 31000, 32465]}
              color={isMidnight ? '#38bdf8' : '#0ea5e9'}
              width={95}
              height={44}
              isPositive={true}
            />
            <span className="text-[9px] font-mono text-sky-600 font-bold bg-sky-50 px-1.5 py-0.5 rounded">
              Trend: Cair ↗
            </span>
          </div>
        </div>

        {/* Metric 3: Rincian Saldo 3 Mata Uang (Dompet) */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase block mb-1">
              DOMPET 3 MATA UANG (LOCKS)
            </span>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0f2926] font-mono tracking-tight flex items-baseline gap-1.5">
              <span className="text-slate-800">{wallet.black || 0}</span>
              <span className="text-[11px] font-sans text-slate-500 font-bold">BLACK</span>
              <span>•</span>
              <span className="text-blue-600">{wallet.bgl || 0}</span>
              <span className="text-[11px] font-sans text-slate-500 font-bold">BGL</span>
              <span>•</span>
              <span className="text-sky-600">{wallet.dl || 0}</span>
              <span className="text-[11px] font-sans text-slate-500 font-bold">DL</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">
              1 BLACK = 100 BGL = 10.000 DL
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 mt-1.5">
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>3 GTPS Standard Locks</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[180, 210, 240, 290, 310, 324]}
              color="#f59e0b"
              width={95}
              height={44}
              isPositive={true}
            />
            <span className="text-[9px] font-mono text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
              Ratio: Stabil
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION PRICE: PASAR LIVE BGL & BLACK                     */}
      {/* ======================================================== */}
      <GTPSPriceSection />

      {/* ======================================================== */}
      {/* ROW 2: MAIN 3-COLUMN BENTO GRID (1fr : 1fr : 1.85fr)     */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1.85fr] gap-5 items-stretch">
        {/* Col 1: Semi-Circle Green Arch Gauge (Target Plan) */}
        <div>
          <ArchGauge
            title="TARGET & PLAN EKONOMI"
            percentage={targetPercentage}
            subtitle={`${completedTargetsCount} dari ${currentTargets.length} Target Selesai`}
            activeTab={activeTargetTab}
            onTabChange={setActiveTargetTab}
            items={currentTargets}
            onToggleItem={(id) => onToggleTarget?.('economy', activeTargetTab, id)}
            onAddItem={(text, tag) => onAddTarget?.('economy', activeTargetTab, text, tag)}
          />
        </div>

        {/* Col 2: Rasio Kekayaan & Instant Currency Converter */}
        <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full transition-all duration-300 hover:shadow-bento-hover">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                RASIO KEKAYAAN DOMPET
              </span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                  isMidnight
                    ? 'bg-purple-50 text-purple-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                100% Valid
              </span>
            </div>

            {/* Ratio Breakdown Dots */}
            <div className="space-y-2 mb-4 bg-[#f8faf9] p-3 rounded-xl border border-[#e8f0ec]">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span>
                  <span className="font-semibold text-slate-700">Black Gem Lock (BLACK)</span>
                </div>
                <span className="font-mono font-bold text-slate-800">{ratioBlack}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                  <span className="font-semibold text-slate-700">Blue Gem Lock (BGL)</span>
                </div>
                <span className="font-mono font-bold text-blue-600">{ratioBgl}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                  <span className="font-semibold text-slate-700">Diamond Lock (DL)</span>
                </div>
                <span className="font-mono font-bold text-sky-600">{ratioDl}%</span>
              </div>
            </div>
          </div>

          {/* Form Convert Instan */}
          <div className="pt-3 border-t border-[#edf3f0]">
            <div className="flex items-center gap-1.5 mb-2.5">
              <span
                className={`material-symbols-outlined text-[17px] ${
                  isMidnight ? 'text-purple-600' : 'text-emerald-600'
                }`}
              >
                currency_exchange
              </span>
              <span className="text-xs font-bold text-slate-800 uppercase">
                FORM CONVERT INSTAN
              </span>
            </div>

            <form onSubmit={handleExecuteConvert} className="space-y-2.5">
              <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
                {/* From currency */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Dari</label>
                  <select
                    value={fromCur}
                    onChange={(e) => setFromCur(e.target.value)}
                    className="w-full text-xs font-bold p-1.5 rounded-lg border border-[#d6e4df] bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="DL">DL</option>
                    <option value="BGL">BGL</option>
                    <option value="BLACK">BLACK</option>
                  </select>
                </div>

                <div className="pt-4 text-slate-400">
                  <span className="material-symbols-outlined text-[16px]">trending_flat</span>
                </div>

                {/* To currency */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Menjadi</label>
                  <select
                    value={toCur}
                    onChange={(e) => setToCur(e.target.value)}
                    className="w-full text-xs font-bold p-1.5 rounded-lg border border-[#d6e4df] bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="DL">DL</option>
                    <option value="BGL">BGL</option>
                    <option value="BLACK">BLACK</option>
                  </select>
                </div>
              </div>

              {/* Amount input & Live Preview */}
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(e.target.value)}
                  placeholder="Jumlah..."
                  className="w-1/2 text-xs font-mono font-bold px-2.5 py-1.5 rounded-lg border border-[#d6e4df] focus:outline-none focus:border-indigo-600"
                />
                <div
                  className={`w-1/2 text-[11px] font-mono text-right font-bold px-2 py-1.5 rounded-lg border truncate ${
                    isMidnight
                      ? 'bg-purple-50 text-purple-800 border-purple-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  }`}
                >
                  = {convertPreview.toLocaleString()} {toCur}
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-2 text-white text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5 ${
                  isMidnight
                    ? 'bg-[#1e1b4b] hover:bg-[#312e81]'
                    : 'bg-[#0d2e2b] hover:bg-[#134e48]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">swap_horiz</span>
                <span>Convert Saldo Dompet</span>
              </button>
            </form>
          </div>
        </div>

        {/* Col 3: Modern 3-Line Trade Chart (Wide 1.85fr) */}
        <div>
          <TradeChart
            currentNetWorthDL={totalNetWorthDL}
            currentLiquidDL={totalLiquidDL}
            currentVaultDL={totalVaultDL}
          />
        </div>
      </div>

      {/* ======================================================== */}
      {/* ROW 3: BOTTOM ASYMMETRIC SPLIT GRID (1fr : 1.25fr)       */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-5 items-stretch">
        {/* Left Side: 2 Stacked Horizontal Cards */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Top Card: Dark Indigo / Dark Forest */}
          <div
            className={`text-white rounded-2xl p-4 sm:p-5 shadow-bento flex items-center gap-4 transition-all duration-300 hover:shadow-bento-hover border ${
              isMidnight
                ? 'bg-[#0e1538] border-indigo-800/50'
                : 'bg-[#0a2321] border-emerald-800/40'
            }`}
          >
            {/* Circular Ring Gauge */}
            <div className="shrink-0">
              <CircularRing
                size={76}
                strokeWidth={7}
                percentage={76.2}
                displayText="76.2"
                subLabel="%"
                ringType="dual"
              />
            </div>

            {/* Vault Inventory Preview & Sell to Wallet */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isMidnight ? 'text-purple-300' : 'text-emerald-300'
                    }`}
                  >
                    VAULT ASSET INVENTORY
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {vault.length} Aset Bernilai Tinggi
                  </span>
                </div>
                <button
                  onClick={onOpenAddVault}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[13px]">add</span>
                  <span>+ Aset</span>
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-1">
                {vault.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 border border-white/10 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          isMidnight ? 'text-purple-400' : 'text-emerald-400'
                        }`}
                      >
                        {item.icon || 'inventory_2'}
                      </span>
                      <div className="truncate">
                        <span className="font-semibold text-white truncate block">
                          {item.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono ${
                            isMidnight ? 'text-purple-300' : 'text-emerald-300'
                          }`}
                        >
                          {item.displayVal}
                        </span>
                      </div>
                    </div>
                    {/* Sell Button */}
                    <button
                      onClick={() => onSellVaultItem?.(item)}
                      className={`px-2 py-1 rounded text-[10px] font-bold transition-all shrink-0 ml-2 ${
                        isMidnight
                          ? 'bg-purple-500/20 hover:bg-purple-500 text-purple-300 hover:text-white'
                          : 'bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-[#0a2321]'
                      }`}
                      title="Jual item ini langsung ke dompet liquid"
                    >
                      Jual → Dompet
                    </button>
                  </div>
                ))}
                {vault.length === 0 && (
                  <div className="text-center py-2 text-xs text-slate-400">
                    Vault inventory masih kosong.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Card: Soft Periwinkle / Soft Mint */}
          <div
            className={`rounded-2xl p-4 sm:p-5 shadow-bento flex items-center gap-4 transition-all duration-300 hover:shadow-bento-hover border ${
              isMidnight
                ? 'bg-[#e8ecfa] border-indigo-200/90'
                : 'bg-[#e6f4ed] border-emerald-200/80'
            }`}
          >
            {/* Circular Ring Gauge */}
            <div className="shrink-0">
              <CircularRing
                size={76}
                strokeWidth={7}
                percentage={92}
                displayText="92%"
                subLabel="CASHFLOW"
                ringType="emerald"
              />
            </div>

            {/* Quick Cashflow Action Buttons */}
            <div className="flex-1 min-w-0">
              <div className="mb-2">
                <h4
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isMidnight ? 'text-[#1e1b4b]' : 'text-[#0d2e2b]'
                  }`}
                >
                  QUICK CASHFLOW ACTIONS
                </h4>
                <p className="text-[10px] text-slate-600">
                  Catat mutasi profit atau belanja instan
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onOpenCashIn}
                  className={`px-3 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1 active:scale-95 ${
                    isMidnight
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">arrow_downward</span>
                  <span>+ Uang Masuk</span>
                </button>
                <button
                  onClick={onOpenCashOut}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[15px]">arrow_upward</span>
                  <span>- Uang Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Deep Royal Violet / Botanical Deep Green Card */}
        <div
          className="rounded-2xl p-5 shadow-bento border relative overflow-hidden flex flex-col justify-between text-white"
          style={{
            background: isMidnight
              ? 'linear-gradient(135deg, #1e1b4b 0%, #311042 50%, #1e1035 100%)'
              : 'linear-gradient(135deg, #0f3f3a 0%, #165b4c 100%)',
            borderColor: isMidnight ? 'rgba(168, 85, 247, 0.4)' : 'rgba(19, 78, 72, 0.6)',
          }}
        >
          {/* Silhouettes in background */}
          <div className="absolute right-0 bottom-0 pointer-events-none opacity-10">
            <svg width="220" height="220" viewBox="0 0 200 200" fill="white">
              <path d="M100 0 C120 40 180 80 200 100 C180 120 120 160 100 200 C80 160 20 120 0 100 C20 80 80 40 100 0 Z" />
            </svg>
          </div>

          {/* Top Header */}
          <div className="flex items-center justify-between mb-3 z-10">
            <div className="flex items-center gap-2">
              <span
                className={`material-symbols-outlined text-[20px] ${
                  isMidnight ? 'text-purple-300' : 'text-emerald-300'
                }`}
              >
                receipt_long
              </span>
              <div>
                <h4 className="text-sm font-bold text-white tracking-wide">
                  HISTORY MUTASI ASSET
                </h4>
                <p
                  className={`text-[11px] ${
                    isMidnight ? 'text-purple-200/70' : 'text-emerald-200/70'
                  }`}
                >
                  Riwayat Uang Masuk, Keluar, Jual Aset &amp; Convert
                </p>
              </div>
            </div>

            {/* Filter Pills */}
            <div
              className={`flex items-center bg-black/25 rounded-xl p-0.5 border ${
                isMidnight ? 'border-purple-600/40' : 'border-emerald-600/40'
              }`}
            >
              {['all', 'masuk', 'keluar'].map((f) => (
                <button
                  key={f}
                  onClick={() => setHistoryFilter(f)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all capitalize ${
                    historyFilter === f
                      ? 'bg-white text-slate-900 shadow-sm'
                      : isMidnight
                      ? 'text-purple-200/70 hover:text-white'
                      : 'text-emerald-200/70 hover:text-white'
                  }`}
                >
                  {f === 'all' ? 'Semua' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Mutations List */}
          <div className="space-y-2 flex-1 max-h-[220px] overflow-y-auto pr-1 z-10">
            {filteredHistory.map((item) => {
              const isPositive = item.type === 'masuk' || item.type === 'jual';
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors backdrop-blur-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isPositive
                          ? isMidnight
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {isPositive ? 'arrow_downward' : 'arrow_upward'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {item.title}
                      </div>
                      <div
                        className={`text-[10px] flex items-center gap-2 ${
                          isMidnight ? 'text-purple-200/70' : 'text-emerald-200/70'
                        }`}
                      >
                        <span>{item.time || item.date}</span>
                        <span>•</span>
                        <span
                          className={`px-1.5 py-0.2 rounded bg-black/30 ${
                            isMidnight ? 'text-purple-300' : 'text-emerald-300'
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-3">
                    <div
                      className={`text-xs font-mono font-bold ${
                        isPositive
                          ? isMidnight
                            ? 'text-purple-300'
                            : 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {isPositive ? '+' : '-'}{item.amount} {item.lockType}
                    </div>
                    <div className="text-[9px] text-slate-300 font-mono">
                      ≈ {item.dlEquiv.toLocaleString()} DL
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredHistory.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-300/70">
                Tidak ada mutasi pada filter ini.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
