import React, { useEffect } from 'react';
import { ArrowLeft, Edit3, ExternalLink } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { StudyWebModule } from '../../types/study';

interface FullscreenWebReaderProps {
  activeModule: StudyWebModule | null;
  collectionModules: StudyWebModule[];
  onSelectModule: (mod: StudyWebModule) => void;
  onEditModule: (mod: StudyWebModule) => void;
  onClose: () => void;
}

export default function FullscreenWebReader({
  activeModule,
  collectionModules,
  onSelectModule,
  onEditModule,
  onClose,
}: FullscreenWebReaderProps) {
  useEffect(() => {
    if (!activeModule) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModule, onClose]);

  if (!activeModule) return null;

  return (
    <div className="fixed inset-0 z-[60] w-screen h-screen bg-[#07090E] flex flex-col">
      {/* Slim Top Obsidian Toolbar */}
      <div className="h-14 px-4 bg-[#0B0E16] border-b border-[#262D3E] flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141926] hover:bg-[#1E2536] border border-[#262D3E] text-xs font-bold text-slate-200 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
            <span>Kembali ke Workspace</span>
          </button>

          <div className="min-w-0 hidden sm:block">
            <div className="text-xs font-bold text-white truncate">
              {activeModule.collection_title}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              P{activeModule.meeting_number}: {activeModule.meeting_title}
            </div>
          </div>
        </div>

        {/* Clickable Meeting Switcher (P1-P7) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {collectionModules.map((mod) => {
            const isActive = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod)}
                title={mod.meeting_title}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all',
                  isActive
                    ? 'bg-cyan-500 text-[#041410] border-cyan-300 shadow-glow-cyan'
                    : 'bg-[#141926] text-slate-300 border-[#262D3E] hover:text-white'
                )}
              >
                P{mod.meeting_number}
              </button>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEditModule(activeModule)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141926] hover:bg-[#1E2536] border border-[#262D3E] text-xs font-semibold text-slate-200 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Edit Modul</span>
          </button>

          {activeModule.source_type === 'embed_url' && activeModule.embed_url && (
            <a
              href={activeModule.embed_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-xs font-bold text-violet-200 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Buka di Tab Baru</span>
            </a>
          )}
        </div>
      </div>

      {/* Fullscreen Iframe Reader */}
      <div className="flex-1 w-full bg-[#07090E] overflow-hidden">
        {activeModule.source_type === 'raw_html' ? (
          <iframe
            key={activeModule.id}
            title={activeModule.meeting_title}
            srcDoc={activeModule.raw_html || '<html><body style="background:#07090E;color:#fff;padding:24px;font-family:sans-serif;">Konten HTML kosong.</body></html>'}
            sandbox="allow-scripts allow-forms allow-modals"
            className="w-full h-full border-0 bg-[#07090E]"
          />
        ) : (
          <iframe
            key={activeModule.id}
            title={activeModule.meeting_title}
            src={activeModule.embed_url || ''}
            className="w-full h-full border-0 bg-white"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
}
