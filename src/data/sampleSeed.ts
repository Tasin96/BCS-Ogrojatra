import type {
  DailyTask,
  ExamStage,
  ExamSubject,
  NoticeItem,
  SubjectProgress,
  TestAttempt,
  UserProfile,
  UserStreak,
} from '../types/domain';
import { getTodayIsoDate } from '../lib/format';

/**
 * Local sample dataset mirroring supabase/seed.sql.
 * Used strictly in Demo Preview mode or when Supabase credentials are not yet set.
 * IMPORTANT: No invented BCS exam dates, real circular numbers, or fabricated questions.
 */

const SAMPLE_UPDATED_AT = '2026-12-29T00:00:00.000Z';

export const DEMO_USER_ID = 'demo-local-user';

export function createSampleProfile(): UserProfile {
  return {
    id: DEMO_USER_ID,
    email: 'demo@ogrojatra.local',
    fullName: 'ডেমো পরীক্ষার্থী',
    role: 'learner',
    preferredLanguage: 'bn',
    targetBcsLabel: 'নমুনা লক্ষ্য ব্যাচ',
    targetExamDate: null, // Never fabricate an official PSC exam date
    isDemo: true,
    updatedAt: SAMPLE_UPDATED_AT,
  };
}

export const SAMPLE_EXAM_STAGES: ExamStage[] = [
  {
    id: 'preliminary',
    nameBn: 'প্রিলিমিনারি পরীক্ষা',
    nameEn: 'Preliminary Test',
    descriptionBn: 'বহুনির্বাচনী (MCQ) বাছাই পরীক্ষা — প্রতিটি ভুল উত্তরের জন্য ০.৫০ নম্বর কাটা যাবে।',
    descriptionEn: 'Multiple-choice (MCQ) screening test — 0.50 marks deducted per wrong answer.',
    totalMarks: 200,
    totalQuestions: 200,
    durationMinutes: 120,
    negativeMarkPerWrong: 0.5,
    sortOrder: 1,
    sourceLabel: 'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    sourceUrl: 'https://bpsc.gov.bd',
    isSample: false,
    updatedAt: SAMPLE_UPDATED_AT,
  },
  {
    id: 'written_general',
    nameBn: 'লিখিত পরীক্ষা (সাধারণ ক্যাডার)',
    nameEn: 'Written Exam (General Cadre)',
    descriptionBn: 'সাধারণ ক্যাডারের জন্য মোট ৯০০ নম্বরের লিখিত পরীক্ষা।',
    descriptionEn: 'Comprehensive written examination totalling 900 marks for general cadres.',
    totalMarks: 900,
    totalQuestions: null,
    durationMinutes: null,
    negativeMarkPerWrong: 0,
    sortOrder: 2,
    sourceLabel: 'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    sourceUrl: 'https://bpsc.gov.bd',
    isSample: false,
    updatedAt: SAMPLE_UPDATED_AT,
  },
  {
    id: 'viva',
    nameBn: 'মৌখিক পরীক্ষা (ভাইভা)',
    nameEn: 'Viva Voce (Oral Interview)',
    descriptionBn: 'লিখিত পরীক্ষায় উত্তীর্ণ প্রার্থীদের জন্য ১০০ নম্বরের মৌখিক পরীক্ষা।',
    descriptionEn: 'Oral interview carrying 100 marks for candidates who pass the written stage.',
    totalMarks: 100,
    totalQuestions: null,
    durationMinutes: null,
    negativeMarkPerWrong: 0,
    sortOrder: 3,
    sourceLabel: 'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    sourceUrl: 'https://bpsc.gov.bd',
    isSample: false,
    updatedAt: SAMPLE_UPDATED_AT,
  },
];

