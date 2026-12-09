import React, { useMemo, useState } from 'react';
import { Globe, Code, Plus, Maximize2, Edit3 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { groupWebModulesByCollection } from '../../services/webModulesService';
import type { StudyWebModule, WebModuleAccent } from '../../types/study';

interface WebModulesShelfProps {
  modules: StudyWebModule[];
  loading?: boolean;
  onOpenReader: (mod: StudyWebModule, collectionModules: StudyWebModule[]) => void;
  onOpenCreate: () => void;
  onOpenEdit: (mod: StudyWebModule) => void;
}

const ACCENT_STYLES: Record<
  WebModuleAccent,
  {
    border: string;
    glow: string;
    pill: string;
    cta: string;
  }
> = {
  cyan: {
    border: 'border-cyan-500/30 hover:border-cyan-400/60',
    glow: 'from-cyan-500/12 via-transparent to-transparent',
    pill: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35 hover:bg-cyan-500/25',
    cta: 'bg-cyan-500 hover:bg-cyan-400 text-[#041410]',
  },
  violet: {
    border: 'border-violet-500/30 hover:border-violet-400/60',
    glow: 'from-violet-500/12 via-transparent to-transparent',
    pill: 'bg-violet-500/15 text-violet-300 border-violet-500/35 hover:bg-violet-500/25',
    cta: 'bg-violet-500 hover:bg-violet-400 text-white',
  },
  emerald: {
    border: 'border-emerald-500/30 hover:border-emerald-400/60',
    glow: 'from-emerald-500/12 via-transparent to-transparent',
    pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25',
    cta: 'bg-emerald-500 hover:bg-emerald-400 text-[#041410]',
  },
};

export default function WebModulesShelf({
  modules,
  loading,
  onOpenReader,
  onOpenCreate,
  onOpenEdit,
}: WebModulesShelfProps) {
  const [selectedCourse, setSelectedCourse] = useState<string>('Semua');

  const courses = useMemo(() => {
    const unique = Array.from(new Set(modules.map((m) => m.course_name).filter(Boolean)));
    return ['Semua', ...unique];
  }, [modules]);

  const filteredModules = useMemo(() => {
    if (selectedCourse === 'Semua') return modules;
    return modules.filter((m) => m.course_name === selectedCourse);
  }, [modules, selectedCourse]);

  const groupedCollections = useMemo(
    () => groupWebModulesByCollection(filteredModules),
    [filteredModules]
  );

  return (
    <section className="obsidian-card p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-300 shadow-glow-cyan">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Web Modules Shelf (Materi Interaktif)
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-[10px] font-mono font-bold text-cyan-300">
                {modules.length} Modul
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Koleksi HTML Interaktif (Gemini) &amp; GitHub Pages Embed per pertemuan kuliah
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#041410] text-xs font-extrabold shadow-glow-cyan transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Tambah Web Modul</span>
        </button>
      </div>

      {/* Course Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {courses.map((course) => (
          <button
            key={course}
            type="button"
            onClick={() => setSelectedCourse(course)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-semibold border transition-all',
              selectedCourse === course
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                : 'bg-[#0B0E16] border-[#1E2536] text-slate-400 hover:text-white hover:border-[#262D3E]'
            )}
          >
            {course}
          </button>
        ))}
      </div>

      {/* 3-Column Collection Grid */}
      {loading ? (
        <div className="py-10 text-center text-xs text-slate-400">
          Memuat Web Modules...
        </div>
      ) : groupedCollections.length === 0 ? (
        <div className="py-12 px-4 rounded-2xl bg-[#0B0E16] border border-dashed border-[#262D3E] text-center space-y-3">
          <Globe className="w-7 h-7 text-cyan-400 mx-auto" />
          <div>
            <p className="text-sm font-bold text-white">Belum Ada Web Modul Interaktif</p>
            <p className="text-xs text-slate-400 mt-1">
              Paste kode HTML standalone dari Gemini atau sematkan link GitHub Pages / Vercel.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#041410] text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Web Modul Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupedCollections.map((group) => {
            const style = ACCENT_STYLES[group.accent_color] || ACCENT_STYLES.cyan;
            const firstMod = group.modules[0];
            const hasRaw = group.modules.some((m) => m.source_type === 'raw_html');
            const hasEmbed = group.modules.some((m) => m.source_type === 'embed_url');
            const sourceBadge =
              hasRaw && hasEmbed
                ? 'HYBRID HTML + URL'
                : hasRaw
                ? 'RAW HTML'
                : 'GITHUB PAGES / URL';

            return (
              <div
                key={group.collection_title}
                className={cn(
                  'rounded-2xl bg-[#0B0E16] border p-5 flex flex-col justify-between gap-4 relative overflow-hidden transition-all',
                  style.border
                )}
              >
                <div
                  className={cn(
                    'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-75',
                    style.glow
                  )}
                />

                <div className="relative z-10 space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141926] border border-[#262D3E] text-[10px] font-mono font-bold text-slate-200">
                      {hasRaw ? (
                        <Code className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Globe className="w-3 h-3 text-violet-400" />
                      )}
                      <span>{sourceBadge}</span>
                    </span>

                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      {group.course_name}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-sm font-extrabold text-white leading-snug">
                      {group.collection_title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {group.description ||
                        `${group.modules.length} pertemuan interaktif tersedia di koleksi ini.`}
                    </p>
                  </div>

                  {/* Clickable Meeting Pills (P1, P2, ..., P7) */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Pertemuan Tersedia ({group.modules.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.modules.map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => onOpenReader(mod, group.modules)}
                          title={`${mod.meeting_title} (${mod.source_type === 'raw_html' ? 'RAW HTML' : 'EMBED URL'})`}
                          className={cn(
                            'px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-all',
                            style.pill
                          )}
                        >
                          P{mod.meeting_number}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="relative z-10 pt-3 border-t border-[#1E2536] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenReader(firstMod, group.modules)}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95',
                      style.cta
                    )}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Buka Fullscreen Reader</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEdit(firstMod)}
                    className="p-2 rounded-xl bg-[#141926] hover:bg-[#1E2536] border border-[#262D3E] text-slate-300 hover:text-white transition-colors"
                    title="Edit Modul Pertemuan"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
