export type ResourceCategoryId =
  | 'official_exam'
  | 'textbooks'
  | 'law_stats'
  | 'elearning'
  | 'international'
  | 'archives'
  | 'portals';

export interface ResourceCategoryMeta {
  id: ResourceCategoryId;
  labelBn: string;
  labelEn: string;
}

export interface BcsResourceItem {
  id: string;
  category: ResourceCategoryId;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  domain: string;
  url: string;
  typeBn: string;
  typeEn: string;
  isOfficial: boolean;
}

export const RESOURCE_CATEGORIES: ResourceCategoryMeta[] = [
  { id: 'official_exam', labelBn: 'বিপিএসসি ও সিলেবাস', labelEn: 'BPSC & Syllabus' },
  { id: 'textbooks', labelBn: 'এনসিটিবি পাঠ্যবই', labelEn: 'NCTB Textbooks' },
  { id: 'law_stats', labelBn: 'সংবিধান, অর্থনীতি ও ডেটা', labelEn: 'Law, Economy & Data' },
  { id: 'elearning', labelBn: 'মুক্ত ই-লার্নিং', labelEn: 'Open E-Learning' },
  { id: 'international', labelBn: 'আন্তর্জাতিক ও এসডিজি', labelEn: 'Global & UN' },
  { id: 'archives', labelBn: 'বিগত প্রশ্ন আর্কাইভ', labelEn: 'Past-Paper Archives' },
  { id: 'portals', labelBn: 'জাতীয় পোর্টাল', labelEn: 'National Portal' },
];

export interface BcsPdfItem {
  id: string;
  category: ResourceCategoryId;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  filePath: string;
  fileName: string;
  sizeKb: number;
  tagBn: string;
  tagEn: string;
  sourceLabel: string;
  isOfficialDoc: boolean;
  isPriority?: boolean;
}

/**
 * Built-in, downloadable, offline-ready PDF library stored inside `public/pdfs/`.
 * Ordered by BCS exam priority so highest-yield resources appear FIRST.
 * Zero pirated books: 24 original curated Bangla study booklets generated directly from
 * verified in-repo sources + 2 public-domain / official UN legal documents.
 */
