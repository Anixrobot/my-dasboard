import { supabase } from '../lib/supabase';
import type {
  AttachmentFileType,
  CreateGrimoireBookInput,
  GrimoireAttachment,
  GrimoireBook,
  GrimoirePage,
} from '../types/study';

const GRIMOIRE_BUCKET = 'grimoire-files';

/**
 * q_listGrimoireBooks — Fetches bookshelf items with page & attachment counts
 */
export async function q_listGrimoireBooks(userId: string): Promise<GrimoireBook[]> {
  const [booksRes, pagesRes, attachmentsRes] = await Promise.all([
    supabase
      .from('grimoire_books')
      .select('*')
      .eq('user_id', userId)
      .order('last_opened_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('grimoire_pages')
      .select('id, book_id')
      .eq('user_id', userId),
    supabase
      .from('grimoire_attachments')
      .select('id, book_id')
      .eq('user_id', userId),
  ]);

  if (booksRes.error) throw booksRes.error;
  if (pagesRes.error) throw pagesRes.error;
  if (attachmentsRes.error) throw attachmentsRes.error;

  const pageCounts: Record<string, number> = {};
  for (const p of pagesRes.data ?? []) {
    pageCounts[p.book_id] = (pageCounts[p.book_id] || 0) + 1;
  }

  const attachmentCounts: Record<string, number> = {};
  for (const a of attachmentsRes.data ?? []) {
    attachmentCounts[a.book_id] = (attachmentCounts[a.book_id] || 0) + 1;
  }

  return ((booksRes.data ?? []) as GrimoireBook[]).map((book) => ({
    ...book,
    page_count: pageCounts[book.id] || 0,
    attachment_count: attachmentCounts[book.id] || 0,
  }));
}

/**
 * q_createGrimoireBook — Creates a new Grimoire book + Page 1
 */
export async function q_createGrimoireBook(
  userId: string,
  input: CreateGrimoireBookInput
): Promise<GrimoireBook> {
  const nowIso = new Date().toISOString();
  const { data: book, error: bookErr } = await supabase
    .from('grimoire_books')
    .insert({
      user_id: userId,
      volume_label: input.volume_label.trim() || 'VOL. I',
      title: input.title.trim(),
      topic_subtitle: input.topic_subtitle?.trim() || null,
      cover_theme: input.cover_theme || 'emerald',
      last_opened_at: nowIso,
    })
    .select()
    .single();

  if (bookErr) throw bookErr;

  const defaultMarkdown =
    input.initial_markdown?.trim() ||
    `# ${input.title.trim()}\n\nTulis rangkuman materi kuliah, catatan algoritma, atau snippet kode di sini.\n\n\`\`\`ts\n// Contoh blok kode di dalam Grimoire\nconsole.log("AEUX OS — Grimoire Ready");\n\`\`\`\n`;

  const { error: pageErr } = await supabase.from('grimoire_pages').insert({
    user_id: userId,
    book_id: book.id,
    page_number: 1,
    chapter_title: input.initial_chapter_title?.trim() || 'Bab 1: Pengantar Materi',
    content_markdown: defaultMarkdown,
  });

  if (pageErr) throw pageErr;

  return {
    ...(book as GrimoireBook),
    page_count: 1,
    attachment_count: 0,
  };
}

export async function q_touchBookLastOpened(
  userId: string,
  bookId: string
): Promise<void> {
  const { error } = await supabase
    .from('grimoire_books')
    .update({ last_opened_at: new Date().toISOString() })
    .eq('id', bookId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function q_deleteGrimoireBook(
  userId: string,
  bookId: string
): Promise<void> {
  // Clean up any storage attachments before cascading DB delete
  const { data: attachments } = await supabase
    .from('grimoire_attachments')
    .select('storage_path')
    .eq('book_id', bookId)
    .eq('user_id', userId);

  const paths = (attachments ?? []).map((a) => a.storage_path).filter(Boolean);
  if (paths.length > 0) {
    await supabase.storage.from(GRIMOIRE_BUCKET).remove(paths);
  }

  const { error } = await supabase
    .from('grimoire_books')
    .delete()
    .eq('id', bookId)
    .eq('user_id', userId);

  if (error) throw error;
}

/**
 * q_listBookPages — Fetches ordered Markdown pages for a Grimoire book
 */
export async function q_listBookPages(
  userId: string,
  bookId: string
): Promise<GrimoirePage[]> {
  const { data, error } = await supabase
    .from('grimoire_pages')
    .select('*')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .order('page_number', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as GrimoirePage[];
}

export async function q_createBookPage(
  userId: string,
  bookId: string,
  pageNumber: number,
  chapterTitle?: string
): Promise<GrimoirePage> {
  const { data, error } = await supabase
    .from('grimoire_pages')
    .insert({
      user_id: userId,
      book_id: bookId,
      page_number: pageNumber,
      chapter_title: chapterTitle?.trim() || `Halaman ${pageNumber}`,
      content_markdown: `# Halaman ${pageNumber}\n\nMulai menulis catatan di sini...\n`,
    })
    .select()
    .single();

  if (error) throw error;
  return data as GrimoirePage;
}

/**
 * q_autoSaveBookPage — Debounced Markdown & chapter title auto-save
 */
export async function q_autoSaveBookPage(
  userId: string,
  pageId: string,
  updates: {
    chapter_title?: string;
    content_markdown?: string;
  }
): Promise<GrimoirePage> {
  const { data, error } = await supabase
    .from('grimoire_pages')
    .update({
      ...(updates.chapter_title !== undefined
        ? { chapter_title: updates.chapter_title }
        : {}),
      ...(updates.content_markdown !== undefined
        ? { content_markdown: updates.content_markdown }
        : {}),
    })
    .eq('id', pageId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data as GrimoirePage;
}

export async function q_deleteBookPage(
  userId: string,
  pageId: string
): Promise<void> {
  const { error } = await supabase
    .from('grimoire_pages')
    .delete()
    .eq('id', pageId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function q_listBookAttachments(
  userId: string,
  bookId: string
): Promise<GrimoireAttachment[]> {
  const { data, error } = await supabase
    .from('grimoire_attachments')
    .select('*')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as GrimoireAttachment[];
}

/**
 * q_uploadBookAttachment — Uploads .pdf / .docx to private bucket
 * `grimoire-files/${userId}/${bookId}/${timestamp}_${name}` and records metadata.
 */
export async function q_uploadBookAttachment(
  userId: string,
  bookId: string,
  file: File
): Promise<GrimoireAttachment> {
  const lower = file.name.toLowerCase();
  let fileType: AttachmentFileType;
  if (lower.endsWith('.pdf')) {
    fileType = 'pdf';
  } else if (lower.endsWith('.docx')) {
    fileType = 'docx';
  } else {
    throw new Error('Hanya file .pdf dan .docx yang didukung.');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${userId}/${bookId}/${Date.now()}_${sanitizedName}`;

  const { error: uploadError } = await supabase.storage
    .from(GRIMOIRE_BUCKET)
    .upload(storagePath, file, {
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) throw uploadError;

  const { data, error: dbError } = await supabase
    .from('grimoire_attachments')
    .insert({
      user_id: userId,
      book_id: bookId,
      file_name: file.name,
      file_type: fileType,
      file_size_bytes: file.size,
      storage_path: storagePath,
    })
    .select()
    .single();

  if (dbError) {
    // Rollback orphaned storage object if metadata insert fails
    await supabase.storage.from(GRIMOIRE_BUCKET).remove([storagePath]);
    throw dbError;
  }

  return data as GrimoireAttachment;
}

/**
 * q_getAttachmentSignedUrl — Generates 1-hour (3600s) signed URL for private bucket access
 */
export async function q_getAttachmentSignedUrl(
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(GRIMOIRE_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw error || new Error('Gagal membuat Signed URL untuk dokumen.');
  }
  return data.signedUrl;
}

/**
 * q_deleteBookAttachment — Cleans up both Storage object and DB metadata row
 */
export async function q_deleteBookAttachment(
  userId: string,
  attachment: GrimoireAttachment
): Promise<void> {
  const { error: storageError } = await supabase.storage
    .from(GRIMOIRE_BUCKET)
    .remove([attachment.storage_path]);

  if (storageError) throw storageError;

  const { error: dbError } = await supabase
    .from('grimoire_attachments')
    .delete()
    .eq('id', attachment.id)
    .eq('user_id', userId);

  if (dbError) throw dbError;
}
