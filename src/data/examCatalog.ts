import type { ExamStage, ExamSubject } from '../types/domain';

const CATALOG_UPDATED_AT = '2026-12-29T00:00:00.000Z';

/**
 * Reference BCS exam structure mirroring supabase/seed.sql.
 * Live database values fetched from Supabase always take precedence once loaded.
 * Contains zero demo accounts, fake tasks, fake attempts, or placeholder notices.
 */
export const EXAM_STAGES_REFERENCE: ExamStage[] = [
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
    sourceUrl: 'https://www.bpsc.gov.bd',
    isSample: false,
    updatedAt: CATALOG_UPDATED_AT,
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
    sourceUrl: 'https://www.bpsc.gov.bd',
    isSample: false,
    updatedAt: CATALOG_UPDATED_AT,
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
    sourceUrl: 'https://www.bpsc.gov.bd',
    isSample: false,
    updatedAt: CATALOG_UPDATED_AT,
  },
];

export const EXAM_SUBJECTS_REFERENCE: ExamSubject[] = [
  { id: 'subj-bangla', stageId: 'preliminary', code: 'bangla', nameBn: 'বাংলা ভাষা ও সাহিত্য', nameEn: 'Bangla Language & Literature', marks: 30, questionCount: 30, sortOrder: 1, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-english', stageId: 'preliminary', code: 'english', nameBn: 'ইংরেজি ভাষা ও সাহিত্য', nameEn: 'English Language & Literature', marks: 30, questionCount: 30, sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-bd', stageId: 'preliminary', code: 'bangladesh_affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs', marks: 25, questionCount: 25, sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-intl', stageId: 'preliminary', code: 'international_affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs', marks: 25, questionCount: 25, sortOrder: 4, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-math', stageId: 'preliminary', code: 'math_reasoning', nameBn: 'গাণিতিক যুক্তি', nameEn: 'Mathematical Reasoning', marks: 20, questionCount: 20, sortOrder: 5, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-sci', stageId: 'preliminary', code: 'general_science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science', marks: 15, questionCount: 15, sortOrder: 6, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-ict', stageId: 'preliminary', code: 'computer_ict', nameBn: 'কম্পিউটার ও তথ্য প্রযুক্তি', nameEn: 'Computer & ICT', marks: 15, questionCount: 15, sortOrder: 7, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-mental', stageId: 'preliminary', code: 'mental_ability', nameBn: 'মানসিক দক্ষতা', nameEn: 'Mental Ability', marks: 15, questionCount: 15, sortOrder: 8, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-ethics', stageId: 'preliminary', code: 'ethics_governance', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics & Good Governance', marks: 15, questionCount: 15, sortOrder: 9, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'subj-geo', stageId: 'preliminary', code: 'geography_environment', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography & Environment', marks: 10, questionCount: 10, sortOrder: 10, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  // Written (General Cadre) 900 marks breakdown
  { id: 'wr-subj-bangla', stageId: 'written_general', code: 'written_bangla', nameBn: 'বাংলা (লিখিত)', nameEn: 'Bangla (Written)', marks: 200, questionCount: null, sortOrder: 1, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'wr-subj-english', stageId: 'written_general', code: 'written_english', nameBn: 'ইংরেজি (লিখিত)', nameEn: 'English (Written)', marks: 200, questionCount: null, sortOrder: 2, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'wr-subj-bd', stageId: 'written_general', code: 'written_bd', nameBn: 'বাংলাদেশ বিষয়াবলি (লিখিত)', nameEn: 'Bangladesh Affairs (Written)', marks: 200, questionCount: null, sortOrder: 3, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'wr-subj-intl', stageId: 'written_general', code: 'written_intl', nameBn: 'আন্তর্জাতিক বিষয়াবলি (লিখিত)', nameEn: 'International Affairs (Written)', marks: 100, questionCount: null, sortOrder: 4, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'wr-subj-math', stageId: 'written_general', code: 'written_math_mental', nameBn: 'গাণিতিক যুক্তি ও মানসিক দক্ষতা (লিখিত)', nameEn: 'Math & Mental Ability (Written)', marks: 100, questionCount: null, sortOrder: 5, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
  { id: 'wr-subj-sci', stageId: 'written_general', code: 'written_science_ict', nameBn: 'সাধারণ বিজ্ঞান ও প্রযুক্তি (লিখিত)', nameEn: 'General Science & Technology (Written)', marks: 100, questionCount: null, sortOrder: 6, sourceLabel: 'বিপিএসসি লিখিত কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: CATALOG_UPDATED_AT },
];
