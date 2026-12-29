import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ExamStage,
  ExamSubject,
  FlashcardConfidence,
  LeaderboardEntry,
  NoticeItem,
  QuestionItem,
  RoutineBlock,
  TestAttempt,
  UserStreak,
  VocabItem,
  WrittenSubmission,
} from '../../types/domain';
import { getTodayIsoDate } from '../../lib/format';
import { isSafeHttpUrl } from '../../lib/url';
import {
  userStudyStateDeltaSchema,
  type UserStudyStateDelta,
} from '../../lib/studyStateBackup';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

/**
 * Production Supabase repository for Phases 2–4 tables & private Storage bucket (`written-answers`).
 * Strictly respects RLS (`user_id` ownership and admin-only catalog writes).
 */
export class SupabasePlatformRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async fetchExamCatalog(): Promise<{
    stages: ExamStage[];
    subjects: ExamSubject[];
    notices: NoticeItem[];
  }> {
    const [stagesRes, subjectsRes, noticesRes] = await Promise.all([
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
        .from('notices')
        .select('*')
        .eq('is_published', true)
        .eq('is_sample', false)
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(50),
    ]);

    const firstError = stagesRes.error ?? subjectsRes.error ?? noticesRes.error;
    if (firstError) throw new Error(firstError.message);

    const stages: ExamStage[] = (stagesRes.data ?? []).map((row) => ({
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
    }));

    const subjects: ExamSubject[] = (subjectsRes.data ?? []).map((row) => ({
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
    }));

    const notices: NoticeItem[] = (noticesRes.data ?? []).map((row) => ({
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
    }));

    return { stages, subjects, notices };
  }

  async fetchUserStats(userId: string): Promise<{ attempts: TestAttempt[]; streak: UserStreak }> {
    const [attemptsRes, streakRes] = await Promise.all([
      this.client
        .from('test_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('taken_at', { ascending: false })
        .limit(50),
      this.client
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    const firstError = attemptsRes.error ?? streakRes.error;
    if (firstError) throw new Error(firstError.message);

    const attempts: TestAttempt[] = (attemptsRes.data ?? [])
      .map((row) => ({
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
      }))
      .reverse();

    const streakRow = streakRes.data as Record<string, unknown> | null;
    const streak: UserStreak = streakRow
      ? {
          currentStreak: Number(streakRow.current_streak ?? 0),
          longestStreak: Number(streakRow.longest_streak ?? 0),
          lastStudyDate: streakRow.last_study_date ? String(streakRow.last_study_date) : null,
        }
      : { currentStreak: 0, longestStreak: 0, lastStudyDate: null };

    return { attempts, streak };
  }

  async recordTestAttempt(
    userId: string,
    attempt: Omit<TestAttempt, 'id' | 'takenAt'>,
    resolvedSubjectUuid: string | null,
  ): Promise<{ saved: TestAttempt; streak: UserStreak }> {
    const safeSubjectId = isUuid(resolvedSubjectUuid) ? resolvedSubjectUuid : null;

    const { data, error } = await this.client
      .from('test_attempts')
      .insert({
        user_id: userId,
        stage_id: attempt.stageId,
        subject_id: safeSubjectId,
        title_bn: attempt.titleBn.slice(0, 160),
        title_en: attempt.titleEn.slice(0, 160),
        total_questions: attempt.totalQuestions,
        correct_count: attempt.correctCount,
        wrong_count: attempt.wrongCount,
        skipped_count: attempt.skippedCount,
        score: attempt.score,
        max_score: attempt.maxScore,
        duration_seconds: attempt.durationSeconds,
        is_sample: false,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to save test attempt.');
    }

    const saved: TestAttempt = {
      id: String(data.id),
      userId: String(data.user_id),
      stageId: String(data.stage_id),
      subjectId: attempt.subjectId,
      titleBn: String(data.title_bn),
      titleEn: String(data.title_en),
      totalQuestions: Number(data.total_questions),
      correctCount: Number(data.correct_count),
      wrongCount: Number(data.wrong_count),
      skippedCount: Number(data.skipped_count),
      score: Number(data.score),
      maxScore: Number(data.max_score),
      durationSeconds: Number(data.duration_seconds),
      subjectBreakdown: attempt.subjectBreakdown,
      takenAt: String(data.taken_at),
      isSample: false,
    };

    const streak = await this.bumpUserStreak(userId);
    return { saved, streak };
  }

  async bumpUserStreak(userId: string): Promise<UserStreak> {
    const today = getTodayIsoDate();
    const { data: currentRow, error: readErr } = await this.client
      .from('user_streaks')
      .select('current_streak, longest_streak, last_study_date')
      .eq('user_id', userId)
      .maybeSingle();

    if (readErr) {
      throw new Error(readErr.message);
    }

    const prevCurrent = Number(currentRow?.current_streak ?? 0);
    const prevLongest = Number(currentRow?.longest_streak ?? 0);
    const lastDate = currentRow?.last_study_date ? String(currentRow.last_study_date) : null;

    let nextCurrent = 1;
    if (lastDate === today) {
      nextCurrent = Math.max(1, prevCurrent);
    } else if (lastDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      nextCurrent = lastDate === yesterdayIso ? prevCurrent + 1 : 1;
    }

    const nextLongest = Math.max(prevLongest, nextCurrent);
    const { error: upsertErr } = await this.client.from('user_streaks').upsert({
      user_id: userId,
      current_streak: nextCurrent,
      longest_streak: nextLongest,
      last_study_date: today,
    });
    if (upsertErr) throw new Error(upsertErr.message);

    return {
      currentStreak: nextCurrent,
      longestStreak: nextLongest,
      lastStudyDate: today,
    };
  }

  async toggleSyllabusProgress(userId: string, nodeId: string, isCompleted: boolean): Promise<void> {
    if (!isUuid(nodeId)) return;
    if (isCompleted) {
      const { error } = await this.client.from('user_syllabus_progress').upsert({
        user_id: userId,
        node_id: nodeId,
        is_completed: true,
        completed_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await this.client
        .from('user_syllabus_progress')
        .delete()
        .eq('user_id', userId)
        .eq('node_id', nodeId);
      if (error) throw new Error(error.message);
    }
  }

  async setNoteAnnotation(
    userId: string,
    noteId: string,
    isBookmarked: boolean,
    highlights: string[],
  ): Promise<void> {
    if (!isUuid(noteId)) return;
    const { error } = await this.client.from('user_note_annotations').upsert({
      user_id: userId,
      note_id: noteId,
      is_bookmarked: isBookmarked,
      highlights_json: highlights,
    });
    if (error) throw new Error(error.message);
  }

  async setQuestionBookmark(userId: string, questionId: string, bookmarked: boolean): Promise<void> {
    if (!isUuid(questionId)) return;
    if (bookmarked) {
      const { error } = await this.client
        .from('user_question_bookmarks')
        .upsert({ user_id: userId, question_id: questionId });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await this.client
        .from('user_question_bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('question_id', questionId);
      if (error) throw new Error(error.message);
    }
  }

  async uploadWrittenAnswerFile(userId: string, promptId: string, file: File): Promise<string> {
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only PDF, PNG, JPG, or WEBP files are permitted.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('File must be 5 MB or smaller.');
    }
    const safePrompt = promptId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `${userId}/${safePrompt}/${Date.now()}_${safeName}`;
    const { error } = await this.client.storage
      .from('written-answers')
      .upload(storagePath, file, { upsert: true, contentType: file.type });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return storagePath;
  }

  async saveWrittenSubmission(
    userId: string,
    submission: WrittenSubmission,
    attachmentPath: string | null,
  ): Promise<void> {
    if (!isUuid(submission.promptId)) return;
    const { error } = await this.client.from('user_written_submissions').upsert(
      {
        user_id: userId,
        prompt_id: submission.promptId,
        answer_text: submission.answerText,
        attachment_path: attachmentPath,
        checked_rubric_ids: submission.checkedRubricIds,
        self_score: submission.selfScore,
      },
      { onConflict: 'user_id,prompt_id' },
    );
    if (error) throw new Error(error.message);
  }

  async setVivaChecklist(userId: string, itemKey: string, isChecked: boolean): Promise<void> {
    if (isChecked) {
      const { error } = await this.client
        .from('user_viva_checklist')
        .upsert({ user_id: userId, item_key: itemKey, is_checked: true });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await this.client
        .from('user_viva_checklist')
        .delete()
        .eq('user_id', userId)
        .eq('item_key', itemKey);
      if (error) throw new Error(error.message);
    }
  }

  async addRoutineBlock(userId: string, block: Omit<RoutineBlock, 'id'>): Promise<void> {
    const { error } = await this.client.from('routine_blocks').insert({
      user_id: userId,
      start_time: block.startTime,
      end_time: block.endTime,
      label: block.label,
      subject_id: isUuid(block.subjectId) ? block.subjectId : null,
    });
    if (error) throw new Error(error.message);
  }

  async addFlashcard(userId: string, front: string, back: string, subjectId: string | null): Promise<void> {
    const { error } = await this.client.from('flashcards').insert({
      user_id: userId,
      subject_id: isUuid(subjectId) ? subjectId : null,
      front,
      back,
    });
    if (error) throw new Error(error.message);
  }

  async updateFlashcardRating(
    userId: string,
    cardId: string,
    confidence: FlashcardConfidence,
    reviewCount: number,
    nextReviewAt: string,
  ): Promise<void> {
    if (!isUuid(cardId)) return;
    const { error } = await this.client
      .from('flashcards')
      .update({ confidence, review_count: reviewCount, next_review_at: nextReviewAt })
      .eq('id', cardId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
  }

  async addVocabItem(userId: string, item: Omit<VocabItem, 'id' | 'isBookmarked'>): Promise<void> {
    const { error } = await this.client.from('vocabulary_items').insert({
      user_id: userId,
      language: item.language,
      word: item.word,
      meaning: item.meaning,
      synonym: item.synonym,
      example: item.example,
    });
    if (error) throw new Error(error.message);
  }

  async fetchLeaderboard(currentUserId: string): Promise<LeaderboardEntry[]> {
    const { data, error } = await this.client
      .from('leaderboard_entries')
      .select('user_id, display_name, attempts_count, avg_pct, best_pct')
      .order('avg_pct', { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);
    return (data ?? []).map((row, idx) => ({
      rank: idx + 1,
      displayName: String(row.display_name),
      attemptsCount: Number(row.attempts_count),
      avgPct: Number(row.avg_pct),
      bestPct: Number(row.best_pct),
      isCurrentUser: String(row.user_id) === currentUserId,
      isSample: false,
    }));
  }

  async adminUpsertExamStage(stage: ExamStage): Promise<void> {
    const { error } = await this.client.from('exam_stages').upsert({
      id: stage.id,
      name_bn: stage.nameBn,
      name_en: stage.nameEn,
      total_marks: stage.totalMarks,
      total_questions: stage.totalQuestions,
      duration_minutes: stage.durationMinutes,
      negative_mark_per_wrong: stage.negativeMarkPerWrong,
      source_label: stage.sourceLabel,
      source_url: isSafeHttpUrl(stage.sourceUrl) ? stage.sourceUrl : null,
      is_sample: false,
    });
    if (error) throw new Error(error.message);
  }

  async adminUpsertExamSubject(subject: ExamSubject): Promise<void> {
    const payload: Record<string, unknown> = {
      stage_id: subject.stageId,
      code: subject.code,
      name_bn: subject.nameBn,
      name_en: subject.nameEn,
      marks: subject.marks,
      question_count: subject.questionCount,
      sort_order: subject.sortOrder,
      source_label: subject.sourceLabel,
      source_url: isSafeHttpUrl(subject.sourceUrl) ? subject.sourceUrl : null,
      is_sample: false,
    };
    if (isUuid(subject.id)) {
      payload.id = subject.id;
    }
    const { error } = await this.client
      .from('exam_subjects')
      .upsert(payload, { onConflict: 'stage_id,code' });
    if (error) throw new Error(error.message);
  }

  async adminInsertNotice(notice: Omit<NoticeItem, 'id' | 'updatedAt'>): Promise<NoticeItem> {
    if (!isSafeHttpUrl(notice.sourceUrl)) {
      throw new Error('Invalid notice source URL. Use http(s):// only.');
    }
    const { data, error } = await this.client
      .from('notices')
      .insert({
        title_bn: notice.titleBn,
        title_en: notice.titleEn,
        summary_bn: notice.summaryBn,
        summary_en: notice.summaryEn,
        category: notice.category,
        source_label: notice.sourceLabel,
        source_url: notice.sourceUrl,
        published_at: notice.publishedAt ?? new Date().toISOString(),
        is_sample: false,
        is_published: true,
      })
      .select('*')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Failed to publish notice.');
    return {
      id: String(data.id),
      titleBn: String(data.title_bn),
      titleEn: String(data.title_en),
      summaryBn: String(data.summary_bn ?? ''),
      summaryEn: String(data.summary_en ?? ''),
      category: data.category as NoticeItem['category'],
      sourceLabel: String(data.source_label ?? ''),
      sourceUrl: String(data.source_url),
      publishedAt: data.published_at ? String(data.published_at) : null,
      isSample: false,
      updatedAt: String(data.updated_at),
    };
  }

  async adminDeleteNotice(noticeId: string): Promise<void> {
    if (!isUuid(noticeId)) return;
    const { error } = await this.client.from('notices').delete().eq('id', noticeId);
    if (error) throw new Error(error.message);
  }

  async adminDeleteQuestion(questionId: string): Promise<void> {
    if (!isUuid(questionId)) return;
    const { error } = await this.client.from('questions').delete().eq('id', questionId);
    if (error) throw new Error(error.message);
  }

  /**
   * Cross-device learner progress sync (owner-only RLS table `user_study_state`).
   * Returns `null` gracefully if migration `000004` has not been applied yet.
   */
  async fetchUserStudyState(userId: string): Promise<UserStudyStateDelta | null> {
    const { data, error } = await this.client
      .from('user_study_state')
      .select('state_json')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') return null;
      throw new Error(error.message);
    }
    if (!data?.state_json) return null;
    const parsed = userStudyStateDeltaSchema.safeParse(data.state_json);
    return parsed.success ? parsed.data : null;
  }

  async upsertUserStudyState(userId: string, delta: UserStudyStateDelta): Promise<boolean> {
    const { error } = await this.client.from('user_study_state').upsert(
      {
        user_id: userId,
        state_json: delta,
      },
      { onConflict: 'user_id' },
    );
    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') return false;
      throw new Error(error.message);
    }
    return true;
  }

  async adminBulkInsertQuestions(
    items: QuestionItem[],
    dbSubjectIdByCode: Map<string, string>,
    refSubjectCodeById: Map<string, string>,
  ): Promise<void> {
    const rows = items
      .map((q) => {
        const code = refSubjectCodeById.get(q.subjectId);
        const realId = isUuid(q.subjectId)
          ? q.subjectId
          : code
            ? dbSubjectIdByCode.get(code)
            : undefined;
        if (!realId) return null;
        return {
          subject_id: realId,
          topic_node_id: isUuid(q.topicNodeId) ? q.topicNodeId : null,
          question_type: q.questionType,
          exam_year_label: q.examYearLabel,
          difficulty: q.difficulty,
          prompt_bn: q.promptBn,
          prompt_en: q.promptEn,
          options_json: q.options,
          correct_option_index: q.correctOptionIndex,
          explanation_bn: q.explanationBn,
          explanation_en: q.explanationEn,
          source_label: q.sourceLabel,
          source_url: isSafeHttpUrl(q.sourceUrl) ? q.sourceUrl : null,
          is_sample: false,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    if (rows.length === 0) {
      throw new Error('Could not resolve valid database subject IDs for imported questions.');
    }

    const { error } = await this.client.from('questions').insert(rows);
    if (error) throw new Error(error.message);
  }
}
