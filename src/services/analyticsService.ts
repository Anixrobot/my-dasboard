import { supabase } from '../lib/supabase';
import { formatLocalDateISO } from '../lib/utils';
import type {
  HeatmapCell,
  StudyKpiSummary,
  StudySession,
  SubjectHoursPoint,
  TargetTrendPoint,
} from '../types/study';

const SUBJECT_PALETTE = [
  '#06B6D4', // Electric Cyan
  '#A78BFA', // Electric Violet
  '#10B981', // Emerald Mint
  '#818CF8', // Soft Indigo
  '#F59E0B', // Warm Gold
  '#EC4899', // Rose Neon
];

/**
 * q_logFocusSession — Inserts completed Pomodoro session into study_sessions
 */
export async function q_logFocusSession(
  userId: string,
  input: {
    subject: string;
    duration_minutes: number;
    started_at: string;
    ended_at: string;
    notes?: string | null;
  }
): Promise<StudySession> {
  const sessionDate = formatLocalDateISO(new Date(input.ended_at));
  const { data, error } = await supabase
    .from('study_sessions')
    .insert({
      user_id: userId,
      subject: input.subject.trim() || 'General Study',
      duration_minutes: Math.max(1, Math.round(input.duration_minutes)),
      session_date: sessionDate,
      started_at: input.started_at,
      ended_at: input.ended_at,
      notes: input.notes?.trim() || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as StudySession;
}

/**
 * q_getStudyKpisAndStreak — Computes total accumulated hours, monthly session count,
 * last-7-day sparkline points, and consecutive day streak.
 */
export async function q_getStudyKpisAndStreak(
  userId: string
): Promise<StudyKpiSummary> {
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lookbackDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 120);
  const lookbackStr = formatLocalDateISO(lookbackDate);

  const [sessionsRes, tasksRes] = await Promise.all([
    supabase
      .from('study_sessions')
      .select('duration_minutes, session_date')
      .eq('user_id', userId),
    supabase
      .from('study_daily_tasks')
      .select('task_date, is_completed')
      .eq('user_id', userId)
      .eq('is_completed', true)
      .gte('task_date', lookbackStr),
  ]);

  if (sessionsRes.error) throw sessionsRes.error;
  if (tasksRes.error) throw tasksRes.error;

  const sessions = sessionsRes.data ?? [];
  const completedTasks = tasksRes.data ?? [];

  const totalMinutes = sessions.reduce(
    (sum, row) => sum + (Number(row.duration_minutes) || 0),
    0
  );
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

  const monthlySessionsCount = sessions.filter(
    (row) => row.session_date >= monthStart
  ).length;

  // Map daily minutes & completed task counts
  const dailyMinutes: Record<string, number> = {};
  for (const s of sessions) {
    dailyMinutes[s.session_date] =
      (dailyMinutes[s.session_date] || 0) + (Number(s.duration_minutes) || 0);
  }

  const dailyTasksDone: Record<string, number> = {};
  for (const t of completedTasks) {
    dailyTasksDone[t.task_date] = (dailyTasksDone[t.task_date] || 0) + 1;
  }

  const isDayActive = (dateStr: string) =>
    (dailyMinutes[dateStr] || 0) >= 15 || (dailyTasksDone[dateStr] || 0) >= 1;

  // Compute consecutive day streak (includes today if active, otherwise starts from yesterday)
  const todayStr = formatLocalDateISO(now);
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!isDayActive(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streakDays = 0;
  for (let i = 0; i < 120; i++) {
    const key = formatLocalDateISO(cursor);
    if (!isDayActive(key)) break;
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Last 10 days sparkline
  const sparkline: StudyKpiSummary['sparkline'] = [];
  for (let i = 9; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dStr = formatLocalDateISO(d);
    sparkline.push({
      date: dStr,
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      minutes: dailyMinutes[dStr] || 0,
    });
  }

  return {
    totalHours,
    monthlySessionsCount,
    streakDays,
    sparkline,
  };
}

/**
 * q_getAnalyticsHeatmap — Returns 12-week (84 days, aligned Mon..Sun) intensity matrix
 */
export async function q_getAnalyticsHeatmap(
  userId: string,
  weeks = 12
): Promise<HeatmapCell[]> {
  const now = new Date();
  const totalDays = weeks * 7;
  // Align end of grid to Sunday of current week
  const todayDow = now.getDay(); // 0=Sun..6=Sat
  const daysUntilSunday = todayDow === 0 ? 0 : 7 - todayDow;
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSunday);
  const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - (totalDays - 1));

  const startStr = formatLocalDateISO(startDate);
  const endStr = formatLocalDateISO(endDate);

  const [sessionsRes, tasksRes] = await Promise.all([
    supabase
      .from('study_sessions')
      .select('session_date, duration_minutes')
      .eq('user_id', userId)
      .gte('session_date', startStr)
      .lte('session_date', endStr),
    supabase
      .from('study_daily_tasks')
      .select('task_date, is_completed')
      .eq('user_id', userId)
      .eq('is_completed', true)
      .gte('task_date', startStr)
      .lte('task_date', endStr),
  ]);

  if (sessionsRes.error) throw sessionsRes.error;
  if (tasksRes.error) throw tasksRes.error;

  const minsMap: Record<string, number> = {};
  for (const s of sessionsRes.data ?? []) {
    minsMap[s.session_date] =
      (minsMap[s.session_date] || 0) + (Number(s.duration_minutes) || 0);
  }

  const tasksMap: Record<string, number> = {};
  for (const t of tasksRes.data ?? []) {
    tasksMap[t.task_date] = (tasksMap[t.task_date] || 0) + 1;
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const cells: HeatmapCell[] = [];

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    const dStr = formatLocalDateISO(d);
    const minutes = minsMap[dStr] || 0;
    const tasksCompleted = tasksMap[dStr] || 0;
    const score = minutes + tasksCompleted * 20;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (score >= 140) level = 4;
    else if (score >= 85) level = 3;
    else if (score >= 40) level = 2;
    else if (score > 0) level = 1;

    cells.push({
      date: dStr,
      label: `${d.getDate()} ${months[d.getMonth()]}`,
      minutes,
      tasksCompleted,
      level,
    });
  }

  return cells;
}

/**
 * q_getHoursBySubject — Per-subject accumulated hours over 7D or 30D
 */
export async function q_getHoursBySubject(
  userId: string,
  days: 7 | 30
): Promise<SubjectHoursPoint[]> {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const startStr = formatLocalDateISO(start);

  const { data, error } = await supabase
    .from('study_sessions')
    .select('subject, duration_minutes')
    .eq('user_id', userId)
    .gte('session_date', startStr);

  if (error) throw error;

  const grouped: Record<string, number> = {};
  for (const row of data ?? []) {
    const subj = row.subject || 'Lainnya';
    grouped[subj] = (grouped[subj] || 0) + (Number(row.duration_minutes) || 0);
  }

  return Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([subject, minutes], idx) => ({
      subject,
      shortName: subject.length > 11 ? `${subject.slice(0, 10)}…` : subject,
      minutes,
      hours: Math.round((minutes / 60) * 10) / 10,
      color: SUBJECT_PALETTE[idx % SUBJECT_PALETTE.length],
    }));
}

