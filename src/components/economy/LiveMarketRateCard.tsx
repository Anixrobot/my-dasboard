import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatIDR } from '../../utils/economyMath';
import type { LatestMarketRates, MarketRateCurrency } from '../../types/economy';

interface LiveMarketRateCardProps {
  rates: LatestMarketRates;
  onLogMarketPrice: (currency: MarketRateCurrency, priceIdr: number) => Promise<void>;
  rateInputRef?: React.RefObject<HTMLInputElement | null>;
}

export default function LiveMarketRateCard({
  rates,
  onLogMarketPrice,
  rateInputRef,
}: LiveMarketRateCardProps) {
  const [currency, setCurrency] = useState<MarketRateCurrency>('BGL');
  const [priceInput, setPriceInput] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseInt(priceInput.replace(/[^0-9]/g, ''), 10);
    if (!numeric || numeric <= 0 || saving) return;
    setSaving(true);
    try {
      await onLogMarketPrice(currency, numeric);
      setPriceInput('');
    } finally {
      setSaving(false);
    }
  };

  const renderDeltaBadge = (delta: number) => {
    const up = delta >= 0;
    return (
      <span
        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums border ${
          up
            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
            : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
        }`}
      >
        {up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
        <span>
          {up ? '+' : ''}
          {delta}%
        </span>
      </span>
    );
  };

  return (
    <div className="obsidian-card p-5 flex flex-col justify-between gap-3.5 h-full">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>Live Market Rate</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
          Append-Only
        </span>
      </div>

      {/* 2 Live Rate Cards */}
      <div className="space-y-2.5">
        <div className="p-3 rounded-xl bg-[#0B0E16] border border-[#1E2536] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-[11px] font-bold text-slate-300">
                1 BGL <span className="text-slate-500 font-normal">(Blue Gem Lock)</span>
              </span>
            </div>
            <div className="text-base font-extrabold font-mono tabular-nums text-white mt-0.5">
              {rates.bglRateIdr > 0 ? formatIDR(rates.bglRateIdr) : 'Rp 0'}
            </div>
          </div>
          {renderDeltaBadge(rates.bglDeltaPct)}
        </div>

        <div className="p-3 rounded-xl bg-[#0B0E16] border border-[#1E2536] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-[11px] font-bold text-slate-300">
                1 BLACK <span className="text-slate-500 font-normal">(Black Gem)</span>
              </span>
            </div>
            <div className="text-base font-extrabold font-mono tabular-nums text-white mt-0.5">
              {rates.blackRateIdr > 0 ? formatIDR(rates.blackRateIdr) : 'Rp 0'}
            </div>
          </div>
          {renderDeltaBadge(rates.blackDeltaPct)}
        </div>
      </div>

      {/* Inline Update Market Price Form */}
      <form
        onSubmit={handleSubmit}
        className="pt-2.5 border-t border-[#1E2536] space-y-2"
      >
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Update Market Price
        </div>
        <div className="flex items-center gap-1.5">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as MarketRateCurrency)}
            className="px-2 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="BGL">BGL</option>
            <option value="BLACK">BLACK</option>
          </select>

          <input
            ref={rateInputRef}
            type="number"
            min={1}
            step={1}
            required
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            placeholder={currency === 'BGL' ? '18500' : '1850000'}
            className="flex-1 min-w-0 px-2.5 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
          />

          <button
            type="submit"
            disabled={saving || !priceInput}
            className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-extrabold transition-all disabled:opacity-40 shrink-0"
          >
            {saving ? '...' : 'Log'}
          </button>
        </div>
      </form>
    </div>
  );
}
