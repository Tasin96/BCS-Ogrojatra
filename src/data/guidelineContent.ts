export interface GuidelineCardItem {
  id: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
}

export interface StudyPlanPhase {
  phaseBn: string;
  phaseEn: string;
  focusBn: string;
  focusEn: string;
  dailyHoursBn: string;
  dailyHoursEn: string;
}

export interface StudyPlanOption {
  months: 3 | 6 | 12;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  phases: StudyPlanPhase[];
}

export interface CadreEntry {
  groupBn: string;
  groupEn: string;
  nameBn: string;
  nameEn: string;
  fitBn: string;
  fitEn: string;
}

export interface BookResource {
  subjectBn: string;
  subjectEn: string;
  titleBn: string;
  titleEn: string;
  noteBn: string;
  noteEn: string;
  officialUrl?: string;
}

export const BCS_INTRO_SECTIONS: GuidelineCardItem[] = [
  {
    id: 'intro',
    titleBn: 'বিসিএস পরীক্ষা কী?',
    titleEn: 'What is the BCS Examination?',
    bodyBn:
      'বাংলাদেশ সিভিল সার্ভিস (বিসিএস) পরীক্ষা হলো বাংলাদেশ সরকারি কর্ম কমিশন (বিপিএসসি) কর্তৃক পরিচালিত প্রথম শ্রেণির গেজেটেড কর্মকর্তা নিয়োগের প্রতিযোগিতামূলক পরীক্ষা। এটি তিনটি মূল ধাপে অনুষ্ঠিত হয়: প্রিলিমিনারি (বাছাই), লিখিত এবং মৌখিক (ভাইভা)।',
    bodyEn:
      'The Bangladesh Civil Service (BCS) examination is conducted by the Bangladesh Public Service Commission (BPSC) to recruit first-class gazetted officers across three main stages: Preliminary (screening), Written, and Viva Voce (oral interview).',
  },
  {
    id: 'eligibility',
    titleBn: 'যোগ্যতা (সাধারণ কাঠামো)',
    titleEn: 'Eligibility (General Framework)',
    bodyBn:
      'সাধারণত বাংলাদেশের নাগরিকত্ব এবং নির্দিষ্ট স্নাতক/স্নাতকোত্তর ডিগ্রি ও বয়সসীমা পূরণ করতে হয়। বয়সসীমা, শিক্ষাগত যোগ্যতা ও বিশেষ কোটা সংক্রান্ত শর্ত বিজ্ঞপ্তিভেদে পরিবর্তিত হতে পারে — তাই আবেদনের আগে অবশ্যই সর্বশেষ অফিশিয়াল বিপিএসসি বিজ্ঞপ্তি যাচাই করুন।',
    bodyEn:
      'Applicants generally must be Bangladeshi citizens meeting required bachelor/master degree qualifications and age limits. Exact rules, age thresholds, and exemptions can change per circular — always verify against the latest official BPSC notification before applying.',
  },
  {
    id: 'application',
    titleBn: 'আবেদন প্রক্রিয়া (ধাপে ধাপে)',
    titleEn: 'Application Process (Step-by-Step)',
    bodyBn:
      '১) বিপিএসসি পোর্টালে (bpsc.gov.bd) অফিশিয়াল বিজ্ঞপ্তি পড়ে যোগ্যতা যাচাই করুন। ২) নির্ধারিত অনলাইন ফর্মে (BPSC Form-1) ব্যক্তিগত, শিক্ষাগত ও ক্যাডার পছন্দক্রম সঠিকভাবে পূরণ করুন। ৩) নির্ধারিত মাপের ছবি ও স্বাক্ষর আপলোড করুন। ৪) নির্দেশিত পদ্ধতিতে ফি জমা দিয়ে Applicant Copy ও প্রবেশপত্র সংরক্ষণ করুন।',
    bodyEn:
      '1) Read the official circular on bpsc.gov.bd and confirm eligibility. 2) Fill out the online application form (BPSC Form-1) carefully with education details and cadre preference order. 3) Upload photo and signature matching exact specifications. 4) Pay the fee through the official channel and preserve your Applicant Copy.',
  },
];

