import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  X,
  Plus,
  Trash2,
  Eye,
  Edit3,
  UploadCloud,
  FileText,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Save,
} from 'lucide-react';
import { cn, formatBytes, getErrorMessage } from '../../lib/utils';
import {
  studyGrimoireService,
  type GrimoireService,
} from '../../services/grimoireService';
import type {
  GrimoireAttachment,
  GrimoireBook,
  GrimoirePage,
} from '../../types/study';

interface BookQuillModalProps {
  isOpen: boolean;
  userId: string;
  book: GrimoireBook | null;
  service?: GrimoireService;
  onClose: () => void;
  onBookDataChanged: () => void;
  onDeleteBook: (bookId: string) => Promise<void>;
  onOpenAttachmentViewer: (attachment: GrimoireAttachment) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

type SaveStatus = 'saved' | 'typing' | 'saving' | 'error';

export default function BookQuillModal({
  isOpen,
  userId,
  book,
  service = studyGrimoireService,
  onClose,
  onBookDataChanged,
  onDeleteBook,
  onOpenAttachmentViewer,
  onNotify,
}: BookQuillModalProps) {
  const [leftTab, setLeftTab] = useState<'pages' | 'attachments'>('pages');
  const [rightMode, setRightMode] = useState<'preview' | 'edit'>('preview');

  const [pages, setPages] = useState<GrimoirePage[]>([]);
  const [attachments, setAttachments] = useState<GrimoireAttachment[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loadingBook, setLoadingBook] = useState(false);

  const [draftChapterTitle, setDraftChapterTitle] = useState('');
  const [draftMarkdown, setDraftMarkdown] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [flipping, setFlipping] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [addingPage, setAddingPage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [confirmDeleteBook, setConfirmDeleteBook] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const pendingSaveRef = useRef<{
    pageId: string;
    chapter_title: string;
    content_markdown: string;
  } | null>(null);

  const currentPage = pages[currentIdx] || null;

  const flushPendingSave = useCallback(async () => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const pending = pendingSaveRef.current;
    if (!pending) return;

    pendingSaveRef.current = null;
    setSaveStatus('saving');
    try {
      const updated = await service.q_autoSaveBookPage(userId, pending.pageId, {
        chapter_title: pending.chapter_title,
        content_markdown: pending.content_markdown,
      });
      setPages((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setSaveStatus('saved');
    } catch (err: unknown) {
      setSaveStatus('error');
      onNotify(
        getErrorMessage(err, 'Gagal menyimpan halaman buku.'),
        'error'
      );
    }
  }, [userId, onNotify, service]);

  // Load pages & attachments when book opens
  useEffect(() => {
    if (!isOpen || !book) return;
    let cancelled = false;

    const loadBookData = async () => {
      setLoadingBook(true);
      setConfirmDeleteBook(false);
      setLeftTab('pages');
      setRightMode('preview');
      setCurrentIdx(0);
      setSaveStatus('saved');

      try {
        await service.q_touchBookLastOpened(userId, book.id);
        const [loadedPages, loadedAttachments] = await Promise.all([
          service.q_listBookPages(userId, book.id),
          service.q_listBookAttachments(userId, book.id),
        ]);

        if (cancelled) return;

        let finalPages = loadedPages;
        if (finalPages.length === 0) {
          const p1 = await service.q_createBookPage(userId, book.id, 1, 'Bab 1: Catatan Utama');
          finalPages = [p1];
        }

        if (!cancelled) {
          setPages(finalPages);
          setAttachments(loadedAttachments);
          setDraftChapterTitle(finalPages[0]?.chapter_title || '');
          setDraftMarkdown(finalPages[0]?.content_markdown || '');
          onBookDataChanged();
        }
      } catch (err: unknown) {
        if (!cancelled) {
          onNotify(
            getErrorMessage(err, 'Gagal membuka isi Grimoire.'),
            'error'
          );
        }
      } finally {
        if (!cancelled) setLoadingBook(false);
      }
    };

    void loadBookData();

    return () => {
      cancelled = true;
    };
  }, [isOpen, book?.id, userId]);

  // Sync draft state when page index changes
  useEffect(() => {
    if (!currentPage) return;
    setDraftChapterTitle(currentPage.chapter_title);
    setDraftMarkdown(currentPage.content_markdown);
  }, [currentPage?.id]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const scheduleAutoSave = (
    pageId: string,
    nextChapterTitle: string,
    nextMarkdown: string
  ) => {
    setSaveStatus('typing');
    pendingSaveRef.current = {
      pageId,
      chapter_title: nextChapterTitle,
      content_markdown: nextMarkdown,
    };

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      void flushPendingSave();
    }, 1500);
  };

  const handleTitleChange = (val: string) => {
    setDraftChapterTitle(val);
    if (!currentPage) return;
    setPages((prev) =>
      prev.map((p) => (p.id === currentPage.id ? { ...p, chapter_title: val } : p))
    );
    scheduleAutoSave(currentPage.id, val, draftMarkdown);
  };

  const handleMarkdownChange = (val: string) => {
    setDraftMarkdown(val);
    if (!currentPage) return;
    setPages((prev) =>
      prev.map((p) => (p.id === currentPage.id ? { ...p, content_markdown: val } : p))
    );
    scheduleAutoSave(currentPage.id, draftChapterTitle, val);
  };

  const switchPage = async (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= pages.length || targetIndex === currentIdx) return;
    await flushPendingSave();
    setFlipping(true);
    window.setTimeout(() => {
      setCurrentIdx(targetIndex);
      setFlipping(false);
    }, 110);
  };

  const handleAddPage = async () => {
    if (!book || addingPage) return;
    setAddingPage(true);
    try {
      await flushPendingSave();
      const nextNum =
        pages.length > 0 ? Math.max(...pages.map((p) => p.page_number)) + 1 : 1;
      const created = await service.q_createBookPage(
        userId,
        book.id,
        nextNum,
        `Bab ${nextNum}: Catatan Baru`
      );
      setPages((prev) => {
        const next = [...prev, created];
        setCurrentIdx(next.length - 1);
        return next;
      });
      setRightMode('edit');
      onBookDataChanged();
      onNotify('Halaman baru ditambahkan!');
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal menambah halaman.'),
        'error'
      );
    } finally {
      setAddingPage(false);
    }
  };

