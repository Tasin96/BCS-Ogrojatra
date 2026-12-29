import { describe, expect, it } from 'vitest';
import {
  extractStudyStateDelta,
  mergeStudyStateDelta,
  userStudyStateDeltaSchema,
  type SyncableUserSlice,
} from '../lib/studyStateBackup';

const makeSlice = (overrides: Partial<SyncableUserSlice> = {}): SyncableUserSlice => ({
  completedSyllabusIds: [],
  noteAnnotations: {},
  bookmarkedQuestionIds: [],
  wrongQuestionIds: [],
  writtenSubmissions: {},
  vivaChecklist: [],
  routineBlocks: [],
  flashcards: [
    {
      id: 'fc-1',
      subjectId: 'subj-bangla',
      front: 'Base card',
      back: 'Base answer',
      confidence: 'new',
      reviewCount: 0,
      nextReviewAt: '2026-12-29T00:00:00.000Z',
    },
  ],
  vocabItems: [
    {
      id: 'vc-1',
      language: 'en',
      word: 'Pragmatic',
      meaning: 'Practical',
      synonym: 'Realistic',
      example: '',
      isBookmarked: false,
    },
  ],
  reminder: { enabled: false, time: '20:00', lastNotifiedDate: null },
  ...overrides,
});

describe('Cross-device study state backup & sync helpers', () => {
  it('extracts only personal deltas and excludes unmodified base content', () => {
    const baseCards = new Set(['fc-1']);
    const baseVocab = new Set(['vc-1']);
    const slice = makeSlice({
      completedSyllabusIds: ['syl-bn-1a'],
      bookmarkedQuestionIds: ['pyq-46-bn-1'],
      wrongQuestionIds: ['pyq-46-en-1'],
      vivaChecklist: ['docs'],
      guidelineChecklist: ['chk-target-date', 'chk-pyq-analysis'],
      flashcards: [
        {
          id: 'fc-1',
          subjectId: 'subj-bangla',
          front: 'Base card',
          back: 'Base answer',
          confidence: 'good',
          reviewCount: 2,
          nextReviewAt: '2027-01-01T00:00:00.000Z',
        },
        {
          id: 'fc-custom-1',
          subjectId: null,
          front: 'Custom',
          back: 'Answer',
          confidence: 'new',
          reviewCount: 0,
          nextReviewAt: '2026-12-30T00:00:00.000Z',
        },
      ],
      vocabItems: [
        {
          id: 'vc-1',
          language: 'en',
          word: 'Pragmatic',
          meaning: 'Practical',
          synonym: 'Realistic',
          example: '',
          isBookmarked: true,
        },
        {
          id: 'vc-custom-1',
          language: 'bn',
          word: 'প্রমিত',
          meaning: 'মানসম্মত',
          synonym: '',
          example: '',
          isBookmarked: false,
        },
      ],
    });

    const delta = extractStudyStateDelta(slice, baseCards, baseVocab);
    expect(userStudyStateDeltaSchema.safeParse(delta).success).toBe(true);
    expect(delta.customFlashcards.map((c) => c.id)).toEqual(['fc-custom-1']);
    expect(delta.flashcardProgress['fc-1']?.reviewCount).toBe(2);
    expect(delta.customVocab.map((v) => v.id)).toEqual(['vc-custom-1']);
    expect(delta.vocabBookmarkedIds).toEqual(['vc-1']);

    // Merging back onto a clean device restores everything without duplicates
    const restored = mergeStudyStateDelta(makeSlice(), delta);
    expect(restored.completedSyllabusIds).toEqual(['syl-bn-1a']);
    expect(restored.bookmarkedQuestionIds).toEqual(['pyq-46-bn-1']);
    expect(restored.wrongQuestionIds).toEqual(['pyq-46-en-1']);
    expect(restored.guidelineChecklist).toEqual(['chk-target-date', 'chk-pyq-analysis']);
    expect(restored.flashcards).toHaveLength(2);
    expect(restored.flashcards.find((c) => c.id === 'fc-1')?.reviewCount).toBe(2);
    expect(restored.vocabItems).toHaveLength(2);
    expect(restored.vocabItems.find((v) => v.id === 'vc-1')?.isBookmarked).toBe(true);
  });

  it('prefers newer updatedAt annotations and rejects invalid backup payloads', () => {
    const local = makeSlice({
      noteAnnotations: {
        'note-1': {
          noteId: 'note-1',
          isBookmarked: false,
          highlights: ['old'],
          updatedAt: '2026-12-28T00:00:00.000Z',
        },
      },
    });
    const remote = userStudyStateDeltaSchema.parse({
      version: 1,
      updatedAt: '2026-12-30T00:00:00.000Z',
      noteAnnotations: {
        'note-1': {
          noteId: 'note-1',
          isBookmarked: true,
          highlights: ['new'],
          updatedAt: '2026-12-29T12:00:00.000Z',
        },
      },
    });
    const merged = mergeStudyStateDelta(local, remote);
    expect(merged.noteAnnotations['note-1']?.isBookmarked).toBe(true);
    expect(merged.noteAnnotations['note-1']?.highlights).toEqual(['new']);

    expect(userStudyStateDeltaSchema.safeParse({ version: 99 }).success).toBe(false);
    expect(
      userStudyStateDeltaSchema.safeParse({
        version: 1,
        updatedAt: '2026-12-30T00:00:00.000Z',
        routineBlocks: [{ id: 'r1', startTime: 'bad', endTime: '09:00', label: 'X', subjectId: null }],
      }).success,
    ).toBe(false);
  });
});