export const CADRE_LIST_GUIDE: CadreEntry[] = [
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (প্রশাসন)', nameEn: 'BCS (Administration)', fitBn: 'মাঠপ্রশাসন, নীতিনির্ধারণ ও সমন্বয়মূলক কাজে আগ্রহীদের জন্য।', fitEn: 'Suited for field administration, public coordination, and policy execution.' },
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (পররাষ্ট্র)', nameEn: 'BCS (Foreign Affairs)', fitBn: 'কূটনীতি, আন্তর্জাতিক সম্পর্ক ও ভাষাদক্ষতায় আগ্রহীদের জন্য।', fitEn: 'Suited for diplomacy, international relations, and strong language skills.' },
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (পুলিশ)', nameEn: 'BCS (Police)', fitBn: 'আইন-শৃঙ্খলা রক্ষা, নেতৃত্ব ও চ্যালেঞ্জিং মাঠকাজের জন্য।', fitEn: 'Suited for law enforcement, leadership, and dynamic field operations.' },
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (কর)', nameEn: 'BCS (Taxation)', fitBn: 'রাজস্ব প্রশাসন, অর্থনীতি ও বিশ্লেষণমূলক কাজের জন্য।', fitEn: 'Suited for revenue management, fiscal policy, and analytical work.' },
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (শুল্ক ও আবগারি)', nameEn: 'BCS (Customs & Excise)', fitBn: 'বাণিজ্য, আমদানি-রপ্তানি ও রাজস্ব তদারকিতে আগ্রহীদের জন্য।', fitEn: 'Suited for trade regulation, customs operations, and revenue collection.' },
  { groupBn: 'সাধারণ ক্যাডার', groupEn: 'General Cadre', nameBn: 'বিসিএস (নিরীক্ষা ও হিসাব)', nameEn: 'BCS (Audit & Accounts)', fitBn: 'আর্থিক স্বচ্ছতা, হিসাববিজ্ঞান ও সরকারি নিরীক্ষা কাজের জন্য।', fitEn: 'Suited for public finance oversight, auditing, and accounting governance.' },
  { groupBn: 'পেশাগত / কারিগরি', groupEn: 'Technical / Professional', nameBn: 'বিসিএস (সাধারণ শিক্ষা / স্বাস্থ্য / কৃষি / প্রকৌশল)', nameEn: 'BCS (Education / Health / Agriculture / Engineering)', fitBn: 'সংশ্লিষ্ট বিষয়ে স্নাতক ডিগ্রিধারী প্রার্থীদের জন্য উভয় (Both) ক্যাডার পছন্দের সুযোগ।', fitEn: 'Available to subject-degree holders alongside optional general cadre choices.' },
];

export const CADRE_CHOICE_TIPS: GuidelineCardItem[] = [
  {
    id: 'choice-1',
    titleBn: 'ক্যাডার পছন্দক্রম নির্ধারণের নীতি',
    titleEn: 'How to Order Your Cadre Choices',
    bodyBn:
      'পোস্টিং ধরন, কর্মক্ষেত্রের চাপ, পরিবার ও দীর্ঘমেয়াদি ক্যারিয়ার লক্ষ্য বিবেচনা করুন। কেবল প্রচলিত তালিকার অনুকরণ না করে প্রতিটি ক্যাডারের কাজ সম্পর্কে জেনে প্রথম ৫টি পছন্দ সাজান এবং ভাইভায় সেই পছন্দ যুক্তিসহ ব্যাখ্যা করার প্রস্তুতি রাখুন।',
    bodyEn:
      'Evaluate posting nature, work-life balance, field vs. desk orientation, and long-term goals. Avoid blindly copying popular lists; understand your top 5 choices so you can clearly justify them during the Viva board.',
  },
];

