import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  DailyTask,
  DashboardSnapshot,
  ExamStage,
  ExamSubject,
  NoticeItem,
  SubjectProgress,
  TestAttempt,
  UserProfile,
  UserStreak,
} from '../../types/domain';
import { getTodayIsoDate } from '../../lib/format';
import type { CreateTaskInput, DashboardRepository, UpdateProfileInput } from './types';

function mapStage(row: Record<string, unknown>): ExamStage {
  return {
    id: String(row.id),
    nameBn: String(row.name_bn),
    nameEn: String(row.name_en),
    descriptionBn: String(row.description_bn ?? ''),
    descriptionEn: String(row.description_en ?? ''),
    totalMarks: Number(row.total_marks),
    totalQuestions: row.total_questions === null ? null : Number(row.total_questions),
    durationMinutes: row.duration_minutes === null ? null : Number(row.duration_minutes),
    negativeMarkPerWrong: Number(row.negative_mark_per_wrong ?? 0),
    sortOrder: Number(row.sort_order ?? 0),
    sourceLabel: String(row.source_label ?? ''),
    sourceUrl: row.source_url ? String(row.source_url) : null,
    isSample: Boolean(row.is_sample),
    updatedAt: String(row.updated_at),
  };
}

function mapSubject(row: Record<string, unknown>): ExamSubject {
  return {
    id: String(row.id),
    stageId: String(row.stage_id),
    code: String(row.code),
    nameBn: String(row.name_bn),
    nameEn: String(row.name_en),
    marks: Number(row.marks),
    questionCount: row.question_count === null ? null : Number(row.question_count),
    sortOrder: Number(row.sort_order ?? 0),
    sourceLabel: String(row.source_label ?? ''),
    sourceUrl: row.source_url ? String(row.source_url) : null,
    isSample: Boolean(row.is_sample),
    updatedAt: String(row.updated_at),
  };
}

function mapProgress(row: Record<string, unknown>): SubjectProgress {
  return {
    subjectId: String(row.subject_id),
    completedTopics: Number(row.completed_topics ?? 0),
    totalTopics: Number(row.total_topics ?? 0),
    accuracyPct: row.accuracy_pct === null ? null : Number(row.accuracy_pct),
    updatedAt: String(row.updated_at),
  };
}

function mapTask(row: Record<string, unknown>): DailyTask {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    subjectId: row.subject_id ? String(row.subject_id) : null,
    title: String(row.title),
    priority: row.priority as DailyTask['priority'],
    dueDate: String(row.due_date),
    isCompleted: Boolean(row.is_completed),
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapAttempt(row: Record<string, unknown>): TestAttempt {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    stageId: String(row.stage_id),
    subjectId: row.subject_id ? String(row.subject_id) : null,
    titleBn: String(row.title_bn),
    titleEn: String(row.title_en),
    totalQuestions: Number(row.total_questions),
    correctCount: Number(row.correct_count),
    wrongCount: Number(row.wrong_count),
    skippedCount: Number(row.skipped_count),
    score: Number(row.score),
    maxScore: Number(row.max_score),
    durationSeconds: Number(row.duration_seconds),
    takenAt: String(row.taken_at),
    isSample: Boolean(row.is_sample),
  };
}

function mapNotice(row: Record<string, unknown>): NoticeItem {
  return {
    id: String(row.id),
    titleBn: String(row.title_bn),
    titleEn: String(row.title_en),
    summaryBn: String(row.summary_bn ?? ''),
    summaryEn: String(row.summary_en ?? ''),
    category: row.category as NoticeItem['category'],
    sourceLabel: String(row.source_label ?? ''),
    sourceUrl: String(row.source_url),
    publishedAt: row.published_at ? String(row.published_at) : null,
    isSample: Boolean(row.is_sample),
    updatedAt: String(row.updated_at),
  };
}

