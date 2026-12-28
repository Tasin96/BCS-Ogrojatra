export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'learner' | 'editor' | 'admin';
export type TaskPriority = 'low' | 'medium' | 'high';
export type NoticeCategory = 'circular' | 'exam_date' | 'result' | 'announcement';
export type QuestionType = 'previous_year' | 'practice' | 'current_affairs';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type CurrentAffairsPeriod = 'daily' | 'monthly';
export type CurrentAffairsCategory =
  | 'bangladesh'
  | 'international'
  | 'economy'
  | 'science_tech'
  | 'sports';
export type FlashcardConfidence = 'new' | 'again' | 'good' | 'easy';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: Language;
  targetBcsLabel: string;
  targetExamDate: string | null; // YYYY-MM-DD (user-defined; never fabricated)
  isDemo: boolean;
  updatedAt: string;
}

export interface ExamStage {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  totalMarks: number;
  totalQuestions: number | null;
  durationMinutes: number | null;
  negativeMarkPerWrong: number;
  sortOrder: number;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface ExamSubject {
  id: string;
  stageId: string;
  code: string;
  nameBn: string;
  nameEn: string;
  marks: number;
  questionCount: number | null;
  sortOrder: number;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface SubjectProgress {
  subjectId: string;
  completedTopics: number;
  totalTopics: number;
  accuracyPct: number | null;
  updatedAt: string;
}

export interface DailyTask {
  id: string;
  userId: string;
  subjectId: string | null;
  title: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TestAttempt {
  id: string;
  userId: string;
  stageId: string;
  subjectId: string | null;
  titleBn: string;
  titleEn: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  score: number;
  maxScore: number;
  durationSeconds: number;
  subjectBreakdown?: Array<{
    subjectId: string;
    total: number;
    correct: number;
    wrong: number;
    skipped: number;
    score: number;
  }>;
  takenAt: string;
  isSample: boolean;
}

export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
}

export interface NoticeItem {
  id: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  category: NoticeCategory;
  sourceLabel: string;
  sourceUrl: string;
  publishedAt: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface SyllabusNode {
  id: string;
  subjectId: string;
  parentId: string | null;
  level: 'topic' | 'subtopic';
  titleBn: string;
  titleEn: string;
  sortOrder: number;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface StudyNote {
  id: string;
  subjectId: string;
  topicNodeId: string | null;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  bodyBn: string;
  bodyEn: string;
  pdfUrl: string | null;
  videoUrl: string | null;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface NoteAnnotation {
  noteId: string;
  isBookmarked: boolean;
  highlights: string[]; // Paragraph keys or exact quoted snippets toggled by user
  updatedAt: string;
}

export interface QuestionOption {
  bn: string;
  en: string;
}

export interface QuestionItem {
  id: string;
  subjectId: string;
  topicNodeId: string | null;
  questionType: QuestionType;
  examYearLabel: string;
  difficulty: DifficultyLevel;
  promptBn: string;
  promptEn: string;
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanationBn: string;
  explanationEn: string;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  updatedAt: string;
}

export interface WrittenRubricCriterion {
  id: string;
  labelBn: string;
  labelEn: string;
  maxPoints: number;
}

export interface WrittenPrompt {
  id: string;
  subjectId: string | null;
  categoryBn: string;
  categoryEn: string;
  promptBn: string;
  promptEn: string;
  marks: number;
  modelAnswerBn: string;
  modelAnswerEn: string;
  rubric: WrittenRubricCriterion[];
  sourceLabel: string;
  isSample: boolean;
  updatedAt: string;
}

export interface WrittenSubmission {
  promptId: string;
  answerText: string;
  attachmentName: string | null;
  checkedRubricIds: string[];
  selfScore: number;
  updatedAt: string;
}

export interface VivaQuestion {
  id: string;
  cadreCode: string;
  cadreBn: string;
  cadreEn: string;
  questionBn: string;
  questionEn: string;
  guidanceBn: string;
  guidanceEn: string;
  sourceLabel: string;
  isSample: boolean;
  updatedAt: string;
}

export interface CurrentAffairsItem {
  id: string;
  periodType: CurrentAffairsPeriod;
  periodLabel: string;
  category: CurrentAffairsCategory;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  sourceLabel: string;
  sourceUrl: string | null;
  isSample: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface RoutineBlock {
  id: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  label: string;
  subjectId: string | null;
}

export interface FlashcardItem {
  id: string;
  subjectId: string | null;
  front: string;
  back: string;
  confidence: FlashcardConfidence;
  reviewCount: number;
  nextReviewAt: string;
}

export interface VocabItem {
  id: string;
  language: Language;
  word: string;
  meaning: string;
  synonym: string;
  example: string;
  isBookmarked: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // HH:MM
  lastNotifiedDate: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  attemptsCount: number;
  avgPct: number;
  bestPct: number;
  isCurrentUser: boolean;
  isSample: boolean;
}

export interface SyncQueueItem {
  idempotencyKey: string;
  entityType: string;
  action: 'upsert' | 'delete';
  payload: Record<string, unknown>;
  createdAt: string;
  retries: number;
}

export interface DashboardSnapshot {
  stages: ExamStage[];
  subjects: ExamSubject[];
  progress: SubjectProgress[];
  tasks: DailyTask[];
  attempts: TestAttempt[];
  streak: UserStreak;
  notices: NoticeItem[];
  usesSampleData: boolean;
}
