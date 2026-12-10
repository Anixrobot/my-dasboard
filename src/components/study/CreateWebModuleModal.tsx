import React, { useState, useEffect, useRef } from 'react';
import { X, Code, Globe, Upload, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import type {
  StudyWebModule,
  UpsertWebModuleInput,
  WebModuleAccent,
  WebModuleSourceType,
} from '../../types/study';

interface CreateWebModuleModalProps {
  isOpen: boolean;
  editingModule: StudyWebModule | null;
  onClose: () => void;
  onSaveModule: (input: UpsertWebModuleInput) => Promise<void>;
  onDeleteModule?: (moduleId: string) => Promise<void>;
}

export default function CreateWebModuleModal({
  isOpen,
  editingModule,
  onClose,
  onSaveModule,
  onDeleteModule,
}: CreateWebModuleModalProps) {
  const [courseName, setCourseName] = useState('Algoritma');
  const [collectionTitle, setCollectionTitle] = useState('Algoritma — Pertemuan 1 s/d 7');
  const [description, setDescription] = useState('');
  const [meetingNumber, setMeetingNumber] = useState(1);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [accentColor, setAccentColor] = useState<WebModuleAccent>('cyan');
  const [sourceType, setSourceType] = useState<WebModuleSourceType>('raw_html');
  const [rawHtml, setRawHtml] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const htmlFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingModule) {
      setCourseName(editingModule.course_name);
      setCollectionTitle(editingModule.collection_title);
      setDescription(editingModule.description || '');
      setMeetingNumber(editingModule.meeting_number);
      setMeetingTitle(editingModule.meeting_title);
      setAccentColor(editingModule.accent_color);
      setSourceType(editingModule.source_type);
      setRawHtml(editingModule.raw_html || '');
      setEmbedUrl(editingModule.embed_url || '');
    } else {
      setCourseName('Algoritma');
      setCollectionTitle('Algoritma — Pertemuan 1 s/d 7');
      setDescription('');
      setMeetingNumber(1);
      setMeetingTitle('');
      setAccentColor('cyan');
      setSourceType('raw_html');
      setRawHtml('');
      setEmbedUrl('');
    }
  }, [isOpen, editingModule]);

  if (!isOpen) return null;

  const handleImportHtmlFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawHtml(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim() || !collectionTitle.trim() || !meetingTitle.trim() || saving) {
      return;
    }
    setSaving(true);
    try {
      await onSaveModule({
        id: editingModule?.id,
        course_name: courseName.trim(),
        collection_title: collectionTitle.trim(),
        description: description.trim() || null,
        meeting_number: meetingNumber,
        meeting_title: meetingTitle.trim(),
        source_type: sourceType,
        raw_html: sourceType === 'raw_html' ? rawHtml : null,
        embed_url: sourceType === 'embed_url' ? embedUrl.trim() : null,
        accent_color: accentColor,
      });
      onClose();
    } catch {
      // Error surfaced via toast; keep modal open
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl obsidian-card p-6 border border-[#262D3E] max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2536]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-300">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {editingModule ? 'Edit Web Modul Hybrid' : 'Tambah Web Modul Hybrid'}
              </h3>
              <p className="text-xs text-slate-400">
                Paste HTML standalone Gemini atau sematkan URL GitHub Pages / Vercel.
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

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="Algoritma"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Judul Koleksi (Pengelompokan) *
              </label>
              <input
                type="text"
                required
                value={collectionTitle}
                onChange={(e) => setCollectionTitle(e.target.value)}
                placeholder="Algoritma — Pertemuan 1 s/d 7"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Pertemuan Ke- *
              </label>
              <input
                type="number"
                min={1}
                max={32}
                required
                value={meetingNumber}
                onChange={(e) => setMeetingNumber(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Judul Pertemuan *
              </label>
              <input
                type="text"
                required
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="Contoh: Pertemuan 3 — Dynamic Programming"
                className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Deskripsi Singkat Koleksi
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan topik & simulasi interaktif di modul ini..."
              className="w-full px-3 py-2 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Card Accent & Source Type Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Source Type Toggle
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0B0E16] border border-[#1E2536]">
                <button
                  type="button"
                  onClick={() => setSourceType('raw_html')}
                  className={cn(
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
                    sourceType === 'raw_html'
                      ? 'bg-emerald-500 text-[#041410]'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>RAW HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType('embed_url')}
                  className={cn(
                    'py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
                    sourceType === 'embed_url'
                      ? 'bg-violet-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>EMBED URL</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Aksen Kartu
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['cyan', 'violet', 'emerald'] as WebModuleAccent[]).map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => setAccentColor(acc)}
                    className={cn(
                      'py-2 rounded-xl border text-xs font-semibold capitalize transition-all',
                      accentColor === acc
                        ? 'bg-[#141926] border-cyan-400 text-white'
                        : 'bg-[#0B0E16] border-[#1E2536] text-slate-400'
                    )}
                  >
                    {acc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {sourceType === 'raw_html' ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold uppercase text-slate-400">
                  Paste Standalone HTML/CSS/JS (Gemini Output) *
                </label>
                <div>
                  <input
                    ref={htmlFileRef}
                    type="file"
                    accept=".html,.htm,text/html"
                    className="hidden"
                    onChange={handleImportHtmlFile}
                  />
                  <button
                    type="button"
                    onClick={() => htmlFileRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141926] hover:bg-[#1E2536] border border-[#262D3E] text-[10px] font-semibold text-cyan-300"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Import .html file</span>
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                required
                value={rawHtml}
                onChange={(e) => setRawHtml(e.target.value)}
                placeholder="<!DOCTYPE html><html>...</html>"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono text-emerald-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Deployed URL (GitHub Pages / Vercel / Cloudflare Pages) *
              </label>
              <input
                type="url"
                required
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                placeholder="https://username.github.io/algoritma-p1/"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-xs font-mono text-violet-200 focus:outline-none focus:border-violet-400"
              />
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-2 border-t border-[#1E2536]">
            <div>
              {editingModule && onDeleteModule && (
                <button
                  type="button"
                  onClick={() => {
                    void onDeleteModule(editingModule.id).then(onClose);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Modul</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#041410] text-xs font-extrabold shadow-glow-cyan transition-all disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : editingModule ? 'Simpan Perubahan' : '+ Simpan Web Modul'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
