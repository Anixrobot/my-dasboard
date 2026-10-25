import React from 'react';

export default function BookShelf({
  books = [],
  activeBookId,
  onSelectBook,
  onOpenCreateModal,
}) {
  return (
    <div className="relative h-full flex flex-col justify-between">
      {/* Bookshelf Header */}
      <div className="flex items-center justify-between mb-3 z-10">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-300 text-[20px]">
            local_library
          </span>
          <div>
            <h4 className="text-sm font-bold text-white tracking-wide">
              RAK PENYIMPANAN BUKU (VOL. IX)
            </h4>
            <p className="text-[11px] text-emerald-200/80">
              Koleksi Grimoire & Diktat Catatan Studi
            </p>
          </div>
        </div>

        {/* Create Book Button */}
        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 text-xs font-semibold backdrop-blur-sm transition-all hover:scale-105"
        >
          <span className="material-symbols-outlined text-[15px]">add</span>
          <span>+ Buat Buku</span>
        </button>
      </div>

      {/* Shelf Surface with 3D Books */}
      <div className="flex-1 flex flex-col justify-end z-10">
        <div className="flex items-end gap-4 overflow-x-auto pb-2 pt-4 px-2 scrollbar-none">
          {books.map((b) => {
            const isActive = b.id === activeBookId;
            return (
              <div
                key={b.id}
                onClick={() => onSelectBook?.(b.id)}
                className="group flex flex-col items-center shrink-0 cursor-pointer"
              >
                {/* 3D Gold Book Cover ("VOL. IX" Style) */}
                <div
                  className={`book-cover-3d relative w-24 sm:w-28 h-36 sm:h-40 rounded-r-md rounded-l-sm p-2 flex flex-col justify-between select-none ${
                    isActive
                      ? 'ring-2 ring-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.6)]'
                      : 'shadow-lg'
                  }`}
                  style={{
                    background:
                      'linear-gradient(135deg, #745612 0%, #4d3808 55%, #2f2204 100%)',
                    border: '1.5px solid #9a7b2c',
                  }}
                >
                  {/* Left Spine Shadow */}
                  <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-r from-black/50 to-transparent pointer-events-none rounded-l-sm"></div>

                  {/* Top Gold Trim Bar */}
                  <div className="w-full h-1.5 bg-[#ebd178] border-t border-b border-[#9a7b2c] shadow-[0_1px_2px_rgba(0,0,0,0.5)]"></div>

                  {/* Center Star Emblem & Volume Title */}
                  <div className="flex flex-col items-center my-auto">
                    {/* Circle Emblem with Star */}
                    <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#f9e7a8] to-[#c69a3b] p-0.5 border border-[#865d1d] shadow-md flex items-center justify-center">
                      <div className="w-full h-full rounded-full border border-dashed border-[#61410d] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px] text-[#3d2703]">
                          stars
                        </span>
                      </div>
                    </div>

                    {/* Volume Title (Retro Pixel Font) */}
                    <span className="font-pixel text-[9px] font-bold text-[#fce8aa] tracking-widest mt-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                      {b.volTitle || 'VOL. IX'}
                    </span>

                    {/* Book Subject */}
                    <span className="text-[9px] font-sans text-amber-200/90 text-center line-clamp-1 mt-0.5 px-1 font-medium">
                      {b.subject || 'Catatan'}
                    </span>
                  </div>

                  {/* Bottom Gold Trim Bar */}
                  <div className="w-full h-1.5 bg-[#ebd178] border-t border-b border-[#9a7b2c] shadow-[0_1px_2px_rgba(0,0,0,0.5)]"></div>
                </div>

                {/* Book Title under shelf */}
                <span
                  className={`text-[11px] font-semibold mt-2 text-center max-w-[100px] truncate transition-colors ${
                    isActive ? 'text-amber-300 font-bold' : 'text-emerald-100/90 group-hover:text-white'
                  }`}
                >
                  {b.title}
                </span>
                <span className="text-[9px] text-emerald-300/70 font-mono">
                  {b.pages?.length || 1} Halaman
                </span>
              </div>
            );
          })}
        </div>

        {/* Physical Wooden Shelf Plank */}
        <div className="w-full h-3 bg-gradient-to-r from-[#452715] via-[#5c3317] to-[#3a1f0f] border-t-2 border-[#7a4823] shadow-[0_4px_8px_rgba(0,0,0,0.6)] rounded-sm mt-1"></div>
      </div>
    </div>
  );
}

