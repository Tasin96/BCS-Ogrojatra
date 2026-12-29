import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  CurrentAffairsItem,
  ExamStage,
  ExamSubject,
  FlashcardConfidence,
  FlashcardItem,
  NoteAnnotation,
  NoticeItem,
  QuestionItem,
  ReminderSettings,
  RoutineBlock,
  StudyNote,
  SubjectProgress,
  SyllabusNode,
  TestAttempt,
  UserStreak,
  VivaQuestion,
  VocabItem,
  WrittenPrompt,
  WrittenSubmission,
} from '../types/domain';
import { EXAM_STAGES_REFERENCE, EXAM_SUBJECTS_REFERENCE } from './examCatalog';
import {
  SEED_FLASHCARDS,
  SEED_QUESTIONS,
  SEED_STUDY_NOTES,
  SEED_SYLLABUS_NODES,
  SEED_VIVA_QUESTIONS,
  SEED_VOCAB,
  SEED_WRITTEN_PROMPTS,
} from './contentSeed';
import { PREVIOUS_YEAR_QUESTIONS } from './previousYearsSeed';
import { LEGACY_PREVIOUS_YEAR_QUESTIONS } from './previousYearsLegacySeed';
import { PYQ_30_TO_34_QUESTIONS } from './previousYears30to34Seed';
import { PYQ_25_TO_29_QUESTIONS } from './previousYears25to29Seed';
import {
  VERIFIED_CA_QUESTIONS,
  VERIFIED_CURRENT_AFFAIRS,
} from './verifiedCurrentAffairs';
import {
  EXTRA_FLASHCARDS,
  EXTRA_STUDY_NOTES,
  EXTRA_SYLLABUS_NODES,
  EXTRA_VOCAB,
} from './masterLibrary';
import {
  DEEP_FLASHCARDS,
  DEEP_STUDY_NOTES,
  DEEP_SYLLABUS_NODES,
  DEEP_VOCAB,
} from './deepNotesLibrary';
import { DEEP_PRACTICE_QUESTIONS } from './deepPracticeQuestions';
import {
  MEGA_FLASHCARDS,
  MEGA_QUESTIONS,
  MEGA_STUDY_NOTES,
  MEGA_VIVA_QUESTIONS,
  MEGA_VOCAB,
  MEGA_WRITTEN_PROMPTS,
} from './megaExpansionPack';
import {
  SUPER_FLASHCARDS,
  SUPER_QUESTIONS,
  SUPER_STUDY_NOTES,
} from './superRevisionPack';
import {
  ALL_SUBJ_FLASHCARDS,
  ALL_SUBJ_NOTES,
  ALL_SUBJ_QUESTIONS,
  ALL_SUBJ_VOCAB,
  ALL_SUBJ_WRITTEN_PROMPTS,
} from './allSubjectsExpansionPack';
import { useAuth } from '../auth/AuthContext';
import { getSupabaseClient } from '../lib/supabase';
import { generateId } from '../lib/url';
import { SupabasePlatformRepository } from './repositories/supabasePlatformRepository';
import {
  clearAllOfflineData,
  clearSyncQueueItem,
  enqueueSyncMutation,
  getSyncQueue,
  listOfflinePacks,
  saveOfflinePack,
  type CachedPackRecord,
} from './offline/indexedDb';
import {
  extractStudyStateDelta,
  mergeStudyStateDelta,
  userStudyStateDeltaSchema,
} from '../lib/studyStateBackup';

const BASE_FLASHCARD_IDS = new Set(
  [
    ...SUPER_FLASHCARDS,
    ...ALL_SUBJ_FLASHCARDS,
    ...SEED_FLASHCARDS,
    ...EXTRA_FLASHCARDS,
    ...DEEP_FLASHCARDS,
    ...MEGA_FLASHCARDS,
  ].map((fc) => fc.id),
);

const BASE_VOCAB_IDS = new Set(
  [...SEED_VOCAB, ...EXTRA_VOCAB, ...DEEP_VOCAB, ...MEGA_VOCAB, ...ALL_SUBJ_VOCAB].map(
    (v) => v.id,
  ),
);

const EMPTY_STREAK: UserStreak = {
  currentStreak: 0,
  longestStreak: 0,
  lastStudyDate: null,
};

interface PersistedUserState {
  syllabusNodes: SyllabusNode[];
  completedSyllabusIds: string[];
  notes: StudyNote[];
  noteAnnotations: Record<string, NoteAnnotation>;
  questions: QuestionItem[];
  bookmarkedQuestionIds: string[];
  wrongQuestionIds: string[];
  writtenPrompts: WrittenPrompt[];
  writtenSubmissions: Record<string, WrittenSubmission>;
  vivaQuestions: VivaQuestion[];
  vivaChecklist: string[];
  guidelineChecklist: string[];
  currentAffairs: CurrentAffairsItem[];
  routineBlocks: RoutineBlock[];
  flashcards: FlashcardItem[];
  vocabItems: VocabItem[];
  reminder: ReminderSettings;
  lastSyncedAt: string | null;
}

