import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Globe,
  CheckSquare,
  PlusCircle,
  Compass,
  CornerDownLeft,
  Package,
  Tag,
  X,
} from 'lucide-react';
import { formatBglNumber } from '../../utils/economyMath';
import type { GrimoireBook, StudyDailyTask, StudyWebModule } from '../../types/study';
import type { EconomyCategory, EconomyVaultItem } from '../../types/economy';
import type { QuickAddAction } from './TopBar';

interface PaletteItem {
  id: string;
  group:
    | 'Aksi Cepat Main'
    | 'Aksi Cepat Study'
    | 'Aksi Cepat Economy'
    | 'Grimoire Main'
    | 'Buku Grimoire'
    | 'Web Modul'
    | 'Vault Aset'
    | 'Kategori Ekonomi'
    | 'Target Main Hari Ini'
    | 'Tugas Hari Ini'
    | 'Navigasi';
  title: string;
  subtitle?: string;
  icon: 'action' | 'book' | 'module' | 'task' | 'nav' | 'vault' | 'category';
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  books: GrimoireBook[];
  webModules: StudyWebModule[];
  todayTasks: StudyDailyTask[];
  mainBooks?: GrimoireBook[];
  mainTodayTasks?: StudyDailyTask[];
  vaultItems?: EconomyVaultItem[];
  economyCategories?: EconomyCategory[];
  onOpenBook: (book: GrimoireBook) => void;
  onOpenMainBook?: (book: GrimoireBook) => void;
  onOpenWebModule: (mod: StudyWebModule) => void;
  onQuickAddAction: (action: QuickAddAction) => void;
  onToggleTask: (task: StudyDailyTask) => void;
  onToggleMainTask?: (task: StudyDailyTask) => void;
  onJumpToEconomySection?: (section: 'chart' | 'vault' | 'cashout') => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  books,
  webModules,
  todayTasks,
  mainBooks = [],
  mainTodayTasks = [],
  vaultItems = [],
  economyCategories = [],
  onOpenBook,
  onOpenMainBook,
  onOpenWebModule,
  onQuickAddAction,
  onToggleTask,
  onToggleMainTask,
  onJumpToEconomySection,
}: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [
      // Main Workspace Quick Actions
      {
        id: 'main-act-task',
        group: 'Aksi Cepat Main',
        title: 'Tambah Target Harian (Main Workspace)',
        subtitle: 'Buat target/agenda harian pada tanggal terpilih di Main',
        icon: 'action',
        onSelect: () => onQuickAddAction('main_task'),
      },
      {
        id: 'main-act-sched',
        group: 'Aksi Cepat Main',
        title: 'Atur Jadwal Rutin Mingguan (Main Workspace)',
        subtitle: 'Kelola rutinitas mingguan otomatis ke kalender Main',
        icon: 'action',
        onSelect: () => onQuickAddAction('main_schedule'),
      },
      {
        id: 'main-act-book',
        group: 'Aksi Cepat Main',
        title: 'Buat Buku Grimoire Baru (Main Workspace)',
        subtitle: 'Tambahkan grimoire catatan & lampiran baru di Main Workspace',
        icon: 'action',
        onSelect: () => onQuickAddAction('main_book'),
      },
      // Economy Quick Actions
      {
        id: 'eco-act-income',
        group: 'Aksi Cepat Economy',
        title: 'Catat Uang Masuk (+ Income)',
        subtitle: 'Tambah pemasukan ke GTPS Liquid atau Bank IDR',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_income'),
      },
      {
        id: 'eco-act-expense',
        group: 'Aksi Cepat Economy',
        title: 'Catat Uang Keluar (- Expense)',
        subtitle: 'Catat pengeluaran dari GTPS Liquid atau Bank IDR',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_expense'),
      },
      {
        id: 'eco-act-cashout',
        group: 'Aksi Cepat Economy',
        title: 'Cairkan ke IDR (Cash-Out Bridge)',
        subtitle: 'Transfer internal BGL/BLACK ke Bank IDR anti double-count',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_cashout'),
      },
      {
        id: 'eco-act-rate',
        group: 'Aksi Cepat Economy',
        title: 'Update Market Price (BGL / BLACK)',
        subtitle: 'Catat harga pasar terbaru ke log Trading Chart',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_market_price'),
      },
      {
        id: 'eco-act-vault',
        group: 'Aksi Cepat Economy',
        title: 'Tambah Aset Vault Baru',
        subtitle: 'Simpan item GTPS bernilai tinggi ke inventory HOLD',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_vault_item'),
      },
      {
        id: 'eco-act-goal',
        group: 'Aksi Cepat Economy',
        title: 'Tambah Target Ekonomi Realtime',
        subtitle: 'Buat target kekayaan terhubung ke saldo database',
        icon: 'action',
        onSelect: () => onQuickAddAction('eco_goal'),
      },
      // Study Quick Actions
      {
        id: 'act-task',
        group: 'Aksi Cepat Study',
        title: 'Tambah Target Harian (Study)',
        subtitle: 'Buat tugas manual baru pada tanggal terpilih di Study',
        icon: 'action',
        onSelect: () => onQuickAddAction('daily_task'),
      },
      {
        id: 'act-sched',
        group: 'Aksi Cepat Study',
        title: 'Atur Jadwal Matkul Mingguan',
        subtitle: 'Kelola template auto-generator jadwal kuliah',
        icon: 'action',
        onSelect: () => onQuickAddAction('schedule'),
      },
      {
        id: 'act-book',
        group: 'Aksi Cepat Study',
        title: 'Buat Buku Grimoire Baru (Study)',
        subtitle: 'Tambahkan grimoire sampul kulit baru ke rak oak Study',
        icon: 'action',
        onSelect: () => onQuickAddAction('book'),
      },
      {
        id: 'act-web',
        group: 'Aksi Cepat Study',
        title: 'Tambah Web Modul Hybrid',
        subtitle: 'Paste HTML interaktif Gemini atau Embed URL GitHub Pages',
        icon: 'action',
        onSelect: () => onQuickAddAction('web_module'),
      },
      // Navigation
      {
        id: 'nav-main',
        group: 'Navigasi',
        title: 'Main Workspace (/main)',
        subtitle: 'Kalender, Target Harian/Mingguan, Trend & Grimoire',
        icon: 'nav',
        onSelect: () => navigate('/main'),
      },
      {
        id: 'nav-study',
        group: 'Navigasi',
        title: 'Study Workspace (/study)',
        subtitle: 'Command Center Belajar — Phase 1',
        icon: 'nav',
        onSelect: () => navigate('/study'),
      },
      {
        id: 'nav-eco',
        group: 'Navigasi',
        title: 'Economy Workspace (/economy)',
        subtitle: 'GTPS Vault & Digital Wallet — Phase 2',
        icon: 'nav',
        onSelect: () => navigate('/economy'),
      },
      {
        id: 'nav-eco-chart',
        group: 'Navigasi',
        title: 'Live BGL/BLACK Trading Chart',
        subtitle: 'Terminal Candlestick & Area di Economy Workspace',
        icon: 'nav',
        onSelect: () => {
          navigate('/economy');
          onJumpToEconomySection?.('chart');
        },
      },
      {
        id: 'nav-code',
        group: 'Navigasi',
        title: 'Coding Workspace (/coding)',
        subtitle: 'On Progress — Phase 3 Preview',
        icon: 'nav',
        onSelect: () => navigate('/coding'),
      },
    ];

    for (const book of mainBooks) {
      items.push({
        id: `main-book-${book.id}`,
        group: 'Grimoire Main',
        title: `${book.volume_label} — ${book.title}`,
        subtitle:
          book.topic_subtitle ||
          `${book.page_count || 0} Halaman • Main Workspace Grimoire`,
        icon: 'book',
        onSelect: () => {
          navigate('/main');
          onOpenMainBook?.(book);
        },
      });
    }

    for (const task of mainTodayTasks) {
      items.push({
        id: `main-task-${task.id}`,
        group: 'Target Main Hari Ini',
        title: task.title,
        subtitle: `${
          task.is_completed ? 'Selesai' : 'Belum selesai'
        } • MAIN ${task.source.toUpperCase()}`,
        icon: 'task',
        onSelect: () => {
          navigate('/main');
          onToggleMainTask?.(task);
        },
      });
    }

    for (const item of vaultItems) {
      items.push({
        id: `vault-${item.id}`,
        group: 'Vault Aset',
        title: `${item.item_name} (${item.quantity}x)`,
        subtitle: `${item.status} • Valuasi ${formatBglNumber(item.current_price_bgl)} BGL/unit`,
        icon: 'vault',
        onSelect: () => {
          navigate('/economy');
          onJumpToEconomySection?.('vault');
        },
      });
    }

    for (const cat of economyCategories) {
      items.push({
        id: `cat-${cat.id}`,
        group: 'Kategori Ekonomi',
        title: cat.name,
        subtitle: `Kategori ${cat.type} • Economy Workspace`,
        icon: 'category',
        onSelect: () =>
          onQuickAddAction(cat.type === 'INCOME' ? 'eco_income' : 'eco_expense'),
      });
    }

    for (const book of books) {
      items.push({
        id: `book-${book.id}`,
        group: 'Buku Grimoire',
        title: `${book.volume_label} — ${book.title}`,
        subtitle:
          book.topic_subtitle || `${book.page_count || 0} Halaman • Book & Quill GUI`,
        icon: 'book',
        onSelect: () => {
          navigate('/study');
          onOpenBook(book);
        },
      });
    }

    for (const mod of webModules) {
      items.push({
        id: `mod-${mod.id}`,
        group: 'Web Modul',
        title: `P${mod.meeting_number}: ${mod.meeting_title}`,
        subtitle: `${mod.collection_title} (${
          mod.source_type === 'raw_html' ? 'RAW HTML' : 'EMBED URL'
        })`,
        icon: 'module',
        onSelect: () => {
          navigate('/study');
          onOpenWebModule(mod);
        },
      });
    }

    for (const task of todayTasks) {
      items.push({
        id: `task-${task.id}`,
        group: 'Tugas Hari Ini',
        title: task.title,
        subtitle: `${
          task.is_completed ? 'Selesai' : 'Belum selesai'
        } • ${task.source.toUpperCase()}`,
        icon: 'task',
        onSelect: () => {
          navigate('/study');
          onToggleTask(task);
        },
      });
    }

    return items;
  }, [
    books,
    webModules,
    todayTasks,
    mainBooks,
    mainTodayTasks,
    vaultItems,
    economyCategories,
    navigate,
    onOpenBook,
    onOpenMainBook,
    onOpenWebModule,
    onQuickAddAction,
    onToggleTask,
    onToggleMainTask,
    onJumpToEconomySection,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 16);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0
            ? (prev - 1 + filtered.length) % filtered.length
            : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, onClose]);

  if (!isOpen) return null;

  const renderIcon = (type: PaletteItem['icon']) => {
    switch (type) {
      case 'book':
        return <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'module':
        return <Globe className="w-4 h-4 text-cyan-400 shrink-0" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'vault':
        return <Package className="w-4 h-4 text-violet-400 shrink-0" />;
      case 'category':
        return <Tag className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'action':
        return <PlusCircle className="w-4 h-4 text-violet-400 shrink-0" />;
      default:
        return <Compass className="w-4 h-4 text-indigo-400 shrink-0" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-xl obsidian-card overflow-hidden border border-[#262D3E] shadow-2xl z-10">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E2536] bg-[#0B0E16]">
          <Search className="w-4 h-4 text-violet-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari buku, vault item, kategori ekonomi, web modul, atau aksi cepat..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:text-white"
            aria-label="Close palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[54vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Tidak ditemukan hasil untuk "{query}".
            </div>
          ) : (
            filtered.map((item, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    selected
                      ? 'bg-violet-500/15 border border-violet-500/40 text-white'
                      : 'border border-transparent text-slate-300 hover:bg-[#141926]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderIcon(item.icon)}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#0B0E16] border border-[#1E2536] text-slate-400">
                      {item.group}
                    </span>
                    {selected && <CornerDownLeft className="w-3.5 h-3.5 text-violet-300" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-[#1E2536] bg-[#0B0E16] flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigasi</span>
            <span>↵ Buka / Jalankan</span>
            <span>ESC Tutup</span>
          </div>
          <span className="font-mono text-violet-400">AEUX Command Palette</span>
        </div>
      </div>
    </div>
  );
}
