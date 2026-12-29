-- ============================================================================
-- BCS Ogrojatra (বিসিএস অগ্রযাত্রা) — Seed Data
-- Idempotent seed script for exam structure (exact specification provided)
-- and clearly labeled sample notices (no invented circular numbers or dates).
-- ============================================================================

insert into public.exam_stages (
  id, name_bn, name_en, description_bn, description_en,
  total_marks, total_questions, duration_minutes, negative_mark_per_wrong,
  sort_order, is_active, source_label, source_url, is_sample
)
values
  (
    'preliminary',
    'প্রিলিমিনারি পরীক্ষা',
    'Preliminary Test',
    'বহুনির্বাচনী (MCQ) বাছাই পরীক্ষা — প্রতিটি ভুল উত্তরের জন্য ০.৫০ নম্বর কাটা যাবে।',
    'Multiple-choice (MCQ) screening test — 0.50 marks deducted per wrong answer.',
    200, 200, 120, 0.50,
    1, true,
    'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    'https://bpsc.gov.bd',
    false
  ),
  (
    'written_general',
    'লিখিত পরীক্ষা (সাধারণ ক্যাডার)',
    'Written Exam (General Cadre)',
    'সাধারণ ক্যাডারের জন্য মোট ৯০০ নম্বরের লিখিত পরীক্ষা।',
    'Comprehensive written examination totalling 900 marks for general cadres.',
    900, null, null, 0,
    2, true,
    'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    'https://bpsc.gov.bd',
    false
  ),
  (
    'viva',
    'মৌখিক পরীক্ষা (ভাইভা)',
    'Viva Voce (Oral Interview)',
    'লিখিত পরীক্ষায় উত্তীর্ণ প্রার্থীদের জন্য ১০০ নম্বরের মৌখিক পরীক্ষা।',
    'Oral interview carrying 100 marks for candidates who pass the written stage.',
    100, null, null, 0,
    3, true,
    'প্রকল্পের নির্ধারিত কাঠামো (সর্বশেষ পিএসসি বিজ্ঞপ্তি যাচাই করুন)',
    'https://bpsc.gov.bd',
    false
  )
on conflict (id) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  description_bn = excluded.description_bn,
  description_en = excluded.description_en,
  total_marks = excluded.total_marks,
  total_questions = excluded.total_questions,
  duration_minutes = excluded.duration_minutes,
  negative_mark_per_wrong = excluded.negative_mark_per_wrong,
  sort_order = excluded.sort_order,
  source_label = excluded.source_label,
  source_url = excluded.source_url,
  is_sample = excluded.is_sample;

-- Preliminary 10 subjects (sum = 200 marks, 200 MCQs)
insert into public.exam_subjects (
  stage_id, code, name_bn, name_en, marks, question_count, sort_order,
  is_active, source_label, source_url, is_sample
)
values
  ('preliminary', 'bangla', 'বাংলা ভাষা ও সাহিত্য', 'Bangla Language & Literature', 30, 30, 1, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'english', 'ইংরেজি ভাষা ও সাহিত্য', 'English Language & Literature', 30, 30, 2, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'bangladesh_affairs', 'বাংলাদেশ বিষয়াবলি', 'Bangladesh Affairs', 25, 25, 3, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'international_affairs', 'আন্তর্জাতিক বিষয়াবলি', 'International Affairs', 25, 25, 4, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'math_reasoning', 'গাণিতিক যুক্তি', 'Mathematical Reasoning', 20, 20, 5, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'general_science', 'সাধারণ বিজ্ঞান', 'General Science', 15, 15, 6, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'computer_ict', 'কম্পিউটার ও তথ্য প্রযুক্তি', 'Computer & ICT', 15, 15, 7, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'mental_ability', 'মানসিক দক্ষতা', 'Mental Ability', 15, 15, 8, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'ethics_governance', 'নৈতিকতা, মূল্যবোধ ও সুশাসন', 'Ethics & Good Governance', 15, 15, 9, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  ('preliminary', 'geography_environment', 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', 'Geography & Environment', 10, 10, 10, true, 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', 'https://bpsc.gov.bd', false),
  -- Written (General Cadre) 6 papers summing to 900 marks
  ('written_general', 'written_bangla', 'বাংলা (লিখিত)', 'Bangla (Written)', 200, null, 1, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false),
  ('written_general', 'written_english', 'ইংরেজি (লিখিত)', 'English (Written)', 200, null, 2, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false),
  ('written_general', 'written_bd', 'বাংলাদেশ বিষয়াবলি (লিখিত)', 'Bangladesh Affairs (Written)', 200, null, 3, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false),
  ('written_general', 'written_intl', 'আন্তর্জাতিক বিষয়াবলি (লিখিত)', 'International Affairs (Written)', 100, null, 4, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false),
  ('written_general', 'written_math_mental', 'গাণিতিক যুক্তি ও মানসিক দক্ষতা (লিখিত)', 'Math & Mental Ability (Written)', 100, null, 5, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false),
  ('written_general', 'written_science_ict', 'সাধারণ বিজ্ঞান ও প্রযুক্তি (লিখিত)', 'General Science & Technology (Written)', 100, null, 6, true, 'বিপিএসসি লিখিত কাঠামো (যাচাইযোগ্য)', 'https://www.bpsc.gov.bd', false)
on conflict (stage_id, code) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  marks = excluded.marks,
  question_count = excluded.question_count,
  sort_order = excluded.sort_order,
  source_label = excluded.source_label,
  source_url = excluded.source_url,
  is_sample = excluded.is_sample;

-- Clearly labeled sample notice placeholders (NO invented circular numbers or dates)
insert into public.notices (
  title_bn, title_en, summary_bn, summary_en, category,
  source_label, source_url, published_at, is_sample, is_published
)
values
  (
    'নমুনা: বিপিএসসি অফিশিয়াল বিজ্ঞপ্তি এখানে যুক্ত হবে',
    'Sample: Official BPSC circulars will appear here',
    'সর্বশেষ সরকারি বিজ্ঞপ্তি, আবেদন শুরুর তারিখ ও নির্দেশনা যাচাই করতে সরাসরি বিপিএসসি পোর্টাল দেখুন।',
    'Visit the official BPSC portal directly to verify live circulars, deadlines, and instructions.',
    'circular',
    'Bangladesh Public Service Commission (BPSC)',
    'https://bpsc.gov.bd',
    null,
    true,
    true
  ),
  (
    'নমুনা: পরীক্ষার সময়সূচি ও প্রবেশপত্র নির্দেশনা',
    'Sample: Exam schedule and admit card notice',
    'কোনো কাল্পনিক তারিখ দেখানো হয়নি; অ্যাডমিন প্যানেল থেকে (পর্ব ৪) যাচাইকৃত তারিখ যুক্ত করা হবে।',
    'No invented dates are shown; verified exam schedules will be published via the Admin panel (Phase 4).',
    'exam_date',
    'Bangladesh Public Service Commission (BPSC)',
    'https://bpsc.gov.bd',
    null,
    true,
    true
  )
on conflict do nothing;