export const STAGE_ROADMAPS: GuidelineCardItem[] = [
  {
    id: 'rm-preli',
    titleBn: 'ধাপ ১: প্রিলিমিনারি (বাছাই)',
    titleEn: 'Stage 1: Preliminary (Screening)',
    bodyBn:
      'সিলেবাস বিশ্লেষণ করে বেশি নম্বরপ্রাপ্ত বিষয়গুলোতে (বাংলা, ইংরেজি, বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি, গণিত) ভিত্তি মজবুত করুন। নেগেটিভ মার্কিং নিয়ন্ত্রণে অনুমাননির্ভর উত্তর কমান এবং নিয়মিত সময়বদ্ধ মডেল টেস্ট দিন।',
    bodyEn:
      'Anchor your core around high-weight subjects (Bangla, English, Bangladesh & International Affairs, Math). Control negative marking by skipping low-confidence guesses and taking timed mock tests regularly.',
  },
  {
    id: 'rm-written',
    titleBn: 'ধাপ ২: লিখিত (সাধারণ ক্যাডার — ৯০০ নম্বর)',
    titleEn: 'Stage 2: Written (General Cadre — 900 Marks)',
    bodyBn:
      'তথ্যভিত্তিক, গঠনমূলক ও সময়বদ্ধ উত্তর লেখার অভ্যাস করুন। অনুবাদ, প্রবন্ধ, সংবিধান ও আন্তর্জাতিক বিশ্লেষণে মূল সূত্র ও সংক্ষিপ্ত পয়েন্ট ব্যবহার করুন এবং নিজের লেখা রুব্রিক দিয়ে মূল্যায়ন করুন।',
    bodyEn:
      'Build structured, evidence-backed writing speed under time pressure. Practice translations, essays, constitutional analysis, and data-backed arguments while self-grading against a rubric.',
  },
  {
    id: 'rm-viva',
    titleBn: 'ধাপ ৩: মৌখিক পরীক্ষা (ভাইভা — ১০০ নম্বর)',
    titleEn: 'Stage 3: Viva Voce (100 Marks)',
    bodyBn:
      'স্নাতক বিষয়, প্রথম ৩টি ক্যাডার পছন্দ, নিজ জেলা, বাংলাদেশের মুক্তিযুদ্ধ ও সংবিধান এবং সাম্প্রতিক বিশ্বঘটনাবলি সম্পর্কে স্পষ্ট, বিনয়ী ও যুক্তিপূর্ণ উত্তর দেওয়ার অনুশীলন করুন।',
    bodyEn:
      'Prepare concise, composed answers covering your academic background, top 3 cadre choices, home district, Constitution & Liberation War, and current global/national affairs.',
  },
];

