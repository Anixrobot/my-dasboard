import React, { useEffect, useState } from 'react';
import mammoth from 'mammoth';
import { X, Download, FileText, Loader2, AlertCircle } from 'lucide-react';
import { q_getAttachmentSignedUrl } from '../../services/grimoireService';
import { formatBytes, getErrorMessage } from '../../lib/utils';
import type { GrimoireAttachment } from '../../types/study';

interface DocumentViewerModalProps {
  attachment: GrimoireAttachment | null;
  getSignedUrl?: (storagePath: string, expiresInSeconds?: number) => Promise<string>;
  onClose: () => void;
}

export default function DocumentViewerModal({
  attachment,
  getSignedUrl = q_getAttachmentSignedUrl,
  onClose,
}: DocumentViewerModalProps) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!attachment) {
      setSignedUrl(null);
      setDocxHtml(null);
      setErrorMsg(null);
      return;
    }

    let cancelled = false;

    const loadDocument = async () => {
      setLoading(true);
      setErrorMsg(null);
      setDocxHtml(null);

      try {
        const url = await getSignedUrl(attachment.storage_path, 3600);
        if (cancelled) return;
        setSignedUrl(url);

        if (attachment.file_type === 'docx') {
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`Gagal mengunduh file Word (${response.status})`);
          }
          const arrayBuffer = await response.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          if (!cancelled) {
            setDocxHtml(result.value || '<p>Dokumen kosong.</p>');
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setErrorMsg(
            getErrorMessage(err, 'Gagal memuat dokumen dari private storage.')
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadDocument();

    return () => {
      cancelled = true;
    };
  }, [attachment]);

  useEffect(() => {
    if (!attachment) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [attachment, onClose]);

  if (!attachment) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-5xl h-[90vh] obsidian-card overflow-hidden flex flex-col border border-[#262D3E]">
        {/* Toolbar */}
        <div className="px-5 py-3.5 bg-[#0B0E16] border-b border-[#1E2536] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-300 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white truncate">
                  {attachment.file_name}
                </h3>
                <span className="px-2 py-0.5 rounded bg-violet-500/15 border border-violet-500/35 text-[10px] font-mono font-bold uppercase text-violet-300 shrink-0">
                  .{attachment.file_type}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                {formatBytes(attachment.file_size_bytes)} • Private Bucket Signed Access (1 Jam)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {signedUrl && (
              <a
                href={signedUrl}
                download={attachment.file_name}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041410] text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .{attachment.file_type}</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-[#141926] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-[#262D3E] transition-colors"
              aria-label="Close document viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="flex-1 bg-[#07090E] overflow-hidden flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-300">
              <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
              <span className="text-xs font-mono">
                Memuat {attachment.file_type.toUpperCase()} dari Private Storage...
              </span>
            </div>
          ) : errorMsg ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <AlertCircle className="w-8 h-8 text-rose-400" />
              <p className="text-sm font-semibold text-rose-300">{errorMsg}</p>
            </div>
          ) : attachment.file_type === 'pdf' && signedUrl ? (
            <iframe
              src={signedUrl}
              title={attachment.file_name}
              className="w-full h-full border-0 bg-white"
            />
          ) : attachment.file_type === 'docx' && docxHtml !== null ? (
            <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#0B0E16]">
              <article
                className="max-w-3xl mx-auto bg-white text-slate-900 rounded-2xl p-8 sm:p-10 shadow-2xl leading-relaxed docx-content"
                dangerouslySetInnerHTML={{ __html: docxHtml }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