function getStorageKey(userId: string): string {
  return `bcs_ogrojatra_user_${userId}_v2`;
}

function mergeById<T extends { id: string }>(existing: T[], additions: T[]): T[] {
  const seen = new Set(existing.map((item) => item.id));
  const missing = additions.filter((item) => !seen.has(item.id));
  return missing.length > 0 ? [...existing, ...missing] : existing;
}

/**
 * Clean initial state for a real learner:
 * - Zero fake personal progress, bookmarks, tasks, attempts, streaks, or placeholder notices.
 * - Curated original BCS study materials, verified 40th–46th PYQs, flashcards & vocab are ready immediately.
 */
function createInitialUserState(): PersistedUserState {
  return {
    syllabusNodes: [...SEED_SYLLABUS_NODES, ...EXTRA_SYLLABUS_NODES, ...DEEP_SYLLABUS_NODES],
    completedSyllabusIds: [],
    notes: [
      ...SUPER_STUDY_NOTES,
      ...ALL_SUBJ_NOTES,
      ...SEED_STUDY_NOTES,
      ...EXTRA_STUDY_NOTES,
      ...DEEP_STUDY_NOTES,
      ...MEGA_STUDY_NOTES,
    ],
    noteAnnotations: {},
    questions: [
      ...PREVIOUS_YEAR_QUESTIONS,
      ...LEGACY_PREVIOUS_YEAR_QUESTIONS,
      ...PYQ_30_TO_34_QUESTIONS,
      ...PYQ_25_TO_29_QUESTIONS,
      ...VERIFIED_CA_QUESTIONS,
      ...SUPER_QUESTIONS,
      ...ALL_SUBJ_QUESTIONS,
      ...DEEP_PRACTICE_QUESTIONS,
      ...MEGA_QUESTIONS,
      ...SEED_QUESTIONS,
    ],
    bookmarkedQuestionIds: [],
    wrongQuestionIds: [],
    writtenPrompts: [...SEED_WRITTEN_PROMPTS, ...MEGA_WRITTEN_PROMPTS, ...ALL_SUBJ_WRITTEN_PROMPTS],
    writtenSubmissions: {},
    vivaQuestions: [...SEED_VIVA_QUESTIONS, ...MEGA_VIVA_QUESTIONS],
    vivaChecklist: [],
    guidelineChecklist: [],
    currentAffairs: VERIFIED_CURRENT_AFFAIRS,
    routineBlocks: [],
    flashcards: [
      ...SUPER_FLASHCARDS,
      ...ALL_SUBJ_FLASHCARDS,
      ...SEED_FLASHCARDS,
      ...EXTRA_FLASHCARDS,
      ...DEEP_FLASHCARDS,
      ...MEGA_FLASHCARDS,
    ],
    vocabItems: [...SEED_VOCAB, ...EXTRA_VOCAB, ...DEEP_VOCAB, ...MEGA_VOCAB, ...ALL_SUBJ_VOCAB],
    reminder: { enabled: false, time: '20:00', lastNotifiedDate: null },
    lastSyncedAt: null,
  };
}

function loadUserState(userId: string | null): PersistedUserState {
  if (!userId) return createInitialUserState();
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return createInitialUserState();
    const parsed = JSON.parse(raw) as Partial<PersistedUserState>;
    const merged = { ...createInitialUserState(), ...parsed };
    merged.questions = mergeById(merged.questions, [
      ...PREVIOUS_YEAR_QUESTIONS,
      ...LEGACY_PREVIOUS_YEAR_QUESTIONS,
      ...PYQ_30_TO_34_QUESTIONS,
      ...PYQ_25_TO_29_QUESTIONS,
      ...VERIFIED_CA_QUESTIONS,
      ...SUPER_QUESTIONS,
      ...ALL_SUBJ_QUESTIONS,
      ...DEEP_PRACTICE_QUESTIONS,
      ...MEGA_QUESTIONS,
    ]);
    merged.syllabusNodes = mergeById(merged.syllabusNodes, [...EXTRA_SYLLABUS_NODES, ...DEEP_SYLLABUS_NODES]);
    merged.notes = mergeById(merged.notes, [
      ...SUPER_STUDY_NOTES,
      ...ALL_SUBJ_NOTES,
      ...EXTRA_STUDY_NOTES,
      ...DEEP_STUDY_NOTES,
      ...MEGA_STUDY_NOTES,
    ]);
    merged.currentAffairs = mergeById(merged.currentAffairs, VERIFIED_CURRENT_AFFAIRS);
    merged.writtenPrompts = mergeById(merged.writtenPrompts, [
      ...SEED_WRITTEN_PROMPTS,
      ...MEGA_WRITTEN_PROMPTS,
      ...ALL_SUBJ_WRITTEN_PROMPTS,
    ]);
    merged.vivaQuestions = mergeById(merged.vivaQuestions, [...SEED_VIVA_QUESTIONS, ...MEGA_VIVA_QUESTIONS]);
    merged.flashcards = mergeById(merged.flashcards, [
      ...SUPER_FLASHCARDS,
      ...ALL_SUBJ_FLASHCARDS,
      ...EXTRA_FLASHCARDS,
      ...DEEP_FLASHCARDS,
      ...MEGA_FLASHCARDS,
    ]);
    merged.vocabItems = mergeById(merged.vocabItems, [
      ...EXTRA_VOCAB,
      ...DEEP_VOCAB,
      ...MEGA_VOCAB,
      ...ALL_SUBJ_VOCAB,
    ]);
    return merged;
  } catch {
    return createInitialUserState();
  }
}

