import { supabase } from '../lib/supabase';
import {
  formatLocalDateISO,
  getWeekEndISO,
  parseLocalDateISO,
} from '../lib/utils';
import type {
  MonthCalendarDotsMap,
  StudyCourseSchedule,
  StudyDailyTask,
  StudyWeeklyGoal,
  UpsertCourseScheduleInput,
  UpsertWeeklyGoalInput,
  WeeklyProgressSummary,
} from '../types/study';

export interface PlannerTableConfig {
  schedulesTable: string;
  dailyTasksTable: string;
  weeklyGoalsTable: string;
}

export function createPlannerService(tables: PlannerTableConfig) {
  const { schedulesTable, dailyTasksTable, weeklyGoalsTable } = tables;

  async function pruneOrphanedAutoTasks(userId: string): Promise<void> {
    const { error } = await supabase
      .from(dailyTasksTable)
      .delete()
      .eq('user_id', userId)
      .eq('source', 'auto')
      .is('schedule_id', null);

    if (error) throw error;
  }

  async function q_getCourseSchedules(
    userId: string
  ): Promise<StudyCourseSchedule[]> {
    const { data, error } = await supabase
      .from(schedulesTable)
      .select('*')
      .eq('user_id', userId)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) throw error;
    return (data ?? []) as StudyCourseSchedule[];
  }

  async function q_upsertCourseSchedule(
    userId: string,
    input: UpsertCourseScheduleInput
  ): Promise<StudyCourseSchedule> {
    const payload = {
      user_id: userId,
      course_name: input.course_name.trim(),
      course_code: input.course_code?.trim() || null,
      day_of_week: input.day_of_week,
      start_time: input.start_time.trim(),
      end_time: input.end_time?.trim() || null,
      room: input.room?.trim() || null,
      accent_color: input.accent_color || 'emerald',
      is_active: input.is_active ?? true,
    };

    if (input.id) {
      const { data, error } = await supabase
        .from(schedulesTable)
        .update(payload)
        .eq('id', input.id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      const { error: cleanupErr } = await supabase
        .from(dailyTasksTable)
        .delete()
        .eq('user_id', userId)
        .eq('schedule_id', input.id)
        .eq('is_completed', false);

      if (cleanupErr) throw cleanupErr;
      return data as StudyCourseSchedule;
    }

    const { data, error } = await supabase
      .from(schedulesTable)
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return data as StudyCourseSchedule;
  }

  async function q_deleteCourseSchedule(
    userId: string,
    scheduleId: string
  ): Promise<void> {
    const { error: taskDeleteErr } = await supabase
      .from(dailyTasksTable)
      .delete()
      .eq('user_id', userId)
      .eq('schedule_id', scheduleId);

    if (taskDeleteErr) throw taskDeleteErr;

    await pruneOrphanedAutoTasks(userId);

    const { error } = await supabase
      .from(schedulesTable)
      .delete()
      .eq('id', scheduleId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async function q_syncAndFetchDailyTasks(
    userId: string,
    dateStr: string
  ): Promise<StudyDailyTask[]> {
    await pruneOrphanedAutoTasks(userId);

    const targetDate = parseLocalDateISO(dateStr);
    const dayOfWeek = targetDate.getDay();

    const [schedulesRes, existingRes] = await Promise.all([
      supabase
        .from(schedulesTable)
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .eq('day_of_week', dayOfWeek)
        .order('start_time', { ascending: true }),
      supabase
        .from(dailyTasksTable)
        .select('*')
        .eq('user_id', userId)
        .eq('task_date', dateStr)
        .order('source', { ascending: true })
        .order('time_slot', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true }),
    ]);

    if (schedulesRes.error) throw schedulesRes.error;
    if (existingRes.error) throw existingRes.error;

    const activeSchedules = (schedulesRes.data ?? []) as StudyCourseSchedule[];
    const existingTasks = (existingRes.data ?? []) as StudyDailyTask[];

    const existingScheduleIds = new Set(
      existingTasks.map((t) => t.schedule_id).filter(Boolean) as string[]
    );

    const missingAutoRows = activeSchedules
      .filter((sched) => !existingScheduleIds.has(sched.id))
      .map((sched) => ({
        user_id: userId,
        task_date: dateStr,
        schedule_id: sched.id,
        title: sched.course_code
          ? `[${sched.course_code}] ${sched.course_name}`
          : sched.course_name,
        course_name: sched.course_name,
        time_slot: sched.end_time
          ? `${sched.start_time} - ${sched.end_time}${sched.room ? ` • ${sched.room}` : ''}`
          : `${sched.start_time}${sched.room ? ` • ${sched.room}` : ''}`,
        source: 'auto' as const,
        is_completed: false,
        completed_at: null,
      }));

    if (missingAutoRows.length > 0) {
      const { error: insertError } = await supabase
        .from(dailyTasksTable)
        .insert(missingAutoRows);

      if (insertError && insertError.code !== '23505') {
        throw insertError;
      }

      const { data: refreshed, error: refreshError } = await supabase
        .from(dailyTasksTable)
        .select('*')
        .eq('user_id', userId)
        .eq('task_date', dateStr)
        .order('source', { ascending: true })
        .order('time_slot', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true });

      if (refreshError) throw refreshError;
      return (refreshed ?? []) as StudyDailyTask[];
    }

    return existingTasks;
  }

  async function syncWeekAutoTasks(
    userId: string,
    weekStartStr: string
  ): Promise<void> {
    await pruneOrphanedAutoTasks(userId);

    const weekEndStr = getWeekEndISO(weekStartStr);
    const [schedulesRes, existingRes] = await Promise.all([
      supabase
        .from(schedulesTable)
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true),
      supabase
        .from(dailyTasksTable)
        .select('task_date, schedule_id')
        .eq('user_id', userId)
        .gte('task_date', weekStartStr)
        .lte('task_date', weekEndStr)
        .not('schedule_id', 'is', null),
    ]);

    if (schedulesRes.error) throw schedulesRes.error;
    if (existingRes.error) throw existingRes.error;

    const schedules = (schedulesRes.data ?? []) as StudyCourseSchedule[];
    if (schedules.length === 0) return;

    const existingKeys = new Set(
      (existingRes.data ?? []).map((r) => `${r.task_date}::${r.schedule_id}`)
    );

    const monday = parseLocalDateISO(weekStartStr);
    const rowsToInsert: Array<Record<string, unknown>> = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + i
      );
      const dateStr = formatLocalDateISO(d);
      const dow = d.getDay();

      for (const sched of schedules) {
        if (sched.day_of_week !== dow) continue;
        if (existingKeys.has(`${dateStr}::${sched.id}`)) continue;
        rowsToInsert.push({
          user_id: userId,
          task_date: dateStr,
          schedule_id: sched.id,
          title: sched.course_code
            ? `[${sched.course_code}] ${sched.course_name}`
            : sched.course_name,
          course_name: sched.course_name,
          time_slot: sched.end_time
            ? `${sched.start_time} - ${sched.end_time}${sched.room ? ` • ${sched.room}` : ''}`
            : `${sched.start_time}${sched.room ? ` • ${sched.room}` : ''}`,
          source: 'auto',
          is_completed: false,
          completed_at: null,
        });
      }
    }

    if (rowsToInsert.length > 0) {
      const { error } = await supabase.from(dailyTasksTable).insert(rowsToInsert);
      if (error && error.code !== '23505') throw error;
    }
  }

  async function q_toggleDailyTask(
    userId: string,
    taskId: string,
    nextCompleted: boolean
  ): Promise<StudyDailyTask> {
    const { data, error } = await supabase
      .from(dailyTasksTable)
      .update({
        is_completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : null,
      })
      .eq('id', taskId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as StudyDailyTask;
  }

  async function q_createManualDailyTask(
    userId: string,
    input: {
      task_date: string;
      title: string;
      course_name?: string | null;
      time_slot?: string | null;
    }
  ): Promise<StudyDailyTask> {
    const { data, error } = await supabase
      .from(dailyTasksTable)
      .insert({
        user_id: userId,
        task_date: input.task_date,
        schedule_id: null,
        title: input.title.trim(),
        course_name: input.course_name?.trim() || null,
        time_slot: input.time_slot?.trim() || null,
        source: 'manual',
        is_completed: false,
        completed_at: null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as StudyDailyTask;
  }

  async function q_deleteDailyTask(userId: string, taskId: string): Promise<void> {
    const { error } = await supabase
      .from(dailyTasksTable)
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async function q_getMonthCalendarDots(
    userId: string,
    year: number,
    monthIndex: number
  ): Promise<MonthCalendarDotsMap> {
    const startStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    const endStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const [tasksRes, schedulesRes] = await Promise.all([
      supabase
        .from(dailyTasksTable)
        .select('task_date, source, schedule_id, is_completed')
        .eq('user_id', userId)
        .gte('task_date', startStr)
        .lte('task_date', endStr),
      supabase
        .from(schedulesTable)
        .select('day_of_week')
        .eq('user_id', userId)
        .eq('is_active', true),
    ]);

    if (tasksRes.error) throw tasksRes.error;
    if (schedulesRes.error) throw schedulesRes.error;

    const map: MonthCalendarDotsMap = {};
    const activeScheduleDays = new Set(
      (schedulesRes.data ?? []).map((s) => s.day_of_week)
    );

    for (let day = 1; day <= lastDay; day++) {
      const d = new Date(year, monthIndex, day);
      const dateStr = formatLocalDateISO(d);
      if (activeScheduleDays.has(d.getDay())) {
        map[dateStr] = {
          hasAuto: true,
          hasManual: false,
          allDone: false,
          total: 0,
          done: 0,
        };
      }
    }

    for (const row of tasksRes.data ?? []) {
      if (row.source === 'auto' && !row.schedule_id) continue;
      const key = row.task_date;
      if (!map[key]) {
        map[key] = {
          hasAuto: false,
          hasManual: false,
          allDone: false,
          total: 0,
          done: 0,
        };
      }
      if (row.source === 'auto') map[key].hasAuto = true;
      if (row.source === 'manual') map[key].hasManual = true;
      map[key].total += 1;
      if (row.is_completed) map[key].done += 1;
    }

    for (const key of Object.keys(map)) {
      const entry = map[key];
      entry.allDone = entry.total > 0 && entry.done === entry.total;
    }

    return map;
  }

  async function q_getWeeklyProgress(
    userId: string,
    weekStartStr: string
  ): Promise<WeeklyProgressSummary> {
    await syncWeekAutoTasks(userId, weekStartStr);

    const weekEndStr = getWeekEndISO(weekStartStr);
    const prevStart = parseLocalDateISO(weekStartStr);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevWeekStartStr = formatLocalDateISO(prevStart);
    const prevWeekEndStr = getWeekEndISO(prevWeekStartStr);

    const [dailyRes, prevDailyRes, goalsRes, prevGoalsRes] = await Promise.all([
      supabase
        .from(dailyTasksTable)
        .select('is_completed')
        .eq('user_id', userId)
        .gte('task_date', weekStartStr)
        .lte('task_date', weekEndStr),
      supabase
        .from(dailyTasksTable)
        .select('is_completed')
        .eq('user_id', userId)
        .gte('task_date', prevWeekStartStr)
        .lte('task_date', prevWeekEndStr),
      supabase
        .from(weeklyGoalsTable)
        .select('*')
        .eq('user_id', userId)
        .eq('week_start', weekStartStr)
        .order('is_completed', { ascending: true })
        .order('due_date', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: true }),
      supabase
        .from(weeklyGoalsTable)
        .select('is_completed')
        .eq('user_id', userId)
        .eq('week_start', prevWeekStartStr),
    ]);

    if (dailyRes.error) throw dailyRes.error;
    if (prevDailyRes.error) throw prevDailyRes.error;
    if (goalsRes.error) throw goalsRes.error;
    if (prevGoalsRes.error) throw prevGoalsRes.error;

    const dailyRows = dailyRes.data ?? [];
    const goals = (goalsRes.data ?? []) as StudyWeeklyGoal[];

    const dailyTotal = dailyRows.length;
    const dailyDone = dailyRows.filter((r) => r.is_completed).length;
    const goalsTotal = goals.length;
    const goalsDone = goals.filter((g) => g.is_completed).length;

    const totalTasks = dailyTotal + goalsTotal;
    const completedTasks = dailyDone + goalsDone;
    const percentage =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const prevDaily = prevDailyRes.data ?? [];
    const prevGoals = prevGoalsRes.data ?? [];
    const prevTotal = prevDaily.length + prevGoals.length;
    const prevDone =
      prevDaily.filter((r) => r.is_completed).length +
      prevGoals.filter((g) => g.is_completed).length;
    const previousWeekPercentage =
      prevTotal > 0 ? Math.round((prevDone / prevTotal) * 100) : 0;

    return {
      weekStart: weekStartStr,
      weekEnd: weekEndStr,
      dailyTotal,
      dailyDone,
      goalsTotal,
      goalsDone,
      totalTasks,
      completedTasks,
      percentage,
      previousWeekPercentage,
      deltaPercentage: percentage - previousWeekPercentage,
      goals,
    };
  }

  async function q_upsertWeeklyGoal(
    userId: string,
    input: UpsertWeeklyGoalInput
  ): Promise<StudyWeeklyGoal> {
    const payload = {
      user_id: userId,
      week_start: input.week_start,
      title: input.title.trim(),
      course_name: input.course_name?.trim() || null,
      due_date: input.due_date || null,
      is_completed: input.is_completed ?? false,
      completed_at: input.is_completed ? new Date().toISOString() : null,
    };

    if (input.id) {
      const { data, error } = await supabase
        .from(weeklyGoalsTable)
        .update(payload)
        .eq('id', input.id)
        .eq('user_id', userId)
        .select()
        .single();
      if (error) throw error;
      return data as StudyWeeklyGoal;
    }

    const { data, error } = await supabase
      .from(weeklyGoalsTable)
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data as StudyWeeklyGoal;
  }

  async function q_toggleWeeklyGoal(
    userId: string,
    goalId: string,
    nextCompleted: boolean
  ): Promise<StudyWeeklyGoal> {
    const { data, error } = await supabase
      .from(weeklyGoalsTable)
      .update({
        is_completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : null,
      })
      .eq('id', goalId)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data as StudyWeeklyGoal;
  }

  async function q_deleteWeeklyGoal(userId: string, goalId: string): Promise<void> {
    const { error } = await supabase
      .from(weeklyGoalsTable)
      .delete()
      .eq('id', goalId)
      .eq('user_id', userId);
    if (error) throw error;
  }

  return {
    q_getCourseSchedules,
    q_upsertCourseSchedule,
    q_deleteCourseSchedule,
    q_syncAndFetchDailyTasks,
    syncWeekAutoTasks,
    q_toggleDailyTask,
    q_createManualDailyTask,
    q_deleteDailyTask,
    q_getMonthCalendarDots,
    q_getWeeklyProgress,
    q_upsertWeeklyGoal,
    q_toggleWeeklyGoal,
    q_deleteWeeklyGoal,
  };
}

export const studyPlannerService = createPlannerService({
  schedulesTable: 'study_course_schedules',
  dailyTasksTable: 'study_daily_tasks',
  weeklyGoalsTable: 'study_weekly_goals',
});

export const mainPlannerService = createPlannerService({
  schedulesTable: 'main_schedules',
  dailyTasksTable: 'main_daily_tasks',
  weeklyGoalsTable: 'main_weekly_goals',
});

export const {
  q_getCourseSchedules,
  q_upsertCourseSchedule,
  q_deleteCourseSchedule,
  q_syncAndFetchDailyTasks,
  syncWeekAutoTasks,
  q_toggleDailyTask,
  q_createManualDailyTask,
  q_deleteDailyTask,
  q_getMonthCalendarDots,
  q_getWeeklyProgress,
  q_upsertWeeklyGoal,
  q_toggleWeeklyGoal,
  q_deleteWeeklyGoal,
} = studyPlannerService;