export const SAMPLE_EXAM_SUBJECTS: ExamSubject[] = [
  { id: 'subj-bangla', stageId: 'preliminary', code: 'bangla', nameBn: 'বাংলা ভাষা ও সাহিত্য', nameEn: 'Bangla Language & Literature', marks: 30, questionCount: 30, sortOrder: 1, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-english', stageId: 'preliminary', code: 'english', nameBn: 'ইংরেজি ভাষা ও সাহিত্য', nameEn: 'English Language & Literature', marks: 30, questionCount: 30, sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-bd', stageId: 'preliminary', code: 'bangladesh_affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs', marks: 25, questionCount: 25, sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-intl', stageId: 'preliminary', code: 'international_affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs', marks: 25, questionCount: 25, sortOrder: 4, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-math', stageId: 'preliminary', code: 'math_reasoning', nameBn: 'গাণিতিক যুক্তি', nameEn: 'Mathematical Reasoning', marks: 20, questionCount: 20, sortOrder: 5, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-sci', stageId: 'preliminary', code: 'general_science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science', marks: 15, questionCount: 15, sortOrder: 6, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-ict', stageId: 'preliminary', code: 'computer_ict', nameBn: 'কম্পিউটার ও তথ্য প্রযুক্তি', nameEn: 'Computer & ICT', marks: 15, questionCount: 15, sortOrder: 7, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-mental', stageId: 'preliminary', code: 'mental_ability', nameBn: 'মানসিক দক্ষতা', nameEn: 'Mental Ability', marks: 15, questionCount: 15, sortOrder: 8, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-ethics', stageId: 'preliminary', code: 'ethics_governance', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics & Good Governance', marks: 15, questionCount: 15, sortOrder: 9, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'subj-geo', stageId: 'preliminary', code: 'geography_environment', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography & Environment', marks: 10, questionCount: 10, sortOrder: 10, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  // Written (General Cadre) 900 marks breakdown (DB-driven)
  { id: 'wr-subj-bangla', stageId: 'written_general', code: 'written_bangla', nameBn: 'বাংলা (লিখিত)', nameEn: 'Bangla (Written)', marks: 200, questionCount: null, sortOrder: 1, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'wr-subj-english', stageId: 'written_general', code: 'written_english', nameBn: 'ইংরেজি (লিখিত)', nameEn: 'English (Written)', marks: 200, questionCount: null, sortOrder: 2, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'wr-subj-bd', stageId: 'written_general', code: 'written_bd', nameBn: 'বাংলাদেশ বিষয়াবলি (লিখিত)', nameEn: 'Bangladesh Affairs (Written)', marks: 200, questionCount: null, sortOrder: 3, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'wr-subj-intl', stageId: 'written_general', code: 'written_intl', nameBn: 'আন্তর্জাতিক বিষয়াবলি (লিখিত)', nameEn: 'International Affairs (Written)', marks: 100, questionCount: null, sortOrder: 4, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'wr-subj-math', stageId: 'written_general', code: 'written_math_mental', nameBn: 'গাণিতিক যুক্তি ও মানসিক দক্ষতা (লিখিত)', nameEn: 'Math & Mental Ability (Written)', marks: 100, questionCount: null, sortOrder: 5, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
  { id: 'wr-subj-sci', stageId: 'written_general', code: 'written_science_ict', nameBn: 'সাধারণ বিজ্ঞান ও প্রযুক্তি (লিখিত)', nameEn: 'General Science & Technology (Written)', marks: 100, questionCount: null, sortOrder: 6, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: SAMPLE_UPDATED_AT },
];

export const SAMPLE_SUBJECT_PROGRESS: SubjectProgress[] = [
  { subjectId: 'subj-bangla', completedTopics: 6, totalTopics: 10, accuracyPct: 74, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-english', completedTopics: 5, totalTopics: 10, accuracyPct: 68, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-bd', completedTopics: 7, totalTopics: 12, accuracyPct: 79, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-intl', completedTopics: 4, totalTopics: 10, accuracyPct: 62, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-math', completedTopics: 3, totalTopics: 8, accuracyPct: 58, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-sci', completedTopics: 4, totalTopics: 8, accuracyPct: 71, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-ict', completedTopics: 5, totalTopics: 8, accuracyPct: 81, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-mental', completedTopics: 2, totalTopics: 6, accuracyPct: 65, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-ethics', completedTopics: 3, totalTopics: 6, accuracyPct: 70, updatedAt: SAMPLE_UPDATED_AT },
  { subjectId: 'subj-geo', completedTopics: 2, totalTopics: 5, accuracyPct: 60, updatedAt: SAMPLE_UPDATED_AT },
];

export function createSampleTasks(): DailyTask[] {
  const today = getTodayIsoDate();
  return [
    {
      id: 'sample-task-1',
      userId: DEMO_USER_ID,
      subjectId: 'subj-bangla',
      title: 'নমুনা: বাংলা ব্যাকরণ — সন্ধি ও সমাস রিভিশন',
      priority: 'high',
      dueDate: today,
      isCompleted: true,
      completedAt: SAMPLE_UPDATED_AT,
      createdAt: SAMPLE_UPDATED_AT,
      updatedAt: SAMPLE_UPDATED_AT,
    },
    {
      id: 'sample-task-2',
      userId: DEMO_USER_ID,
      subjectId: 'subj-english',
      title: 'নমুনা: English Vocabulary — ২৫টি নতুন শব্দ নোট করা',
      priority: 'medium',
      dueDate: today,
      isCompleted: false,
      completedAt: null,
      createdAt: SAMPLE_UPDATED_AT,
      updatedAt: SAMPLE_UPDATED_AT,
    },
    {
      id: 'sample-task-3',
      userId: DEMO_USER_ID,
      subjectId: 'subj-bd',
      title: 'নমুনা: বাংলাদেশ বিষয়াবলি — সংবিধানের মূল ধারা পড়া',
      priority: 'high',
      dueDate: today,
      isCompleted: false,
      completedAt: null,
      createdAt: SAMPLE_UPDATED_AT,
      updatedAt: SAMPLE_UPDATED_AT,
    },
    {
      id: 'sample-task-4',
      userId: DEMO_USER_ID,
      subjectId: 'subj-math',
      title: 'নমুনা: গাণিতিক যুক্তি — শতকরা ও অনুপাত অনুশীলন',
      priority: 'low',
      dueDate: today,
      isCompleted: false,
      completedAt: null,
      createdAt: SAMPLE_UPDATED_AT,
      updatedAt: SAMPLE_UPDATED_AT,
    },
  ];
}

export const SAMPLE_TEST_ATTEMPTS: TestAttempt[] = [
  { id: 'sample-test-1', userId: DEMO_USER_ID, stageId: 'preliminary', subjectId: null, titleBn: 'নমুনা টেস্ট ১', titleEn: 'Sample Test 1', totalQuestions: 50, correctCount: 28, wrongCount: 14, skippedCount: 8, score: 21, maxScore: 50, durationSeconds: 1800, takenAt: '2026-12-01T10:00:00.000Z', isSample: true },
  { id: 'sample-test-2', userId: DEMO_USER_ID, stageId: 'preliminary', subjectId: null, titleBn: 'নমুনা টেস্ট ২', titleEn: 'Sample Test 2', totalQuestions: 50, correctCount: 31, wrongCount: 12, skippedCount: 7, score: 25, maxScore: 50, durationSeconds: 1750, takenAt: '2026-12-08T10:00:00.000Z', isSample: true },
  { id: 'sample-test-3', userId: DEMO_USER_ID, stageId: 'preliminary', subjectId: null, titleBn: 'নমুনা টেস্ট ৩', titleEn: 'Sample Test 3', totalQuestions: 50, correctCount: 33, wrongCount: 10, skippedCount: 7, score: 28, maxScore: 50, durationSeconds: 1680, takenAt: '2026-12-14T10:00:00.000Z', isSample: true },
  { id: 'sample-test-4', userId: DEMO_USER_ID, stageId: 'preliminary', subjectId: null, titleBn: 'নমুনা টেস্ট ৪', titleEn: 'Sample Test 4', totalQuestions: 100, correctCount: 64, wrongCount: 20, skippedCount: 16, score: 54, maxScore: 100, durationSeconds: 3400, takenAt: '2026-12-20T10:00:00.000Z', isSample: true },
  { id: 'sample-test-5', userId: DEMO_USER_ID, stageId: 'preliminary', subjectId: null, titleBn: 'নমুনা টেস্ট ৫', titleEn: 'Sample Test 5', totalQuestions: 100, correctCount: 69, wrongCount: 16, skippedCount: 15, score: 61, maxScore: 100, durationSeconds: 3310, takenAt: '2026-12-26T10:00:00.000Z', isSample: true },
];

export const SAMPLE_STREAK: UserStreak = {
  currentStreak: 5,
  longestStreak: 12,
  lastStudyDate: getTodayIsoDate(),
};

export const SAMPLE_NOTICES: NoticeItem[] = [
  {
    id: 'sample-notice-1',
    titleBn: 'নমুনা: বিপিএসসি অফিশিয়াল বিজ্ঞপ্তি এখানে যুক্ত হবে',
    titleEn: 'Sample: Official BPSC circulars will appear here',
    summaryBn: 'সর্বশেষ সরকারি বিজ্ঞপ্তি, আবেদন শুরুর তারিখ ও নির্দেশনা যাচাই করতে সরাসরি বিপিএসসি পোর্টাল দেখুন।',
    summaryEn: 'Visit the official BPSC portal directly to verify live circulars, deadlines, and instructions.',
    category: 'circular',
    sourceLabel: 'Bangladesh Public Service Commission (BPSC)',
    sourceUrl: 'https://bpsc.gov.bd',
    publishedAt: null,
    isSample: true,
    updatedAt: SAMPLE_UPDATED_AT,
  },
  {
    id: 'sample-notice-2',
    titleBn: 'নমুনা: পরীক্ষার সময়সূচি ও প্রবেশপত্র নির্দেশনা',
    titleEn: 'Sample: Exam schedule and admit card notice',
    summaryBn: 'কোনো কাল্পনিক তারিখ দেখানো হয়নি; অ্যাডমিন প্যানেল থেকে (পর্ব ৪) যাচাইকৃত তারিখ যুক্ত করা হবে।',
    summaryEn: 'No invented dates are shown; verified exam schedules will be published via the Admin panel (Phase 4).',
    category: 'exam_date',
    sourceLabel: 'Bangladesh Public Service Commission (BPSC)',
    sourceUrl: 'https://bpsc.gov.bd',
    publishedAt: null,
    isSample: true,
    updatedAt: SAMPLE_UPDATED_AT,
  },
];
