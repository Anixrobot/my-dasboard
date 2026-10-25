import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Header({
  activePage,
  setActivePage,
  onOpenQuickModal,
}) {
  const { themeMode, setThemeMode, isMidnight } = useTheme();

  return (
    <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5 w-full">
      {/* Title & Dynamic Breadcrumb */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>AeuxGlobal</span>
          <span>/</span>
          <span
            className={`font-bold uppercase tracking-wider ${
              isMidnight ? 'text-indigo-600' : 'text-emerald-700'
            }`}
          >
            {activePage === 'economy' ? 'GTPS Economy OS' : 'Study Hub OS'}
          </span>
          <span>/</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isMidnight
                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}
          >
            {isMidnight ? '🌌 Midnight Violet Mode' : '🌿 Emerald Forest Mode'}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f2926] tracking-tight mt-0.5">
          {activePage === 'economy'
            ? 'GTPS Economy & Asset Vault'
            : 'Study Hub & Volume IX Library'}
        </h2>
      </div>

      {/* Center Switcher, Theme Switcher & Action Button */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Theme Switcher Toggle (Forest vs Midnight) */}
        <div className="flex items-center bg-white p-1 rounded-xl shadow-sm border border-[#e2ece9]">
          <button
            onClick={() => setThemeMode('forest')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              !isMidnight
                ? 'bg-[#0d2e2b] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Tema 1: Emerald Forest (Hijau Putih)"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Hijau Putih</span>
          </button>
          <button
            onClick={() => setThemeMode('midnight')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isMidnight
                ? 'bg-[#1e1b4b] text-purple-200 shadow-sm border border-purple-500/40'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Tema 2: Midnight Violet (Biru Tua - Nuansa Ungu)"
          >
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span>Biru &amp; Ungu</span>
          </button>
        </div>

        {/* Page Switcher */}
        <div className="flex items-center bg-white p-1 rounded-xl shadow-sm border border-[#e2ece9]">
          <button
            onClick={() => setActivePage('economy')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activePage === 'economy'
                ? isMidnight
                  ? 'bg-[#1e1b4b] text-white shadow-sm'
                  : 'bg-[#0d2e2b] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">savings</span>
            <span>GTPS Economy</span>
          </button>
          <button
            onClick={() => setActivePage('study')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activePage === 'study'
                ? isMidnight
                  ? 'bg-[#1e1b4b] text-white shadow-sm'
                  : 'bg-[#0d2e2b] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">school</span>
            <span>Study Hub</span>
          </button>
        </div>

        {/* Action Button: + Catat Transaksi / Tugas */}
        <button
          onClick={onOpenQuickModal}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white transition-all text-xs font-bold shadow-sm active:scale-95 ${
            isMidnight
              ? 'bg-[#1e1b4b] hover:bg-[#312e81] border border-purple-500/40'
              : 'bg-[#0d2e2b] hover:bg-[#134e48]'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>+ Catat Transaksi / Tugas</span>
        </button>
      </div>
    </header>
  );
}
