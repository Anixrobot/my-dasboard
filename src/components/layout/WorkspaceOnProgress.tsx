import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CandlestickChart,
  Wallet,
  ShieldCheck,
  GitBranch,
  FolderGit2,
  TerminalSquare,
  Sparkles,
  Lock,
} from 'lucide-react';

interface WorkspaceOnProgressProps {
  workspace: 'economy' | 'coding';
}

export default function WorkspaceOnProgress({ workspace }: WorkspaceOnProgressProps) {
  const navigate = useNavigate();
  const isEconomy = workspace === 'economy';

  const features = isEconomy
    ? [
        {
          icon: Wallet,
          title: 'Master Net Worth Hero & 3-Layer Wallets',
          desc: 'Unified Net Worth (IDR & BGL/DL equivalent) menggabungkan GTPS Liquid Wallet (WL/DL/BGL/BLACK), GTPS Vault Inventory, dan Primary Digital Bank Wallet (IDR) dengan bridge Cairkan ke IDR anti double-counting.',
          accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
        },
        {
          icon: CandlestickChart,
          title: 'Trading Terminal Analytics',
          desc: 'Kurs pasar live-editable (BGL/IDR, BLACK/IDR) menggerakkan terminal TradingView Lightweight Charts (5m–1W), 3-Line Net Worth Growth Chart, serta Donut Cashflow per kategori.',
          accent: 'text-violet-300 border-violet-500/30 bg-violet-500/10',
        },
        {
          icon: ShieldCheck,
          title: 'Automated Vault Inventory & Realtime Goals',
          desc: 'Alur Hold/Sell otomatis menghitung Realized PnL/ROI, terhubung ke target ekonomi numerik real-time dan buku mutasi yang dapat difilter.',
          accent: 'text-amber-300 border-amber-500/30 bg-amber-500/10',
        },
      ]
    : [
        {
          icon: GitBranch,
          title: 'GitHub Radar & Repo-to-Commit Heatmap',
          desc: 'Integrasi GitHub GraphQL API menampilkan heatmap kontribusi hijau per akun & repositori, streak ngoding harian, serta komposisi bahasa pemrograman.',
          accent: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
        },
        {
          icon: FolderGit2,
          title: 'Project & Dev Command Center',
          desc: 'Kartu proyek (Kuliah / Pribadi / Klien) lengkap dengan mini sparkline commit 14d/30d serta progress ring tugas & pelacakan bug internal.',
          accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
        },
        {
          icon: TerminalSquare,
          title: 'Developer Tools & Knowledge Base',
          desc: 'Code Snippet & Terminal Vault (1-Click Copy), Error/Bug Graveyard terstruktur, Informatics Skill Matrix, dan Dev Quick Tools (JSON Formatter, Tailwind Picker, Base64/JWT, Regex Tester).',
          accent: 'text-violet-300 border-violet-500/30 bg-violet-500/10',
        },
      ];

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6">
      {/* Main Obsidian Roadmap Card */}
      <div className="obsidian-card p-6 sm:p-8 relative overflow-hidden">
        <div
          className={`pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-[110px] ${
            isEconomy ? 'bg-amber-500/15' : 'bg-cyan-500/15'
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#1E2536]">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  isEconomy
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                    : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEconomy ? 'ON PROGRESS — PHASE 2' : 'ON PROGRESS — PHASE 3'}</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#0B0E16] border border-[#1E2536] text-slate-400">
                Namespace: {isEconomy ? 'economy_*' : 'coding_*'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isEconomy
                ? 'Economy Workspace — GTPS Vault & Digital Wallet'
                : 'Coding / Informatics Workspace'}
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              {isEconomy
                ? 'Modul manajemen kekayaan digital & ekonomi GTPS sedang dipersiapkan untuk rilis Phase 2 agar terintegrasi bersih di bawah schema economy_*.'
                : 'Pusat komando rekayasa perangkat lunak, GitHub telemetry, dan Developer Knowledge Base sedang dipersiapkan untuk rilis Phase 3.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/study')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] font-bold text-xs shadow-glow-emerald transition-all shrink-0 self-start md:self-center"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Study Workspace</span>
          </button>
        </div>

        {/* Phase Progress Indicator */}
        <div className="my-6 p-4 rounded-2xl bg-[#0B0E16] border border-[#1E2536]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-300 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {isEconomy
                  ? 'Status Pengembangan Phase 2 (Schema & Trading Terminal Blueprint)'
                  : 'Status Pengembangan Phase 3 (GitHub GraphQL & Dev Tools Blueprint)'}
              </span>
            </span>
            <span className="font-mono font-bold text-violet-300">
              {isEconomy ? 'Blueprint 35%' : 'Blueprint 20%'}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#141926] overflow-hidden border border-[#262D3E]">
            <div
              className={`h-full rounded-full ${
                isEconomy
                  ? 'w-[35%] bg-gradient-to-r from-emerald-400 via-amber-400 to-violet-400'
                  : 'w-[20%] bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400'
              }`}
            />
          </div>
        </div>

        {/* Locked Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-5 rounded-2xl bg-[#0B0E16] border border-[#1E2536] flex flex-col justify-between gap-4"
              >
                <div>
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3.5 ${feat.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
                <div className="pt-3 border-t border-[#1E2536] flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>{isEconomy ? 'Phase 2 Locked' : 'Phase 3 Locked'}</span>
                  <span className="text-slate-400">Schema Isolated</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
