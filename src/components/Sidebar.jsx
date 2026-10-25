import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({
  activePage,
  setActivePage,
  onNavigateSection,
}) {
  const { isMidnight } = useTheme();

  const mainNav = [
    {
      id: 'economy',
      label: 'GTPS Economy',
      icon: 'savings',
      desc: 'Asset & Net Worth OS',
    },
    {
      id: 'study',
      label: 'Study Hub',
      icon: 'school',
      desc: 'Plan, Calendar & Books',
    },
  ];

  const shortcuts = [
    {
      id: 'book',
      label: 'Buku VOL. IX',
      icon: 'auto_stories',
      page: 'study',
    },
    {
      id: 'chart',
      label: 'Trade Chart',
      icon: 'trending_up',
      page: 'economy',
    },
    {
      id: 'vault',
      label: 'Convert & Vault',
      icon: 'currency_exchange',
      page: 'economy',
    },
  ];

  return (
    <aside
      className={`w-[235px] shrink-0 text-white flex flex-col justify-between p-4 select-none rounded-2xl transition-colors duration-300 ${
        isMidnight ? 'bg-[#0b112c] border border-indigo-900/40' : 'bg-[#0d2e2b]'
      }`}
    >
      {/* Top Branding & Main Navigation */}
      <div>
        {/* Brand Logo */}
        <div
          className={`flex items-center gap-3 px-2 py-3 mb-4 border-b ${
            isMidnight ? 'border-indigo-800/40' : 'border-emerald-800/40'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md ${
              isMidnight
                ? 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                : 'bg-gradient-to-tr from-emerald-600 to-mint-accent shadow-[0_0_12px_rgba(74,222,128,0.4)]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {isMidnight ? 'auto_awesome' : 'eco'}
            </span>
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-wider uppercase text-white">
              AEUX<span className={isMidnight ? 'text-purple-400' : 'text-emerald-400'}>GTPS</span>
            </h1>
            <p
              className={`text-[10px] font-medium tracking-tight ${
                isMidnight ? 'text-purple-300/80' : 'text-emerald-300/80'
              }`}
            >
              Study Hub &amp; Economy
            </p>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="space-y-1 mb-6">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-3 mb-1 block ${
              isMidnight ? 'text-purple-400/60' : 'text-emerald-400/60'
            }`}
          >
            MAIN DASHBOARD
          </span>
          {mainNav.map((nav) => {
            const isActive = activePage === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => setActivePage(nav.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left ${
                  isActive
                    ? isMidnight
                      ? 'bg-indigo-600/30 text-white font-bold shadow-sm border border-purple-500/40'
                      : 'bg-white/10 text-white font-bold shadow-sm border border-emerald-500/30'
                    : isMidnight
                    ? 'text-indigo-200/70 hover:bg-white/5 hover:text-white'
                    : 'text-emerald-200/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isActive
                      ? isMidnight
                        ? 'text-purple-400'
                        : 'text-emerald-400'
                      : isMidnight
                      ? 'text-indigo-300/60'
                      : 'text-emerald-300/60'
                  }`}
                >
                  {nav.icon}
                </span>
                <div>
                  <div className="text-xs leading-none font-semibold">{nav.label}</div>
                  <div
                    className={`text-[9px] mt-1 leading-none ${
                      isMidnight ? 'text-indigo-300/50' : 'text-emerald-300/50'
                    }`}
                  >
                    {nav.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Shortcuts */}
        <div className="space-y-1">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-3 mb-1 block ${
              isMidnight ? 'text-purple-400/60' : 'text-emerald-400/60'
            }`}
          >
            QUICK SHORTCUTS
          </span>
          {shortcuts.map((sc) => (
            <button
              key={sc.id}
              onClick={() => {
                setActivePage(sc.page);
                onNavigateSection?.(sc.id);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors text-left ${
                isMidnight
                  ? 'text-indigo-200/60 hover:text-white hover:bg-white/5'
                  : 'text-emerald-200/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[17px] ${
                  isMidnight ? 'text-purple-400/70' : 'text-emerald-400/70'
                }`}
              >
                {sc.icon}
              </span>
              <span className="text-xs font-medium">{sc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* User Profile Card at Bottom */}
      <div
        className={`pt-4 border-t ${
          isMidnight ? 'border-indigo-800/40' : 'border-emerald-800/40'
        }`}
      >
        <div
          className={`flex items-center gap-3 p-2.5 rounded-xl border ${
            isMidnight
              ? 'bg-indigo-950/40 border-indigo-700/40'
              : 'bg-black/20 border-emerald-700/30'
          }`}
        >
          <div className="relative">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
                isMidnight
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-700'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-700'
              }`}
            >
              RF
            </div>
            <span
              className={`w-2.5 h-2.5 rounded-full border-2 absolute -bottom-0.5 -right-0.5 ${
                isMidnight
                  ? 'bg-purple-400 border-[#0b112c]'
                  : 'bg-emerald-400 border-[#0d2e2b]'
              }`}
            ></span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white truncate">Rafie • Archmage</div>
            <div
              className={`text-[10px] flex items-center gap-1 ${
                isMidnight ? 'text-indigo-300/70' : 'text-emerald-300/70'
              }`}
            >
              <span>Tycoon LVL 48</span>
              <span>•</span>
              <span
                className={`font-medium ${
                  isMidnight ? 'text-purple-400' : 'text-emerald-400'
                }`}
              >
                Online
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
