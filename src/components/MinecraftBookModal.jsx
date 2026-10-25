import React, { useState, useEffect } from 'react';

export default function MinecraftBookModal({
  isOpen,
  book,
  onClose,
  onUpdateBook,
  onAddPage,
  onDeletePage,
}) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageTitle, setPageTitle] = useState('');
  const [pageContent, setPageContent] = useState('');
  const [isFlipping, setIsFlipping] = useState(false);

  // Sync state when book opens or page changes
  useEffect(() => {
    if (!book || !book.pages || book.pages.length === 0) return;
    const page = book.pages[currentPageIndex] || book.pages[0];
    setPageTitle(page?.title || '');
    setPageContent(page?.content || '');
  }, [book, currentPageIndex]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentPageIndex < (book?.pages?.length || 1) - 1) {
        goToNext();
      }
      if (e.key === 'ArrowLeft' && currentPageIndex > 0) {
        goToPrev();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentPageIndex, book]);

  if (!isOpen || !book) return null;

  const totalPages = book.pages?.length || 1;
  const prevPage = currentPageIndex > 0 ? book.pages[currentPageIndex - 1] : null;

  const handleTitleChange = (val) => {
    setPageTitle(val);
    const updatedPages = [...book.pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      title: val,
    };
    onUpdateBook?.({ ...book, pages: updatedPages });
  };

  const handleContentChange = (val) => {
    setPageContent(val);
    const updatedPages = [...book.pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      content: val,
    };
    onUpdateBook?.({ ...book, pages: updatedPages });
  };

  const goToPrev = () => {
    if (currentPageIndex > 0) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPageIndex((prev) => prev - 1);
        setIsFlipping(false);
      }, 150);
    }
  };

  const goToNext = () => {
    if (currentPageIndex < totalPages - 1) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPageIndex((prev) => prev + 1);
        setIsFlipping(false);
      }, 150);
    }
  };

  const handleAddNewPage = () => {
    onAddPage?.(book.id);
    setCurrentPageIndex(totalPages);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* MINECRAFT TWO-PAGE OPEN BOOK GUI CONTAINER */}
      <div className="relative z-10 w-full max-w-5xl h-[88vh] max-h-[760px] flex flex-col justify-between items-center">
        {/* Top Header Bar outside book */}
        <div className="w-full flex items-center justify-between px-4 py-2 text-white/90">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-xs text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              📖 MINECRAFT BOOK &amp; QUILL GUI
            </span>
            <span className="text-xs bg-black/50 px-3 py-1 rounded-full border border-amber-400/40 text-amber-200 font-mono">
              {book.volTitle || 'VOL. IX'} — {book.title}
            </span>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-700 text-xs font-pixel transition-all hover:scale-105"
            title="Tutup Buku (ESC)"
          >
            <span>[X] TUTUP</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* PHYSICAL OPEN BOOK SPREAD (2-PAGE MC BOOK GUI)           */}
        {/* ======================================================== */}
        <div
          className="w-full flex-1 rounded-2xl p-4 sm:p-6 relative flex shadow-[0_25px_50px_rgba(0,0,0,0.9)] border-4 border-[#2b170c]"
          style={{
            background:
              'linear-gradient(135deg, #442410 0%, #2e1709 50%, #1c0e05 100%)',
            boxShadow:
              'inset 0 0 20px rgba(0,0,0,0.8), 0 20px 40px rgba(0,0,0,0.95)',
          }}
        >
          {/* Golden Corner Ornaments */}
          <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#ebd178] pointer-events-none"></div>
          <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#ebd178] pointer-events-none"></div>
          <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#ebd178] pointer-events-none"></div>
          <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#ebd178] pointer-events-none"></div>

          {/* Book Spine Center Crease */}
          <div className="absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-black/40 via-black/70 to-black/40 z-20 pointer-events-none rounded-sm"></div>

          {/* Red Ribbon Bookmark Hanging from top */}
          <div className="absolute -top-3 left-[48%] w-5 h-16 bg-[#b91c1c] border-x border-[#7f1d1d] shadow-lg z-30 pointer-events-none rounded-b-md"></div>

          {/* ======================================================== */}
          {/* LEFT PAGE: CHAPTER OVERVIEW & INDEX                      */}
          {/* ======================================================== */}
          <div className="flex-1 bg-[#f7efd8] rounded-l-xl p-6 sm:p-8 flex flex-col justify-between border-r border-[#d4be8c] shadow-[inset_-8px_0_15px_rgba(0,0,0,0.12)] relative parchment-sheet">
            <div>
              {/* Left Page Header */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[#d8c395]">
                <div className="font-pixel text-[11px] text-[#5c3317] uppercase tracking-wider">
                  DAFTAR ISI &amp; BAB
                </div>
                <div className="font-pixel text-[9px] text-[#8c6534]">
                  VOL. {book.volTitle || 'IX'}
                </div>
              </div>

              {/* Book Info */}
              <div className="mb-4">
                <h3 className="text-base sm:text-lg font-extrabold text-[#3a220d] leading-tight">
                  {book.title}
                </h3>
                <span className="inline-block mt-1 text-[11px] font-semibold text-[#8a5b28] bg-[#ebd8b0] px-2.5 py-0.5 rounded border border-[#cbab73]">
                  Subjek: {book.subject || 'Ilmu Komputer'}
                </span>
              </div>

              {/* Chapter / Pages Navigation List */}
              <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                {book.pages?.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPageIndex(idx)}
                    className={`w-full text-left p-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      idx === currentPageIndex
                        ? 'bg-[#e2cb9c] text-[#3d200c] border border-[#bfa26a] shadow-sm font-bold'
                        : 'text-[#634524] hover:bg-[#ede0c0]'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {p.title || `Halaman ${idx + 1}`}
                    </span>
                    <span className="font-pixel text-[9px] opacity-75 shrink-0 ml-2">
                      P.{idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Left Page Footer */}
            <div className="pt-3 border-t border-[#d8c395] flex items-center justify-between text-[11px] text-[#785532]">
              <span className="font-mono">Total: {totalPages} Halaman</span>
              <button
                onClick={handleAddNewPage}
                className="px-2.5 py-1 bg-[#5c3317] hover:bg-[#3d200c] text-[#f7efd8] font-pixel text-[9px] rounded border border-[#2e1709] transition-all active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>+ HAL BARU</span>
              </button>
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT PAGE: ACTIVE EDITABLE READING PAGE                 */}
          {/* ======================================================== */}
          <div
            className={`flex-1 bg-[#f7efd8] rounded-r-xl p-6 sm:p-8 flex flex-col justify-between border-l border-[#d4be8c] shadow-[inset_8px_0_15px_rgba(0,0,0,0.12)] relative parchment-sheet ${
              isFlipping ? 'animate-page-flip' : ''
            }`}
          >
            <div>
              {/* Right Page Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-[#d8c395]">
                <span className="font-pixel text-[10px] text-[#5c3317]">
                  GRIMOIRE NOTES
                </span>
                {/* Page Counter */}
                <div className="font-pixel text-[10px] text-[#4d2d11] bg-[#eddab2] px-2.5 py-1 rounded border border-[#caa568] shadow-inner">
                  PAGE {currentPageIndex + 1} OF {totalPages}
                </div>
              </div>

              {/* Editable Page Title */}
              <div className="mb-2">
                <input
                  type="text"
                  value={pageTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Judul Catatan Bab..."
                  className="w-full bg-transparent text-base sm:text-lg font-bold text-[#2e1709] focus:outline-none placeholder:text-[#a08466] border-b border-dashed border-[#d8be96] pb-1 font-sans"
                />
              </div>

              {/* Editable Content */}
              <div className="relative min-h-[220px]">
                <textarea
                  value={pageContent}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Ketik catatan di sini... Catatan langsung tersimpan otomatis!"
                  className="w-full h-[220px] bg-transparent resize-none focus:outline-none text-xs sm:text-sm text-[#261508] leading-[28px] font-mono selection:bg-[#ebd178]"
                  style={{
                    lineHeight: '28px',
                  }}
                />
              </div>
            </div>

            {/* Right Page Footer: Turn Page Navigation */}
            <div className="pt-3 border-t border-[#d8c395] flex items-center justify-between">
              <span className="text-[10px] text-[#8c6f4a] font-sans">
                💾 Auto-Saved
              </span>

              {/* Minecraft-style Pixel Page Arrows */}
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPrev}
                  disabled={currentPageIndex === 0}
                  className={`px-3 py-1.5 rounded font-pixel text-[10px] transition-all flex items-center gap-1.5 ${
                    currentPageIndex === 0
                      ? 'bg-[#dfcfb0] text-[#a49174] border border-[#c5b18f] cursor-not-allowed opacity-50'
                      : 'bg-[#5c3317] hover:bg-[#784420] text-[#f7efd8] border-2 border-[#3d200c] active:scale-95 shadow-md'
                  }`}
                >
                  ◀ PREV
                </button>
                <button
                  onClick={goToNext}
                  disabled={currentPageIndex === totalPages - 1}
                  className={`px-3 py-1.5 rounded font-pixel text-[10px] transition-all flex items-center gap-1.5 ${
                    currentPageIndex === totalPages - 1
                      ? 'bg-[#dfcfb0] text-[#a49174] border border-[#c5b18f] cursor-not-allowed opacity-50'
                      : 'bg-[#5c3317] hover:bg-[#784420] text-[#f7efd8] border-2 border-[#3d200c] active:scale-95 shadow-md'
                  }`}
                >
                  NEXT ▶
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Minecraft-style "DONE / SELESAI" Action Button */}
        <div className="w-full flex justify-center py-3">
          <button
            onClick={onClose}
            className="px-8 py-2.5 rounded-lg bg-[#5c3317] hover:bg-[#784420] text-[#f7efd8] font-pixel text-xs border-2 border-[#2b170c] shadow-[0_4px_0_#1c0e05] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2"
          >
            <span>✓ SELESAI &amp; SIMPAN (DONE)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

