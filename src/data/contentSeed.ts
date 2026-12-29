import type {
  CurrentAffairsItem,
  FlashcardItem,
  LeaderboardEntry,
  QuestionItem,
  RoutineBlock,
  StudyNote,
  SyllabusNode,
  VivaQuestion,
  VocabItem,
  WrittenPrompt,
} from '../types/domain';

const SEED_TS = '2026-12-29T00:00:00.000Z';

/**
 * Clearly-labeled sample & original practice dataset.
 * STRICT CONTENT COMPLIANCE:
 * - Zero pirated books
 * - Zero fabricated real BCS exam dates, circular numbers, or fake past-year questions
 * - Every item carries sourceLabel + updatedAt + explicit isSample flag where sample.
 */

export const SEED_SYLLABUS_NODES: SyllabusNode[] = [
  // Bangla
  { id: 'syl-bn-1', subjectId: 'subj-bangla', parentId: null, level: 'topic', titleBn: 'বাংলা ব্যাকরণ', titleEn: 'Bangla Grammar', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bn-1a', subjectId: 'subj-bangla', parentId: 'syl-bn-1', level: 'subtopic', titleBn: 'ধ্বনি, বর্ণ ও সন্ধি', titleEn: 'Phonetics & Sandhi', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bn-1b', subjectId: 'subj-bangla', parentId: 'syl-bn-1', level: 'subtopic', titleBn: 'সমাস, প্রত্যয় ও কারক', titleEn: 'Compound Words & Cases', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bn-2', subjectId: 'subj-bangla', parentId: null, level: 'topic', titleBn: 'বাংলা সাহিত্য', titleEn: 'Bangla Literature', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bn-2a', subjectId: 'subj-bangla', parentId: 'syl-bn-2', level: 'subtopic', titleBn: 'প্রাচীন ও মধ্যযুগ', titleEn: 'Ancient & Medieval Era', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bn-2b', subjectId: 'subj-bangla', parentId: 'syl-bn-2', level: 'subtopic', titleBn: 'আধুনিক যুগ ও প্রধান সাহিত্যিক', titleEn: 'Modern Era & Major Authors', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // English
  { id: 'syl-en-1', subjectId: 'subj-english', parentId: null, level: 'topic', titleBn: 'ইংরেজি গ্রামার ও ব্যবহার', titleEn: 'English Grammar & Usage', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-en-1a', subjectId: 'subj-english', parentId: 'syl-en-1', level: 'subtopic', titleBn: 'Parts of Speech ও Prepositions', titleEn: 'Parts of Speech & Prepositions', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-en-1b', subjectId: 'subj-english', parentId: 'syl-en-1', level: 'subtopic', titleBn: 'Tense, Voice ও Narration', titleEn: 'Tense, Voice & Narration', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-en-2', subjectId: 'subj-english', parentId: null, level: 'topic', titleBn: 'ইংরেজি সাহিত্য', titleEn: 'English Literature', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-en-2a', subjectId: 'subj-english', parentId: 'syl-en-2', level: 'subtopic', titleBn: 'Elizabethan থেকে Victorian যুগ', titleEn: 'Elizabethan to Victorian Periods', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Bangladesh Affairs
  { id: 'syl-bd-1', subjectId: 'subj-bd', parentId: null, level: 'topic', titleBn: 'ইতিহাস ও মুক্তিযুদ্ধ', titleEn: 'History & Liberation War', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bd-1a', subjectId: 'subj-bd', parentId: 'syl-bd-1', level: 'subtopic', titleBn: 'ভাষা আন্দোলন থেকে ১৯৭১', titleEn: 'Language Movement to 1971', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bd-2', subjectId: 'subj-bd', parentId: null, level: 'topic', titleBn: 'সংবিধান ও সরকার ব্যবস্থা', titleEn: 'Constitution & Governance', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-bd-2a', subjectId: 'subj-bd', parentId: 'syl-bd-2', level: 'subtopic', titleBn: 'মৌলিক অধিকার ও রাষ্ট্র পরিচালনার মূলনীতি', titleEn: 'Fundamental Rights & Principles', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // International Affairs
  { id: 'syl-intl-1', subjectId: 'subj-intl', parentId: null, level: 'topic', titleBn: 'বৈশ্বিক রাজনীতি ও সংস্থাসমূহ', titleEn: 'Global Politics & Organizations', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-intl-1a', subjectId: 'subj-intl', parentId: 'syl-intl-1', level: 'subtopic', titleBn: 'জাতিসংঘ ও আঞ্চলিক জোট', titleEn: 'UN & Regional Blocs', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Math
  { id: 'syl-math-1', subjectId: 'subj-math', parentId: null, level: 'topic', titleBn: 'পাটিগণিত ও বীজগণিত', titleEn: 'Arithmetic & Algebra', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-math-1a', subjectId: 'subj-math', parentId: 'syl-math-1', level: 'subtopic', titleBn: 'শতকরা, অনুপাত ও লাভ-ক্ষতি', titleEn: 'Percentage, Ratio & Profit-Loss', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-math-1b', subjectId: 'subj-math', parentId: 'syl-math-1', level: 'subtopic', titleBn: 'সমীকরণ ও সূচক-লগারিদম', titleEn: 'Equations, Exponents & Logs', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // General Science
  { id: 'syl-sci-1', subjectId: 'subj-sci', parentId: null, level: 'topic', titleBn: 'ভৌত ও জীববিজ্ঞান', titleEn: 'Physical & Biological Science', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-sci-1a', subjectId: 'subj-sci', parentId: 'syl-sci-1', level: 'subtopic', titleBn: 'আলো, শব্দ ও বিদ্যুৎ', titleEn: 'Light, Sound & Electricity', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Computer & ICT
  { id: 'syl-ict-1', subjectId: 'subj-ict', parentId: null, level: 'topic', titleBn: 'কম্পিউটার মৌলিক ও নেটওয়ার্কিং', titleEn: 'Computer Basics & Networking', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-ict-1a', subjectId: 'subj-ict', parentId: 'syl-ict-1', level: 'subtopic', titleBn: 'সংখ্যা পদ্ধতি ও লজিক গেট', titleEn: 'Number Systems & Logic Gates', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-ict-1b', subjectId: 'subj-ict', parentId: 'syl-ict-1', level: 'subtopic', titleBn: 'ডেটাবেস ও সাইবার নিরাপত্তা', titleEn: 'Database & Cyber Security', sortOrder: 2, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Mental Ability
  { id: 'syl-mental-1', subjectId: 'subj-mental', parentId: null, level: 'topic', titleBn: 'যুক্তি ও সমস্যা সমাধান', titleEn: 'Reasoning & Problem Solving', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-mental-1a', subjectId: 'subj-mental', parentId: 'syl-mental-1', level: 'subtopic', titleBn: 'সংখ্যা ধারা ও সম্পর্ক নির্ণয়', titleEn: 'Number Series & Relations', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Ethics
  { id: 'syl-ethics-1', subjectId: 'subj-ethics', parentId: null, level: 'topic', titleBn: 'মূল্যবোধ ও সুশাসনের উপাদান', titleEn: 'Values & Elements of Good Governance', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-ethics-1a', subjectId: 'subj-ethics', parentId: 'syl-ethics-1', level: 'subtopic', titleBn: 'জবাবদিহিতা, স্বচ্ছতা ও আইনের শাসন', titleEn: 'Accountability, Transparency & Rule of Law', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },

  // Geography & Environment
  { id: 'syl-geo-1', subjectId: 'subj-geo', parentId: null, level: 'topic', titleBn: 'বাংলাদেশের ভূগোল ও দুর্যোগ ব্যবস্থাপনা', titleEn: 'Geography & Disaster Management', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
  { id: 'syl-geo-1a', subjectId: 'subj-geo', parentId: 'syl-geo-1', level: 'subtopic', titleBn: 'জলবায়ু পরিবর্তন ও প্রাকৃতিক দুর্যোগ', titleEn: 'Climate Change & Natural Disasters', sortOrder: 1, sourceLabel: 'নমুনা সিলেবাস কাঠামো', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS },
];

export const INITIAL_COMPLETED_SYLLABUS_IDS: string[] = [
  'syl-bn-1a',
  'syl-en-1a',
  'syl-bd-1a',
  'syl-ict-1a',
  'syl-math-1a',
];

export const SEED_STUDY_NOTES: StudyNote[] = [
  {
    id: 'note-bn-sandhi',
    subjectId: 'subj-bangla',
    topicNodeId: 'syl-bn-1a',
    titleBn: 'সন্ধি: সংজ্ঞা ও মূল প্রকারভেদ (মৌলিক নোট)',
    titleEn: 'Sandhi: Core Definition & Types (Original Note)',
    summaryBn: 'স্বরসন্ধি, ব্যঞ্জনসন্ধি ও বিসর্গসন্ধির সংক্ষিপ্ত নিয়ম ও উদাহরণ।',
    summaryEn: 'Concise overview of vowel, consonant, and visarga Sandhi rules with examples.',
    bodyBn:
      'পাশাপাশি অবস্থিত দুটি ধ্বনির মিলনের ফলে যে নতুন ধ্বনি সৃষ্টি হয় বা ধ্বনির পরিবর্তন ঘটে, তাকে সন্ধি বলে।\n\nবাংলা সন্ধি মূলত দুই প্রকার: স্বরসন্ধি ও ব্যঞ্জনসন্ধি। তৎসম শব্দের ক্ষেত্রে আরও একটি প্রকার পাওয়া যায় — বিসর্গসন্ধি।\n\nউদাহরণ: বিদ্যা + আলয় = বিদ্যালয় (আ + আ = আ), জন + এক = জনৈক (অ + এ = ঐ), সম্ + সার = সংসার।\n\nপরীক্ষার প্রস্তুতিতে নিয়ম মুখস্থ করার চেয়ে বেশি প্রচলিত উদাহরণগুলো বারবার অনুশীলন করা বেশি কার্যকর।',
    bodyEn:
      'Sandhi is the euphonic combination or transformation of two adjacent sounds when words or morphemes join.\n\nNative Bangla Sandhi has two primary types: vowel Sandhi (Swarasandhi) and consonant Sandhi (Byanjansandhi). Sanskrit-derived (Tatsama) words additionally include Visarga Sandhi.\n\nExamples: bidya + aloy = bidyaloy; jon + ek = jonoik; som + sar = songsar.\n\nFor MCQ exams, repeatedly practicing high-frequency word pairs is far more effective than rote-memorizing obscure exceptions.',
    pdfUrl: null,
    videoUrl: 'https://www.youtube.com/results?search_query=BCS+Bangla+Grammar+Sandhi',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (NCTB ব্যাকরণ অবলম্বনে)',
    sourceUrl: 'https://nctb.gov.bd',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'note-bd-constitution',
    subjectId: 'subj-bd',
    topicNodeId: 'syl-bd-2a',
    titleBn: 'সংবিধানের মৌলিক কাঠামো (সারসংক্ষেপ)',
    titleEn: 'Core Structure of the Constitution (Summary)',
    summaryBn: 'প্রজাতন্ত্রের মূলনীতি, মৌলিক অধিকার ও সরকারি বিভাগগুলোর ভূমিকা।',
    summaryEn: 'Overview of fundamental principles, rights, and the three branches of state.',
    bodyBn:
      'বাংলাদেশের সংবিধান রাষ্ট্র পরিচালনার সর্বোচ্চ আইন। এটি নির্বাহী, আইনসভা ও বিচার বিভাগের ক্ষমতা ও সীমা নির্ধারণ করে।\n\nমৌলিক অধিকারগুলো সংবিধানের তৃতীয় ভাগে বর্ণিত আছে এবং ন্যায়বিচারের মাধ্যমে সেগুলোর সুরক্ষা নিশ্চিত করা হয়।\n\nআইনের শাসন, সমতা, মতপ্রকাশের স্বাধীনতা ও ধর্মীয় স্বাধীনতা গণতান্ত্রিক সমাজের অন্যতম স্তম্ভ।\n\nসংশোধনী ও নির্দিষ্ট অনুচ্ছেদ সংক্রান্ত তথ্যের জন্য সর্বদা সরকারি bdlaws.minlaw.gov.bd পোর্টাল যাচাই করুন।',
    bodyEn:
      'The Constitution of Bangladesh is the supreme law defining the powers and boundaries of the executive, legislature, and judiciary.\n\nFundamental rights are guaranteed in Part III of the Constitution and enforced through constitutional remedies.\n\nRule of law, equality before the law, and core civic freedoms anchor democratic governance.\n\nAlways verify exact articles and amendments directly from the official bdlaws.minlaw.gov.bd repository.',
    pdfUrl: null,
    videoUrl: 'https://www.youtube.com/results?search_query=Constitution+of+Bangladesh+lecture',
    sourceLabel: 'সরকারি আইনি পোর্টাল (bdlaws.minlaw.gov.bd)',
    sourceUrl: 'http://bdlaws.minlaw.gov.bd',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'note-ict-number',
    subjectId: 'subj-ict',
    topicNodeId: 'syl-ict-1a',
    titleBn: 'সংখ্যা পদ্ধতি রূপান্তর: দশমিক থেকে বাইনারি',
    titleEn: 'Number System Conversion: Decimal to Binary',
    summaryBn: 'কম্পিউটার বিজ্ঞানে ব্যবহৃত মূল ৪টি সংখ্যা পদ্ধতির ভিত্তি ও দ্রুত রূপান্তর কৌশল।',
    summaryEn: 'Bases and quick conversion rules across decimal, binary, octal, and hex.',
    bodyBn:
      'কম্পিউটারে বহুল ব্যবহৃত সংখ্যা পদ্ধতিগুলো হলো: বাইনারি (ভিত্তি ২), অক্টাল (ভিত্তি ৮), দশমিক (ভিত্তি ১০) এবং হেক্সাডেসিমাল (ভিত্তি ১৬)।\n\nদশমিক পূর্ণসংখ্যাকে বাইনারিতে রূপান্তর করতে সংখ্যাটিকে বারবার ২ দিয়ে ভাগ করে ভাগশেষগুলো নিচ থেকে উপরের ক্রমে লিখতে হয়।\n\nউদাহরণ: (13)₁₀ → 13÷2=6(1), 6÷2=3(0), 3÷2=1(1), 1÷2=0(1) → (1101)₂।\n\nমনে রাখুন: অক্টালের প্রতিটি অঙ্ক ৩ বিট এবং হেক্সাডেসিমালের প্রতিটি অঙ্ক ৪ বিট বাইনারি মান প্রকাশ করে।',
    bodyEn:
      'The four common computing number systems are Binary (base 2), Octal (base 8), Decimal (base 10), and Hexadecimal (base 16).\n\nTo convert a decimal integer to binary, repeatedly divide by 2 and read the remainders from bottom to top.\n\nExample: (13)₁₀ = (1101)₂ (8 + 4 + 0 + 1).\n\nShortcut: each octal digit maps to exactly 3 binary bits, and each hexadecimal digit maps to 4 binary bits.',
    pdfUrl: null,
    videoUrl: 'https://www.youtube.com/results?search_query=binary+octal+hexadecimal+conversion+ICT',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (HSC ICT ভিত্তিক)',
    sourceUrl: 'https://nctb.gov.bd',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'note-ethics-governance',
    subjectId: 'subj-ethics',
    topicNodeId: 'syl-ethics-1a',
    titleBn: 'সুশাসনের মূল স্তম্ভ ও জনপ্রশাসনে নৈতিকতা',
    titleEn: 'Core Pillars of Good Governance & Public Ethics',
    summaryBn: 'স্বচ্ছতা, জবাবদিহিতা, অংশগ্রহণ ও আইনের শাসনের ধারণাগত বিশ্লেষণ।',
    summaryEn: 'Conceptual analysis of transparency, accountability, participation, and rule of law.',
    bodyBn:
      'সুশাসন বলতে এমন একটি শাসনব্যবস্থাকে বোঝায় যেখানে জনগণের স্বার্থ রক্ষা, স্বচ্ছ সিদ্ধান্ত গ্রহণ ও জবাবদিহিমূলক প্রশাসন নিশ্চিত থাকে।\n\nপ্রধান উপাদানসমূহ: আইনের শাসন, স্বচ্ছতা, জবাবদিহিতা, দক্ষতা ও কার্যকারিতা, অংশগ্রহণ এবং সমতা ও অন্তর্ভুক্তি।\n\nসরকারি কর্মচারীর নৈতিক দায়িত্বের মধ্যে নিরপেক্ষতা, সততা, নাগরিক সেবার মানসিকতা ও জনসম্পদের সুষ্ঠু ব্যবহার অন্তর্ভুক্ত।',
    bodyEn:
      'Good governance denotes a public system characterized by transparent decision-making, accountability, and responsiveness to citizens.\n\nCore pillars include rule of law, transparency, accountability, efficiency & effectiveness, participation, and equity & inclusiveness.\n\nPublic service ethics require neutrality, integrity, stewardship of public resources, and citizen-first service delivery.',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (নমুনা)',
    sourceUrl: null,
    isSample: true,
    updatedAt: SEED_TS,
  },
];

/**
 * 20 original conceptual practice MCQs across all 10 Preliminary subjects.
 * Clearly flagged `isSample: true` — NOT represented as authentic past BPSC papers.
 */
export const SEED_QUESTIONS: QuestionItem[] = [
  // Bangla (2)
  {
    id: 'q-bn-1', subjectId: 'subj-bangla', topicNodeId: 'syl-bn-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: "বিদ্যা + আলয় = বিদ্যালয়" — এটি কোন সন্ধির উদাহরণ?',
    promptEn: 'Sample: "bidya + aloy = bidyaloy" is an example of which Sandhi?',
    options: [{ bn: 'স্বরসন্ধি', en: 'Vowel Sandhi' }, { bn: 'ব্যঞ্জনসন্ধি', en: 'Consonant Sandhi' }, { bn: 'বিসর্গসন্ধি', en: 'Visarga Sandhi' }, { bn: 'নিপাতনে সিদ্ধ সন্ধি', en: 'Irregular Sandhi' }],
    correctOptionIndex: 0,
    explanationBn: 'আ-কারের পর আ-কার যুক্ত হয়ে আ-কার (আ + আ = আ) হয়েছে, তাই এটি স্বরসন্ধি।',
    explanationEn: 'Two vowel sounds merge into a single vowel sound, making it vowel Sandhi (Swarasandhi).',
    sourceLabel: 'মৌলিক নমুনা প্রশ্ন (NCTB ব্যাকরণ ভিত্তিক)', sourceUrl: 'https://nctb.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-bn-2', subjectId: 'subj-bangla', topicNodeId: 'syl-bn-1b', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: "সিংহ চিহ্নিত আসন = সিংহাসন" — এটি কোন সমাসের উদাহরণ?',
    promptEn: 'Sample: "Singhashon" (throne marked with a lion) represents which Samas?',
    options: [{ bn: 'দ্বন্দ্ব সমাস', en: 'Dvandva' }, { bn: 'মধ্যপদলোপী কর্মধারয়', en: 'Middle-word elided Karmadharaya' }, { bn: 'বহুব্রীহি সমাস', en: 'Bahuvrihi' }, { bn: 'অব্যয়ীভাব সমাস', en: 'Avyayibhava' }],
    correctOptionIndex: 1,
    explanationBn: 'ব্যাসবাক্যের মধ্যপদ "চিহ্নিত" লোপ পেয়ে "সিংহাসন" গঠিত হয়েছে, তাই এটি মধ্যপদলোপী কর্মধারয় সমাস।',
    explanationEn: 'The middle descriptor word is dropped in the compound form, forming a middle-word elided Karmadharaya.',
    sourceLabel: 'মৌলিক নমুনা প্রশ্ন (NCTB ব্যাকরণ ভিত্তিক)', sourceUrl: 'https://nctb.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  // English (2)
  {
    id: 'q-en-1', subjectId: 'subj-english', topicNodeId: 'syl-en-1a', questionType: 'practice', examYearLabel: 'Sample', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: Choose the correct preposition — "She is proficient ___ Mathematics."',
    promptEn: 'Sample: Choose the correct preposition — "She is proficient ___ Mathematics."',
    options: [{ bn: 'at', en: 'at' }, { bn: 'in', en: 'in' }, { bn: 'with', en: 'with' }, { bn: 'over', en: 'over' }],
    correctOptionIndex: 1,
    explanationBn: '"Proficient" শব্দের পর সাধারণত কোনো বিষয় বা দক্ষতা বোঝাতে "in" ব্যবহৃত হয়।',
    explanationEn: 'The adjective "proficient" idiomatically collocates with "in" for subjects or skills.',
    sourceLabel: 'Original Sample Practice', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-en-2', subjectId: 'subj-english', topicNodeId: 'syl-en-1b', questionType: 'practice', examYearLabel: 'Sample', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: Identify the passive form of "They built a new bridge."',
    promptEn: 'Sample: Identify the passive form of "They built a new bridge."',
    options: [
      { bn: 'A new bridge is built by them.', en: 'A new bridge is built by them.' },
      { bn: 'A new bridge was built by them.', en: 'A new bridge was built by them.' },
      { bn: 'A new bridge has been built.', en: 'A new bridge has been built.' },
      { bn: 'A new bridge had built by them.', en: 'A new bridge had built by them.' },
    ],
    correctOptionIndex: 1,
    explanationBn: 'Past Indefinite Tense এর Passive গঠন: Subject + was/were + V3 + by + Object।',
    explanationEn: 'Simple past passive uses "was/were + past participle (built)".',
    sourceLabel: 'Original Sample Practice', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  // Bangladesh Affairs (2)
  {
    id: 'q-bd-1', subjectId: 'subj-bd', topicNodeId: 'syl-bd-2a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: বাংলাদেশের সংবিধানে মৌলিক অধিকারগুলো কোন ভাগে বর্ণিত হয়েছে?',
    promptEn: 'Sample: In which part of the Constitution of Bangladesh are Fundamental Rights listed?',
    options: [{ bn: 'প্রথম ভাগ', en: 'Part I' }, { bn: 'দ্বিতীয় ভাগ', en: 'Part II' }, { bn: 'তৃতীয় ভাগ', en: 'Part III' }, { bn: 'চতুর্থ ভাগ', en: 'Part IV' }],
    correctOptionIndex: 2,
    explanationBn: 'মৌলিক অধিকারসমূহ সংবিধানের তৃতীয় ভাগে বর্ণিত আছে। (সরকারি bdlaws.minlaw.gov.bd পোর্টালে যাচাইযোগ্য।)',
    explanationEn: 'Fundamental Rights appear in Part III of the Constitution of Bangladesh.',
    sourceLabel: 'bdlaws.minlaw.gov.bd (নমুনা)', sourceUrl: 'http://bdlaws.minlaw.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-bd-2', subjectId: 'subj-bd', topicNodeId: 'syl-bd-1a', questionType: 'previous_year', examYearLabel: 'নমুনা টেমপ্লেট', difficulty: 'easy',
    promptBn: 'নমুনা বিগত প্রশ্ন টেমপ্লেট: যাচাইকৃত বিগত বছরের প্রশ্ন অ্যাডমিন প্যানেলের CSV ইম্পোর্ট দিয়ে যুক্ত করা হবে। বাংলা রাষ্ট্রভাষা হিসেবে সাংবিধানিক স্বীকৃতির ভিত্তি আন্দোলনটি কোন নামে পরিচিত?',
    promptEn: 'Sample Past-Paper Template: Verified past papers will be imported via Admin CSV. The movement establishing Bangla as a state language is known as?',
    options: [{ bn: 'ভাষা আন্দোলন', en: 'Language Movement' }, { bn: 'কৃষক বিদ্রোহ', en: 'Peasant Revolt' }, { bn: 'সিপাহী বিদ্রোহ', en: 'Sepoy Mutiny' }, { bn: 'ফকির-সন্ন্যাসী আন্দোলন', en: 'Fakir-Sannyasi Movement' }],
    correctOptionIndex: 0,
    explanationBn: 'এটি কেবল একটি নমুনা টেমপ্লেট এন্ট্রি। অ্যাডমিন প্যানেল থেকে আসল উৎসসহ বিগত প্রশ্ন আমদানি করা যাবে।',
    explanationEn: 'This is a clearly labeled placeholder template; authentic past papers should be CSV-imported with citations.',
    sourceLabel: 'নমুনা টেমপ্লেট (যাচাইকৃত বিগত প্রশ্ন নয়)', sourceUrl: 'https://bpsc.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  // International Affairs (2)
  {
    id: 'q-intl-1', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: জাতিসংঘের (UN) প্রধান বিচারিক অঙ্গসংস্থার নাম কী?',
    promptEn: 'Sample: What is the principal judicial organ of the United Nations?',
    options: [{ bn: 'নিরাপত্তা পরিষদ', en: 'Security Council' }, { bn: 'আন্তর্জাতিক বিচার আদালত (ICJ)', en: 'International Court of Justice (ICJ)' }, { bn: 'সাধারণ পরিষদ', en: 'General Assembly' }, { bn: 'অর্থনৈতিক ও সামাজিক পরিষদ', en: 'ECOSOC' }],
    correctOptionIndex: 1,
    explanationBn: 'আন্তর্জাতিক বিচার আদালত (ICJ) জাতিসংঘের প্রধান বিচারিক অঙ্গ, যা নেদারল্যান্ডসের হেগে অবস্থিত।',
    explanationEn: 'The International Court of Justice (ICJ), seated in The Hague, is the principal judicial organ of the UN.',
    sourceLabel: 'UN Charter Public Info (Sample)', sourceUrl: 'https://www.un.org', isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-intl-2', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1a', questionType: 'current_affairs', examYearLabel: 'নমুনা সাম্প্রতিক', difficulty: 'medium',
    promptBn: 'নমুনা সাম্প্রতিক প্রশ্ন: বৈশ্বিক টেকসই উন্নয়ন লক্ষ্যমাত্রা (SDGs) মোট কয়টি লক্ষ্যে বিভক্ত?',
    promptEn: 'Sample Current Affairs: How many goals make up the UN Sustainable Development Goals (SDGs)?',
    options: [{ bn: '১৫টি', en: '15' }, { bn: '১৬টি', en: '16' }, { bn: '১৭টি', en: '17' }, { bn: '২০টি', en: '20' }],
    correctOptionIndex: 2,
    explanationBn: 'জাতিসংঘের টেকসই উন্নয়ন লক্ষ্যমাত্রা (SDGs) মোট ১৭টি বৈশ্বিক লক্ষ্য নিয়ে গঠিত।',
    explanationEn: 'The UN Sustainable Development Goals comprise 17 interconnected global goals.',
    sourceLabel: 'UN SDGs Public Portal (Sample)', sourceUrl: 'https://sdgs.un.org', isSample: true, updatedAt: SEED_TS,
  },
  // Mathematical Reasoning (2)
  {
    id: 'q-math-1', subjectId: 'subj-math', topicNodeId: 'syl-math-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: একটি সংখ্যার ২৫% যদি ৫০ হয়, তবে সংখ্যাটি কত?',
    promptEn: 'Sample: If 25% of a number is 50, what is the number?',
    options: [{ bn: '১৫০', en: '150' }, { bn: '১৭৫', en: '175' }, { bn: '২০০', en: '200' }, { bn: '২৫০', en: '250' }],
    correctOptionIndex: 2,
    explanationBn: 'ধরি সংখ্যাটি x। ০.২৫x = ৫০ ⇒ x = ৫০ / ০.২৫ = ২০০।',
    explanationEn: '0.25x = 50 ⇒ x = 50 ÷ 0.25 = 200.',
    sourceLabel: 'মৌলিক গণিত অনুশীলন (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-math-2', subjectId: 'subj-math', topicNodeId: 'syl-math-1b', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: যদি 3x − 5 = 16 হয়, তবে x এর মান কত?',
    promptEn: 'Sample: If 3x − 5 = 16, what is the value of x?',
    options: [{ bn: '৫', en: '5' }, { bn: '৬', en: '6' }, { bn: '৭', en: '7' }, { bn: '৮', en: '8' }],
    correctOptionIndex: 2,
    explanationBn: '3x = 16 + 5 = 21 ⇒ x = 21 / 3 = 7।',
    explanationEn: '3x = 16 + 5 = 21 ⇒ x = 7.',
    sourceLabel: 'মৌলিক গণিত অনুশীলন (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  // General Science (2)
  {
    id: 'q-sci-1', subjectId: 'subj-sci', topicNodeId: 'syl-sci-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: বৈদ্যুতিক প্রবাহ (Electric Current) পরিমাপের এসআই (SI) একক কোনটি?',
    promptEn: 'Sample: What is the SI unit of electric current?',
    options: [{ bn: 'ভোল্ট (Volt)', en: 'Volt' }, { bn: 'ওহম (Ohm)', en: 'Ohm' }, { bn: 'অ্যাম্পিয়ার (Ampere)', en: 'Ampere' }, { bn: 'ওয়াট (Watt)', en: 'Watt' }],
    correctOptionIndex: 2,
    explanationBn: 'তড়িৎ প্রবাহের SI একক অ্যাম্পিয়ার (A), বিভব পার্থক্যের ভোল্ট, রোধের ওহম এবং ক্ষমতার ওয়াট।',
    explanationEn: 'Ampere (A) is the SI base unit of electric current.',
    sourceLabel: 'মৌলিক বিজ্ঞান অনুশীলন (নমুনা)', sourceUrl: 'https://nctb.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-sci-2', subjectId: 'subj-sci', topicNodeId: 'syl-sci-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: মানুষের শরীরে কোন ভিটামিনের অভাবে স্কার্ভি রোগ হয়?',
    promptEn: 'Sample: Deficiency of which vitamin causes scurvy?',
    options: [{ bn: 'ভিটামিন A', en: 'Vitamin A' }, { bn: 'ভিটামিন B12', en: 'Vitamin B12' }, { bn: 'ভিটামিন C', en: 'Vitamin C' }, { bn: 'ভিটামিন D', en: 'Vitamin D' }],
    correctOptionIndex: 2,
    explanationBn: 'ভিটামিন C (অ্যাসকরবিক অ্যাসিড)-এর অভাবে স্কার্ভি রোগ হয়ে থাকে।',
    explanationEn: 'Scurvy is caused by prolonged Vitamin C (ascorbic acid) deficiency.',
    sourceLabel: 'মৌলিক বিজ্ঞান অনুশীলন (নমুনা)', sourceUrl: 'https://nctb.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  // Computer & ICT (2)
  {
    id: 'q-ict-1', subjectId: 'subj-ict', topicNodeId: 'syl-ict-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: দশমিক সংখ্যা 13 এর বাইনারি রূপ কোনটি?',
    promptEn: 'Sample: What is the binary representation of decimal 13?',
    options: [{ bn: '1011', en: '1011' }, { bn: '1100', en: '1100' }, { bn: '1101', en: '1101' }, { bn: '1110', en: '1110' }],
    correctOptionIndex: 2,
    explanationBn: '8 + 4 + 0 + 1 = 13, তাই বাইনারি মান 1101।',
    explanationEn: '1×8 + 1×4 + 0×2 + 1×1 = 13, so decimal 13 = (1101)₂.',
    sourceLabel: 'মৌলিক আইসিটি অনুশীলন (নমুনা)', sourceUrl: 'https://nctb.gov.bd', isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-ict-2', subjectId: 'subj-ict', topicNodeId: 'syl-ict-1b', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: রিলেশনাল ডেটাবেসে প্রতিটি সারিকে অদ্বিতীয়ভাবে (uniquely) শনাক্ত করতে কোন কী ব্যবহৃত হয়?',
    promptEn: 'Sample: Which key uniquely identifies every row in a relational database table?',
    options: [{ bn: 'Foreign Key', en: 'Foreign Key' }, { bn: 'Primary Key', en: 'Primary Key' }, { bn: 'Index Key', en: 'Index Key' }, { bn: 'View Key', en: 'View Key' }],
    correctOptionIndex: 1,
    explanationBn: 'Primary Key প্রতিটি রেকর্ডকে অনন্যভাবে শনাক্ত করে এবং এটি NULL হতে পারে না।',
    explanationEn: 'A Primary Key uniquely identifies each record in a table and cannot contain NULL values.',
    sourceLabel: 'মৌলিক আইসিটি অনুশীলন (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  // Mental Ability (2)
  {
    id: 'q-mental-1', subjectId: 'subj-mental', topicNodeId: 'syl-mental-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: ধারাটি পূর্ণ করুন — 2, 6, 12, 20, 30, ___',
    promptEn: 'Sample: Complete the series — 2, 6, 12, 20, 30, ___',
    options: [{ bn: '৩৮', en: '38' }, { bn: '৪০', en: '40' }, { bn: '৪২', en: '42' }, { bn: '৪৪', en: '44' }],
    correctOptionIndex: 2,
    explanationBn: 'পার্থক্যগুলো হলো +4, +6, +8, +10, তাই পরবর্তী পার্থক্য +12 ⇒ 30 + 12 = 42।',
    explanationEn: 'Differences grow by 2 (+4, +6, +8, +10, +12), giving 30 + 12 = 42.',
    sourceLabel: 'মৌলিক মানসিক দক্ষতা (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-mental-2', subjectId: 'subj-mental', topicNodeId: 'syl-mental-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: যদি কোনো ঘড়িতে ৩টা বাজে, তবে ঘণ্টা ও মিনিটের কাঁটার মধ্যবর্তী কোণ কত ডিগ্রি?',
    promptEn: 'Sample: At 3:00 on an analog clock, what is the angle between the hour and minute hands?',
    options: [{ bn: '৬০°', en: '60°' }, { bn: '৭৫°', en: '75°' }, { bn: '৯০°', en: '90°' }, { bn: '১২০°', en: '120°' }],
    correctOptionIndex: 2,
    explanationBn: 'প্রতি ঘণ্টার ব্যবধান ৩০°। ৩ × ৩০° = ৯০° (সমকোণ)।',
    explanationEn: 'Each hour mark represents 30°, so 3 × 30° = 90°.',
    sourceLabel: 'মৌলিক মানসিক দক্ষতা (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  // Ethics (2)
  {
    id: 'q-ethics-1', subjectId: 'subj-ethics', topicNodeId: 'syl-ethics-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: প্রশাসনিক সিদ্ধান্ত ও তথ্য নাগরিকদের জন্য উন্মুক্ত থাকাকে কী বলে?',
    promptEn: 'Sample: Open access to administrative decisions and information is called?',
    options: [{ bn: 'গোপনীয়তা', en: 'Secrecy' }, { bn: 'স্বচ্ছতা (Transparency)', en: 'Transparency' }, { bn: 'কেন্দ্রীকরণ', en: 'Centralization' }, { bn: 'স্বজনপ্রীতি', en: 'Nepotism' }],
    correctOptionIndex: 1,
    explanationBn: 'স্বচ্ছতা (Transparency) সুশাসনের অন্যতম প্রধান উপাদান যা দুর্নীতি কমাতে সাহায্য করে।',
    explanationEn: 'Transparency ensures decisions are visible and understandable, strengthening public trust.',
    sourceLabel: 'মৌলিক সুশাসন অনুশীলন (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-ethics-2', subjectId: 'subj-ethics', topicNodeId: 'syl-ethics-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'medium',
    promptBn: 'নমুনা প্রশ্ন: কোনো সরকারি কর্মকর্তার নিজের কাজের ফলাফলের জন্য উত্তরদায়ী থাকার নীতিকে কী বলে?',
    promptEn: 'Sample: The duty of a public official to answer for their actions is called?',
    options: [{ bn: 'জবাবদিহিতা (Accountability)', en: 'Accountability' }, { bn: 'অতিক্রমণ', en: 'Bypass' }, { bn: 'একরোখা নীতি', en: 'Rigidity' }, { bn: 'উদাসীনতা', en: 'Apathy' }],
    correctOptionIndex: 0,
    explanationBn: 'জবাবদিহিতা (Accountability) মানে দায়িত্বশীলতার সাথে কাজের ব্যাখ্যা ও দায়ভার গ্রহণ।',
    explanationEn: 'Accountability holds decision-makers responsible for outcomes and use of public authority.',
    sourceLabel: 'মৌলিক সুশাসন অনুশীলন (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  // Geography (2)
  {
    id: 'q-geo-1', subjectId: 'subj-geo', topicNodeId: 'syl-geo-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: দুর্যোগ ব্যবস্থাপনা চক্রের কোন ধাপটি দুর্যোগ ঘটার পূর্বে ক্ষয়ক্ষতি কমানোর লক্ষ্যে নেওয়া হয়?',
    promptEn: 'Sample: Which phase of disaster management focuses on reducing risk before a disaster strikes?',
    options: [{ bn: 'প্রতিরোধ ও প্রশমন (Mitigation)', en: 'Mitigation' }, { bn: 'তাৎক্ষণিক উদ্ধার', en: 'Immediate Rescue' }, { bn: 'ত্রাণ বিতরণ', en: 'Relief Distribution' }, { bn: 'পুনর্বাসন', en: 'Rehabilitation' }],
    correctOptionIndex: 0,
    explanationBn: 'প্রশমন (Mitigation) ও প্রস্তুতি (Preparedness) দুর্যোগ-পূর্ব পদক্ষেপ।',
    explanationEn: 'Mitigation and preparedness occur before a hazard event to lower potential loss.',
    sourceLabel: 'মৌলিক ভূগোল ও পরিবেশ (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
  {
    id: 'q-geo-2', subjectId: 'subj-geo', topicNodeId: 'syl-geo-1a', questionType: 'practice', examYearLabel: 'নমুনা অনুশীলন', difficulty: 'easy',
    promptBn: 'নমুনা প্রশ্ন: গ্রিনহাউস প্রভাব বৃদ্ধিতে কোন গ্যাসটি অন্যতম প্রধান ভূমিকা রাখে?',
    promptEn: 'Sample: Which gas is a primary driver of the enhanced greenhouse effect?',
    options: [{ bn: 'নাইট্রোজেন (N₂)', en: 'Nitrogen (N₂)' }, { bn: 'কার্বন ডাই-অক্সাইড (CO₂)', en: 'Carbon Dioxide (CO₂)' }, { bn: 'আর্গন (Ar)', en: 'Argon (Ar)' }, { bn: 'হিলিয়াম (He)', en: 'Helium (He)' }],
    correctOptionIndex: 1,
    explanationBn: 'কার্বন ডাই-অক্সাইড (CO₂) পৃথিবীর বায়ুমণ্ডলে তাপ ধরে রেখে উষ্ণায়নে প্রধান ভূমিকা রাখে।',
    explanationEn: 'CO₂ traps outgoing infrared radiation and drives anthropogenic global warming.',
    sourceLabel: 'মৌলিক ভূগোল ও পরিবেশ (নমুনা)', sourceUrl: null, isSample: true, updatedAt: SEED_TS,
  },
];

export const SEED_WRITTEN_PROMPTS: WrittenPrompt[] = [
  {
    id: 'wr-1',
    subjectId: 'wr-subj-bd',
    categoryBn: 'বাংলাদেশ বিষয়াবলি (নমুনা)',
    categoryEn: 'Bangladesh Affairs (Sample)',
    promptBn: 'নমুনা প্রশ্ন: বাংলাদেশের টেকসই উন্নয়নে সুশাসন ও ডিজিটাল পাবলিক সার্ভিসের ভূমিকা মূল্যায়ন করুন।',
    promptEn: 'Sample Prompt: Evaluate the role of good governance and digital public services in Bangladesh’s sustainable development.',
    marks: 20,
    modelAnswerBn:
      'ভূমিকা: টেকসই উন্নয়ন নিশ্চিত করতে দক্ষ, স্বচ্ছ ও জবাবদিহিমূলক জনপ্রশাসন অপরিহার্য।\nমূল আলোচনা:\n১) ডিজিটাল সেবার ফলে নাগরিকদের সময় ও খরচ কমে এবং দালালনির্ভরতা হ্রাস পায়।\n২) তথ্যপ্রাপ্তির অধিকার ও ই-গভর্ন্যান্স স্বচ্ছতা বাড়ায়।\n৩) চ্যালেঞ্জ: ডিজিটাল বিভাজন, সাইবার নিরাপত্তা ও দক্ষ জনবলের ঘাটতি।\nউপসংহার: অবকাঠামোগত উন্নয়নের পাশাপাশি মানবসম্পদ ও নৈতিক নেতৃত্ব গড়ে তোলা প্রয়োজন।',
    modelAnswerEn:
      'Introduction: Sustainable development relies on transparent, efficient, and accountable public institutions.\nBody:\n1) Digital services reduce citizens’ time/cost and limit intermediaries.\n2) Open data and e-governance reinforce accountability.\n3) Key challenges: digital divide, cybersecurity resilience, and workforce readiness.\nConclusion: Pair digital infrastructure with ethical leadership and inclusive access.',
    rubric: [
      { id: 'r1', labelBn: 'স্পষ্ট ভূমিকা ও মূল বক্তব্য উপস্থাপন', labelEn: 'Clear introduction & thesis statement', maxPoints: 4 },
      { id: 'r2', labelBn: 'সুশাসন ও ডিজিটাল সেবার সংযোগ বিশ্লেষণ', labelEn: 'Analysis linking governance & digital services', maxPoints: 6 },
      { id: 'r3', labelBn: 'বাস্তবসম্মত চ্যালেঞ্জ চিহ্নিতকরণ', labelEn: 'Balanced discussion of key challenges', maxPoints: 5 },
      { id: 'r4', labelBn: 'যুক্তিনিষ্ঠ উপসংহার ও পরিষ্কার উপস্থাপনা', labelEn: 'Coherent conclusion & clean presentation', maxPoints: 5 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'wr-2',
    subjectId: 'wr-subj-english',
    categoryBn: 'ইংরেজি রচনা ও বিশ্লেষণ (নমুনা)',
    categoryEn: 'English Essay Outline (Sample)',
    promptBn: 'নমুনা প্রশ্ন: Draft a structured outline on "Climate Resilience and Youth Participation in Bangladesh".',
    promptEn: 'Sample Prompt: Draft a structured outline on "Climate Resilience and Youth Participation in Bangladesh".',
    marks: 15,
    modelAnswerBn:
      'Intro: Define climate vulnerability & why youth innovation matters.\nBody 1: Local adaptation (early warning, mangrove protection, resilient agriculture).\nBody 2: Youth-led civic engagement, awareness campaigns & green startups.\nConclusion: Institutional funding and policy inclusion for long-term resilience.',
    modelAnswerEn:
      'Intro: Frame Bangladesh’s climate exposure alongside the demographic advantage of youth.\nBody 1: Community-based adaptation (warning systems, coastal buffers, resilient crops).\nBody 2: Youth mobilization, digital storytelling, and green entrepreneurship.\nConclusion: Align policy support and education with grassroots climate action.',
    rubric: [
      { id: 'r1', labelBn: 'কাঠামোগত বিন্যাস (Intro-Body-Conclusion)', labelEn: 'Logical structure (Intro-Body-Conclusion)', maxPoints: 5 },
      { id: 'r2', labelBn: 'প্রাসঙ্গিক যুক্তি ও উদাহরণ', labelEn: 'Relevant arguments & local context', maxPoints: 5 },
      { id: 'r3', labelBn: 'সঠিক ইংরেজি ব্যাকরণ ও শব্দচয়ন', labelEn: 'Grammar accuracy & vocabulary range', maxPoints: 5 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'wr-3',
    subjectId: 'wr-subj-bangla',
    categoryBn: 'বাংলা রচনা ও ব্যাকরণ (২০০ নম্বর — নমুনা)',
    categoryEn: 'Bangla Essay & Grammar (200 Marks — Sample)',
    promptBn: 'নমুনা প্রশ্ন: "মাতৃভাষার মর্যাদা রক্ষা ও ডিজিটাল যুগে বাংলা ভাষার বিকাশ" — একটি সংক্ষিপ্ত প্রবন্ধ কাঠামো লিখুন।',
    promptEn: 'Sample Prompt: Draft a Bangla essay outline on preserving linguistic dignity and growing Bangla in the digital era.',
    marks: 40,
    modelAnswerBn:
      'ভূমিকা: ভাষা আন্দোলনের ঐতিহাসিক তাৎপর্য ও আন্তর্জাতিক মাতৃভাষা দিবস।\nমূল অংশ:\n১) ইউনিকোড, বাংলা ফন্ট ও সফটওয়্যার লোকালাইজেশন।\n২) উচ্চশিক্ষা, বিজ্ঞান ও দাপ্তরিক কাজে বাংলা ব্যবহারের চ্যালেঞ্জ ও সম্ভাবনা।\nউপসংহার: প্রযুক্তি ও গবেষণায় বাংলার প্রয়োগ বাড়িয়ে সমৃদ্ধি নিশ্চিত করা।',
    modelAnswerEn:
      'Intro: Heritage of the Language Movement.\nBody: Unicode/tooling adoption, AI/NLP for Bangla, higher education & administrative usage.\nConclusion: Pair pride in heritage with modern digital innovation.',
    rubric: [
      { id: 'r1', labelBn: 'প্রাসঙ্গিক ভূমিকা ও ভাষাগত শুদ্ধতা', labelEn: 'Strong intro & language accuracy', maxPoints: 10 },
      { id: 'r2', labelBn: 'ডিজিটাল ও দাপ্তরিক বিকাশের যুক্তি', labelEn: 'Digital & official-use arguments', maxPoints: 20 },
      { id: 'r3', labelBn: 'সুসংগঠিত উপসংহার', labelEn: 'Cohesive conclusion', maxPoints: 10 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'wr-4',
    subjectId: 'wr-subj-intl',
    categoryBn: 'আন্তর্জাতিক বিষয়াবলি (১০০ নম্বর — নমুনা)',
    categoryEn: 'International Affairs (100 Marks — Sample)',
    promptBn: 'নমুনা প্রশ্ন: আঞ্চলিক যোগাযোগ ও অর্থনৈতিক কূটনীতি বাংলাদেশের বৈশ্বিক অবস্থানকে কীভাবে শক্তিশালী করতে পারে?',
    promptEn: 'Sample Prompt: How can regional connectivity and economic diplomacy strengthen Bangladesh’s global standing?',
    marks: 20,
    modelAnswerBn:
      'ভূমিকা: ভৌগোলিক অবস্থান (দক্ষিণ ও দক্ষিণ-পূর্ব এশিয়ার সেতুবন্ধন)।\nমূল অংশ:\n১) বন্দর, সড়ক ও জ্বালানি সংযোগ।\n২) রপ্তানি বৈচিত্র্য, বাণিজ্য চুক্তি ও বিনিয়োগ কূটনীতি।\nউপসংহার: সবার সাথে বন্ধুত্ব নীতির আলোকে ভারসাম্যপূর্ণ কৌশল।',
    modelAnswerEn:
      'Intro: Strategic crossroads linking South and Southeast Asia.\nBody: Port/transport corridors, diversified exports, trade agreements, investment diplomacy.\nConclusion: Balanced multilateral engagement.',
    rubric: [
      { id: 'r1', labelBn: 'ভূরাজনৈতিক প্রেক্ষাপট', labelEn: 'Geopolitical context', maxPoints: 5 },
      { id: 'r2', labelBn: 'অর্থনৈতিক কূটনীতির বাস্তব উদাহরণ', labelEn: 'Practical economic diplomacy points', maxPoints: 10 },
      { id: 'r3', labelBn: 'সমন্বিত উপসংহার', labelEn: 'Balanced conclusion', maxPoints: 5 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'wr-5',
    subjectId: 'wr-subj-math',
    categoryBn: 'গাণিতিক যুক্তি ও মানসিক দক্ষতা (১০০ নম্বর — নমুনা)',
    categoryEn: 'Math & Mental Ability (100 Marks — Sample)',
    promptBn: 'নমুনা প্রশ্ন: বার্ষিক ৮% মুনাফায় কত টাকার ২ বছরের চক্রবৃদ্ধি ও সরল মুনাফার পার্থক্য ৬৪ টাকা হবে? ধাপে ধাপে সমাধান করুন।',
    promptEn: 'Sample Prompt: At 8% annual interest for 2 years, what principal gives a Tk. 64 difference between compound and simple interest?',
    marks: 10,
    modelAnswerBn:
      'আমরা জানি, ২ বছরের জন্য (CI − SI) = P(r/100)²।\nএখানে, 64 = P × (8/100)² = P × (64 / 10000)।\nঅতএব, P = 64 × 10000 / 64 = ১০,০০০ টাকা।',
    modelAnswerEn:
      'For 2 years, CI − SI = P(r/100)².\n64 = P × (64 / 10000) ⇒ P = Tk. 10,000.',
    rubric: [
      { id: 'r1', labelBn: 'সঠিক সূত্র নির্ণয়', labelEn: 'Correct formula', maxPoints: 4 },
      { id: 'r2', labelBn: 'ধাপে ধাপে নির্ভুল গণনা', labelEn: 'Accurate step-by-step algebra', maxPoints: 6 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
  {
    id: 'wr-6',
    subjectId: 'wr-subj-sci',
    categoryBn: 'সাধারণ বিজ্ঞান ও প্রযুক্তি (১০০ নম্বর — নমুনা)',
    categoryEn: 'Science & ICT (100 Marks — Sample)',
    promptBn: 'নমুনা প্রশ্ন: নবায়নযোগ্য জ্বালানির গুরুত্ব এবং বাংলাদেশের প্রেক্ষাপটে সৌরবিদ্যুতের সম্ভাবনা ও সীমাবদ্ধতা ব্যাখ্যা করুন।',
    promptEn: 'Sample Prompt: Explain the importance of renewable energy and assess solar power potential and constraints in Bangladesh.',
    marks: 15,
    modelAnswerBn:
      'ভূমিকা: জলবায়ু পরিবর্তন ও জীবাশ্ম জ্বালানির সীমাবদ্ধতা।\nসম্ভাবনা: অফ-গ্রিড এলাকায় সোলার হোম সিস্টেম, ছাদভিত্তিক নেট মিটারিং।\nসীমাবদ্ধতা: জমির স্বল্পতা, ব্যাটারি স্টোরেজ খরচ ও বর্ষাকালীন উৎপাদন হ্রাস।\nউপসংহার: গ্রিড আধুনিকীকরণ ও গবেষণা বিনিয়োগ।',
    modelAnswerEn:
      'Intro: Energy security & decarbonization.\nPotential: Rooftop solar, net metering, rural off-grid reach.\nConstraints: Land scarcity, storage cost, seasonal cloud cover.\nConclusion: Hybrid grid and storage investment.',
    rubric: [
      { id: 'r1', labelBn: 'বৈজ্ঞানিক ব্যাখ্যা ও পরিচ্ছন্ন কাঠামো', labelEn: 'Scientific accuracy & structure', maxPoints: 5 },
      { id: 'r2', labelBn: 'বাংলাদেশের সম্ভাবনা ও সীমাবদ্ধতা', labelEn: 'Local potential & constraints', maxPoints: 10 },
    ],
    sourceLabel: 'বিসিএস অগ্রযাত্রা নমুনা লিখিত প্রশ্ন',
    isSample: true,
    updatedAt: SEED_TS,
  },
];

export const SEED_VIVA_QUESTIONS: VivaQuestion[] = [
  { id: 'viva-1', cadreCode: 'common', cadreBn: 'সাধারণ (সকল ক্যাডার)', cadreEn: 'Common (All Cadres)', questionBn: 'নমুনা: সংক্ষেপে নিজের পরিচয় দিন এবং কেন সিভিল সার্ভিসে আসতে চান তা বলুন।', questionEn: 'Sample: Introduce yourself concisely and explain your motivation for joining the civil service.', guidanceBn: '৬০–৯০ সেকেন্ডের মধ্যে শিক্ষাগত পটভূমি, মূল শক্তি এবং জনসেবার প্রতি স্পষ্ট আগ্রহ তুলে ধরুন।', guidanceEn: 'Keep it within 60–90 seconds highlighting academic grounding, core strengths, and public service commitment.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-2', cadreCode: 'admin', cadreBn: 'বিসিএস (প্রশাসন)', cadreEn: 'BCS (Administration)', questionBn: 'নমুনা: মাঠপ্রশাসনে নাগরিক সেবা নিশ্চিত করতে একজন উপজেলা নির্বাহী কর্মকর্তার ভূমিকা কী?', questionEn: 'Sample: How does field administration ensure citizen-centric service delivery at the local level?', guidanceBn: 'সমন্বয়, আইন-শৃঙ্খলা রক্ষা, সরকারি কর্মসূচি বাস্তবায়ন এবং গণশুনানির মতো উদাহরণ দিন।', guidanceEn: 'Highlight inter-agency coordination, transparent program delivery, and responsive grievance redressal.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-3', cadreCode: 'foreign', cadreBn: 'বিসিএস (পররাষ্ট্র)', cadreEn: 'BCS (Foreign Affairs)', questionBn: 'নমুনা: অর্থনৈতিক কূটনীতি (Economic Diplomacy) কীভাবে বাংলাদেশের উন্নয়নে ভূমিকা রাখতে পারে?', questionEn: 'Sample: How can economic diplomacy support Bangladesh’s development priorities?', guidanceBn: 'রপ্তানি বৈচিত্র্য, বিনিয়োগ আকর্ষণ ও প্রবাসী কর্মসংস্থানের ওপর গুরুত্ব দিয়ে উত্তর দিন।', guidanceEn: 'Connect trade diversification, investment attraction, and diaspora engagement clearly.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-4', cadreCode: 'police', cadreBn: 'বিসিএস (পুলিশ)', cadreEn: 'BCS (Police)', questionBn: 'নমুনা: জনবান্ধব পুলিশিং গড়ে তুলতে আপনার মতে কোন দুটি পদক্ষেপ সবচেয়ে জরুরি?', questionEn: 'Sample: Which two steps do you consider most vital for building community-oriented policing?', guidanceBn: 'স্বচ্ছতা, দ্রুত সাড়া, কমিউনিটি সংযোগ ও প্রযুক্তিনির্ভর অভিযোগ নিষ্পত্তির কথা বলুন।', guidanceEn: 'Focus on trust-building, responsiveness, impartiality, and citizen-accessible complaint channels.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-5', cadreCode: 'tax', cadreBn: 'বিসিএস (কর)', cadreEn: 'BCS (Taxation)', questionBn: 'নমুনা: কর-জিডিপি অনুপাত বাড়াতে কর-জাল সম্প্রসারণ কীভাবে সহায়ক হতে পারে?', questionEn: 'Sample: How can expanding the tax net raise Bangladesh’s tax-to-GDP ratio?', guidanceBn: 'অটোমেশন, করদাতার আস্থা, প্রত্যক্ষ কর বৃদ্ধি ও সহজ রিটার্ন দাখিল প্রক্রিয়ার ওপর জোর দিন।', guidanceEn: 'Emphasize digital filing, taxpayer trust, direct-tax broadening, and compliance incentives.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-6', cadreCode: 'customs', cadreBn: 'বিসিএস (শুল্ক ও আবগারি)', cadreEn: 'BCS (Customs & Excise)', questionBn: 'নমুনা: দ্রুত পণ্য খালাস ও রাজস্ব সুরক্ষার মধ্যে ভারসাম্য কীভাবে রক্ষা করবেন?', questionEn: 'Sample: How would you balance trade facilitation with revenue protection?', guidanceBn: 'রিস্ক-বেজড অডিট, অটোমেটেড স্ক্যানিং ও আন্তর্জাতিক মানদণ্ড অনুসরণের কথা বলুন।', guidanceEn: 'Discuss risk-based inspection, digital customs clearance, and transparency.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-7', cadreCode: 'audit', cadreBn: 'বিসিএস (নিরীক্ষা ও হিসাব)', cadreEn: 'BCS (Audit & Accounts)', questionBn: 'নমুনা: সরকারি অর্থের স্বচ্ছতা নিশ্চিত করতে স্বাধীন অডিটের ভূমিকা কী?', questionEn: 'Sample: What role does independent auditing play in public financial accountability?', guidanceBn: 'অভ্যন্তরীণ নিয়ন্ত্রণ, অনিয়ম প্রতিরোধ ও পার্লামেন্টারি জবাবদিহিতার সংযোগ ব্যাখ্যা করুন।', guidanceEn: 'Connect internal controls, waste prevention, and parliamentary oversight.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
  { id: 'viva-8', cadreCode: 'education', cadreBn: 'বিসিএস (সাধারণ শিক্ষা)', cadreEn: 'BCS (General Education)', questionBn: 'নমুনা: উচ্চশিক্ষায় মুখস্থনির্ভরতা কমিয়ে গবেষণামুখী পাঠদান কীভাবে বাড়ানো যায়?', questionEn: 'Sample: How can higher education shift from rote learning toward research-driven inquiry?', guidanceBn: 'প্রজেক্ট-ভিত্তিক মূল্যায়ন, লাইব্রেরি/ল্যাব ব্যবহার ও শিক্ষক প্রশিক্ষণের বাস্তব উদাহরণ দিন।', guidanceEn: 'Highlight project-based assessment, open lab/library access, and faculty mentoring.', sourceLabel: 'নমুনা ভাইভা প্রস্তুতি গাইড', isSample: true, updatedAt: SEED_TS },
];

export const VIVA_CHECKLIST_ITEMS = [
  { key: 'docs', labelBn: 'মূল সনদ, জাতীয় পরিচয়পত্র, প্রবেশপত্র ও ফটোকপি ফোল্ডার প্রস্তুত', labelEn: 'Original certificates, NID, admit card & photocopies organized' },
  { key: 'attire', labelBn: 'মার্জিত, ফরমাল ও পরিপাটি পোশাক নির্বাচন', labelEn: 'Modest, formal & neatly pressed attire prepared' },
  { key: 'cadre_choice', labelBn: 'প্রথম ৩টি ক্যাডার পছন্দের যুক্তিসঙ্গত ব্যাখ্যা প্রস্তুত', labelEn: 'Clear rationale prepared for top 3 cadre choices' },
  { key: 'district', labelBn: 'নিজ জেলা, শিক্ষাপ্রতিষ্ঠান ও স্নাতক বিষয়ের মূল তথ্য রিভিশন', labelEn: 'Home district, alma mater & graduation major reviewed' },
  { key: 'current', labelBn: 'সাম্প্রতিক জাতীয় ও আন্তর্জাতিক গুরুত্বপূর্ণ বিষয়াবলি ঝালাই', labelEn: 'Recent national & international affairs brushed up' },
  { key: 'mock', labelBn: 'কমপক্ষে ২টি মক ইন্টারভিউ অনুশীলন সম্পন্ন', labelEn: 'Completed at least 2 practice mock interviews' },
] as const;

export const SEED_CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  {
    id: 'ca-1', periodType: 'daily', periodLabel: 'নমুনা দৈনিক আপডেট', category: 'bangladesh',
    titleBn: 'নমুনা: দৈনিক জাতীয় আপডেট ও সরকারি ঘোষণা এখানে যুক্ত হবে',
    titleEn: 'Sample: Daily national policy updates will appear here',
    summaryBn: 'কোনো কাল্পনিক সংবাদ বা তারিখ ব্যবহার করা হয়নি। যাচাইকৃত সংবাদ ও তথ্যসূত্র অ্যাডমিন প্যানেল থেকে যুক্ত করুন।',
    summaryEn: 'No fabricated news or dates are included. Publish verified briefings with source URLs from the Admin panel.',
    sourceLabel: 'Bangladesh Official Portal (Sample)', sourceUrl: 'https://bangladesh.gov.bd',
    isSample: true, publishedAt: null, updatedAt: SEED_TS,
  },
  {
    id: 'ca-2', periodType: 'monthly', periodLabel: 'নমুনা মাসিক সংকলন', category: 'international',
    titleBn: 'নমুনা: মাসিক আন্তর্জাতিক ও অর্থনৈতিক সারসংক্ষেপ টেমপ্লেট',
    titleEn: 'Sample: Monthly global & economic digest template',
    summaryBn: 'জাতিসংঘ, জলবায়ু সম্মেলন, বাণিজ্য ও বিজ্ঞান-প্রযুক্তির মাসিক যাচাইকৃত আপডেট সংরক্ষণ করুন।',
    summaryEn: 'Track verified monthly summaries covering UN actions, climate summits, trade, and science breakthroughs.',
    sourceLabel: 'UN News Portal (Sample)', sourceUrl: 'https://news.un.org',
    isSample: true, publishedAt: null, updatedAt: SEED_TS,
  },
  {
    id: 'ca-3', periodType: 'monthly', periodLabel: 'নমুনা মাসিক সংকলন', category: 'economy',
    titleBn: 'নমুনা: বাজেট ও অর্থনৈতিক সমীক্ষা পাঠ গাইড',
    titleEn: 'Sample: Reading guide for fiscal budget & economic review',
    summaryBn: 'প্রকৃত সূচক ও পরিসংখ্যান যাচাই করতে বাংলাদেশ ব্যাংক ও অর্থ মন্ত্রণালয়ের অফিশিয়াল প্রতিবেদন ব্যবহার করুন।',
    summaryEn: 'Consult Bangladesh Bank and Ministry of Finance official reports for verified macroeconomic figures.',
    sourceLabel: 'Bangladesh Bank (Sample)', sourceUrl: 'https://www.bb.org.bd',
    isSample: true, publishedAt: null, updatedAt: SEED_TS,
  },
];

export const SEED_ROUTINE_BLOCKS: RoutineBlock[] = [
  { id: 'rt-1', startTime: '06:30', endTime: '08:00', label: 'নমুনা: ইংরেজি ভোকাবুলারি ও বাংলা ব্যাকরণ', subjectId: 'subj-bangla' },
  { id: 'rt-2', startTime: '19:30', endTime: '21:00', label: 'নমুনা: গাণিতিক যুক্তি ও মানসিক দক্ষতা অনুশীলন', subjectId: 'subj-math' },
  { id: 'rt-3', startTime: '21:15', endTime: '22:15', label: 'নমুনা: বাংলাদেশ / আন্তর্জাতিক বিষয়াবলি ও ফ্ল্যাশকার্ড', subjectId: 'subj-bd' },
];

export const SEED_FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-1', subjectId: 'subj-bangla', front: 'সন্ধি কাকে বলে?', back: 'পাশাপাশি অবস্থিত দুটি ধ্বনির মিলনকে সন্ধি বলে।', confidence: 'new', reviewCount: 0, nextReviewAt: SEED_TS },
  { id: 'fc-2', subjectId: 'subj-ict', front: 'Decimal 13 এর Binary মান কত?', back: '1101 (8 + 4 + 0 + 1)', confidence: 'new', reviewCount: 0, nextReviewAt: SEED_TS },
  { id: 'fc-3', subjectId: 'subj-ethics', front: 'সুশাসনের ৪টি মূল উপাদান লিখুন।', back: 'স্বচ্ছতা, জবাবদিহিতা, আইনের শাসন ও অংশগ্রহণ।', confidence: 'new', reviewCount: 0, nextReviewAt: SEED_TS },
];

export const SEED_VOCAB: VocabItem[] = [
  { id: 'vc-1', language: 'en', word: 'Pragmatic', meaning: 'বাস্তবসম্মত, প্রায়োগিক', synonym: 'Practical, realistic', example: 'Civil servants need a pragmatic approach to local challenges.', isBookmarked: true },
  { id: 'vc-2', language: 'en', word: 'Transparent', meaning: 'স্বচ্ছ, স্পষ্ট', synonym: 'Clear, open', example: 'Transparent procedures strengthen public trust.', isBookmarked: false },
  { id: 'vc-3', language: 'bn', word: 'অগ্রযাত্রা', meaning: 'সামনে এগিয়ে যাওয়া, উন্নতির পথ', synonym: 'উন্নয়ন, প্রগতি', example: 'নিয়মিত অনুশীলনেই প্রস্তুতির অগ্রযাত্রা অব্যাহত থাকে।', isBookmarked: true },
];

export const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, displayName: 'নমুনা প্রার্থী ক', attemptsCount: 12, avgPct: 78.5, bestPct: 84, isCurrentUser: false, isSample: true },
  { rank: 2, displayName: 'নমুনা প্রার্থী খ', attemptsCount: 9, avgPct: 71.2, bestPct: 76, isCurrentUser: false, isSample: true },
  { rank: 3, displayName: 'নমুনা প্রার্থী গ', attemptsCount: 8, avgPct: 64.8, bestPct: 70, isCurrentUser: false, isSample: true },
];