export const BCS_PDF_LIBRARY: BcsPdfItem[] = [
  {
    id: 'pdf-pyq',
    category: 'archives',
    titleBn: '৪০তম–৪৬তম বিসিএস প্রশ্ন ও উত্তর ব্যাংক (৫৪টি)',
    titleEn: '40th–46th BCS Verified Q&A Bank (54 MCQs)',
    descriptionBn:
      '৪০, ৪১, ৪৩, ৪৪, ৪৫ ও ৪৬তম বিসিএস প্রিলিমিনারির যাচাইকৃত ৫৪টি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা।',
    descriptionEn:
      '54 verified Preliminary questions across 40th–46th BCS batches with answer highlights & explanations.',
    filePath: '/pdfs/02-bcs-previous-years-40th-46th.pdf',
    fileName: '02-bcs-previous-years-40th-46th.pdf',
    sizeKb: 885,
    tagBn: 'বিগত প্রশ্ন PDF',
    tagEn: 'Past Q&A PDF',
    sourceLabel: 'বিগত বিসিএস আর্কাইভ (যাচাইকৃত)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-pyq-legacy',
    category: 'archives',
    titleBn: '৩৫তম–৩৯তম বিসিএস প্রশ্ন ও উত্তর ব্যাংক (৩৫টি)',
    titleEn: '35th–39th BCS Verified Q&A Bank (35 MCQs)',
    descriptionBn:
      '৩৫, ৩৬, ৩৭, ৩৮ ও ৩৯তম বিশেষ বিসিএস প্রিলিমিনারির যাচাইকৃত ৩৫টি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা।',
    descriptionEn:
      '35 multi-source verified Preliminary questions across 35th–39th BCS batches with answer highlights & explanations.',
    filePath: '/pdfs/23-bcs-previous-years-35th-39th.pdf',
    fileName: '23-bcs-previous-years-35th-39th.pdf',
    sizeKb: 679,
    tagBn: 'বিগত প্রশ্ন PDF',
    tagEn: 'Past Q&A PDF',
    sourceLabel: 'বিগত বিসিএস আর্কাইভ (যাচাইকৃত)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-pyq-30-34',
    category: 'archives',
    titleBn: '৩০তম–৩৪তম বিসিএস প্রশ্ন ও উত্তর ব্যাংক (২৫টি)',
    titleEn: '30th–34th BCS Verified Q&A Bank (25 MCQs)',
    descriptionBn:
      '৩০, ৩১, ৩২ বিশেষ, ৩৩ ও ৩৪তম বিসিএস প্রিলিমিনারির যাচাইকৃত ২৫টি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা।',
    descriptionEn:
      '25 multi-source verified Preliminary questions across 30th–34th BCS batches with answer highlights & explanations.',
    filePath: '/pdfs/24-bcs-previous-years-30th-34th.pdf',
    fileName: '24-bcs-previous-years-30th-34th.pdf',
    sizeKb: 580,
    tagBn: 'বিগত প্রশ্ন PDF',
    tagEn: 'Past Q&A PDF',
    sourceLabel: 'বিগত বিসিএস আর্কাইভ (যাচাইকৃত)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-pyq-25-29',
    category: 'archives',
    titleBn: '২৫তম–২৯তম বিসিএস প্রশ্ন ও উত্তর ব্যাংক (২৫টি)',
    titleEn: '25th–29th BCS Verified Q&A Bank (25 MCQs)',
    descriptionBn:
      '২৫, ২৬ বিশেষ, ২৭, ২৮ ও ২৯তম বিসিএস প্রিলিমিনারির যাচাইকৃত ২৫টি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা।',
    descriptionEn:
      '25 multi-source verified Preliminary questions across 25th–29th BCS batches with answer highlights & explanations.',
    filePath: '/pdfs/25-bcs-previous-years-25th-29th.pdf',
    fileName: '25-bcs-previous-years-25th-29th.pdf',
    sizeKb: 601,
    tagBn: 'বিগত প্রশ্ন PDF',
    tagEn: 'Past Q&A PDF',
    sourceLabel: 'বিগত বিসিএস আর্কাইভ (যাচাইকৃত)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-super-one-liners',
    category: 'official_exam',
    titleBn: 'লাস্ট-মিনিট রিভিশন: ৫০টি সোনালি তথ্য',
    titleEn: 'Last-Minute Revision: 50 Golden One-Liners',
    descriptionBn:
      'পরীক্ষার আগের রাতে এক নজরে চোখ বুলানোর জন্য ১০টি বিষয়ের সবচেয়ে গুরুত্বপূর্ণ ৫০টি যাচাইকৃত তথ্য।',
    descriptionEn:
      '50 rapid-fire verified facts spanning all 10 BCS Preliminary subjects for final revision.',
    filePath: '/pdfs/15-bcs-super-golden-one-liners.pdf',
    fileName: '15-bcs-super-golden-one-liners.pdf',
    sizeKb: 219,
    tagBn: 'সর্বোচ্চ গুরুত্বপূর্ণ PDF',
    tagEn: 'Golden Facts PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা সুপার রিভিশন সংকলন',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-syllabus',
    category: 'official_exam',
    titleBn: 'প্রিলিমিনারি ও লিখিত সিলেবাস চেকলিস্ট (৪৯ টপিক)',
    titleEn: 'Printable Syllabus Checklist (49 Subtopics + 900)',
    descriptionBn:
      'প্রিন্ট করে টিক দেওয়ার উপযোগী ১০ বিষয়ের ৪৯টি সাবটপিক এবং লিখিত ৯০০ নম্বরের ৬টি পেপার বণ্টন।',
    descriptionEn:
      'Printable tick-box sheet covering 49 Preliminary subtopics and 6 Written papers totaling 900 marks.',
    filePath: '/pdfs/04-bcs-syllabus-checklist.pdf',
    fileName: '04-bcs-syllabus-checklist.pdf',
    sizeKb: 340,
    tagBn: 'চেকলিস্ট PDF',
    tagEn: 'Checklist PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা সিলেবাস কাঠামো',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-notes',
    category: 'textbooks',
    titleBn: 'প্রিলিমিনারি ১০ বিষয়ের ৩৬ অধ্যায় মাস্টার নোটস',
    titleEn: 'All 10 Subjects Master Notes (36 Chapters)',
    descriptionBn:
      '১০টি বিষয়ের প্রতিটি কভার করে ৩৬টি পূর্ণাঙ্গ রিভিশন অধ্যায় — ৫০ সোনালি তথ্য, সাহিত্য, সংবিধান, গণিত, বিজ্ঞান, আইসিটি ও ভূগোল।',
    descriptionEn:
      '36 comprehensive original revision chapters covering all 10 Preliminary subjects.',
    filePath: '/pdfs/03-bcs-master-notes-10-subjects.pdf',
    fileName: '03-bcs-master-notes-10-subjects.pdf',
    sizeKb: 870,
    tagBn: 'মাস্টার নোটস PDF',
    tagEn: 'Master Notes PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা (NCTB ও bdlaws ভিত্তিক)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-mcq',
    category: 'archives',
    titleBn: 'বিষয়ভিত্তিক অনুশীলন MCQ ওয়ার্কবুক (১৭৯টি)',
    titleEn: 'Subject-Wise Practice MCQ Workbook (179)',
    descriptionBn:
      '১০টি বিষয়ের ১৭৯টি মৌলিক ও যাচাইকৃত অনুশীলন MCQ প্রশ্নপত্র এবং শেষে পূর্ণাঙ্গ উত্তরমালা ও ব্যাখ্যা।',
    descriptionEn:
      '179 original conceptual & verified-fact MCQs across all 10 Preliminary subjects with full answer key.',
    filePath: '/pdfs/08-bcs-practice-mcq-workbook.pdf',
    fileName: '08-bcs-practice-mcq-workbook.pdf',
    sizeKb: 1951,
    tagBn: 'ওয়ার্কবুক PDF',
    tagEn: 'Workbook PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক অনুশীলন',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-bd-amendments',
    category: 'law_stats',
    titleBn: 'বাংলাদেশের সংবিধান: ১১ ভাগ, ৭ তফসিল ও সংশোধনী',
    titleEn: 'BD Constitution: 11 Parts, 7 Schedules & Amendments',
    descriptionBn:
      'সংবিধানের পূর্ণাঙ্গ কাঠামো (১৫৩ অনুচ্ছেদ), ১১ ভাগ, ৭ তফসিল এবং ঐতিহাসিকভাবে গুরুত্বপূর্ণ সংশোধনীর সারসংক্ষেপ।',
    descriptionEn:
      'Complete structural reference for the Constitution’s 11 parts, 7 schedules, and landmark historic amendments.',
    filePath: '/pdfs/19-bcs-bd-constitution-amendments.pdf',
    fileName: '19-bcs-bd-constitution-amendments.pdf',
    sizeKb: 193,
    tagBn: 'সংবিধান মাস্টার PDF',
    tagEn: 'Constitution PDF',
    sourceLabel: 'bdlaws.minlaw.gov.bd ভিত্তিক',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-bn-authors',
    category: 'textbooks',
    titleBn: 'বাংলা সাহিত্য: ছদ্মনাম, উপাধি ও প্রথম রচনা',
    titleEn: 'Bangla Literature: Pseudonyms, Titles & Firsts',
    descriptionBn:
      'রবীন্দ্রনাথ, নজরুল, প্রমথ চৌধুরী, বঙ্কিমচন্দ্র, জসীম উদ্‌দীনসহ শীর্ষ লেখকদের ছদ্মনাম, উপাধি, প্রথম কীর্তি ও যুগবিভাগ।',
    descriptionEn:
      'High-yield Bangla authors, pen names, honorific titles, literary firsts & eras.',
    filePath: '/pdfs/17-bcs-bangla-authors-pseudonyms.pdf',
    fileName: '17-bcs-bangla-authors-pseudonyms.pdf',
    sizeKb: 204,
    tagBn: 'বাংলা সাহিত্য PDF',
    tagEn: 'Bangla Lit PDF',
    sourceLabel: 'NCTB বাংলা সাহিত্যপাঠ ভিত্তিক',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-en-lit-master',
    category: 'textbooks',
    titleBn: 'English Literature: Authors, Plays, Novels & Eras',
    titleEn: 'English Literature Master Guide (Eras & Works)',
    descriptionBn:
      'Shakespeare ও Marlowe থেকে Eliot, Orwell ও Hemingway পর্যন্ত শীর্ষ ইংরেজি লেখক, নাটক, উপন্যাস ও সাহিত্য অলংকার।',
    descriptionEn:
      'Signature authors, plays, novels, quotes & literary devices from Elizabethan to Modern periods.',
    filePath: '/pdfs/18-bcs-english-literature-master-guide.pdf',
    fileName: '18-bcs-english-literature-master-guide.pdf',
    sizeKb: 179,
    tagBn: 'English Lit PDF',
    tagEn: 'English Lit PDF',
    sourceLabel: 'Public Domain English Literature',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-math-part2',
    category: 'textbooks',
    titleBn: 'গণিত শর্টকাট পার্ট-২: বীজগণিত, লগ ও জ্যামিতি',
    titleEn: 'Math Shortcuts Part 2: Algebra, Logs & Geometry',
    descriptionBn:
      'বীজগণিতীয় অভেদ, সূচক-লগারিদম, সমান্তর-গুণোত্তর ধারা, জ্যামিতি, ত্রিকোণমিতি ও পাটিগণিতের দ্রুত সূত্র।',
    descriptionEn:
      'Algebraic identities, indices, logarithms, sequences, geometry theorems & trig ratios.',
    filePath: '/pdfs/20-bcs-math-algebra-geometry-shortcuts.pdf',
    fileName: '20-bcs-math-algebra-geometry-shortcuts.pdf',
    sizeKb: 198,
    tagBn: 'গণিত মাস্টার PDF',
    tagEn: 'Math Master PDF',
    sourceLabel: 'NCTB মাধ্যমিক ও উচ্চতর গণিত ভিত্তিক',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-bd-timeline',
    category: 'law_stats',
    titleBn: 'বাংলাদেশের সংবিধান ও ১৯৫২–১৯৭১ কালপঞ্জি',
    titleEn: 'BD Constitution Articles & 1952–1971 Timeline',
    descriptionBn:
      'সংবিধানের অনুচ্ছেদ ১–১৩৭, সাংবিধানিক প্রতিষ্ঠান, ভাষা আন্দোলন থেকে মুক্তিযুদ্ধ এবং বাংলাদেশের নদ-নদী ও সীমানা।',
    descriptionEn:
      'Essential Constitution articles, constitutional bodies, 1952–1971 timeline, and Bangladesh geography.',
    filePath: '/pdfs/09-bcs-bangladesh-constitution-timeline.pdf',
    fileName: '09-bcs-bangladesh-constitution-timeline.pdf',
    sizeKb: 255,
    tagBn: 'বাংলাদেশ হ্যান্ডবুক PDF',
    tagEn: 'Bangladesh PDF',
    sourceLabel: 'bdlaws.minlaw.gov.bd ও NCTB ভিত্তিক',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-bn-en-grammar',
    category: 'textbooks',
    titleBn: 'বাংলা ও ইংরেজি সাহিত্য ও ব্যাকরণ হ্যান্ডবুক',
    titleEn: 'Bangla & English Literature + Grammar Handbook',
    descriptionBn:
      'চর্যাপদ থেকে আধুনিক যুগ, সন্ধি-কারক-সমাস-বানান, English Eras, Conditionals, S-V Agreement, Prepositions ও Idioms।',
    descriptionEn:
      'Complete quick-revision handbook covering Bangla & English literature periods and core grammar rules.',
    filePath: '/pdfs/12-bcs-english-bangla-grammar-handbook.pdf',
    fileName: '12-bcs-english-bangla-grammar-handbook.pdf',
    sizeKb: 285,
    tagBn: 'ভাষা ও সাহিত্য PDF',
    tagEn: 'Literature PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা (NCTB ভিত্তিক)',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-sci-math-ict',
    category: 'textbooks',
    titleBn: 'গণিত, বিজ্ঞান, আইসিটি ও মানসিক দক্ষতা চিট-শিট',
    titleEn: 'Math, Science, ICT & Mental Ability Cheat Sheet',
    descriptionBn:
      'বীজগণিত, কাজ-সময়, নৌকা-স্রোত, রক্ত-রোগ-এসিড, SI একক, সংখ্যা পদ্ধতি, OSI লেয়ার, IPv4/IPv6 ও সাইবার নিরাপত্তা।',
    descriptionEn:
      'Formula & concept cheat sheet for Math, Biology/Chemistry, ICT networking/security & Mental Ability.',
    filePath: '/pdfs/11-bcs-math-science-ict-cheatsheet.pdf',
    fileName: '11-bcs-math-science-ict-cheatsheet.pdf',
    sizeKb: 384,
    tagBn: 'চিট-শিট PDF',
    tagEn: 'Cheat Sheet PDF',
    sourceLabel: 'NCTB গণিত, বিজ্ঞান ও HSC ICT ভিত্তিক',
    isOfficialDoc: false,
    isPriority: true,
  },
  {
    id: 'pdf-sci-ict-part2',
    category: 'textbooks',
    titleBn: 'বিজ্ঞান ও আইসিটি পার্ট-২: পদার্থ, রসায়ন, DBMS ও AI',
    titleEn: 'Science & ICT Part 2: Optics, Chemistry, DBMS & AI',
    descriptionBn:
      'আলো, বিদ্যুৎ, দৈনন্দিন রসায়ন, মানবদেহ, অপারেটিং সিস্টেম, SQL/DBMS, ক্লাউড কম্পিউটিং (IaaS/PaaS/SaaS) ও AI মৌলিক ধারণা।',
    descriptionEn:
      'Optics, electricity, everyday chemistry, OS, relational SQL keys, cloud tiers & AI fundamentals.',
    filePath: '/pdfs/21-bcs-science-ict-deep-notes.pdf',
    fileName: '21-bcs-science-ict-deep-notes.pdf',
    sizeKb: 256,
    tagBn: 'বিজ্ঞান ও ICT PDF',
    tagEn: 'Science/ICT PDF',
    sourceLabel: 'NCTB বিজ্ঞান ও HSC ICT ভিত্তিক',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-ethics-mental-geo-part2',
    category: 'international',
    titleBn: 'নৈতিকতা, মানসিক দক্ষতা, বৈশ্বিক জোট ও ভূগোল পার্ট-২',
    titleEn: 'Ethics, Mental Ability, BRICS/ASEAN & Geo Part 2',
    descriptionBn:
      'দার্শনিক মতবাদ, UNESCAP ৮ স্তম্ভ, দুদক/তথ্য অধিকার আইন, রক্তের সম্পর্ক/দর্পণ, BRICS/ASEAN আপডেট ও রামসার সাইট।',
    descriptionEn:
      'Thinkers, UNESCAP 8 pillars, BD laws, blood relations/mirrors, BRICS/ASEAN 2025 updates & Ramsar sites.',
    filePath: '/pdfs/22-bcs-ethics-mental-geo-master.pdf',
    fileName: '22-bcs-ethics-mental-geo-master.pdf',
    sizeKb: 342,
    tagBn: 'সমন্বিত মাস্টার PDF',
    tagEn: 'Combined Master PDF',
    sourceLabel: 'bdlaws, UNESCAP ও NCTB ভিত্তিক',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-intl-treaties',
    category: 'international',
    titleBn: 'আন্তর্জাতিক সংস্থা, সদর দপ্তর ও পরিবেশ চুক্তি',
    titleEn: 'International Orgs, HQs & Climate Treaties',
    descriptionBn:
      'জাতিসংঘের ৬টি অঙ্গ, বিশেষায়িত সংস্থা, SAARC/BIMSTEC/ASEAN (১১ সদস্য)/EU, রামসার/মন্ট্রিল/প্যারিস চুক্তি ও বিশ্বদিবস।',
    descriptionEn:
      'UN organs, agencies, regional blocs (including ASEAN 11), Ramsar/Montreal/Kyoto/Paris accords, and UN days.',
    filePath: '/pdfs/10-bcs-international-orgs-treaties.pdf',
    fileName: '10-bcs-international-orgs-treaties.pdf',
    sizeKb: 277,
    tagBn: 'আন্তর্জাতিক PDF',
    tagEn: 'Global Affairs PDF',
    sourceLabel: 'United Nations Official Info ভিত্তিক',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-world-geo',
    category: 'international',
    titleBn: 'বিশ্ব ভূগোল, প্রণালী, খাল, আবিষ্কার ও নদ-নদী',
    titleEn: 'World Geography, Straits, Canals & Discoveries',
    descriptionBn:
      'বিখ্যাত প্রণালী, সুয়েজ ও পানামা খাল, মহাসাগরীয় খাত, বৈজ্ঞানিক আবিষ্কারক এবং বাংলাদেশের নদ-নদী ও সুশাসন।',
    descriptionEn:
      'Key maritime straits, canals, world extremes, scientific discoveries, and Bangladesh river facts.',
    filePath: '/pdfs/16-bcs-world-geo-discoveries-table.pdf',
    fileName: '16-bcs-world-geo-discoveries-table.pdf',
    sizeKb: 234,
    tagBn: 'সাধারণ জ্ঞান PDF',
    tagEn: 'World Geo PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক সাধারণ জ্ঞান নোট',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-guideline',
    category: 'official_exam',
    titleBn: 'বিসিএস সম্পূর্ণ গাইডলাইন ও রোডম্যাপ',
    titleEn: 'Complete BCS Guideline & Roadmap',
    descriptionBn:
      'পরীক্ষার কাঠামো (২০০/৯০০/১০০), যোগ্যতা, আবেদন প্রক্রিয়া, ক্যাডার তালিকা ও পছন্দক্রম এবং ৩/৬/১২ মাসের স্টাডি প্ল্যান।',
    descriptionEn:
      'Exam structure (200/900/100), eligibility, application steps, cadre preference guide, and 3/6/12-month plans.',
    filePath: '/pdfs/01-bcs-guideline-roadmap.pdf',
    fileName: '01-bcs-guideline-roadmap.pdf',
    sizeKb: 417,
    tagBn: 'গাইডবুক PDF',
    tagEn: 'Guidebook PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা (বিপিএসসি কাঠামো ভিত্তিক)',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-vocab',
    category: 'textbooks',
    titleBn: 'ফ্ল্যাশকার্ড (১০০) ও ভোকাবুলারি প্যাক (৮৫)',
    titleEn: 'Flashcards (100) & Bilingual Vocabulary (85)',
    descriptionBn:
      'দ্রুত রিভিশনের জন্য ১০০টি উচ্চ-ফলনশীল ফ্ল্যাশকার্ড এবং ৮৫টি ইংরেজি ও বাংলা শব্দভান্ডার, শুদ্ধ বানান ও বাগধারা।',
    descriptionEn:
      '100 high-yield flashcards paired with 85 English/Bangla vocabulary, spelling & idiom entries.',
    filePath: '/pdfs/05-bcs-vocabulary-flashcards.pdf',
    fileName: '05-bcs-vocabulary-flashcards.pdf',
    sizeKb: 985,
    tagBn: 'রিভিশন প্যাক PDF',
    tagEn: 'Revision Pack PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক সংকলন',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-bn-ek-kothay',
    category: 'textbooks',
    titleBn: 'বাংলা এক কথায় প্রকাশ, বাগধারা ও বিপরীত শব্দ',
    titleEn: 'Bangla One-Word Substitutions & Idioms',
    descriptionBn:
      'বিসিএস প্রিলিমিনারি ও লিখিত বাংলায় বারবার আসা এক কথায় প্রকাশ, বাগধারা, বিপরীতার্থক শব্দ ও বানান শুদ্ধির সংকলন।',
    descriptionEn:
      'High-yield Bangla one-word substitutions, idioms, antonyms & spelling rules.',
    filePath: '/pdfs/13-bcs-bangla-ek-kothay-bagdhara.pdf',
    fileName: '13-bcs-bangla-ek-kothay-bagdhara.pdf',
    sizeKb: 211,
    tagBn: 'বাংলা ব্যাকরণ PDF',
    tagEn: 'Bangla PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা (NCTB ব্যাকরণ ভিত্তিক)',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-en-quotes',
    category: 'textbooks',
    titleBn: 'English Synonyms, Literary Terms & Classic Quotes',
    titleEn: 'English Synonyms, Literary Terms & Quotes',
    descriptionBn:
      'Shakespeare, Romantic কবিদের উদ্ধৃতি, সাহিত্য অলংকার (Simile/Metaphor/Irony), Synonyms ও Prepositions।',
    descriptionEn:
      'Classic English literature quotes, literary devices, high-yield synonyms/antonyms & grammar.',
    filePath: '/pdfs/14-bcs-english-synonyms-literature-quotes.pdf',
    fileName: '14-bcs-english-synonyms-literature-quotes.pdf',
    sizeKb: 188,
    tagBn: 'English PDF',
    tagEn: 'English PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক ইংরেজি নোট',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-written',
    category: 'official_exam',
    titleBn: 'লিখিত পরীক্ষা (৯০০ নম্বর) ১৮ প্রশ্ন ও রুব্রিক',
    titleEn: 'Written Exam (900 Marks) 18 Prompts & Rubrics',
    descriptionBn:
      '৬টি সাধারণ ক্যাডার লিখিত পেপারের নম্বর বণ্টন, প্রতি পেপারে ৩টি করে ১৮টি প্রশ্ন, মডেল উত্তর ও স্ব-মূল্যায়ন রুব্রিক।',
    descriptionEn:
      '6 Written paper marks breakdown, 18 practice prompts (3 per paper), model outlines & grading rubrics.',
    filePath: '/pdfs/06-bcs-written-900-rubric.pdf',
    fileName: '06-bcs-written-900-rubric.pdf',
    sizeKb: 644,
    tagBn: 'লিখিত গাইড PDF',
    tagEn: 'Written Guide PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক লিখিত অনুশীলন',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-viva',
    category: 'official_exam',
    titleBn: 'ভাইভা (১০০ নম্বর) ১৬ প্রশ্ন ও ক্যাডার গাইড',
    titleEn: 'Viva Voce (100 Marks) 16 Qs & Cadre Guide',
    descriptionBn:
      '৮টি ক্যাডার বিভাগে ২টি করে মোট ১৬টি ভাইভা প্রশ্নোত্তর নির্দেশনা (সাধারণ, প্রশাসন, পররাষ্ট্র, পুলিশ, কর, শুল্ক, নিরীক্ষা, শিক্ষা) ও চেকলিস্ট।',
    descriptionEn:
      '16 Viva guidance prompts across 8 cadre categories plus final interview checklist.',
    filePath: '/pdfs/07-bcs-viva-cadre-guide.pdf',
    fileName: '07-bcs-viva-cadre-guide.pdf',
    sizeKb: 466,
    tagBn: 'ভাইভা গাইড PDF',
    tagEn: 'Viva Guide PDF',
    sourceLabel: 'বিসিএস অগ্রযাত্রা ভাইভা নির্দেশনা',
    isOfficialDoc: false,
  },
  {
    id: 'pdf-constitution',
    category: 'law_stats',
    titleBn: 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান (সম্পূর্ণ PDF)',
    titleEn: 'Constitution of Bangladesh (Full Public PDF)',
    descriptionBn:
      'বাংলাদেশের সংবিধানের ২০১৮ সংশোধনী পর্যন্ত পূর্ণাঙ্গ ইংরেজি পাঠ — সরাসরি অ্যাপে পড়ুন বা অফলাইনে ডাউনলোড করুন।',
    descriptionEn:
      'Complete text of the Constitution of Bangladesh (through 2018 amendments) via Constitute Project.',
    filePath: '/pdfs/bangladesh-constitution-2018.pdf',
    fileName: 'bangladesh-constitution-2018.pdf',
    sizeKb: 418,
    tagBn: 'পূর্ণাঙ্গ দলিল PDF',
    tagEn: 'Legal Document PDF',
    sourceLabel: 'Constitute Project (Public Legal Text)',
    isOfficialDoc: true,
  },
  {
    id: 'pdf-udhr',
    category: 'international',
    titleBn: 'জাতিসংঘ সর্বজনীন মানবাধিকার ঘোষণাপত্র (UDHR)',
    titleEn: 'UN Universal Declaration of Human Rights (PDF)',
    descriptionBn:
      '১৯৪৮ সালের ১০ ডিসেম্বর গৃহীত জাতিসংঘের ৩০ অনুচ্ছেদবিশিষ্ট মূল মানবাধিকার ঘোষণাপত্রের অফিশিয়াল বুকলেট।',
    descriptionEn:
      'Official United Nations booklet of the 30-article Universal Declaration of Human Rights (1948).',
    filePath: '/pdfs/un-universal-declaration-human-rights.pdf',
    fileName: 'un-universal-declaration-human-rights.pdf',
    sizeKb: 1446,
    tagBn: 'UN অফিশিয়াল PDF',
    tagEn: 'UN Official PDF',
    sourceLabel: 'United Nations (www.un.org)',
    isOfficialDoc: true,
  },
];