export const STUDY_PLANS: StudyPlanOption[] = [
  {
    months: 3,
    titleBn: '৩ মাসের নিবিড় পরিকল্পনা',
    titleEn: '3-Month Intensive Plan',
    summaryBn: 'যাদের ভিত্তি তৈরি আছে এবং দ্রুত রিভিশন ও মডেল টেস্টে গুরুত্ব দিতে চান।',
    summaryEn: 'Best for candidates with existing basics who need rapid revision and mock drills.',
    phases: [
      { phaseBn: 'মাস ১', phaseEn: 'Month 1', focusBn: 'বেশি নম্বরের ৬টি বিষয়ের মূল টপিক রিভিশন ও সংক্ষিপ্ত নোট', focusEn: 'Revise core topics across top 6 high-weight subjects', dailyHoursBn: 'দৈনিক ৬–৭ ঘণ্টা', dailyHoursEn: '6–7 hrs/day' },
      { phaseBn: 'মাস ২', phaseEn: 'Month 2', focusBn: 'অবশিষ্ট বিষয় + বিষয়ভিত্তিক MCQ ও ভুলের খাতা তৈরি', focusEn: 'Remaining subjects + topic MCQ & error log review', dailyHoursBn: 'দৈনিক ৭–৮ ঘণ্টা', dailyHoursEn: '7–8 hrs/day' },
      { phaseBn: 'মাস ৩', phaseEn: 'Month 3', focusBn: 'পূর্ণাঙ্গ সময়বদ্ধ মডেল টেস্ট, দুর্বল টপিক ঝালাই ও ফ্ল্যাশকার্ড', focusEn: 'Full timed model tests, weak-topic drills & flashcards', dailyHoursBn: 'দৈনিক ৭–৮ ঘণ্টা', dailyHoursEn: '7–8 hrs/day' },
    ],
  },
  {
    months: 6,
    titleBn: '৬ মাসের ভারসাম্যপূর্ণ পরিকল্পনা',
    titleEn: '6-Month Balanced Plan',
    summaryBn: 'স্নাতক/চাকরিজীবী বা নতুন প্রার্থীদের জন্য আদর্শ কাঠামোবদ্ধ প্রস্তুতি।',
    summaryEn: 'Balanced roadmap ideal for students or working professionals.',
    phases: [
      { phaseBn: 'মাস ১–২', phaseEn: 'Months 1–2', focusBn: 'এনসিটিবি ভিত্তি + বাংলা, ইংরেজি ও গণিতের মৌলিক ধারণা', focusEn: 'Textbook fundamentals + Bangla, English & Math basics', dailyHoursBn: 'দৈনিক ৪–৫ ঘণ্টা', dailyHoursEn: '4–5 hrs/day' },
      { phaseBn: 'মাস ৩–৪', phaseEn: 'Months 3–4', focusBn: 'বাংলাদেশ, আন্তর্জাতিক, বিজ্ঞান, আইসিটি ও মানসিক দক্ষতা সম্পন্ন করা', focusEn: 'Complete BD/Intl Affairs, Science, ICT & Mental Ability', dailyHoursBn: 'দৈনিক ৫–৬ ঘণ্টা', dailyHoursEn: '5–6 hrs/day' },
      { phaseBn: 'মাস ৫–৬', phaseEn: 'Months 5–6', focusBn: 'সম্পূর্ণ রিভিশন, সাপ্তাহিক পূর্ণাঙ্গ মডেল টেস্ট ও লিখিত প্রারম্ভিক চর্চা', focusEn: 'Full revision, weekly mock tests & early written outlines', dailyHoursBn: 'দৈনিক ৬ ঘণ্টা', dailyHoursEn: '6 hrs/day' },
    ],
  },
  {
    months: 12,
    titleBn: '১২ মাসের গভীর ভিত্তি পরিকল্পনা',
    titleEn: '12-Month Foundation Plan',
    summaryBn: 'প্রিলিমিনারি ও লিখিত একসাথে প্রস্তুতি নিয়ে ক্যাডার নিশ্চিত করার দীর্ঘমেয়াদি পরিকল্পনা।',
    summaryEn: 'Long-term dual track preparing Preliminary and Written together.',
    phases: [
      { phaseBn: 'মাস ১–৪', phaseEn: 'Months 1–4', focusBn: 'সকল বিষয়ের মূল পাঠ্যবই ও ভাষা-দক্ষতা (পড়া ও লেখা) তৈরি', focusEn: 'Core textbooks across all subjects + bilingual reading/writing', dailyHoursBn: 'দৈনিক ৩–৪ ঘণ্টা', dailyHoursEn: '3–4 hrs/day' },
      { phaseBn: 'মাস ৫–৮', phaseEn: 'Months 5–8', focusBn: 'টপিকভিত্তিক গভীর নোট, লিখিত উত্তর কাঠামো ও মাসিক কারেন্ট অ্যাফেয়ার্স', focusEn: 'Topic notes, written answer outlines & monthly current affairs', dailyHoursBn: 'দৈনিক ৪–৫ ঘণ্টা', dailyHoursEn: '4–5 hrs/day' },
      { phaseBn: 'মাস ৯–১২', phaseEn: 'Months 9–12', focusBn: 'দ্বিতীয়বার রিভিশন, পূর্ণাঙ্গ প্রিলি মডেল টেস্ট ও দুর্বলতা দূর করা', focusEn: 'Second revision cycle, full timed mocks & weak-area mastery', dailyHoursBn: 'দৈনিক ৫–৬ ঘণ্টা', dailyHoursEn: '5–6 hrs/day' },
    ],
  },
];