export class SupabaseDashboardRepository implements DashboardRepository {
  readonly mode = 'supabase' as const;
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async getDashboardSnapshot(userId: string): Promise<DashboardSnapshot> {
    const today = getTodayIsoDate();

    // Parallelize independent queries (eliminates request waterfalls)
    const [
      stagesRes,
      subjectsRes,
      progressRes,
      tasksRes,
      attemptsRes,
      streakRes,
      noticesRes,
    ] = await Promise.all([
      this.client
        .from('exam_stages')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      this.client
        .from('exam_subjects')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      this.client
        .from('user_subject_progress')
        .select('*')
        .eq('user_id', userId),
      this.client
        .from('daily_tasks')
        .select('*')
        .eq('user_id', userId)
        .eq('due_date', today)
        .order('created_at', { ascending: false }),
      this.client
        .from('test_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('taken_at', { ascending: false })
        .limit(20),
      this.client
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(),
      this.client
        .from('notices')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(5),
    ]);

    const firstError =
      stagesRes.error ??
      subjectsRes.error ??
      progressRes.error ??
      tasksRes.error ??
      attemptsRes.error ??
      streakRes.error ??
      noticesRes.error;

    if (firstError) {
      throw new Error(`Dashboard query failed: ${firstError.message}`);
    }

    const stages = (stagesRes.data ?? []).map((r) => mapStage(r as Record<string, unknown>));
    const subjects = (subjectsRes.data ?? []).map((r) => mapSubject(r as Record<string, unknown>));
    const progress = (progressRes.data ?? []).map((r) => mapProgress(r as Record<string, unknown>));
    const tasks = (tasksRes.data ?? []).map((r) => mapTask(r as Record<string, unknown>));
    // Query returns newest 20 first; reverse so trend charts render chronologically left-to-right
    const attempts = (attemptsRes.data ?? [])
      .map((r) => mapAttempt(r as Record<string, unknown>))
      .reverse();
    const notices = (noticesRes.data ?? []).map((r) => mapNotice(r as Record<string, unknown>));

    const streakRow = streakRes.data as Record<string, unknown> | null;
    const streak: UserStreak = streakRow
      ? {
          currentStreak: Number(streakRow.current_streak ?? 0),
          longestStreak: Number(streakRow.longest_streak ?? 0),
          lastStudyDate: streakRow.last_study_date ? String(streakRow.last_study_date) : null,
        }
      : { currentStreak: 0, longestStreak: 0, lastStudyDate: null };

    const usesSampleData =
      notices.some((n) => n.isSample) ||
      attempts.some((a) => a.isSample) ||
      stages.some((s) => s.isSample);

    return {
      stages,
      subjects,
      progress,
      tasks,
      attempts,
      streak,
      notices,
      usesSampleData,
    };
  }

  async createTask(userId: string, input: CreateTaskInput): Promise<DailyTask> {
    const { data, error } = await this.client
      .from('daily_tasks')
      .insert({
        user_id: userId,
        subject_id: input.subjectId,
        title: input.title,
        priority: input.priority,
        due_date: getTodayIsoDate(),
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to create task');
    }
    return mapTask(data as Record<string, unknown>);
  }

  async toggleTask(userId: string, taskId: string, isCompleted: boolean): Promise<DailyTask> {
    const { data, error } = await this.client
      .from('daily_tasks')
      .update({
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
      })
      .eq('id', taskId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to update task');
    }
    return mapTask(data as Record<string, unknown>);
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    const { error } = await this.client
      .from('daily_tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<Partial<UserProfile>> {
    const { data, error } = await this.client
      .from('profiles')
      .update({
        full_name: input.fullName,
        target_bcs_label: input.targetBcsLabel,
        target_exam_date: input.targetExamDate,
      })
      .eq('id', userId)
      .select('full_name, target_bcs_label, target_exam_date, updated_at')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to update profile');
    }

    return {
      fullName: String(data.full_name ?? ''),
      targetBcsLabel: String(data.target_bcs_label ?? ''),
      targetExamDate: data.target_exam_date ? String(data.target_exam_date) : null,
      updatedAt: String(data.updated_at),
    };
  }
}
