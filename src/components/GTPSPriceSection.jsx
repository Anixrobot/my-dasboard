import React from 'react';
import MiniTrendChart from './MiniTrendChart';

export default function GTPSPriceSection() {
  const prices = [
    {
      id: 'bgl',
      name: 'Blue Gem Lock (BGL)',
      symbol: 'BGL',
      rateDL: '100 DL',
      idrPrice: 'Rp 18.500',
      change24h: '+3.4%',
      isPositive: true,
      color: '#2563eb',
      bgColor: 'bg-blue-50/60 border-blue-200/80',
      sparklineData: [16800, 17200, 17100, 17900, 18100, 18500],
      icon: 'toll',
      demand: 'High Demand',
    },
    {
      id: 'black',
      name: 'Black Gem Lock (BLACK)',
      symbol: 'BLACK',
      rateDL: '10.000 DL (100 BGL)',
      idrPrice: 'Rp 1.850.000',
      change24h: '+5.1%',
      isPositive: true,
      color: '#1e293b',
      bgColor: 'bg-slate-50/70 border-slate-300',
      sparklineData: [1650000, 1700000, 1690000, 1780000, 1820000, 1850000],
      icon: 'lock',
      demand: 'Very High / Whales',
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-bento border border-[#e2ece9] transition-all duration-300 hover:shadow-bento-hover">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-600 text-[20px]">
            query_stats
          </span>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              SECTION PRICE: PASAR LIVE BGL &amp; BLACK
            </h4>
            <p className="text-[10px] text-slate-500">
              Kurs Konversi DL &amp; Estimasi Valuasi Pasar Terkini
            </p>
          </div>
        </div>

        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Live 24h</span>
        </span>
      </div>

      {/* 2 Price Cards (BGL & BLACK) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prices.map((p) => (
          <div
            key={p.id}
            className={`p-3.5 rounded-xl border ${p.bgColor} flex items-center justify-between gap-3 transition-transform hover:-translate-y-0.5`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className="font-mono text-xs font-extrabold px-1.5 py-0.5 rounded text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {p.symbol}
                </span>
                <span className="text-[10px] font-semibold text-slate-600 truncate">
                  {p.rateDL}
                </span>
              </div>

              <div className="text-base sm:text-lg font-bold font-mono text-slate-900 leading-tight">
                {p.idrPrice}
              </div>

              <div className="flex items-center gap-2 mt-1 text-[10px]">
                <span className="font-semibold text-emerald-600 flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[13px]">trending_up</span>
                  {p.change24h}
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500 font-medium">{p.demand}</span>
              </div>
            </div>

            {/* Sparkline chart */}
            <MiniTrendChart
              data={p.sparklineData}
              color={p.color === '#1e293b' ? '#0d2e2b' : '#2563eb'}
              width={75}
              height={36}
              isPositive={p.isPositive}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