export const OFFICIAL_BOOKLIST: BookResource[] = [
  {
    subjectBn: 'বাংলা',
    subjectEn: 'Bangla',
    titleBn: 'এনসিটিবি নবম-দশম শ্রেণির বাংলা ব্যাকরণ (অফিশিয়াল পাঠ্যবই)',
    titleEn: 'NCTB Class 9–10 Bangla Grammar (Official Textbook)',
    noteBn: 'বিনামূল্যে সরকারি ওয়েবসাইট থেকে বৈধ কপি সংগ্রহ করুন।',
    noteEn: 'Access legitimate public copies from the official NCTB portal.',
    officialUrl: 'https://nctb.gov.bd',
  },
  {
    subjectBn: 'গণিত ও বিজ্ঞান',
    subjectEn: 'Math & Science',
    titleBn: 'এনসিটিবি অষ্টম থেকে দশম শ্রেণির গণিত ও সাধারণ বিজ্ঞান',
    titleEn: 'NCTB Class 8–10 Mathematics & General Science',
    noteBn: 'মৌলিক সূত্র ও ধারণা স্পষ্ট করতে সবচেয়ে নির্ভরযোগ্য ভিত্তি।',
    noteEn: 'Most reliable foundational reference for formulas and core concepts.',
    officialUrl: 'https://nctb.gov.bd',
  },
  {
    subjectBn: 'বাংলাদেশ বিষয়াবলি',
    subjectEn: 'Bangladesh Affairs',
    titleBn: 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান ও সরকারি অর্থনৈতিক সমীক্ষা',
    titleEn: 'Constitution of Bangladesh & Official Economic Review',
    noteBn: 'সরকারি প্রকাশিত আইনি ও অর্থনৈতিক নথি সরাসরি পড়ুন।',
    noteEn: 'Refer directly to official published legal and fiscal documents.',
    officialUrl: 'https://bdlaws.minlaw.gov.bd/',
  },
  {
    subjectBn: 'আইসিটি',
    subjectEn: 'Computer & ICT',
    titleBn: 'এনসিটিবি একাদশ-দ্বাদশ শ্রেণির তথ্য ও যোগাযোগ প্রযুক্তি',
    titleEn: 'NCTB HSC Information & Communication Technology',
    noteBn: 'সংখ্যা পদ্ধতি, নেটওয়ার্ক ও ডেটাবেস মৌলিক অধ্যায়গুলো পড়ুন।',
    noteEn: 'Focus on number systems, networking, and database fundamentals.',
    officialUrl: 'https://nctb.gov.bd',
  },
  {
    subjectBn: 'সিলেবাস ও বিজ্ঞপ্তি',
    subjectEn: 'Syllabus & Circulars',
    titleBn: 'বাংলাদেশ সরকারি কর্ম কমিশন (বিপিএসসি) অফিশিয়াল ওয়েবসাইট',
    titleEn: 'Bangladesh Public Service Commission (BPSC) Portal',
    noteBn: 'সকল সিলেবাস ও পরীক্ষার নির্দেশনার চূড়ান্ত উৎস।',
    noteEn: 'Authoritative source for syllabus updates and official exam notices.',
    officialUrl: 'https://bpsc.gov.bd',
  },
];

export const TIME_MANAGEMENT_TIPS: GuidelineCardItem[] = [
  {
    id: 'tm-1',
    titleBn: 'পোমোডোরো ও ব্লক স্টাডি',
    titleEn: 'Focused Time-Block Sessions',
    bodyBn: '৫০ মিনিট গভীর পড়া ও ১০ মিনিট বিরতি পদ্ধতিতে ফোন দূরে রেখে অধ্যয়ন করুন। সকালে কঠিন বিষয় (গণিত/ইংরেজি) ও রাতে রিভিশন রাখুন।',
    bodyEn: 'Study in 50-minute distraction-free blocks with 10-minute breaks. Tackle heavy subjects (Math/English) in the morning and reserve evenings for revision.',
  },
  {
    id: 'tm-2',
    titleBn: 'নেগেটিভ মার্কিং কৌশল',
    titleEn: 'Managing Negative Marking',
    bodyBn: 'প্রিলিমিনারিতে প্রতিটি ভুল উত্তরের জন্য ০.৫০ নম্বর কাটা যায়। চারটি বিকল্পের মধ্যে ২টি নিশ্চিত বাদ দিতে না পারলে ঝুঁকিপূর্ণ অনুমান এড়িয়ে চলুন।',
    bodyEn: 'Every wrong answer deducts 0.50 marks. Avoid pure guesses unless you can confidently eliminate at least two options.',
  },
  {
    id: 'tm-3',
    titleBn: 'ভুলের খাতা ও রিভিশন চক্র',
    titleEn: 'Error Log & Spaced Revision',
    bodyBn: 'প্রতিটি মডেল টেস্টের পর ভুল উত্তরগুলো সংক্ষিপ্তভাবে ফ্ল্যাশকার্ড বা নোটে লিখুন এবং ১ দিন, ৭ দিন ও ৩০ দিন পর পুনরায় ঝালাই করুন।',
    bodyEn: 'Convert missed questions into brief flashcards after each mock test and revisit them at 1-day, 7-day, and 30-day intervals.',
  },
];
