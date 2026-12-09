import React from 'react';
import { BookPlus, BookOpen, Sparkles, FileText } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { BookCoverTheme, GrimoireBook } from '../../types/study';

interface GrimoireBookshelfProps {
  books: GrimoireBook[];
  loading?: boolean;
  onSelectBook: (book: GrimoireBook) => void;
  onOpenCreateBook: () => void;
}

const COVER_STYLES: Record<
  BookCoverTheme,
  {
    bg: string;
    ribbon: string;
    emblemGlow: string;
  }
> = {
  emerald: {
    bg: 'from-[#0F4D37] via-[#093223] to-[#041B12]',
    ribbon: 'bg-amber-500',
    emblemGlow: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40',
  },
  indigo: {
    bg: 'from-[#222B6B] via-[#151C4A] to-[#0A0E29]',
    ribbon: 'bg-violet-500',
    emblemGlow: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/40',
  },
  crimson: {
    bg: 'from-[#631727] via-[#410E19] to-[#23060C]',
    ribbon: 'bg-amber-400',
    emblemGlow: 'bg-rose-400/20 text-rose-200 border-rose-400/40',
  },
  teal: {
    bg: 'from-[#104A54] via-[#0A3138] to-[#051B20]',
    ribbon: 'bg-cyan-400',
    emblemGlow: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40',
  },
  bronze: {
    bg: 'from-[#6E4D16] via-[#49320C] to-[#291B05]',
    ribbon: 'bg-red-700',
    emblemGlow: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
  },
};

export default function GrimoireBookshelf({
  books,
  loading,
  onSelectBook,
  onOpenCreateBook,
}: GrimoireBookshelfProps) {
  return (
    <section className="dark-oak-shelf rounded-[20px] p-5 sm:p-6 relative overflow-hidden">
      {/* Warm Lantern Top Ambient Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-28 bg-amber-500/15 blur-[55px]" />

      {/* Bookshelf Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-glow-gold">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-50 tracking-tight">
                Grimoire Bookshelf
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-mono font-bold text-amber-300">
                {books.length} Tomes
              </span>
            </div>
            <p className="text-xs text-amber-100/70">
              Klik buku untuk membuka Book &amp; Quill Markdown Editor + Lampiran PDF/DOCX
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreateBook}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-[#1A110B] text-xs font-extrabold shadow-glow-gold transition-all active:scale-95"
        >
          <BookPlus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Buat Buku Baru</span>
        </button>
      </div>

      {/* Books Standing on Oak Shelf */}
      <div className="relative z-10">
        {loading ? (
          <div className="py-12 text-center text-xs text-amber-200/70">
            Memuat koleksi Grimoire...
          </div>
        ) : books.length === 0 ? (
          <div className="py-12 px-4 rounded-2xl bg-black/35 border border-dashed border-amber-500/30 text-center space-y-3">
            <Sparkles className="w-7 h-7 text-amber-400 mx-auto" />
            <div>
              <p className="text-sm font-bold text-amber-100">
                Rak Grimoire Masih Kosong
              </p>
              <p className="text-xs text-amber-200/70 mt-1">
                Buat buku catatan kuliah pertamamu atau muat contoh data studi untuk langsung mencoba.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCreateBook}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1A110B] text-xs font-bold"
            >
              <BookPlus className="w-3.5 h-3.5" />
              <span>Buat Buku Pertama</span>
            </button>
          </div>
        ) : (
          <div className="flex items-end gap-5 overflow-x-auto pt-3 pb-4 px-2">
            {books.map((book) => {
              const style = COVER_STYLES[book.cover_theme] || COVER_STYLES.emerald;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="group relative shrink-0 w-[162px] sm:w-[174px] aspect-[3/4] text-left focus:outline-none"
                >
                  {/* Vertical Hardcover Book */}
                  <div
                    className={cn(
                      'grimoire-book relative w-full h-full rounded-r-xl rounded-l-[4px] bg-gradient-to-br p-3 pl-4 flex flex-col justify-between overflow-hidden border border-amber-400/50 shadow-[8px_12px_24px_rgba(0,0,0,0.65)]',
                      style.bg
                    )}
                  >
                    {/* Left Vertical Spine Groove */}
                    <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/70 via-white/10 to-transparent border-r border-black/45 pointer-events-none" />

                    {/* Inner Gold Foil Frame */}
                    <div className="absolute inset-2 left-3.5 rounded-r-lg border border-amber-300/35 pointer-events-none" />

                    {/* Top Volume Pill + Emblem */}
                    <div className="relative z-10 flex items-center justify-between gap-1 pt-0.5 px-0.5">
                      <span className="px-2 py-0.5 rounded bg-black/50 border border-amber-400/50 font-mono text-[10px] font-bold text-amber-300 tracking-wider">
                        {book.volume_label}
                      </span>
                      <span
                        className={cn(
                          'w-6 h-6 rounded-full border flex items-center justify-center',
                          style.emblemGlow
                        )}
                      >
                        <Sparkles className="w-3 h-3" />
                      </span>
                    </div>

                    {/* Center High-Contrast Title & Topic Subtitle */}
                    <div className="relative z-10 my-auto px-0.5 space-y-1.5">
                      <h3 className="text-sm font-extrabold text-white leading-snug line-clamp-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                        {book.title}
                      </h3>
                      {book.topic_subtitle && (
                        <p className="text-[11px] text-amber-100/80 leading-tight line-clamp-2">
                          {book.topic_subtitle}
                        </p>
                      )}
                    </div>

                    {/* Bottom Page & Attachment Counter Badge */}
                    <div className="relative z-10 pt-1 px-0.5">
                      <div className="w-full px-2 py-1 rounded-md bg-black/55 border border-amber-400/35 flex items-center justify-between text-[10px] font-mono text-amber-200">
                        <span>{book.page_count ?? 1} Hal</span>
                        <span className="text-amber-500/60">•</span>
                        <span className="inline-flex items-center gap-0.5">
                          <FileText className="w-2.5 h-2.5 text-amber-300" />
                          {book.attachment_count ?? 0} PDF/DOCX
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Silk Bookmark Ribbon Peeking Under Book */}
                  <div
                    className={cn(
                      'absolute -bottom-2.5 right-5 w-3.5 h-4 rounded-b-sm shadow-md pointer-events-none transition-transform group-hover:translate-y-0.5',
                      style.ribbon
                    )}
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Beveled Dark-Oak Wooden Shelf Ledge */}
        <div className="wooden-shelf-ledge h-4 w-full rounded-md mt-1" />
      </div>
    </section>
  );
}
