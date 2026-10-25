import React, { useState, useEffect } from 'react';

export default function BookEditor({
  book,
  onUpdateBook,
  onAddPage,
  onDeletePage,
}) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageTitle, setPageTitle] = useState("");
  const [pageContent, setPageContent] = useState("");
  const [isFlipping, setIsFlipping] = useState(false);

  // Sync state when book changes or active page changes
  useEffect(() => {
    if (!book || !book.pages || book.pages.length === 0) return;
    const page = book.pages[currentPageIndex] || book.pages[0];
    setPageTitle(page.title || "");
    setPageContent(page.content || "");
  }, [book, currentPageIndex]);

  if (!book) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-bento border border-[#e2ece9] flex items-center justify-center h-full text-slate-400">
        Pilih buku dari rak buku di bawah untuk mulai membaca atau mengedit catatan.
      </div>
    );
  }

  const totalPages = book.pages?.length || 1;
  const currentPage = book.pages?.[currentPageIndex] || { pageNumber: 1, title: '', content: '' };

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
    setCurrentPageIndex(totalPages); // go to newly created page
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full transition-all duration-300 hover:shadow-bento-hover">
      {/* Top Header of Editor Card */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-[#5c3317]">
            auto_stories
          </span>
          <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
            OPEN BOOK READER & EDITOR
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#f4ece0] text-[#745612] font-semibold border border-[#ebd178]/50">
            {book.volTitle || 'VOL. IX'}
          </span>
        </div>

        {/* Action button to add page */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNewPage}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#5c3317] text-[#f7efd8] hover:bg-[#3d200c] transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[14px]">post_add</span>
            <span>+ Hal Baru</span>
          </button>
        </div>
      </div>

      {/* SKEUOMORPHIC RETRO BOOK ARTIFACT */}
      <div className="flex-1 rounded-xl p-3 bg-[#5c3317] border-4 border-[#3d200c] shadow-[inset_0_4px_12px_rgba(0,0,0,0.5),0_6px_16px_rgba(0,0,0,0.25)] flex flex-col relative overflow-hidden">
        {/* Parchment Paper Container */}
        <div
          className={`flex-1 parchment-sheet rounded-lg p-4 sm:p-5 flex flex-col relative border border-[#eadbb6] shadow-md transition-all duration-300 ${
            isFlipping ? 'animate-page-flip' : ''
          }`}
        >
          {/* Left Spiral Binding Rings (Red loops) */}
          <div className="absolute left-1.5 top-4 bottom-4 flex flex-col justify-around pointer-events-none z-20">
            {[...Array(9)].map((_, i) => (
              <div
                key={i}
                className="w-3.5 h-2 rounded-full bg-[#b91c1c] border border-[#7f1d1d] shadow-[1px_1px_2px_rgba(0,0,0,0.4)]"
              ></div>
            ))}
          </div>

          {/* Book Header: Volume & Pixel Page X of Y */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#e5d4ad] pl-5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#6d4c28] uppercase tracking-wide">
                {book.title || 'Untitled Grimoire'}
              </span>
            </div>
            {/* Retro Pixel Page Counter */}
            <div className="font-pixel text-[10px] sm:text-[11px] text-[#745612] bg-[#eddab2] px-2 py-1 rounded border border-[#caa568]">
              PAGE {currentPageIndex + 1} OF {totalPages}
            </div>
          </div>

          {/* Page Title Input */}
          <div className="pl-5 mb-2">
            <input
              type="text"
              value={pageTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Judul Catatan Bab..."
              className="w-full bg-transparent text-sm sm:text-base font-bold text-[#3a2a1d] focus:outline-none placeholder:text-[#a89078] border-b border-dashed border-[#d8be96] pb-1 font-sans"
            />
          </div>

          {/* Note Content Textarea (Lined Paper Effect) */}
          <div className="flex-1 pl-5 relative min-h-[120px]">
            <textarea
              value={pageContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Ketik catatan studi di sini... (Otomatis tersimpan)"
              className="w-full h-full bg-transparent resize-none focus:outline-none text-xs sm:text-sm text-[#2b1f15] leading-[28px] font-mono selection:bg-[#ebd178]"
              style={{
                lineHeight: '28px',
              }}
            />
          </div>

          {/* Book Footer: Page Navigation Controls */}
          <div className="flex items-center justify-between pt-2 mt-1 border-t border-[#e5d4ad] pl-5">
            <span className="text-[10px] text-[#8c6f4a] font-sans">
              💾 Auto-saved to LocalStorage
            </span>

            {/* Retro Pixel Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={goToPrev}
                disabled={currentPageIndex === 0}
                className={`px-2.5 py-1 rounded border font-pixel text-[10px] transition-all flex items-center gap-1 ${
                  currentPageIndex === 0
                    ? 'bg-[#e2d0a8] text-[#ab9471] border-[#cbb184] cursor-not-allowed opacity-60'
                    : 'bg-[#5c3317] text-[#f7efd8] border-[#3d200c] hover:bg-[#784420] active:scale-95 shadow-sm'
                }`}
              >
                ◀ PREV
              </button>
              <button
                onClick={goToNext}
                disabled={currentPageIndex === totalPages - 1}
                className={`px-2.5 py-1 rounded border font-pixel text-[10px] transition-all flex items-center gap-1 ${
                  currentPageIndex === totalPages - 1
                    ? 'bg-[#e2d0a8] text-[#ab9471] border-[#cbb184] cursor-not-allowed opacity-60'
                    : 'bg-[#5c3317] text-[#f7efd8] border-[#3d200c] hover:bg-[#784420] active:scale-95 shadow-sm'
                }`}
              >
                NEXT ▶
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

