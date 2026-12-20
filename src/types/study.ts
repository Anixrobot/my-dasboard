export type WorkspaceId = 'main' | 'study' | 'economy' | 'coding' | 'ai-agent';

export type AccentTheme = 'emerald' | 'violet' | 'cyan' | 'indigo' | 'gold';

export type BookCoverTheme = 'emerald' | 'indigo' | 'crimson' | 'teal' | 'bronze';

export type WebModuleAccent = 'emerald' | 'violet' | 'cyan';

export type TaskSource = 'auto' | 'manual';

export type AttachmentFileType = 'pdf' | 'docx';

export type WebModuleSourceType = 'raw_html' | 'embed_url';

export interface StudyCourseSchedule {
  id: string;
  user_id: string;
  course_name: string;
  course_code: string | null;
  day_of_week: number; // 0 = Minggu .. 6 = Sabtu
  start_time: string; // 'HH:MM'
  end_time: string | null; // 'HH:MM'
  room: string | null;
  accent_color: AccentTheme;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpsertCourseScheduleInput {
  id?: string;
  course_name: string;
  course_code?: string | null;
  day_of_week: number;
  start_time: string;
  end_time?: string | null;
  room?: string | null;
  accent_color?: AccentTheme;
  is_active?: boolean;
}

export interface StudyDailyTask {
  id: string;
  user_id: string;
  task_date: string; // YYYY-MM-DD
  schedule_id: string | null;
  title: string;
  course_name: string | null;
  time_slot: string | null;
  source: TaskSource;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarDayDots {
  hasAuto: boolean;
  hasManual: boolean;
  allDone: boolean;
  total: number;
  done: number;
}

export type MonthCalendarDotsMap = Record<string, CalendarDayDots>;

export interface StudyWeeklyGoal {
  id: string;
  user_id: string;
  week_start: string; // YYYY-MM-DD (ISO Monday)
  title: string;
  course_name: string | null;
  due_date: string | null; // YYYY-MM-DD
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpsertWeeklyGoalInput {
  id?: string;
  week_start: string;
  title: string;
  course_name?: string | null;
  due_date?: string | null;
  is_completed?: boolean;
}

export interface WeeklyProgressSummary {
  weekStart: string;
  weekEnd: string;
  dailyTotal: number;
  dailyDone: number;
  goalsTotal: number;
  goalsDone: number;
  totalTasks: number;
  completedTasks: number;
  percentage: number;
  previousWeekPercentage: number;
  deltaPercentage: number;
  goals: StudyWeeklyGoal[];
}

export interface StudySession {
  id: string;
  user_id: string;
  subject: string;
  duration_minutes: number;
  session_date: string; // YYYY-MM-DD
  started_at: string;
  ended_at: string;
  notes: string | null;
  created_at: string;
}

export interface StudyKpiSummary {
  totalHours: number;
  monthlySessionsCount: number;
  streakDays: number;
  sparkline: {
    date: string;
    label: string;
    minutes: number;
  }[];
}

export interface HeatmapCell {
  date: string;
  label: string;
  minutes: number;
  tasksCompleted: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface SubjectHoursPoint {
  subject: string;
  shortName: string;
  hours: number;
  minutes: number;
  color: string;
}

export interface TargetTrendPoint {
  date: string;
  label: string;
  planned: number;
  completed: number;
}

export interface GrimoireBook {
  id: string;
  user_id: string;
  volume_label: string;
  title: string;
  topic_subtitle: string | null;
  cover_theme: BookCoverTheme;
  last_opened_at: string | null;
  created_at: string;
  updated_at: string;
  page_count?: number;
  attachment_count?: number;
}

export interface CreateGrimoireBookInput {
  volume_label: string;
  title: string;
  topic_subtitle?: string | null;
  cover_theme: BookCoverTheme;
  initial_chapter_title?: string;
  initial_markdown?: string;
}

export interface GrimoirePage {
  id: string;
  user_id: string;
  book_id: string;
  page_number: number;
  chapter_title: string;
  content_markdown: string;
  created_at: string;
  updated_at: string;
}

export interface GrimoireAttachment {
  id: string;
  user_id: string;
  book_id: string;
  file_name: string;
  file_type: AttachmentFileType;
  file_size_bytes: number;
  storage_path: string;
  created_at: string;
}

export interface StudyWebModule {
  id: string;
  user_id: string;
  course_name: string;
  collection_title: string;
  description: string | null;
  meeting_number: number;
  meeting_title: string;
  source_type: WebModuleSourceType;
  raw_html: string | null;
  embed_url: string | null;
  accent_color: WebModuleAccent;
  created_at: string;
  updated_at: string;
}

export interface UpsertWebModuleInput {
  id?: string;
  course_name: string;
  collection_title: string;
  description?: string | null;
  meeting_number: number;
  meeting_title: string;
  source_type: WebModuleSourceType;
  raw_html?: string | null;
  embed_url?: string | null;
  accent_color: WebModuleAccent;
}

export interface WebModuleCollectionGroup {
  collection_title: string;
  course_name: string;
  description: string | null;
  accent_color: WebModuleAccent;
  modules: StudyWebModule[];
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
