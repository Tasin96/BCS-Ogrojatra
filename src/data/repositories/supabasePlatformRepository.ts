import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ExamStage,
  ExamSubject,
  FlashcardConfidence,
  LeaderboardEntry,
  QuestionItem,
  RoutineBlock,
  VocabItem,
  WrittenSubmission,
} from '../../types/domain';

/**
 * Full Supabase repository for Phases 2–4 tables & private Storage bucket (`written-answers`).
 * Strictly respects RLS (`user_id` ownership and admin-only catalog writes).
 */
export class SupabasePlatformRepository {
  private readonly client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async toggleSyllabusProgress(userId: string, nodeId: string, isCompleted: boolean): Promise<void> {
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
    const { error } = await this.client.from('user_note_annotations').upsert({
      user_id: userId,
      note_id: noteId,
      is_bookmarked: isBookmarked,
      highlights_json: highlights,
    });
    if (error) throw new Error(error.message);
  }

  async setQuestionBookmark(userId: string, questionId: string, bookmarked: boolean): Promise<void> {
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
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `${userId}/${promptId}/${Date.now()}_${safeName}`;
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
      subject_id: block.subjectId,
    });
    if (error) throw new Error(error.message);
  }

  async addFlashcard(userId: string, front: string, back: string, subjectId: string | null): Promise<void> {
    const { error } = await this.client.from('flashcards').insert({
      user_id: userId,
      subject_id: subjectId,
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
      source_url: stage.sourceUrl,
      is_sample: stage.isSample,
    });
    if (error) throw new Error(error.message);
  }

  async adminUpsertExamSubject(subject: ExamSubject): Promise<void> {
    const { error } = await this.client.from('exam_subjects').upsert({
      id: subject.id,
      stage_id: subject.stageId,
      code: subject.code,
      name_bn: subject.nameBn,
      name_en: subject.nameEn,
      marks: subject.marks,
      question_count: subject.questionCount,
      sort_order: subject.sortOrder,
      source_label: subject.sourceLabel,
      source_url: subject.sourceUrl,
      is_sample: subject.isSample,
    });
    if (error) throw new Error(error.message);
  }

  async adminBulkInsertQuestions(items: QuestionItem[]): Promise<void> {
    const rows = items.map((q) => ({
      subject_id: q.subjectId,
      topic_node_id: q.topicNodeId,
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
      source_url: q.sourceUrl,
      is_sample: q.isSample,
    }));
    const { error } = await this.client.from('questions').insert(rows);
    if (error) throw new Error(error.message);
  }
}