  const handleDeletePage = async (pageId: string, idx: number) => {
    if (pages.length <= 1) {
      onNotify('Minimal harus ada 1 halaman di dalam buku.', 'info');
      return;
    }
    if (pendingSaveRef.current?.pageId === pageId) {
      pendingSaveRef.current = null;
      if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    }
    try {
      await service.q_deleteBookPage(userId, pageId);
      const nextPages = pages.filter((p) => p.id !== pageId);
      setPages(nextPages);
      setCurrentIdx((prev) => Math.min(prev === idx ? Math.max(0, idx - 1) : prev > idx ? prev - 1 : prev, nextPages.length - 1));
      onBookDataChanged();
      onNotify('Halaman dihapus.');
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal menghapus halaman.'),
        'error'
      );
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !book) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const uploaded = await service.q_uploadBookAttachment(userId, book.id, file);
        setAttachments((prev) => [uploaded, ...prev]);
        onNotify(`Lampiran "${file.name}" berhasil diunggah ke private storage!`);
      }
      onBookDataChanged();
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal mengunggah file lampiran.'),
        'error'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (att: GrimoireAttachment) => {
    try {
      await service.q_deleteBookAttachment(userId, att);
      setAttachments((prev) => prev.filter((a) => a.id !== att.id));
      onBookDataChanged();
      onNotify(`Lampiran "${att.file_name}" dihapus.`);
    } catch (err: unknown) {
      onNotify(
        getErrorMessage(err, 'Gagal menghapus lampiran.'),
        'error'
      );
    }
  };

  const handleCloseModal = async () => {
    await flushPendingSave();
    onClose();
  };

  if (!isOpen || !book) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md">
      <div className="fixed inset-0" onClick={() => void handleCloseModal()} />

      <div className="relative z-10 w-full max-w-6xl h-[92vh] max-h-[820px] flex flex-col gap-2.5">
        {/* Top Pixel Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0F131C]/95 border border-amber-500/35">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-pixel text-[10px] sm:text-xs text-amber-300 truncate">
              BOOK &amp; QUILL GUI • {book.volume_label} — {book.title}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Realtime Auto-Save Pill */}
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border',
                saveStatus === 'saved' &&
                  'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
                saveStatus === 'saving' &&
                  'bg-amber-500/15 text-amber-300 border-amber-500/35',
                saveStatus === 'typing' &&
                  'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
                saveStatus === 'error' &&
                  'bg-rose-500/15 text-rose-300 border-rose-500/35'
              )}
            >
              {saveStatus === 'saving' ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3 h-3" />
              )}
              <span>
                {saveStatus === 'saved'
                  ? 'Auto-Saved'
                  : saveStatus === 'saving'
                  ? 'Saving...'
                  : saveStatus === 'typing'
                  ? 'Mengetik...'
                  : 'Error Save'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => void handleCloseModal()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-200 font-pixel text-[9px] transition-colors"
            >
              <X className="w-3 h-3" />
              <span>Tutup</span>
            </button>
          </div>
        </div>

        {/* Open Leather-Bound Two-Page Parchment Book */}
        <div className="quill-leather-frame flex-1 min-h-0 rounded-2xl p-3 sm:p-5 relative grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-0 overflow-hidden">
          {/* Center Spine Shadow (desktop) */}
          <div className="hidden lg:block pointer-events-none absolute top-4 bottom-4 left-[36%] w-5 -translate-x-1/2 bg-gradient-to-r from-black/35 via-black/65 to-black/30 z-20 rounded" />

          {/* LEFT PAGE (Chapters & Attachments) — 4.3/12 ~ col-span-4 on large */}
          <div className="lg:col-span-4 quill-parchment rounded-xl lg:rounded-r-none p-4 sm:p-5 flex flex-col justify-between border border-[#D4C3A1] shadow-[inset_-8px_0_18px_rgba(0,0,0,0.08)] min-h-0 overflow-hidden">
            {/* Left Page Header + Tab Switcher */}
            <div className="space-y-3 min-h-0 flex flex-col flex-1">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E3D3B3] border border-[#C8B287]">
                <button
                  type="button"
                  onClick={() => setLeftTab('pages')}
                  className={cn(
                    'py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all',
                    leftTab === 'pages'
                      ? 'bg-[#1B120C] text-[#F5EBD6] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  )}
                >
                  Halaman Catatan
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('attachments')}
                  className={cn(
                    'py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all',
                    leftTab === 'attachments'
                      ? 'bg-[#1B120C] text-[#F5EBD6] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  )}
                >
                  Lampiran ({attachments.length})
                </button>
              </div>

              {leftTab === 'pages' ? (
                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#D5C39F]">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#44403C]">
                      Daftar Halaman &amp; Bab
                    </span>
                    <button
                      type="button"
                      disabled={addingPage}
                      onClick={() => void handleAddPage()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5C371D] hover:bg-[#3F2411] disabled:opacity-50 text-[#F5EBD6] text-[10px] font-bold transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{addingPage ? 'Menambah...' : 'Halaman Baru'}</span>
                    </button>
                  </div>

                  {loadingBook ? (
                    <div className="py-8 text-center text-xs text-[#57534E]">
                      Memuat bab halaman...
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                      {pages.map((p, idx) => {
                        const active = idx === currentIdx;
                        return (
                          <div
                            key={p.id}
                            className={cn(
                              'group flex items-center justify-between gap-2 p-2 rounded-lg border transition-all',
                              active
                                ? 'bg-[#E4D1AA] border-[#9A7B2C] text-[#1C1917] font-bold shadow-sm'
                                : 'bg-[#EFE2C6]/60 border-[#DCCAA5] text-[#44403C] hover:bg-[#EAE0C8]'
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => void switchPage(idx)}
                              className="flex items-center gap-2 min-w-0 flex-1 text-left"
                            >
                              <span className="font-pixel text-[8px] px-1.5 py-0.5 rounded bg-[#1B120C] text-amber-200 shrink-0">
                                P.{idx + 1}
                              </span>
                              <span className="text-xs truncate">
                                {p.chapter_title}
                              </span>
                            </button>

                            {pages.length > 1 && (
                              <button
                                type="button"
                                onClick={() => void handleDeletePage(p.id, idx)}
                                className="p-1 text-[#78716C] hover:text-red-700 opacity-60 group-hover:opacity-100"
                                title="Hapus halaman"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 min-h-0 flex flex-col gap-2.5">
                  {/* Drag & Drop Uploader (.pdf / .docx) */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      void handleUploadFiles(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      'p-3.5 rounded-xl border-2 border-dashed cursor-pointer text-center transition-all',
                      dragOver
                        ? 'border-[#7C3AED] bg-[#E8D9B5]'
                        : 'border-[#B89D6C] bg-[#EFE2C6]/70 hover:bg-[#E7D6B0]'
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      multiple
                      className="hidden"
                      onChange={(e) => void handleUploadFiles(e.target.files)}
                    />
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#5C371D]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengunggah ke grimoire-files...</span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <UploadCloud className="w-5 h-5 mx-auto text-[#78350F]" />
                        <div className="text-xs font-bold text-[#1C1917]">
                          Upload PDF atau Word (.docx)
                        </div>
                        <div className="text-[10px] text-[#57534E]">
                          Drag &amp; drop atau klik untuk pilih file privat
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Attachments List */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {attachments.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#57534E]">
                        Belum ada lampiran PDF atau DOCX pada buku ini.
                      </div>
                    ) : (
                      attachments.map((att) => (
                        <div
                          key={att.id}
                          className="p-2.5 rounded-xl bg-[#EFE2C6] border border-[#CEB88E] flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="w-4 h-4 text-[#991B1B] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#1C1917] truncate">
                                  {att.file_name}
                                </div>
                                <div className="text-[10px] font-mono text-[#57534E]">
                                  {att.file_type.toUpperCase()} • {formatBytes(att.file_size_bytes)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteAttachment(att)}
                              className="p-1 text-[#78716C] hover:text-red-700"
                              title="Hapus lampiran"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenAttachmentViewer(att)}
                            className="w-full py-1.5 rounded-lg bg-[#1B120C] hover:bg-[#332217] text-amber-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Buka Viewer</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Metadata & Book Delete */}
            <div className="pt-3 mt-3 border-t border-[#D5C39F] flex items-center justify-between gap-2 text-[11px] text-[#57534E]">
              <span className="font-mono font-semibold truncate">
                {book.volume_label} • {attachments.length} Lampiran Aktif
              </span>

              {!confirmDeleteBook ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteBook(true)}
                  className="text-[10px] font-semibold text-red-800 hover:underline shrink-0"
                >
                  Hapus Buku
                </button>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      void onDeleteBook(book.id).then(onClose);
                    }}
                    className="px-2 py-0.5 rounded bg-red-700 text-white text-[10px] font-bold"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteBook(false)}
                    className="px-1.5 py-0.5 text-[10px] text-[#57534E]"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PAGE (Markdown Preview / Editor + Code Highlighting) — col-span-8 */}
          <div
            className={cn(
              'lg:col-span-8 quill-parchment quill-parchment-lines rounded-xl lg:rounded-l-none p-4 sm:p-6 flex flex-col justify-between border border-[#D4C3A1] shadow-[inset_8px_0_18px_rgba(0,0,0,0.08)] min-h-0 overflow-hidden',
              flipping && 'animate-quill-turn'
            )}
          >
            {/* Right Page Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#D5C39F]">
              <div className="font-pixel text-[10px] text-[#5C371D] bg-[#E8D7B2] px-2.5 py-1.5 rounded border border-[#C6AB77]">
                PAGE {currentIdx + 1} OF {Math.max(1, pages.length)}
              </div>

              <div className="flex items-center gap-1.5 bg-[#E3D3B3] p-1 rounded-xl border border-[#C8B287]">
                <button
                  type="button"
                  onClick={() => setRightMode('preview')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all',
                    rightMode === 'preview'
                      ? 'bg-[#1B120C] text-[#F5EBD6] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  )}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Markdown Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRightMode('edit')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all',
                    rightMode === 'edit'
                      ? 'bg-[#1B120C] text-[#F5EBD6] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  )}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Mode</span>
                </button>
              </div>
            </div>

            {/* Right Page Body (Preview or Edit) */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-2">
              {loadingBook ? (
                <div className="h-full flex items-center justify-center text-xs text-[#57534E]">
                  Membuka lembaran perkamen...
                </div>
              ) : rightMode === 'edit' ? (
                <div className="h-full flex flex-col gap-3">
                  <input
                    type="text"
                    spellCheck={false}
                    value={draftChapterTitle}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Judul Bab / Halaman..."
                    className="w-full bg-transparent border-b-2 border-dashed border-[#BFA676] pb-1.5 text-lg font-extrabold text-[#1C1917] caret-[#7C3AED] placeholder:text-[#8C7A60] focus:outline-none focus:border-[#7C3AED]"
                  />
                  <textarea
                    spellCheck={false}
                    value={draftMarkdown}
                    onChange={(e) => handleMarkdownChange(e.target.value)}
                    placeholder="Tulis catatan Markdown di sini... (mendukung # Heading, tabel, list, dan ```ts code block```)"
                    className="flex-1 w-full bg-transparent resize-none overflow-y-auto font-mono text-xs sm:text-sm leading-[28px] text-[#1C1917] caret-[#7C3AED] placeholder:text-[#8C7A60] focus:outline-none min-h-[260px]"
                  />
                </div>
              ) : (
                <div className="parchment-markdown pb-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#78350F] mb-1">
                    {draftChapterTitle}
                  </div>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || '');
                        const codeString = String(children).replace(/\n$/, '');
                        if (match) {
                          return (
                            <div className="my-3 rounded-xl overflow-hidden border border-[#262D3E] shadow-lg bg-[#0B0E14]">
                              <div className="px-3 py-1 bg-[#141926] border-b border-[#262D3E] text-[10px] font-mono uppercase text-cyan-300 flex items-center justify-between">
                                <span>{match[1]}</span>
                                <span className="text-slate-500">VS Code Dark+</span>
                              </div>
                              <SyntaxHighlighter
                                style={vscDarkPlus}
                                language={match[1]}
                                PreTag="div"
                                customStyle={{
                                  margin: 0,
                                  padding: '14px',
                                  background: '#0B0E14',
                                  fontSize: '12px',
                                }}
                              >
                                {codeString}
                              </SyntaxHighlighter>
                            </div>
                          );
                        }
                        return (
                          <code
                            className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-emerald-300 font-mono text-xs"
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {draftMarkdown || '*Halaman ini masih kosong. Klik **Edit Mode** untuk mulai menulis.*'}
                  </ReactMarkdown>
                </div>
              )}
            </div>

            {/* Right Page Footer Navigation */}
            <div className="pt-3 mt-3 border-t border-[#D5C39F] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => void switchPage(currentIdx - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B120C] hover:bg-[#342318] text-[#F5EBD6] font-pixel text-[9px] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>PREV</span>
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= pages.length - 1}
                  onClick={() => void switchPage(currentIdx + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B120C] hover:bg-[#342318] text-[#F5EBD6] font-pixel text-[9px] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  <span>NEXT</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCloseModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Selesai &amp; Simpan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
