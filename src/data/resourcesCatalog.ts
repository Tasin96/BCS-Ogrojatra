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
