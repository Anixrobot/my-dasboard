import React, { useState } from 'react';
import { X, BookPlus } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { BookCoverTheme, CreateGrimoireBookInput } from '../../types/study';

interface CreateBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateBook: (input: CreateGrimoireBookInput) => Promise<void>;
}

const COVER_THEMES: { value: BookCoverTheme; label: string; gradient: string }[] = [
  { value: 'emerald', label: 'Emerald Leather', gradient: 'from-[#0F4D37] to-[#041B12]' },
  { value: 'indigo', label: 'Sapphire Indigo', gradient: 'from-[#222B6B] to-[#0A0E29]' },
  { value: 'crimson', label: 'Royal Crimson', gradient: 'from-[#631727] to-[#23060C]' },
  { value: 'teal', label: 'Abyssal Teal', gradient: 'from-[#104A54] to-[#051B20]' },
  { value: 'bronze', label: 'Antique Bronze', gradient: 'from-[#6E4D16] to-[#291B05]' },
];

export default function CreateBookModal({
  isOpen,
  onClose,
  onCreateBook,
}: CreateBookModalProps) {
  const [volumeLabel, setVolumeLabel] = useState('VOL. X');
  const [title, setTitle] = useState('');
  const [topicSubtitle, setTopicSubtitle] = useState('');
  const [coverTheme, setCoverTheme] = useState<BookCoverTheme>('emerald');
  const [chapterTitle, setChapterTitle] = useState('Bab 1: Ringkasan Materi');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onCreateBook({
        volume_label: volumeLabel.trim() || 'VOL. I',
        title: title.trim(),
        topic_subtitle: topicSubtitle.trim() || null,
        cover_theme: coverTheme,
        initial_chapter_title: chapterTitle.trim() || 'Bab 1: Pengantar',
      });
      setTitle('');
      setTopicSubtitle('');
      onClose();
    } catch {
      // Error surfaced via toast; keep modal open
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg obsidian-card p-6 border border-[#262D3E]">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2536]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <BookPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Buat Buku Grimoire Baru</h3>
              <p className="text-xs text-slate-400">
                Tambahkan diktat &amp; catatan Markdown baru ke Dark-Oak Bookshelf.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Volume *
              </label>
              <input
                type="text"
                required
                value={volumeLabel}
                onChange={(e) => setVolumeLabel(e.target.value)}
                placeholder="VOL. IX"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Judul Mata Kuliah / Buku *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kecerdasan Buatan"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Subjudul Topik
            </label>
            <input
              type="text"
              value={topicSubtitle}
              onChange={(e) => setTopicSubtitle(e.target.value)}
              placeholder="Contoh: Search Heuristik, NLP & Neural Network"
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Judul Bab Pertama
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">
              Pilih Tema Sampul Kulit
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COVER_THEMES.map((theme) => (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setCoverTheme(theme.value)}
                  className={cn(
                    'p-1.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all',
                    coverTheme === theme.value
                      ? 'border-amber-400 bg-amber-500/10'
                      : 'border-[#1E2536] bg-[#0B0E16] hover:border-slate-600'
                  )}
                >
                  <div
                    className={cn(
                      'w-full aspect-[3/4] rounded-md bg-gradient-to-br border border-amber-300/40',
                      theme.gradient
                    )}
                  />
                  <span className="text-[9px] font-semibold text-slate-300 text-center leading-tight">
                    {theme.label.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1A110B] text-xs font-extrabold shadow-glow-gold transition-all disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : '+ Buat & Buka Buku'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
