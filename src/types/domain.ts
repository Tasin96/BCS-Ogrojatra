export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'learner' | 'editor' | 'admin';
export type TaskPriority = 'low' | 'medium' | 'high';
export type NoticeCategory = 'circular' | 'exam_date' | 'result' | 'announcement';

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
