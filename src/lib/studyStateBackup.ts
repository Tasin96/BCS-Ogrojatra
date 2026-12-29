import { z } from 'zod';
import type {
  FlashcardItem,
  NoteAnnotation,
  ReminderSettings,
  RoutineBlock,
  VocabItem,
  WrittenSubmission,
} from '../types/domain';

const noteAnnotationSchema = z.object({
  noteId: z.string().min(1).max(120),
  isBookmarked: z.boolean(),
  highlights: z.array(z.string().max(4000)).max(200),
  updatedAt: z.string().max(40),
});

const writtenSubmissionSchema = z.object({
  promptId: z.string().min(1).max(120),
  answerText: z.string().max(20000),
  attachmentName: z.string().max(240).nullable(),
  checkedRubricIds: z.array(z.string().max(120)).max(50),
  selfScore: z.number().min(0).max(500),
  updatedAt: z.string().max(40),
});

const routineBlockSchema = z.object({
  id: z.string().min(1).max(120),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  label: z.string().min(1).max(160),
  subjectId: z.string().max(120).nullable(),
});

const flashcardSchema = z.object({
  id: z.string().min(1).max(120),
  subjectId: z.string().max(120).nullable(),
  front: z.string().min(1).max(400),
  back: z.string().min(1).max(1000),
  confidence: z.enum(['new', 'again', 'good', 'easy']),
  reviewCount: z.number().int().min(0).max(100000),
  nextReviewAt: z.string().max(40),
});

const flashcardProgressSchema = z.object({
  confidence: z.enum(['new', 'again', 'good', 'easy']),
  reviewCount: z.number().int().min(0).max(100000),
  nextReviewAt: z.string().max(40),
});

const vocabSchema = z.object({
  id: z.string().min(1).max(120),
  language: z.enum(['bn', 'en']),
  word: z.string().min(1).max(120),
  meaning: z.string().min(1).max(300),
  synonym: z.string().max(300),
  example: z.string().max(500),
  isBookmarked: z.boolean(),
});

const reminderSchema = z.object({
  enabled: z.boolean(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  lastNotifiedDate: z.string().max(20).nullable(),
});

export const userStudyStateDeltaSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string().max(40),
  completedSyllabusIds: z.array(z.string().max(120)).max(2000).default([]),
  noteAnnotations: z.record(z.string(), noteAnnotationSchema).default({}),
  bookmarkedQuestionIds: z.array(z.string().max(120)).max(5000).default([]),
  wrongQuestionIds: z.array(z.string().max(120)).max(5000).default([]),
  writtenSubmissions: z.record(z.string(), writtenSubmissionSchema).default({}),
  vivaChecklist: z.array(z.string().max(120)).max(200).default([]),
  guidelineChecklist: z.array(z.string().max(120)).max(100).default([]),
  routineBlocks: z.array(routineBlockSchema).max(200).default([]),
  customFlashcards: z.array(flashcardSchema).max(1000).default([]),
  flashcardProgress: z.record(z.string(), flashcardProgressSchema).default({}),
  customVocab: z.array(vocabSchema).max(1000).default([]),
  vocabBookmarkedIds: z.array(z.string().max(120)).max(2000).default([]),
  reminder: reminderSchema.optional(),
});

export type UserStudyStateDelta = z.infer<typeof userStudyStateDeltaSchema>;

export interface SyncableUserSlice {
  completedSyllabusIds: string[];
  noteAnnotations: Record<string, NoteAnnotation>;
  bookmarkedQuestionIds: string[];
  wrongQuestionIds: string[];
  writtenSubmissions: Record<string, WrittenSubmission>;
  vivaChecklist: string[];
  guidelineChecklist?: string[];
  routineBlocks: RoutineBlock[];
  flashcards: FlashcardItem[];
  vocabItems: VocabItem[];
  reminder: ReminderSettings;
}

/**
 * Extracts ONLY personal learner state (omits bundled static content) so backups
 * and Supabase sync rows remain compact (~2–40 KB) and future content updates still flow in.
 */
