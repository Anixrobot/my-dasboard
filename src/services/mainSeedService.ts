import { supabase } from '../lib/supabase';
import { formatLocalDateISO, getWeekStartISO } from '../lib/utils';

/**
 * One-click starter data seeder exclusively for Main Workspace (main_* tables).
 */
export async function seedSampleMainData(userId: string): Promise<void> {
  const now = new Date();
  const todayStr = formatLocalDateISO(now);
  const weekStartStr = getWeekStartISO(now);

  // 1. Recurring Main Routines
  const { error: schedErr } = await supabase.from('main_schedules').insert([
    {
      user_id: userId,
      course_name: 'Deep Work & Prioritas Harian',
      course_code: 'FOCUS',
      day_of_week: now.getDay(),
      start_time: '09:00',
      end_time: '11:00',
      room: 'Workspace Utama',
      accent_color: 'emerald',
      is_active: true,
    },
    {
      user_id: userId,
      course_name: 'Weekly Review & Planning',
      course_code: 'PLAN',
      day_of_week: (now.getDay() + 2) % 7,
      start_time: '19:00',
      end_time: '20:00',
      room: 'Personal Desk',
      accent_color: 'violet',
      is_active: true,
    },
  ]);
  if (schedErr) throw schedErr;

  // 2. Manual Daily Targets (for Calendar & Target Trend)
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const twoDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);

  const { error: dailyErr } = await supabase.from('main_daily_tasks').insert([
    {
      user_id: userId,
      task_date: todayStr,
      schedule_id: null,
      title: 'Rapikan Checklist Target Mingguan & Roadmap',
      course_name: 'Main Workspace',
      time_slot: '14:00 - 15:00',
      source: 'manual',
      is_completed: false,
    },
    {
      user_id: userId,
      task_date: formatLocalDateISO(yesterday),
      schedule_id: null,
      title: 'Evaluasi Progress Harian & Catatan Grimoire',
      course_name: 'Main Workspace',
      time_slot: '20:00',
      source: 'manual',
      is_completed: true,
      completed_at: yesterday.toISOString(),
    },
    {
      user_id: userId,
      task_date: formatLocalDateISO(twoDaysAgo),
      schedule_id: null,
      title: 'Susun Draft Ide & Referensi Dokumen',
      course_name: 'Main Workspace',
      time_slot: '16:30',
      source: 'manual',
      is_completed: true,
      completed_at: twoDaysAgo.toISOString(),
    },
  ]);
  if (dailyErr) throw dailyErr;

  // 3. Weekly Targets
  const dueDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  const { error: goalErr } = await supabase.from('main_weekly_goals').insert([
    {
      user_id: userId,
      week_start: weekStartStr,
      title: 'Tuntaskan Target Prioritas Utama Minggu Ini',
      course_name: 'Main',
      due_date: formatLocalDateISO(dueDate),
      is_completed: true,
      completed_at: now.toISOString(),
    },
    {
      user_id: userId,
      week_start: weekStartStr,
      title: 'Update Catatan & Lampiran Grimoire Utama',
      course_name: 'Main',
      due_date: formatLocalDateISO(dueDate),
      is_completed: false,
    },
  ]);
  if (goalErr) throw goalErr;

  // 4. Main Grimoire Books & Notes Pages
  const booksSpec = [
    {
      volume_label: 'VOL. I',
      title: 'Master Blueprint & Daily Notes',
      topic_subtitle: 'Prioritas Utama, Ide & Action Plan',
      cover_theme: 'emerald',
      chapters: [
        {
          page_number: 1,
          chapter_title: 'Peta Prioritas & Fokus Utama',
          content_markdown:
            '# Master Blueprint & Daily Notes\n\n> Ruang catatan utama untuk merangkum target harian, ide strategis, dan progress mingguan.\n\n## Prinsip Eksekusi\n- Selesaikan 1–3 prioritas penting terlebih dahulu\n- Tulis ringkasan keputusan di Grimoire sebelum berganti konteks\n- Review **Target Trend** tiap akhir minggu\n',
        },
        {
          page_number: 2,
          chapter_title: 'Log Ide & Catatan Cepat',
          content_markdown:
            '# Log Ide & Catatan Cepat\n\n| Area | Status | Catatan |\n| :--- | :--- | :--- |\n| Main Hub | Aktif | Kalender + Target + Grimoire |\n| Next Step | Planned | Tambah catatan & lampiran PDF |\n',
        },
      ],
    },
    {
      volume_label: 'VOL. II',
      title: 'Arsip Referensi & Proyek',
      topic_subtitle: 'Dokumentasi Teknis, Draft & Checklist',
      cover_theme: 'indigo',
      chapters: [
        {
          page_number: 1,
          chapter_title: 'Checklist Dokumen & Riset',
          content_markdown:
            '# Arsip Referensi & Proyek\n\nGunakan tab **Lampiran (PDF / Word)** di halaman kiri untuk mengunggah file PDF/DOCX dan membukanya langsung dari Book & Quill.\n',
        },
      ],
    },
  ];

  for (const spec of booksSpec) {
    const { data: insertedBook, error: bookErr } = await supabase
      .from('main_grimoire_books')
      .insert({
        user_id: userId,
        volume_label: spec.volume_label,
        title: spec.title,
        topic_subtitle: spec.topic_subtitle,
        cover_theme: spec.cover_theme,
        last_opened_at: now.toISOString(),
      })
      .select()
      .single();
    if (bookErr) throw bookErr;

    if (insertedBook) {
      const { error: pagesErr } = await supabase
        .from('main_grimoire_pages')
        .insert(
          spec.chapters.map((ch) => ({
            user_id: userId,
            book_id: insertedBook.id,
            page_number: ch.page_number,
            chapter_title: ch.chapter_title,
            content_markdown: ch.content_markdown,
          }))
        );
      if (pagesErr) throw pagesErr;
    }
  }
}