/**
 * Verified official, government, and legitimate public BCS preparation resources.
 * No pirated books or copyrighted PDF mirrors are included.
 */
export const BCS_RESOURCES: BcsResourceItem[] = [
  {
    id: 'res-bpsc',
    category: 'official_exam',
    titleBn: 'বাংলাদেশ সরকারি কর্ম কমিশন (বিপিএসসি)',
    titleEn: 'Bangladesh Public Service Commission (BPSC)',
    descriptionBn:
      'অফিশিয়াল বিসিএস বিজ্ঞপ্তি, প্রিলিমিনারি ও লিখিত সিলেবাস PDF, পরীক্ষার সময়সূচি ও ফলাফলের চূড়ান্ত উৎস।',
    descriptionEn:
      'Authoritative portal for official BCS circulars, Preliminary & Written syllabus PDFs, schedules, and results.',
    domain: 'www.bpsc.gov.bd',
    url: 'https://www.bpsc.gov.bd',
    typeBn: 'অফিশিয়াল পোর্টাল',
    typeEn: 'Official Portal',
    isOfficial: true,
  },
  {
    id: 'res-nctb',
    category: 'textbooks',
    titleBn: 'এনসিটিবি ই-বুক ও বিনামূল্যে পাঠ্যপুস্তক (৯ম–১২শ)',
    titleEn: 'NCTB Official Free Textbooks & e-Books (Class 9–12)',
    descriptionBn:
      'নবম-দশম শ্রেণির বাংলা ব্যাকরণ, গণিত, সাধারণ বিজ্ঞান, ভূগোল এবং একাদশ-দ্বাদশ শ্রেণির আইসিটি, সাহিত্যপাঠ ও ইংরেজি বইয়ের বৈধ PDF।',
    descriptionEn:
      'Legitimate free government PDFs for Class 9–10 Grammar, Math, Science, Geography and Class 11–12 ICT, Bangla & English.',
    domain: 'nctb.gov.bd',
    url: 'https://nctb.gov.bd',
    typeBn: 'সরকারি পাঠ্যবই PDF',
    typeEn: 'Official Textbook PDF',
    isOfficial: true,
  },
  {
    id: 'res-bdlaws',
    category: 'law_stats',
    titleBn: 'বাংলাদেশের আইন ও সংবিধান (Bangladesh Code)',
    titleEn: 'Laws of Bangladesh & Constitution (bdlaws)',
    descriptionBn:
      'আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয় পরিচালিত গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান, সকল আইন ও অধ্যাদেশের সরকারি আর্কাইভ।',
    descriptionEn:
      'Official repository of the Constitution of Bangladesh, Acts of Parliament, and Ordinances maintained by the Ministry of Law.',
    domain: 'bdlaws.minlaw.gov.bd',
    url: 'https://bdlaws.minlaw.gov.bd/',
    typeBn: 'সরকারি আইন পোর্টাল',
    typeEn: 'Official Legal Archive',
    isOfficial: true,
  },
  {
    id: 'res-mof',
    category: 'law_stats',
    titleBn: 'অর্থ মন্ত্রণালয় — বাংলাদেশ অর্থনৈতিক সমীক্ষা',
    titleEn: 'Ministry of Finance — Bangladesh Economic Review',
    descriptionBn:
      'বার্ষিক বাংলাদেশ অর্থনৈতিক সমীক্ষা (বাংলা ও ইংরেজি), সামষ্টিক অর্থনীতি, বাজেট ও উন্নয়ন সূচকের সরকারি প্রতিবেদন।',
    descriptionEn:
      'Annual flagship Economic Review in Bangla & English covering macroeconomic trends, fiscal policy, and sectoral data.',
    domain: 'mof.gov.bd',
    url: 'https://mof.gov.bd/',
    typeBn: 'সরকারি প্রতিবেদন',
    typeEn: 'Official Report',
    isOfficial: true,
  },
  {
    id: 'res-bbs',
    category: 'law_stats',
    titleBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS)',
    titleEn: 'Bangladesh Bureau of Statistics (BBS)',
    descriptionBn:
      'জনশুমারি, জিডিপি, মূল্যস্ফীতি, শ্রমবাজার ও জাতীয় পরিসংখ্যান বুলেটিনের নির্ভরযোগ্য সরকারি উৎস।',
    descriptionEn:
      'Central statistical agency publishing census data, GDP/GNI estimates, inflation, and national statistical bulletins.',
    domain: 'bbs.gov.bd',
    url: 'https://bbs.gov.bd',
    typeBn: 'পরিসংখ্যান পোর্টাল',
    typeEn: 'Official Statistics',
    isOfficial: true,
  },
  {
    id: 'res-bb',
    category: 'law_stats',
    titleBn: 'বাংলাদেশ ব্যাংক — অর্থনৈতিক ও মুদ্রানীতি ডেটা',
    titleEn: 'Bangladesh Bank — Economic & Monetary Data',
    descriptionBn:
      'রিজার্ভ, বিনিময় হার, মুদ্রাস্ফীতি, ব্যাংকিং খাত ও ব্যালেন্স অব পেমেন্টসের দীর্ঘমেয়াদি সরকারি পরিসংখ্যান।',
    descriptionEn:
      'Time-series central bank statistics on monetary policy, reserves, exchange rates, BOP, and scheduled banks.',
    domain: 'www.bb.org.bd',
    url: 'https://www.bb.org.bd',
    typeBn: 'কেন্দ্রীয় ব্যাংক ডেটা',
    typeEn: 'Central Bank Data',
    isOfficial: true,
  },
  {
    id: 'res-opendata',
    category: 'law_stats',
    titleBn: 'বাংলাদেশ ওপেন ডেটা পোর্টাল',
    titleEn: 'Bangladesh Open Data Portal',
    descriptionBn:
      'অর্থনীতি, কৃষি, শিক্ষা, পরিবেশ ও অবকাঠামো খাতের উন্মুক্ত সরকারি ডেটাসেট (CSV/Excel)।',
    descriptionEn:
      'Open government datasets spanning economy, agriculture, education, environment, and infrastructure.',
    domain: 'data.gov.bd',
    url: 'https://data.gov.bd',
    typeBn: 'ওপেন ডেটা',
    typeEn: 'Open Data',
    isOfficial: true,
  },
  {
    id: 'res-muktopaath',
    category: 'elearning',
    titleBn: 'মুক্তপাঠ (বাংলা ই-লার্নিং প্ল্যাটফর্ম)',
    titleEn: 'Muktopaath (Bangla Open E-Learning)',
    descriptionBn:
      'সরকারি বাংলা ই-লার্নিং প্ল্যাটফর্ম — দক্ষতা উন্নয়ন, আইসিটি, পেশাগত প্রস্তুতি ও সার্টিফিকেট কোর্স।',
    descriptionEn:
      'Bangladesh’s largest government Bangla e-learning platform offering free skills, ICT, and professional courses.',
    domain: 'www.muktopaath.gov.bd',
    url: 'https://www.muktopaath.gov.bd/',
    typeBn: 'মুক্ত কোর্স',
    typeEn: 'Open Courses',
    isOfficial: true,
  },
  {
    id: 'res-teachers',
    category: 'elearning',
    titleBn: 'শিক্ষক বাতায়ন (Teachers Portal)',
    titleEn: 'Teachers Portal (Shikkhok Batayon)',
    descriptionBn:
      'মাধ্যমিক ও উচ্চমাধ্যমিক স্তরের বিষয়ভিত্তিক ডিজিটাল পাঠ, স্লাইড ও মাল্টিমিডিয়া কনটেন্ট।',
    descriptionEn:
      'Official collaborative portal hosting subject-wise lessons and multimedia classroom content across school levels.',
    domain: 'www.teachers.gov.bd',
    url: 'https://www.teachers.gov.bd/',
    typeBn: 'পাঠ উপকরণ',
    typeEn: 'Lesson Library',
    isOfficial: true,
  },
  {
    id: 'res-un',
    category: 'international',
    titleBn: 'জাতিসংঘ অফিশিয়াল পোর্টাল (UN)',
    titleEn: 'United Nations Official Portal',
    descriptionBn:
      'জাতিসংঘ সনদ, প্রধান অঙ্গসংস্থা, আন্তর্জাতিক সম্মেলন ও বৈশ্বিক শান্তিরক্ষা তথ্যের মূল উৎস।',
    descriptionEn:
      'Primary source for the UN Charter, principal organs, international treaties, and global peacekeeping info.',
    domain: 'www.un.org',
    url: 'https://www.un.org',
    typeBn: 'আন্তর্জাতিক সংস্থা',
    typeEn: 'International Org',
    isOfficial: true,
  },
  {
    id: 'res-unnews',
    category: 'international',
    titleBn: 'ইউএন নিউজ (বৈশ্বিক সাম্প্রতিক সংবাদ)',
    titleEn: 'UN News (Global Briefings)',
    descriptionBn:
      'আন্তর্জাতিক বিষয়াবলি, জলবায়ু, মানবাধিকার ও কূটনৈতিক অগ্রগতির নির্ভরযোগ্য অফিশিয়াল সংবাদ।',
    descriptionEn:
      'Authoritative briefings covering global diplomacy, climate policy, humanitarian affairs, and development.',
    domain: 'news.un.org',
    url: 'https://news.un.org',
    typeBn: 'সাম্প্রতিক আপডেট',
    typeEn: 'Official News',
    isOfficial: true,
  },
  {
    id: 'res-sdgs',
    category: 'international',
    titleBn: 'জাতিসংঘ টেকসই উন্নয়ন লক্ষ্যমাত্রা (SDGs)',
    titleEn: 'UN Sustainable Development Goals (SDGs)',
    descriptionBn:
      '১৭টি বৈশ্বিক লক্ষ্যমাত্রা, সূচক ও অগ্রগতি প্রতিবেদনের অফিশিয়াল রেফারেন্স পোর্টাল।',
    descriptionEn:
      'Official reference for the 17 global SDGs, targets, indicators, and progress dashboards.',
    domain: 'sdgs.un.org',
    url: 'https://sdgs.un.org',
    typeBn: 'গ্লোবাল রেফারেন্স',
    typeEn: 'Global Reference',
    isOfficial: true,
  },
  {
    id: 'res-bangladesh',
    category: 'portals',
    titleBn: 'বাংলাদেশ জাতীয় তথ্য বাতায়ন',
    titleEn: 'Bangladesh National Web Portal',
    descriptionBn:
      'বাংলাদেশের সকল মন্ত্রণালয়, বিভাগ, জেলা-উপজেলা তথ্য ও নাগরিক সেবার সমন্বিত সরকারি পোর্টাল।',
    descriptionEn:
      'Unified government gateway linking ministries, divisions, district profiles, and public services.',
    domain: 'bangladesh.gov.bd',
    url: 'https://bangladesh.gov.bd',
    typeBn: 'জাতীয় পোর্টাল',
    typeEn: 'National Portal',
    isOfficial: true,
  },
  {
    id: 'res-livemcq',
    category: 'archives',
    titleBn: 'Live MCQ — বিগত বিসিএস প্রশ্ন আর্কাইভ',
    titleEn: 'Live MCQ — Past BCS Question Archive',
    descriptionBn:
      '১০ম থেকে ৪৬তম বিসিএস প্রিলিমিনারি পরীক্ষার পূর্ণাঙ্গ প্রশ্ন-সমাধান ও বিষয়ভিত্তিক আর্কাইভ দেখার জনপ্রিয় প্ল্যাটফর্ম।',
    descriptionEn:
      'Popular BCS prep platform hosting full archived solved papers for past BCS Preliminary batches.',
    domain: 'www.livemcq.com',
    url: 'https://www.livemcq.com',
    typeBn: 'প্রশ্ন আর্কাইভ',
    typeEn: 'Question Archive',
    isOfficial: false,
  },
  {
    id: 'res-satt',
    category: 'archives',
    titleBn: 'Satt Academy — বিগত প্রশ্ন ও ব্যাখ্যা',
    titleEn: 'Satt Academy — Past Papers & Solutions',
    descriptionBn:
      'বিষয় ও বিসিএস ব্যাচভিত্তিক বিগত বছরের প্রশ্ন ও ব্যাখ্যা অনুশীলনের পাবলিক ওয়েব পোর্টাল।',
    descriptionEn:
      'Public web archive of batch-wise and subject-wise solved BCS Preliminary questions.',
    domain: 'sattacademy.com',
    url: 'https://sattacademy.com',
    typeBn: 'প্রশ্ন আর্কাইভ',
    typeEn: 'Question Archive',
    isOfficial: false,
  },
  {
    id: 'res-uttoron',
    category: 'archives',
    titleBn: 'উত্তরণ (Uttoron) — অফিশিয়াল ওয়েবসাইট ও কোর্স',
    titleEn: 'Uttoron Academy — Official Website & Courses',
    descriptionBn:
      'কপিরাইট সুরক্ষার কারণে উত্তরণের বই/PDF এখানে হোস্ট করা হয় না। বৈধ বই বা কোর্সের জন্য তাদের অফিশিয়াল পোর্টালে যান (নিজের কেনা PDF অ্যাপের "নিজস্ব PDF খুলুন" দিয়ে ব্যক্তিগতভাবে পড়তে পারবেন)।',
    descriptionEn:
      'Copyrighted Uttoron books/PDFs are not mirrored here. Visit their official portal for licensed materials, or open your personally owned PDFs privately in Notes & PDF.',
    domain: 'uttoron.academy',
    url: 'https://uttoron.academy/',
    typeBn: 'অফিশিয়াল একাডেমি',
    typeEn: 'Official Academy',
    isOfficial: false,
  },
  {
    id: 'res-biddabari',
    category: 'archives',
    titleBn: 'Biddabari — বিসিএস রিসোর্স ও প্রশ্নব্যাংক',
    titleEn: 'Biddabari — BCS Resources & Solutions',
    descriptionBn:
      'বিসিএস প্রিলিমিনারি প্রশ্ন সমাধান, সাজেশন ও নির্দেশনামূলক নিবন্ধের সহায়ক পোর্টাল।',
    descriptionEn:
      'Supplementary web portal featuring BCS Preliminary solutions and study guidance articles.',
    domain: 'www.biddabari.com',
    url: 'https://www.biddabari.com',
    typeBn: 'সহায়ক পোর্টাল',
    typeEn: 'Prep Portal',
    isOfficial: false,
  },
];