/**
 * q_getTargetTrendFromTable — Daily planned vs completed task series over 7D or 30D
 * for any planner daily_tasks table (study_daily_tasks or main_daily_tasks).
 */
export async function q_getTargetTrendFromTable(
  userId: string,
  days: 7 | 30,
  dailyTasksTable = 'study_daily_tasks'
): Promise<TargetTrendPoint[]> {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const startStr = formatLocalDateISO(start);
  const endStr = formatLocalDateISO(now);

  const { data, error } = await supabase
    .from(dailyTasksTable)
    .select('task_date, is_completed')
    .eq('user_id', userId)
    .gte('task_date', startStr)
    .lte('task_date', endStr);

  if (error) throw error;

  const grouped: Record<string, { planned: number; completed: number }> = {};
  for (const row of data ?? []) {
    if (!grouped[row.task_date]) {
      grouped[row.task_date] = { planned: 0, completed: 0 };
    }
    grouped[row.task_date].planned += 1;
    if (row.is_completed) grouped[row.task_date].completed += 1;
  }

  const series: TargetTrendPoint[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dStr = formatLocalDateISO(d);
    const stats = grouped[dStr] || { planned: 0, completed: 0 };
    series.push({
      date: dStr,
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      planned: stats.planned,
      completed: stats.completed,
    });
  }

  return series;
}

/**
 * q_getTargetTrend — Daily planned vs completed task series over 7D or 30D (Study)
 */
export async function q_getTargetTrend(
  userId: string,
  days: 7 | 30
): Promise<TargetTrendPoint[]> {
  return q_getTargetTrendFromTable(userId, days, 'study_daily_tasks');
}