export function extractStudyStateDelta(
  slice: SyncableUserSlice,
  baseFlashcardIds: ReadonlySet<string>,
  baseVocabIds: ReadonlySet<string>,
): UserStudyStateDelta {
  const flashcardProgress: UserStudyStateDelta['flashcardProgress'] = {};
  const customFlashcards: FlashcardItem[] = [];
  for (const fc of slice.flashcards) {
    if (!baseFlashcardIds.has(fc.id)) {
      customFlashcards.push(fc);
    } else if (fc.reviewCount > 0 || fc.confidence !== 'new') {
      flashcardProgress[fc.id] = {
        confidence: fc.confidence,
        reviewCount: fc.reviewCount,
        nextReviewAt: fc.nextReviewAt,
      };
    }
  }

  const customVocab = slice.vocabItems.filter((v) => !baseVocabIds.has(v.id));
  const vocabBookmarkedIds = slice.vocabItems.filter((v) => v.isBookmarked).map((v) => v.id);

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    completedSyllabusIds: slice.completedSyllabusIds,
    noteAnnotations: slice.noteAnnotations,
    bookmarkedQuestionIds: slice.bookmarkedQuestionIds,
    wrongQuestionIds: slice.wrongQuestionIds,
    writtenSubmissions: slice.writtenSubmissions,
    vivaChecklist: slice.vivaChecklist,
    guidelineChecklist: slice.guidelineChecklist ?? [],
    routineBlocks: slice.routineBlocks,
    customFlashcards,
    flashcardProgress,
    customVocab,
    vocabBookmarkedIds,
    reminder: slice.reminder,
  };
}

/**
 * Merges a validated delta onto the current learner slice cleanly without duplicates.
 * Preserves remote or restored annotations by comparing updatedAt timestamps.
 */
export function mergeStudyStateDelta(
  current: SyncableUserSlice,
  delta: UserStudyStateDelta,
): SyncableUserSlice {
  const mergedCompleted = Array.from(
    new Set([...current.completedSyllabusIds, ...delta.completedSyllabusIds]),
  );
  const mergedBookmarks = Array.from(
    new Set([...current.bookmarkedQuestionIds, ...delta.bookmarkedQuestionIds]),
  );
  const mergedWrong = Array.from(new Set([...current.wrongQuestionIds, ...delta.wrongQuestionIds]));
  const mergedViva = Array.from(new Set([...current.vivaChecklist, ...delta.vivaChecklist]));
  const mergedGuideline = Array.from(
    new Set([...(current.guidelineChecklist ?? []), ...delta.guidelineChecklist]),
  );

  const mergedNotes: Record<string, NoteAnnotation> = { ...current.noteAnnotations };
  for (const [noteId, incoming] of Object.entries(delta.noteAnnotations)) {
    const existing = mergedNotes[noteId];
    if (!existing || incoming.updatedAt >= existing.updatedAt) {
      mergedNotes[noteId] = incoming;
    }
  }

  const mergedWritten: Record<string, WrittenSubmission> = { ...current.writtenSubmissions };
  for (const [promptId, incoming] of Object.entries(delta.writtenSubmissions)) {
    const existing = mergedWritten[promptId];
    if (!existing || incoming.updatedAt >= existing.updatedAt) {
      mergedWritten[promptId] = incoming;
    }
  }

  const routineById = new Map<string, RoutineBlock>();
  for (const r of current.routineBlocks) routineById.set(r.id, r);
  for (const r of delta.routineBlocks) routineById.set(r.id, r);
  const mergedRoutine = Array.from(routineById.values()).sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );

  const existingCardIds = new Set(current.flashcards.map((f) => f.id));
  const extraCards = delta.customFlashcards.filter((f) => !existingCardIds.has(f.id));
  const mergedFlashcards = [...extraCards, ...current.flashcards].map((fc) => {
    const prog = delta.flashcardProgress[fc.id];
    if (!prog) return fc;
    return prog.reviewCount >= fc.reviewCount ? { ...fc, ...prog } : fc;
  });

  const existingVocabIds = new Set(current.vocabItems.map((v) => v.id));
  const extraVocab = delta.customVocab.filter((v) => !existingVocabIds.has(v.id));
  const bookmarkedVocabSet = new Set(delta.vocabBookmarkedIds);
  const mergedVocab = [...extraVocab, ...current.vocabItems].map((v) =>
    bookmarkedVocabSet.has(v.id) ? { ...v, isBookmarked: true } : v,
  );

  return {
    completedSyllabusIds: mergedCompleted,
    noteAnnotations: mergedNotes,
    bookmarkedQuestionIds: mergedBookmarks,
    wrongQuestionIds: mergedWrong,
    writtenSubmissions: mergedWritten,
    vivaChecklist: mergedViva,
    guidelineChecklist: mergedGuideline,
    routineBlocks: mergedRoutine,
    flashcards: mergedFlashcards,
    vocabItems: mergedVocab,
    reminder: delta.reminder ?? current.reminder,
  };
}
