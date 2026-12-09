import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRightLeft, Banknote, ShieldCheck, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import {
  convertGtpsUnits,
  formatBglNumber,
  formatIDR,
  gtpsCurrencyToWalletCode,
} from '../../utils/economyMath';
import type {
  GtpsCurrency,
  LatestMarketRates,
  MarketRateCurrency,
  WalletBalancesMap,
} from '../../types/economy';

interface ConverterCashoutCardProps {
  activeMode: 'convert' | 'cashout';
  onModeChange: (mode: 'convert' | 'cashout') => void;
  wallets: WalletBalancesMap;
  rates: LatestMarketRates;
  onConvertLocks: (input: {
    amount: number;
    from: GtpsCurrency;
    to: GtpsCurrency;
  }) => Promise<void>;
  onExecuteCashOut: (input: {
    currency: MarketRateCurrency;
    amount: number;
    actual_rate_idr: number;
    market_rate_idr: number;
    notes?: string;
  }) => Promise<void>;
}

const GTPS_CURRENCIES: GtpsCurrency[] = ['WL', 'DL', 'BGL', 'BLACK'];

export default function ConverterCashoutCard({
  activeMode,
  onModeChange,
  wallets,
  rates,
  onConvertLocks,
  onExecuteCashOut,
}: ConverterCashoutCardProps) {
  // Mode 1: Convert Lock states
  const [fromCur, setFromCur] = useState<GtpsCurrency>('DL');
  const [toCur, setToCur] = useState<GtpsCurrency>('BGL');
  const [convertAmount, setConvertAmount] = useState('100');
  const [converting, setConverting] = useState(false);

  // Mode 2: Cash-Out states
  const [cashoutCur, setCashoutCur] = useState<MarketRateCurrency>('BGL');
  const [cashoutAmount, setCashoutAmount] = useState('10');
  const [actualRate, setActualRate] = useState('');
  const [cashoutNote, setCashoutNote] = useState('');
  const [cashingOut, setCashingOut] = useState(false);

  const marketRateForCashout =
    cashoutCur === 'BGL' ? rates.bglRateIdr : rates.blackRateIdr;

  // Auto prefill buyer rate with latest market rate
  useEffect(() => {
    if (marketRateForCashout > 0) {
      setActualRate(String(marketRateForCashout));
    }
  }, [cashoutCur, marketRateForCashout]);

  const availableSourceConvert = wallets[gtpsCurrencyToWalletCode(fromCur)] || 0;
  const convertPreview = useMemo(
    () => convertGtpsUnits(Number(convertAmount) || 0, fromCur, toCur),
    [convertAmount, fromCur, toCur]
  );

  const availableSourceCashout =
    cashoutCur === 'BLACK' ? wallets.GTPS_BLACK || 0 : wallets.GTPS_BGL || 0;
  const parsedCashoutQty = Number(cashoutAmount) || 0;
  const parsedBuyerRate = Number(actualRate) || 0;
  const idrCreditedPreview = Math.round(parsedCashoutQty * parsedBuyerRate);
  const marketValPreview = Math.round(
    parsedCashoutQty * (marketRateForCashout || parsedBuyerRate)
  );
  const spreadIdr = idrCreditedPreview - marketValPreview;

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(convertAmount);
    if (!amt || amt <= 0 || converting) return;
    setConverting(true);
    try {
      await onConvertLocks({ amount: amt, from: fromCur, to: toCur });
    } finally {
      setConverting(false);
    }
  };

  const handleCashOutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedCashoutQty <= 0 || parsedBuyerRate <= 0 || cashingOut) return;
    setCashingOut(true);
    try {
      await onExecuteCashOut({
        currency: cashoutCur,
        amount: parsedCashoutQty,
        actual_rate_idr: parsedBuyerRate,
        market_rate_idr: marketRateForCashout || parsedBuyerRate,
        notes: cashoutNote,
      });
      setCashoutNote('');
    } finally {
      setCashingOut(false);
    }
  };

  return (
    <div
      id="economy-cashout-bridge"
      className="obsidian-card p-5 flex flex-col justify-between gap-4 h-full"
    >
      {/* Segmented Mode Toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B0E16] border border-[#1E2536]">
        <button
          type="button"
          onClick={() => onModeChange('convert')}
          className={cn(
            'py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
            activeMode === 'convert'
              ? 'bg-[#141926] text-emerald-300 border border-emerald-500/35 shadow-sm'
              : 'text-slate-400 hover:text-white border border-transparent'
          )}
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
          <span>Convert Lock</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('cashout')}
          className={cn(
            'py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
            activeMode === 'cashout'
              ? 'bg-[#141926] text-cyan-300 border border-cyan-500/35 shadow-sm'
              : 'text-slate-400 hover:text-white border border-transparent'
          )}
        >
          <Banknote className="w-3.5 h-3.5" />
          <span>Cairkan ke IDR</span>
        </button>
      </div>

      {activeMode === 'convert' ? (
        <form
          onSubmit={handleConvertSubmit}
          className="flex-1 flex flex-col justify-between gap-3"
        >
          <div className="space-y-3">
            <div className="text-[11px] text-slate-400">
              Swap pecahan internal GTPS (<span className="font-mono text-slate-300">100 WL = 1 DL • 100 DL = 1 BGL • 100 BGL = 1 BLACK</span>)
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Dari
                </label>
                <select
                  value={fromCur}
                  onChange={(e) => setFromCur(e.target.value as GtpsCurrency)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  {GTPS_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pb-2 text-slate-500">
                <ArrowRight className="w-4 h-4" />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Ke
                </label>
                <select
                  value={toCur}
                  onChange={(e) => setToCur(e.target.value as GtpsCurrency)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  {GTPS_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] mb-1">
                <span className="font-bold uppercase text-slate-400">
                  Nominal ({fromCur})
                </span>
                <button
                  type="button"
                  onClick={() => setConvertAmount(String(availableSourceConvert))}
                  className="font-mono text-emerald-400 hover:underline"
                >
                  Tersedia: {formatBglNumber(availableSourceConvert)} {fromCur}
                </button>
              </div>
              <input
                type="number"
                min="0.0001"
                step="any"
                required
                value={convertAmount}
                onChange={(e) => setConvertAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#0B0E16] border border-emerald-500/25 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Hasil Konversi:</span>
              <span className="text-sm font-mono font-extrabold text-emerald-300 tabular-nums">
                {convertPreview} {toCur}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              converting ||
              fromCur === toCur ||
              (Number(convertAmount) || 0) <= 0 ||
              (Number(convertAmount) || 0) > availableSourceConvert
            }
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold shadow-glow-emerald transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {converting ? 'Memproses...' : 'Eksekusi Convert Lock'}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleCashOutSubmit}
          className="flex-1 flex flex-col justify-between gap-3"
        >
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Jual Lock
                </label>
                <select
                  value={cashoutCur}
                  onChange={(e) =>
                    setCashoutCur(e.target.value as MarketRateCurrency)
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="BGL">BGL</option>
                  <option value="BLACK">BLACK</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">
                    Jumlah
                  </label>
                  <button
                    type="button"
                    onClick={() => setCashoutAmount(String(availableSourceCashout))}
                    className="text-[10px] font-mono text-cyan-400 hover:underline"
                  >
                    Max: {formatBglNumber(availableSourceCashout)}
                  </button>
                </div>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  value={cashoutAmount}
                  onChange={(e) => setCashoutAmount(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">
                  Actual Buyer Rate (IDR / {cashoutCur})
                </label>
                <span className="text-[10px] font-mono text-slate-500">
                  Market: {marketRateForCashout > 0 ? formatIDR(marketRateForCashout) : '-'}
                </span>
              </div>
              <input
                type="number"
                min={1}
                required
                value={actualRate}
                onChange={(e) => setActualRate(e.target.value)}
                placeholder="18400"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <input
              type="text"
              value={cashoutNote}
              onChange={(e) => setCashoutNote(e.target.value)}
              placeholder="Catatan buyer / rekening (opsional)..."
              className="w-full px-3 py-1.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
            />

            {/* Live Cash-Out Preview Box */}
            <div className="p-3 rounded-xl bg-[#0B0E16] border border-cyan-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Masuk ke Bank IDR:</span>
                <span className="text-sm font-mono font-extrabold text-cyan-300 tabular-nums">
                  {formatIDR(idrCreditedPreview)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-500">Spread vs Market:</span>
                <span
                  className={
                    spreadIdr >= 0 ? 'text-emerald-400' : 'text-amber-400'
                  }
                >
                  {formatIDR(spreadIdr, true)}
                </span>
              </div>
              <div className="pt-1 text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Transfer internal — tidak double-count income</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              cashingOut ||
              parsedCashoutQty <= 0 ||
              parsedBuyerRate <= 0 ||
              parsedCashoutQty > availableSourceCashout
            }
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#041410] text-xs font-extrabold shadow-glow-cyan transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {cashingOut ? 'Mencairkan...' : 'Cairkan ke Bank IDR'}
          </button>
        </form>
      )}
    </div>
  );
}
