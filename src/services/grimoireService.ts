import { supabase } from '../lib/supabase';
import type {
  AttachmentFileType,
  CreateGrimoireBookInput,
  GrimoireAttachment,
  GrimoireBook,
  GrimoirePage,
} from '../types/study';

export interface GrimoireTableConfig {
  booksTable: string;
  pagesTable: string;
  attachmentsTable: string;
  bucketName: string;
}

export function createGrimoireService(tables: GrimoireTableConfig) {
  const { booksTable, pagesTable, attachmentsTable, bucketName } = tables;

  async function q_listGrimoireBooks(userId: string): Promise<GrimoireBook[]> {
    const [booksRes, pagesRes, attachmentsRes] = await Promise.all([
      supabase
        .from(booksTable)
        .select('*')
        .eq('user_id', userId)
        .order('last_opened_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
      supabase.from(pagesTable).select('id, book_id').eq('user_id', userId),
      supabase
        .from(attachmentsTable)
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

  async function q_createGrimoireBook(
    userId: string,
    input: CreateGrimoireBookInput
  ): Promise<GrimoireBook> {
    const nowIso = new Date().toISOString();
    const { data: book, error: bookErr } = await supabase
      .from(booksTable)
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
      `# ${input.title.trim()}\n\nTulis catatan, rencana proyek, ide, atau dokumentasi penting di sini.\n\n\`\`\`ts\n// Blok kode di dalam Grimoire\nconsole.log("AEUX OS — Grimoire Ready");\n\`\`\`\n`;

    const { error: pageErr } = await supabase.from(pagesTable).insert({
      user_id: userId,
      book_id: book.id,
      page_number: 1,
      chapter_title:
        input.initial_chapter_title?.trim() || 'Bab 1: Catatan Utama',
      content_markdown: defaultMarkdown,
    });

    if (pageErr) throw pageErr;

    return {
      ...(book as GrimoireBook),
      page_count: 1,
      attachment_count: 0,
    };
  }

  async function q_touchBookLastOpened(
    userId: string,
    bookId: string
  ): Promise<void> {
    const { error } = await supabase
      .from(booksTable)
      .update({ last_opened_at: new Date().toISOString() })
      .eq('id', bookId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function q_deleteGrimoireBook(
    userId: string,
    bookId: string
  ): Promise<void> {
    const { data: attachments } = await supabase
      .from(attachmentsTable)
      .select('storage_path')
      .eq('book_id', bookId)
      .eq('user_id', userId);

    const paths = (attachments ?? []).map((a) => a.storage_path).filter(Boolean);
    if (paths.length > 0) {
      await supabase.storage.from(bucketName).remove(paths);
    }

    const { error } = await supabase
      .from(booksTable)
      .delete()
      .eq('id', bookId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async function q_listBookPages(
    userId: string,
    bookId: string
  ): Promise<GrimoirePage[]> {
    const { data, error } = await supabase
      .from(pagesTable)
      .select('*')
      .eq('user_id', userId)
      .eq('book_id', bookId)
      .order('page_number', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data ?? []) as GrimoirePage[];
  }

  async function q_createBookPage(
    userId: string,
    bookId: string,
    pageNumber: number,
    chapterTitle?: string
  ): Promise<GrimoirePage> {
    const { data, error } = await supabase
      .from(pagesTable)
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

  async function q_autoSaveBookPage(
    userId: string,
    pageId: string,
    updates: {
      chapter_title?: string;
      content_markdown?: string;
    }
  ): Promise<GrimoirePage> {
    const { data, error } = await supabase
      .from(pagesTable)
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

  async function q_deleteBookPage(
    userId: string,
    pageId: string
  ): Promise<void> {
    const { error } = await supabase
      .from(pagesTable)
      .delete()
      .eq('id', pageId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  async function q_listBookAttachments(
    userId: string,
    bookId: string
  ): Promise<GrimoireAttachment[]> {
    const { data, error } = await supabase
      .from(attachmentsTable)
      .select('*')
      .eq('user_id', userId)
      .eq('book_id', bookId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as GrimoireAttachment[];
  }

  async function q_uploadBookAttachment(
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
      .from(bucketName)
      .upload(storagePath, file, {
        upsert: false,
        contentType: file.type || undefined,
      });

    if (uploadError) throw uploadError;

    const { data, error: dbError } = await supabase
      .from(attachmentsTable)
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
      await supabase.storage.from(bucketName).remove([storagePath]);
      throw dbError;
    }

    return data as GrimoireAttachment;
  }

  async function q_getAttachmentSignedUrl(
    storagePath: string,
    expiresInSeconds = 3600
  ): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(storagePath, expiresInSeconds);

    if (error || !data?.signedUrl) {
      throw error || new Error('Gagal membuat Signed URL untuk dokumen.');
    }
    return data.signedUrl;
  }

  async function q_deleteBookAttachment(
    userId: string,
    attachment: GrimoireAttachment
  ): Promise<void> {
    const { error: storageError } = await supabase.storage
      .from(bucketName)
      .remove([attachment.storage_path]);

    if (storageError) throw storageError;

    const { error: dbError } = await supabase
      .from(attachmentsTable)
      .delete()
      .eq('id', attachment.id)
      .eq('user_id', userId);

    if (dbError) throw dbError;
  }

  return {
    q_listGrimoireBooks,
    q_createGrimoireBook,
    q_touchBookLastOpened,
    q_deleteGrimoireBook,
    q_listBookPages,
    q_createBookPage,
    q_autoSaveBookPage,
    q_deleteBookPage,
    q_listBookAttachments,
    q_uploadBookAttachment,
    q_getAttachmentSignedUrl,
    q_deleteBookAttachment,
  };
}

export type GrimoireService = ReturnType<typeof createGrimoireService>;

export const studyGrimoireService = createGrimoireService({
  booksTable: 'grimoire_books',
  pagesTable: 'grimoire_pages',
  attachmentsTable: 'grimoire_attachments',
  bucketName: 'grimoire-files',
});

export const mainGrimoireService = createGrimoireService({
  booksTable: 'main_grimoire_books',
  pagesTable: 'main_grimoire_pages',
  attachmentsTable: 'main_grimoire_attachments',
  bucketName: 'main-grimoire-files',
});

export const {
  q_listGrimoireBooks,
  q_createGrimoireBook,
  q_touchBookLastOpened,
  q_deleteGrimoireBook,
  q_listBookPages,
  q_createBookPage,
  q_autoSaveBookPage,
  q_deleteBookPage,
  q_listBookAttachments,
  q_uploadBookAttachment,
  q_getAttachmentSignedUrl,
  q_deleteBookAttachment,
} = studyGrimoireService;