interface PlatformContextValue extends PersistedUserState {
  stages: ExamStage[];
  subjects: ExamSubject[];
  notices: NoticeItem[];
  attempts: TestAttempt[];
  streak: UserStreak;
  dbSubjectIdByCode: Map<string, string>;
  derivedSubjectProgress: SubjectProgress[];
  offlinePacks: CachedPackRecord[];
  pendingSyncCount: number;
  toggleSyllabusNode: (nodeId: string) => void;
  addSyllabusNode: (node: Omit<SyllabusNode, 'id' | 'updatedAt'>) => void;
  deleteSyllabusNode: (nodeId: string) => void;
  toggleNoteBookmark: (noteId: string) => void;
  toggleNoteHighlight: (noteId: string, paragraphText: string) => void;
  upsertNote: (note: Omit<StudyNote, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteNote: (noteId: string) => void;
  toggleQuestionBookmark: (questionId: string) => void;
  recordWrongQuestions: (questionIds: string[]) => void;
  markQuestionMastered: (questionId: string) => void;
  clearErrorLog: () => void;
  upsertQuestion: (question: Omit<QuestionItem, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  bulkImportQuestions: (items: QuestionItem[]) => Promise<void>;
  deleteQuestion: (questionId: string) => Promise<void>;
  recordTestAttempt: (attempt: Omit<TestAttempt, 'id' | 'takenAt'>) => Promise<TestAttempt>;
  saveWrittenSubmission: (submission: Omit<WrittenSubmission, 'updatedAt'>) => void;
  toggleVivaChecklist: (itemKey: string) => void;
  toggleGuidelineChecklist: (itemId: string) => void;
  resetGuidelineChecklist: () => void;
  upsertNotice: (notice: Omit<NoticeItem, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteNotice: (noticeId: string) => Promise<void>;
  updateExamStage: (stage: ExamStage) => Promise<void>;
  updateExamSubject: (subject: ExamSubject) => Promise<void>;
  addRoutineBlock: (block: Omit<RoutineBlock, 'id'>) => void;
  deleteRoutineBlock: (blockId: string) => void;
  addFlashcard: (card: Omit<FlashcardItem, 'id' | 'confidence' | 'reviewCount' | 'nextReviewAt'>) => void;
  rateFlashcard: (cardId: string, confidence: FlashcardConfidence) => void;
  deleteFlashcard: (cardId: string) => void;
  addVocab: (item: Omit<VocabItem, 'id' | 'isBookmarked'>) => void;
  toggleVocabBookmark: (vocabId: string) => void;
  deleteVocab: (vocabId: string) => void;
  updateReminder: (next: Partial<ReminderSettings>) => void;
  downloadOfflineStudyPack: () => Promise<number>;
  syncNow: () => Promise<void>;
  clearOfflineCache: () => Promise<void>;
  refreshLiveData: () => Promise<void>;
  exportStudyBackup: () => string;
  importStudyBackup: (rawJson: string) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, setState] = useState<PersistedUserState>(() => loadUserState(userId));
  const [stages, setStages] = useState<ExamStage[]>(EXAM_STAGES_REFERENCE);
  const [dbSubjects, setDbSubjects] = useState<ExamSubject[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [streak, setStreak] = useState<UserStreak>(EMPTY_STREAK);
  const [offlinePacks, setOfflinePacks] = useState<CachedPackRecord[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Switch cleanly to each authenticated user's isolated state (zero cross-user leakage)
  useEffect(() => {
    setState(loadUserState(userId));
    if (!userId) {
      setAttempts([]);
      setStreak(EMPTY_STREAK);
      setNotices([]);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    try {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, userId]);

  const inFlightRefreshRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const remoteHydratedUserRef = useRef<string | null>(null);
  const cloudSyncSupportedRef = useRef<boolean>(true);
  const lastUploadedSigRef = useRef<string>('');
  const syncTimerRef = useRef<number | null>(null);

  const refreshLiveData = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) return;
    const requestKey = userId ?? 'anon';
    if (inFlightRefreshRef.current?.key === requestKey) {
      return inFlightRefreshRef.current.promise;
    }

    const promise = (async () => {
      const repo = new SupabasePlatformRepository(client);
      const catalog = await repo.fetchExamCatalog();
      if (catalog.stages.length > 0) setStages(catalog.stages);
      if (catalog.subjects.length > 0) setDbSubjects(catalog.subjects);
      setNotices(catalog.notices);

      if (userId) {
        const [stats, remoteDelta] = await Promise.all([
          repo.fetchUserStats(userId),
          repo.fetchUserStudyState(userId).catch(() => null),
        ]);
        setAttempts(stats.attempts);
        setStreak(stats.streak);
        if (remoteDelta) {
          setState((prev) => ({
            ...prev,
            ...mergeStudyStateDelta(prev, remoteDelta),
            lastSyncedAt: remoteDelta.updatedAt,
          }));
        }
        remoteHydratedUserRef.current = userId;
      }
    })().finally(() => {
      if (inFlightRefreshRef.current?.promise === promise) {
        inFlightRefreshRef.current = null;
      }
    });

    inFlightRefreshRef.current = { key: requestKey, promise };
    return promise;
  }, [userId]);

  useEffect(() => {
    remoteHydratedUserRef.current = null;
    lastUploadedSigRef.current = '';
    void refreshLiveData().catch(() => {
      // Keep cached catalog on transient offline load
    });
  }, [refreshLiveData]);

  // Debounced automatic cross-device cloud sync when authenticated learner updates progress
  useEffect(() => {
    if (!userId || remoteHydratedUserRef.current !== userId || !cloudSyncSupportedRef.current) {
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const client = getSupabaseClient();
    if (!client) return;

    const delta = extractStudyStateDelta(state, BASE_FLASHCARD_IDS, BASE_VOCAB_IDS);
    const sig = JSON.stringify({ ...delta, updatedAt: '' });
    if (sig === lastUploadedSigRef.current) return;

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      const repo = new SupabasePlatformRepository(client);
      void repo
        .upsertUserStudyState(userId, delta)
        .then((supported) => {
          cloudSyncSupportedRef.current = supported;
          if (supported) {
            lastUploadedSigRef.current = sig;
          }
        })
        .catch(() => {
          // Transient offline/network error — local copy remains intact and retries on next change or Sync Now
        });
    }, 1500);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [userId, state]);

  // Keep reference subject IDs consistent for curated syllabus/questions while exposing live DB marks/metadata
  const subjects = useMemo<ExamSubject[]>(() => {
    if (dbSubjects.length === 0) return EXAM_SUBJECTS_REFERENCE;
    const dbByCode = new Map(dbSubjects.map((s) => [s.code, s]));
    const merged = EXAM_SUBJECTS_REFERENCE.map((ref) => {
      const live = dbByCode.get(ref.code);
      if (!live) return ref;
      return {
        ...ref,
        nameBn: live.nameBn,
        nameEn: live.nameEn,
        marks: live.marks,
        questionCount: live.questionCount,
        sortOrder: live.sortOrder,
        sourceLabel: live.sourceLabel,
        sourceUrl: live.sourceUrl,
        updatedAt: live.updatedAt,
      };
    });
    const refCodes = new Set(EXAM_SUBJECTS_REFERENCE.map((r) => r.code));
    for (const extra of dbSubjects) {
      if (!refCodes.has(extra.code)) merged.push(extra);
    }
    return merged;
  }, [dbSubjects]);

  const dbSubjectIdByCode = useMemo(
    () => new Map(dbSubjects.map((s) => [s.code, s.id])),
    [dbSubjects],
  );

  const refSubjectCodeById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.code])),
    [subjects],
  );

  const refreshOfflineMeta = useCallback(async () => {
    try {
      const [packs, queue] = await Promise.all([listOfflinePacks(), getSyncQueue()]);
      setOfflinePacks(packs);
      setPendingSyncCount(queue.length);
    } catch {
      // Ignore in restricted environments
    }
  }, []);

  useEffect(() => {
    void refreshOfflineMeta();
  }, [refreshOfflineMeta]);

  const queueSync = useCallback(
    async (entityType: string, action: 'upsert' | 'delete', payload: Record<string, unknown>) => {
      try {
        await enqueueSyncMutation({
          idempotencyKey: generateId(`${entityType}-${action}`),
          entityType,
          action,
          payload,
        });
        await refreshOfflineMeta();
      } catch {
        // Offline queue is best-effort
      }
    },
    [refreshOfflineMeta],
  );

  const derivedSubjectProgress = useMemo<SubjectProgress[]>(() => {
    const completedSet = new Set(state.completedSyllabusIds);
    const countsBySubject = new Map<string, { completed: number; total: number }>();

    for (const node of state.syllabusNodes) {
      if (node.level !== 'subtopic') continue;
      const bucket = countsBySubject.get(node.subjectId) ?? { completed: 0, total: 0 };
      bucket.total += 1;
      if (completedSet.has(node.id)) bucket.completed += 1;
      countsBySubject.set(node.subjectId, bucket);
    }

    const accuracyBySubject = new Map<string, { correct: number; attempted: number }>();
    for (const attempt of attempts) {
      if (attempt.subjectId) {
        const b = accuracyBySubject.get(attempt.subjectId) ?? { correct: 0, attempted: 0 };
        b.correct += attempt.correctCount;
        b.attempted += attempt.correctCount + attempt.wrongCount;
        accuracyBySubject.set(attempt.subjectId, b);
      } else if (attempt.subjectBreakdown) {
        for (const sub of attempt.subjectBreakdown) {
          const b = accuracyBySubject.get(sub.subjectId) ?? { correct: 0, attempted: 0 };
          b.correct += sub.correct;
          b.attempted += sub.correct + sub.wrong;
          accuracyBySubject.set(sub.subjectId, b);
        }
      }
    }

    const now = new Date().toISOString();
    return subjects
      .filter((s) => s.stageId === 'preliminary')
      .map((subject) => {
        const counts = countsBySubject.get(subject.id) ?? { completed: 0, total: 0 };
        const acc = accuracyBySubject.get(subject.id);
        return {
          subjectId: subject.id,
          completedTopics: counts.completed,
          totalTopics: counts.total,
          accuracyPct:
            acc && acc.attempted > 0 ? Math.round((acc.correct / acc.attempted) * 100) : null,
          updatedAt: now,
        };
      });
  }, [state.syllabusNodes, state.completedSyllabusIds, subjects, attempts]);

  const toggleSyllabusNode = useCallback(
    (nodeId: string) => {
      setState((prev) => {
        const exists = prev.completedSyllabusIds.includes(nodeId);
        return {
          ...prev,
          completedSyllabusIds: exists
            ? prev.completedSyllabusIds.filter((id) => id !== nodeId)
            : [...prev.completedSyllabusIds, nodeId],
        };
      });
      void queueSync('syllabus_progress', 'upsert', { nodeId });
    },
    [queueSync],
  );

  const addSyllabusNode = useCallback((node: Omit<SyllabusNode, 'id' | 'updatedAt'>) => {
    const next: SyllabusNode = { ...node, id: generateId('syl'), updatedAt: new Date().toISOString() };
    setState((prev) => ({ ...prev, syllabusNodes: [...prev.syllabusNodes, next] }));
  }, []);

  const deleteSyllabusNode = useCallback((nodeId: string) => {
    setState((prev) => ({
      ...prev,
      syllabusNodes: prev.syllabusNodes.filter((n) => n.id !== nodeId && n.parentId !== nodeId),
      completedSyllabusIds: prev.completedSyllabusIds.filter((id) => id !== nodeId),
    }));
  }, []);

  const toggleNoteBookmark = useCallback(
    (noteId: string) => {
      setState((prev) => {
        const existing = prev.noteAnnotations[noteId] ?? {
          noteId,
          isBookmarked: false,
          highlights: [],
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          noteAnnotations: {
            ...prev.noteAnnotations,
            [noteId]: {
              ...existing,
              isBookmarked: !existing.isBookmarked,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      void queueSync('note_bookmark', 'upsert', { noteId });
    },
    [queueSync],
  );

  const toggleNoteHighlight = useCallback(
    (noteId: string, paragraphText: string) => {
      setState((prev) => {
        const existing = prev.noteAnnotations[noteId] ?? {
          noteId,
          isBookmarked: false,
          highlights: [],
          updatedAt: new Date().toISOString(),
        };
        const has = existing.highlights.includes(paragraphText);
        return {
          ...prev,
          noteAnnotations: {
            ...prev.noteAnnotations,
            [noteId]: {
              ...existing,
              highlights: has
                ? existing.highlights.filter((h) => h !== paragraphText)
                : [...existing.highlights, paragraphText],
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      void queueSync('note_highlight', 'upsert', { noteId });
    },
    [queueSync],
  );

  const upsertNote = useCallback((note: Omit<StudyNote, 'id' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      if (note.id) {
        return {
          ...prev,
          notes: prev.notes.map((n) => (n.id === note.id ? { ...note, id: note.id, updatedAt: now } : n)),
        };
      }
      return { ...prev, notes: [{ ...note, id: generateId('note'), updatedAt: now }, ...prev.notes] };
    });
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }));
  }, []);

  const toggleQuestionBookmark = useCallback(
    (questionId: string) => {
      setState((prev) => {
        const exists = prev.bookmarkedQuestionIds.includes(questionId);
        return {
          ...prev,
          bookmarkedQuestionIds: exists
            ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
            : [...prev.bookmarkedQuestionIds, questionId],
        };
      });
      void queueSync('question_bookmark', 'upsert', { questionId });
    },
    [queueSync],
  );

  const recordWrongQuestions = useCallback((questionIds: string[]) => {
    if (questionIds.length === 0) return;
    setState((prev) => {
      const merged = new Set([...prev.wrongQuestionIds, ...questionIds]);
      return { ...prev, wrongQuestionIds: Array.from(merged) };
    });
  }, []);

  const markQuestionMastered = useCallback((questionId: string) => {
    setState((prev) => ({
      ...prev,
      wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
    }));
  }, []);

  const clearErrorLog = useCallback(() => {
    setState((prev) => ({ ...prev, wrongQuestionIds: [] }));
  }, []);

  const upsertQuestion = useCallback(
    async (question: Omit<QuestionItem, 'id' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      const created: QuestionItem = {
        ...question,
        id: question.id ?? generateId('q'),
        isSample: false,
        updatedAt: now,
      };
      const client = getSupabaseClient();
      if (client && user?.role === 'admin') {
        const repo = new SupabasePlatformRepository(client);
        await repo.adminBulkInsertQuestions([created], dbSubjectIdByCode, refSubjectCodeById);
      }
      setState((prev) => {
        if (question.id) {
          return {
            ...prev,
            questions: prev.questions.map((q) => (q.id === question.id ? created : q)),
          };
        }
        return { ...prev, questions: [created, ...prev.questions] };
      });
    },
    [user?.role, dbSubjectIdByCode, refSubjectCodeById],
  );

  const bulkImportQuestions = useCallback(
    async (items: QuestionItem[]) => {
      const client = getSupabaseClient();
      if (client && user?.role === 'admin') {
        const repo = new SupabasePlatformRepository(client);
        await repo.adminBulkInsertQuestions(items, dbSubjectIdByCode, refSubjectCodeById);
      }
      setState((prev) => ({ ...prev, questions: [...items, ...prev.questions] }));
    },
    [user?.role, dbSubjectIdByCode, refSubjectCodeById],
  );

  const deleteQuestion = useCallback(
    async (questionId: string) => {
      const client = getSupabaseClient();
      if (client && user?.role === 'admin') {
        const repo = new SupabasePlatformRepository(client);
        await repo.adminDeleteQuestion(questionId);
      }
      setState((prev) => ({
        ...prev,
        questions: prev.questions.filter((q) => q.id !== questionId),
        bookmarkedQuestionIds: prev.bookmarkedQuestionIds.filter((id) => id !== questionId),
        wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
      }));
    },
    [user?.role],
  );

  const recordTestAttempt = useCallback(
    async (attempt: Omit<TestAttempt, 'id' | 'takenAt'>): Promise<TestAttempt> => {
      const client = getSupabaseClient();
      if (!client || !userId) {
        throw new Error('Authentication required to save test attempts.');
      }
      const code = attempt.subjectId ? refSubjectCodeById.get(attempt.subjectId) : undefined;
      const resolvedSubjectUuid = code ? (dbSubjectIdByCode.get(code) ?? null) : null;
      const repo = new SupabasePlatformRepository(client);
      const { saved, streak: nextStreak } = await repo.recordTestAttempt(
        userId,
        { ...attempt, userId, isSample: false },
        resolvedSubjectUuid,
      );
      setAttempts((prev) => [...prev, saved]);
      setStreak(nextStreak);
      return saved;
    },
    [userId, refSubjectCodeById, dbSubjectIdByCode],
  );

  const saveWrittenSubmission = useCallback(
    (submission: Omit<WrittenSubmission, 'updatedAt'>) => {
      const full: WrittenSubmission = { ...submission, updatedAt: new Date().toISOString() };
      setState((prev) => ({
        ...prev,
        writtenSubmissions: { ...prev.writtenSubmissions, [full.promptId]: full },
      }));
      void queueSync('written_submission', 'upsert', { promptId: full.promptId });
    },
    [queueSync],
  );

  const toggleVivaChecklist = useCallback((itemKey: string) => {
    setState((prev) => {
      const exists = prev.vivaChecklist.includes(itemKey);
      return {
        ...prev,
        vivaChecklist: exists
          ? prev.vivaChecklist.filter((k) => k !== itemKey)
          : [...prev.vivaChecklist, itemKey],
      };
    });
  }, []);

  const toggleGuidelineChecklist = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.guidelineChecklist.includes(itemId);
      return {
        ...prev,
        guidelineChecklist: exists
          ? prev.guidelineChecklist.filter((id) => id !== itemId)
          : [...prev.guidelineChecklist, itemId],
      };
    });
  }, []);

  const resetGuidelineChecklist = useCallback(() => {
    setState((prev) => ({ ...prev, guidelineChecklist: [] }));
  }, []);

  const upsertNotice = useCallback(
    async (notice: Omit<NoticeItem, 'id' | 'updatedAt'> & { id?: string }) => {
      const client = getSupabaseClient();
      if (!client || user?.role !== 'admin') {
        throw new Error('Admin privileges required to publish notices.');
      }
      const repo = new SupabasePlatformRepository(client);
      const saved = await repo.adminInsertNotice(notice);
      setNotices((prev) => [saved, ...prev]);
    },
    [user?.role],
  );

  const deleteNotice = useCallback(
    async (noticeId: string) => {
      const client = getSupabaseClient();
      if (!client || user?.role !== 'admin') {
        throw new Error('Admin privileges required to delete notices.');
      }
      const repo = new SupabasePlatformRepository(client);
      await repo.adminDeleteNotice(noticeId);
      setNotices((prev) => prev.filter((n) => n.id !== noticeId));
    },
    [user?.role],
  );

  const updateExamStage = useCallback(
    async (stage: ExamStage) => {
      const client = getSupabaseClient();
      if (!client || user?.role !== 'admin') {
        throw new Error('Admin privileges required to update exam structure.');
      }
      const repo = new SupabasePlatformRepository(client);
      await repo.adminUpsertExamStage(stage);
      await refreshLiveData();
    },
    [user?.role, refreshLiveData],
  );

  const updateExamSubject = useCallback(
    async (subject: ExamSubject) => {
      const client = getSupabaseClient();
      if (!client || user?.role !== 'admin') {
        throw new Error('Admin privileges required to update subject allocations.');
      }
      const dbId = dbSubjectIdByCode.get(subject.code);
      const repo = new SupabasePlatformRepository(client);
      await repo.adminUpsertExamSubject(dbId ? { ...subject, id: dbId } : subject);
      await refreshLiveData();
    },
    [user?.role, dbSubjectIdByCode, refreshLiveData],
  );

  const addRoutineBlock = useCallback((block: Omit<RoutineBlock, 'id'>) => {
    setState((prev) => ({
      ...prev,
      routineBlocks: [...prev.routineBlocks, { ...block, id: generateId('rt') }].sort((a, b) =>
        a.startTime.localeCompare(b.startTime),
      ),
    }));
  }, []);

  const deleteRoutineBlock = useCallback((blockId: string) => {
    setState((prev) => ({
      ...prev,
      routineBlocks: prev.routineBlocks.filter((b) => b.id !== blockId),
    }));
  }, []);

  const addFlashcard = useCallback(
    (card: Omit<FlashcardItem, 'id' | 'confidence' | 'reviewCount' | 'nextReviewAt'>) => {
      const next: FlashcardItem = {
        ...card,
        id: generateId('fc'),
        confidence: 'new',
        reviewCount: 0,
        nextReviewAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, flashcards: [next, ...prev.flashcards] }));
    },
    [],
  );

  const rateFlashcard = useCallback((cardId: string, confidence: FlashcardConfidence) => {
    const delayDays = confidence === 'again' ? 0 : confidence === 'good' ? 3 : 7;
    const nextDate = new Date(Date.now() + delayDays * 86_400_000).toISOString();
    setState((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((fc) =>
        fc.id === cardId
          ? { ...fc, confidence, reviewCount: fc.reviewCount + 1, nextReviewAt: nextDate }
          : fc,
      ),
    }));
  }, []);

  const deleteFlashcard = useCallback((cardId: string) => {
    setState((prev) => ({ ...prev, flashcards: prev.flashcards.filter((fc) => fc.id !== cardId) }));
  }, []);

  const addVocab = useCallback((item: Omit<VocabItem, 'id' | 'isBookmarked'>) => {
    setState((prev) => ({
      ...prev,
      vocabItems: [{ ...item, id: generateId('vc'), isBookmarked: false }, ...prev.vocabItems],
    }));
  }, []);

  const toggleVocabBookmark = useCallback((vocabId: string) => {
    setState((prev) => ({
      ...prev,
      vocabItems: prev.vocabItems.map((v) =>
        v.id === vocabId ? { ...v, isBookmarked: !v.isBookmarked } : v,
      ),
    }));
  }, []);

  const deleteVocab = useCallback((vocabId: string) => {
    setState((prev) => ({ ...prev, vocabItems: prev.vocabItems.filter((v) => v.id !== vocabId) }));
  }, []);

  const updateReminder = useCallback((next: Partial<ReminderSettings>) => {
    setState((prev) => ({ ...prev, reminder: { ...prev.reminder, ...next } }));
  }, []);

  // Actually fire daily study reminder notification once per day while app is open
  useEffect(() => {
    if (!state.reminder.enabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    const checkAndNotify = () => {
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (state.reminder.lastNotifiedDate === todayIso) return;
      const parts = state.reminder.time.split(':');
      const hh = Number(parts[0]);
      const mm = Number(parts[1]);
      if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const targetMins = hh * 60 + mm;
      if (currentMins >= targetMins) {
        try {
          new Notification('বিসিএস অগ্রযাত্রা — পড়ার সময় হয়েছে', {
            body: 'আজকের সিলেবাস লক্ষ্য ও মডেল টেস্ট রিভিশন শুরু করুন।',
            icon: '/icons/app-mark.svg',
          });
          setState((prev) => ({
            ...prev,
            reminder: { ...prev.reminder, lastNotifiedDate: todayIso },
          }));
        } catch {
          // Ignore Notification errors in restricted WebViews
        }
      }
    };

    checkAndNotify();
    const timerId = window.setInterval(checkAndNotify, 30_000);
    return () => window.clearInterval(timerId);
  }, [state.reminder.enabled, state.reminder.time, state.reminder.lastNotifiedDate]);

  const downloadOfflineStudyPack = useCallback(async () => {
    const pack = {
      stages,
      subjects,
      syllabusNodes: state.syllabusNodes,
      notes: state.notes,
      questions: state.questions,
      savedQuestionIds: state.bookmarkedQuestionIds,
    };
    const record = await saveOfflinePack('study_core_pack_v2', pack);
    await refreshOfflineMeta();
    return record.sizeBytes;
  }, [stages, subjects, state, refreshOfflineMeta]);

  const syncNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Cannot sync while offline.');
    }
    const client = getSupabaseClient();
    if (client && userId) {
      const repo = new SupabasePlatformRepository(client);
      const delta = extractStudyStateDelta(state, BASE_FLASHCARD_IDS, BASE_VOCAB_IDS);
      const supported = await repo.upsertUserStudyState(userId, delta);
      cloudSyncSupportedRef.current = supported;
      if (supported) {
        lastUploadedSigRef.current = JSON.stringify({ ...delta, updatedAt: '' });
      }
    }
    await refreshLiveData();
    await saveOfflinePack('study_core_pack_v2', {
      stages,
      subjects,
      syllabusNodes: state.syllabusNodes,
      notes: state.notes,
      questions: state.questions,
      completedSyllabusIds: state.completedSyllabusIds,
      noteAnnotations: state.noteAnnotations,
      bookmarkedQuestionIds: state.bookmarkedQuestionIds,
    });

    const pending = await getSyncQueue();
    for (const item of pending) {
      await clearSyncQueueItem(item.idempotencyKey);
    }

    setState((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
    await refreshOfflineMeta();
  }, [userId, refreshLiveData, stages, subjects, state, refreshOfflineMeta]);

  const exportStudyBackup = useCallback((): string => {
    const delta = extractStudyStateDelta(state, BASE_FLASHCARD_IDS, BASE_VOCAB_IDS);
    return JSON.stringify(delta, null, 2);
  }, [state]);

  const importStudyBackup = useCallback(
    async (rawJson: string): Promise<void> => {
      if (rawJson.length > 2 * 1024 * 1024) {
        throw new Error('Backup file must be 2 MB or smaller.');
      }
      let parsedRaw: unknown;
      try {
        parsedRaw = JSON.parse(rawJson);
      } catch {
        throw new Error('Invalid JSON backup file.');
      }
      const result = userStudyStateDeltaSchema.safeParse(parsedRaw);
      if (!result.success) {
        throw new Error('Backup file format is invalid or corrupted.');
      }
      let mergedNext: PersistedUserState | null = null;
      setState((prev) => {
        const next = {
          ...prev,
          ...mergeStudyStateDelta(prev, result.data),
          lastSyncedAt: new Date().toISOString(),
        };
        mergedNext = next;
        return next;
      });
      const client = getSupabaseClient();
      if (client && userId && mergedNext && (typeof navigator === 'undefined' || navigator.onLine)) {
        const repo = new SupabasePlatformRepository(client);
        const delta = extractStudyStateDelta(mergedNext, BASE_FLASHCARD_IDS, BASE_VOCAB_IDS);
        await repo.upsertUserStudyState(userId, delta).catch(() => false);
      }
    },
    [userId],
  );

  const clearOfflineCache = useCallback(async () => {
    await clearAllOfflineData();
    await refreshOfflineMeta();
  }, [refreshOfflineMeta]);

  const value = useMemo<PlatformContextValue>(
    () => ({
      ...state,
      stages,
      subjects,
      notices,
      attempts,
      streak,
      dbSubjectIdByCode,
      derivedSubjectProgress,
      offlinePacks,
      pendingSyncCount,
      toggleSyllabusNode,
      addSyllabusNode,
      deleteSyllabusNode,
      toggleNoteBookmark,
      toggleNoteHighlight,
      upsertNote,
      deleteNote,
      toggleQuestionBookmark,
      recordWrongQuestions,
      markQuestionMastered,
      clearErrorLog,
      upsertQuestion,
      bulkImportQuestions,
      deleteQuestion,
      recordTestAttempt,
      saveWrittenSubmission,
      toggleVivaChecklist,
      toggleGuidelineChecklist,
      resetGuidelineChecklist,
      upsertNotice,
      deleteNotice,
      updateExamStage,
      updateExamSubject,
      addRoutineBlock,
      deleteRoutineBlock,
      addFlashcard,
      rateFlashcard,
      deleteFlashcard,
      addVocab,
      toggleVocabBookmark,
      deleteVocab,
      updateReminder,
      downloadOfflineStudyPack,
      syncNow,
      clearOfflineCache,
      refreshLiveData,
      exportStudyBackup,
      importStudyBackup,
    }),
    [
      state,
      stages,
      subjects,
      notices,
      attempts,
      streak,
      dbSubjectIdByCode,
      derivedSubjectProgress,
      offlinePacks,
      pendingSyncCount,
      toggleSyllabusNode,
      addSyllabusNode,
      deleteSyllabusNode,
      toggleNoteBookmark,
      toggleNoteHighlight,
      upsertNote,
      deleteNote,
      toggleQuestionBookmark,
      recordWrongQuestions,
      markQuestionMastered,
      clearErrorLog,
      upsertQuestion,
      bulkImportQuestions,
      deleteQuestion,
      recordTestAttempt,
      saveWrittenSubmission,
      toggleVivaChecklist,
      toggleGuidelineChecklist,
      resetGuidelineChecklist,
      upsertNotice,
      deleteNotice,
      updateExamStage,
      updateExamSubject,
      addRoutineBlock,
      deleteRoutineBlock,
      addFlashcard,
      rateFlashcard,
      deleteFlashcard,
      addVocab,
      toggleVocabBookmark,
      deleteVocab,
      updateReminder,
      downloadOfflineStudyPack,
      syncNow,
      clearOfflineCache,
      refreshLiveData,
      exportStudyBackup,
      importStudyBackup,
    ],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatformData(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatformData must be used within PlatformProvider');
  }
  return ctx;
}
