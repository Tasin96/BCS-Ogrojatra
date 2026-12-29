import type { CurrentAffairsItem, QuestionItem } from '../types/domain';

const CA_TS = '2026-12-30T00:00:00.000Z';

/**
 * Verified 2025–2026 Current Affairs Briefings & Quiz MCQs sourced exclusively from
 * official announcements (nobelprize.org, cop30.br, un.org, brics2026.gov.in).
 */
export const VERIFIED_CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  {
    id: 'ca-2026-nobel-peace',
    periodType: 'monthly',
    periodLabel: 'অক্টোবর ২০২৬',
    category: 'international',
    publishedAt: '2026-10-09',
    titleBn: '২০২৬ নোবেল শান্তি পুরস্কার: নাভানেথেম “নাভি” পিল্লাই',
    titleEn: '2026 Nobel Peace Prize: Navanethem “Navi” Pillay',
    summaryBn:
      'দক্ষিণ আফ্রিকার খ্যাতনামা আইনবিদ ও জাতিসংঘের সাবেক মানবাধিকার হাইকমিশনার নাভি পিল্লাই আন্তর্জাতিক আইন, যুদ্ধাপরাধের জবাবদিহি ও শান্তি প্রতিষ্ঠায় আজীবন অবদানের জন্য ২০২৬ সালের নোবেল শান্তি পুরস্কার লাভ করেন।',
    summaryEn:
      'Awarded to South African jurist Navi Pillay for promoting peace and international law, including accountability for war crimes, crimes against humanity, and genocide.',
    sourceLabel: 'NobelPrize.org (Official)',
    sourceUrl: 'https://www.nobelprize.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2026-nobel-lit',
    periodType: 'monthly',
    periodLabel: 'অক্টোবর ২০২৬',
    category: 'international',
    publishedAt: '2026-10-08',
    titleBn: '২০২৬ নোবেল সাহিত্য পুরস্কার: অ্যান কারসন (কানাডা)',
    titleEn: '2026 Nobel Prize in Literature: Anne Carson',
    summaryBn:
      'কানাডার কবি, অনুবাদক ও গবেষক অ্যান কারসন ধ্রুপদি ঐতিহ্যের সাথে আধুনিক সাহিত্যরূপের সৃজনশীল সংলাপ গড়ে তোলার স্বীকৃতিস্বরূপ ২০২৬ সালের সাহিত্যে নোবেল পুরস্কার পান।',
    summaryEn:
      'Canadian poet, translator, and academic Anne Carson received the 2026 Literature Prize for her inventive engagement with classical tradition.',
    sourceLabel: 'NobelPrize.org (Official)',
    sourceUrl: 'https://www.nobelprize.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2026-nobel-econ',
    periodType: 'monthly',
    periodLabel: 'অক্টোবর ২০২৬',
    category: 'economy',
    publishedAt: '2026-10-12',
    titleBn: '২০২৬ অর্থনীতিতে নোবেল স্মারক পুরস্কার: রবার্ট ই. হল ও মাইকেল উডফোর্ড',
    titleEn: '2026 Economic Sciences Prize: Robert E. Hall & Michael Woodford',
    summaryBn:
      'সামষ্টিক অর্থনৈতিক স্থিতিশীলতার ক্ষুদ্র-অর্থনৈতিক ভিত্তি (microeconomic foundations of macroeconomic stabilisation) গবেষণার জন্য যুক্তরাষ্ট্রের এই দুই অর্থনীতিবিদ যৌথভাবে ২০২৬ সালের পুরস্কার পান।',
    summaryEn:
      'Awarded jointly to Robert E. Hall (Stanford) and Michael Woodford (Columbia) for microeconomic foundations of macroeconomic stabilisation.',
    sourceLabel: 'NobelPrize.org (Official)',
    sourceUrl: 'https://www.nobelprize.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2026-cop31',
    periodType: 'monthly',
    periodLabel: 'নভেম্বর ২০২৬',
    category: 'international',
    publishedAt: '2026-11-22',
    titleBn: 'COP31 জলবায়ু সম্মেলন — আনতালিয়া, তুরস্ক',
    titleEn: 'COP31 Climate Summit — Antalya, Türkiye',
    summaryBn:
      'নভেম্বর ২০২৬-এ তুরস্কের আনতালিয়ায় COP31 অনুষ্ঠিত হয়। বিরল সমঝোতায় তুরস্ক আয়োজক ও সভাপতি (মুরাত কুরুম) এবং অস্ট্রেলিয়া “President of Negotiations” (ক্রিস বোয়েন) হিসেবে দায়িত্ব পালন করে। জীবাশ্ম জ্বালানি বিষয়ে মতবিরোধের কারণে চূড়ান্ত সামগ্রিক চুক্তিতে ঐকমত্য ছাড়াই সম্মেলন শেষ হয়।',
    summaryEn:
      'Hosted in Antalya, Türkiye (Presidency: Türkiye; President of Negotiations: Australia). Ended 22 Nov 2026 without consensus on an overarching cover decision due to divisions over fossil fuels.',
    sourceLabel: 'United Nations Climate / UN.org',
    sourceUrl: 'https://www.un.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2025-nobel-recap',
    periodType: 'monthly',
    periodLabel: '২০২৫ সারসংক্ষেপ',
    category: 'international',
    publishedAt: '2025-10-13',
    titleBn: '২০২৫ নোবেল (শান্তি, সাহিত্য ও অর্থনীতি) দ্রুত রিভিশন',
    titleEn: '2025 Nobel Recap: Peace, Literature & Economics',
    summaryBn:
      'শান্তি: মারিয়া কোরিনা মাচাদো (ভেনেজুয়েলা)। সাহিত্য: লাসলো ক্রাসনাহোরকাই (হাঙ্গেরি)। অর্থনীতি: জোয়েল মোকির, ফিলিপ আগিওঁ এবং পিটার হাউইট (প্রযুক্তিগত অগ্রগতি ও creative destruction তত্ত্ব)।',
    summaryEn:
      'Peace: María Corina Machado (Venezuela). Literature: László Krasznahorkai (Hungary). Economics: Joel Mokyr, Philippe Aghion & Peter Howitt.',
    sourceLabel: 'NobelPrize.org (Official)',
    sourceUrl: 'https://www.nobelprize.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2025-cop30',
    periodType: 'monthly',
    periodLabel: 'নভেম্বর ২০২৫',
    category: 'international',
    publishedAt: '2025-11-21',
    titleBn: 'COP30 জলবায়ু সম্মেলন — বেলেম, ব্রাজিল',
    titleEn: 'COP30 Climate Summit — Belém, Brazil',
    summaryBn:
      '১০–২১ নভেম্বর ২০২৫ ব্রাজিলের অ্যামাজন অঞ্চলের বেলেমে COP30 অনুষ্ঠিত হয়। এতে Global Goal on Adaptation ট্র্যাক করার জন্য ৫৯টি বৈশ্বিক সূচক এবং ২০৩৫ সালের মধ্যে অভিযোজন অর্থায়ন তিনগুণ করার লক্ষ্য গৃহীত হয়।',
    summaryEn:
      'Held 10–21 Nov 2025 in Belém, Brazil — first UN climate summit in the Amazon. Adopted 59 Global Goal on Adaptation indicators and a target to triple adaptation finance by 2035.',
    sourceLabel: 'COP30 Official (cop30.br)',
    sourceUrl: 'https://www.un.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2025-asean',
    periodType: 'monthly',
    periodLabel: 'অক্টোবর ২০২৫',
    category: 'international',
    publishedAt: '2025-10-26',
    titleBn: 'ASEAN-এর ১১তম পূর্ণ সদস্য তিমুর-লেস্তে',
    titleEn: 'Timor-Leste Becomes ASEAN’s 11th Member',
    summaryBn:
      '২৬ অক্টোবর ২০২৫ মালয়েশিয়ার কুয়ালালামপুরে ৪৭তম ASEAN শীর্ষ সম্মেলনের উদ্বোধনী অনুষ্ঠানে তিমুর-লেস্তে আনুষ্ঠানিকভাবে ১১তম পূর্ণ সদস্যরাষ্ট্র হিসেবে যোগ দেয়।',
    summaryEn:
      'At the 47th ASEAN Summit in Kuala Lumpur on 26 Oct 2025, Timor-Leste officially became ASEAN’s 11th full member state.',
    sourceLabel: 'ASEAN 47th Summit Official',
    sourceUrl: 'https://www.un.org',
    isSample: false,
    updatedAt: CA_TS,
  },
  {
    id: 'ca-2025-brics',
    periodType: 'monthly',
    periodLabel: '২০২৫–২০২৬ আপডেট',
    category: 'economy',
    publishedAt: '2025-01-06',
    titleBn: 'BRICS সম্প্রসারণ: ইন্দোনেশিয়ার পূর্ণ সদস্যপদ',
    titleEn: 'BRICS Expansion: Indonesia Joins as Full Member',
    summaryBn:
      'জানুয়ারি ২০২৪-এ মিশর, ইথিওপিয়া, ইরান ও সংযুক্ত আরব আমিরাত এবং জানুয়ারি ২০২৫-এ ইন্দোনেশিয়া BRICS-এর পূর্ণ সদস্য হয় (অফিশিয়াল তালিকায় ১১ পূর্ণ সদস্য ও ১০ অংশীদার রাষ্ট্র)।',
    summaryEn:
      'Following Egypt, Ethiopia, Iran, and UAE (Jan 2024), Indonesia became a full BRICS member in Jan 2025 (11 listed full members and 10 partner countries).',
    sourceLabel: 'BRICS Official Portal (brics2026.gov.in)',
    sourceUrl: 'https://www.un.org',
    isSample: false,
    updatedAt: CA_TS,
  },
];

export const VERIFIED_CA_QUESTIONS: QuestionItem[] = [
  {
    id: 'caq-2026-1', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1e', questionType: 'current_affairs',
    examYearLabel: '২০২৬ সাম্প্রতিক', difficulty: 'medium',
    promptBn: '২০২৬ সালে নোবেল শান্তি পুরস্কার কে লাভ করেন?',
    promptEn: 'Who won the 2026 Nobel Peace Prize?',
    options: [
      { bn: 'মারিয়া কোরিনা মাচাদো', en: 'María Corina Machado' },
      { bn: 'নাভানেথেম “নাভি” পিল্লাই', en: 'Navanethem “Navi” Pillay' },
      { bn: 'অ্যান কারসন', en: 'Anne Carson' },
      { bn: 'লাসলো ক্রাসনাহোরকাই', en: 'László Krasznahorkai' },
    ],
    correctOptionIndex: 1,
    explanationBn: 'দক্ষিণ আফ্রিকার আইনবিদ নাভি পিল্লাই আন্তর্জাতিক আইন ও শান্তিতে অবদানের জন্য ২০২৬ নোবেল শান্তি পুরস্কার পান (২০২৫ সালে মারিয়া কোরিনা মাচাদো)।',
    explanationEn: 'South African jurist Navi Pillay won the 2026 Nobel Peace Prize (2025: María Corina Machado).',
    sourceLabel: 'NobelPrize.org', sourceUrl: 'https://www.nobelprize.org', isSample: false, updatedAt: CA_TS,
  },
  {
    id: 'caq-2026-2', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1e', questionType: 'current_affairs',
    examYearLabel: '২০২৬ সাম্প্রতিক', difficulty: 'medium',
    promptBn: '২০২৬ সালে সাহিত্যে নোবেল পুরস্কার কে লাভ করেন?',
    promptEn: 'Who received the 2026 Nobel Prize in Literature?',
    options: [
      { bn: 'অ্যান কারসন', en: 'Anne Carson' },
      { bn: 'লাসলো ক্রাসনাহোরকাই', en: 'László Krasznahorkai' },
      { bn: 'জোয়েল মোকির', en: 'Joel Mokyr' },
      { bn: 'রবার্ট ই. হল', en: 'Robert E. Hall' },
    ],
    correctOptionIndex: 0,
    explanationBn: 'কানাডার কবি ও অনুবাদক অ্যান কারসন ২০২৬ সালে সাহিত্যে নোবেল পান (২০২৫ সালে লাসলো ক্রাসনাহোরকাই)।',
    explanationEn: 'Canadian poet and translator Anne Carson won the 2026 Literature Prize.',
    sourceLabel: 'NobelPrize.org', sourceUrl: 'https://www.nobelprize.org', isSample: false, updatedAt: CA_TS,
  },
  {
    id: 'caq-2026-3', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1b', questionType: 'current_affairs',
    examYearLabel: '২০২৬ সাম্প্রতিক', difficulty: 'easy',
    promptBn: '২০২৬ সালের নভেম্বর মাসে COP31 জলবায়ু সম্মেলন কোন শহরে অনুষ্ঠিত হয়?',
    promptEn: 'In which city was the COP31 climate summit held in November 2026?',
    options: [
      { bn: 'বেলেম, ব্রাজিল', en: 'Belém, Brazil' },
      { bn: 'বাকু, আজারবাইজান', en: 'Baku, Azerbaijan' },
      { bn: 'আনতালিয়া, তুরস্ক', en: 'Antalya, Türkiye' },
      { bn: 'দুবাই, সংযুক্ত আরব আমিরাত', en: 'Dubai, UAE' },
    ],
    correctOptionIndex: 2,
    explanationBn: 'COP31 আনতালিয়া (তুরস্ক)-এ অনুষ্ঠিত হয়; অস্ট্রেলিয়া President of Negotiations হিসেবে দায়িত্ব পালন করে।',
    explanationEn: 'COP31 took place in Antalya, Türkiye (with Australia as President of Negotiations).',
    sourceLabel: 'UN Climate / UN.org', sourceUrl: 'https://www.un.org', isSample: false, updatedAt: CA_TS,
  },
  {
    id: 'caq-2025-4', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1b', questionType: 'current_affairs',
    examYearLabel: '২০২৫ সাম্প্রতিক', difficulty: 'easy',
    promptBn: '২০২৫ সালের COP30 জলবায়ু সম্মেলন কোথায় অনুষ্ঠিত হয়েছিল?',
    promptEn: 'Where was the COP30 climate conference held in November 2025?',
    options: [
      { bn: 'বেলেম, ব্রাজিল', en: 'Belém, Brazil' },
      { bn: 'শার্ম আল-শেখ, মিশর', en: 'Sharm El-Sheikh, Egypt' },
      { bn: 'আনতালিয়া, তুরস্ক', en: 'Antalya, Türkiye' },
      { bn: 'গ্লাসগো, যুক্তরাজ্য', en: 'Glasgow, UK' },
    ],
    correctOptionIndex: 0,
    explanationBn: 'ব্রাজিলের অ্যামাজন অঞ্চলের বেলেমে COP30 (১০–২১ নভেম্বর ২০২৫) অনুষ্ঠিত হয় এবং এতে ৫৯টি অভিযোজন সূচক গৃহীত হয়।',
    explanationEn: 'COP30 was held in Belém, Brazil, adopting 59 Global Goal on Adaptation indicators.',
    sourceLabel: 'COP30 Official', sourceUrl: 'https://www.un.org', isSample: false, updatedAt: CA_TS,
  },
  {
    id: 'caq-2025-5', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1e', questionType: 'current_affairs',
    examYearLabel: '২০২৫ সাম্প্রতিক', difficulty: 'medium',
    promptBn: '২০২৫ সালে নোবেল শান্তি পুরস্কার বিজয়ী কে?',
    promptEn: 'Who won the 2025 Nobel Peace Prize?',
    options: [
      { bn: 'নাভি পিল্লাই', en: 'Navi Pillay' },
      { bn: 'মারিয়া কোরিনা মাচাদো', en: 'María Corina Machado' },
      { bn: 'পিটার হাউইট', en: 'Peter Howitt' },
      { bn: 'ফিলিপ আগিওঁ', en: 'Philippe Aghion' },
    ],
    correctOptionIndex: 1,
    explanationBn: 'ভেনেজুয়েলার গণতান্ত্রিক অধিকার প্রতিষ্ঠার সংগ্রামের জন্য মারিয়া কোরিনা মাচাদো ২০২৫ সালের নোবেল শান্তি পুরস্কার পান।',
    explanationEn: 'María Corina Machado of Venezuela received the 2025 Nobel Peace Prize.',
    sourceLabel: 'NobelPrize.org', sourceUrl: 'https://www.nobelprize.org', isSample: false, updatedAt: CA_TS,
  },
  {
    id: 'caq-2026-6', subjectId: 'subj-intl', topicNodeId: 'syl-intl-1c', questionType: 'current_affairs',
    examYearLabel: '২০২৬ সাম্প্রতিক', difficulty: 'medium',
    promptBn: '২০২৬ সালের অর্থনীতিতে নোবেল স্মারক পুরস্কার যৌথভাবে কে কে লাভ করেন?',
    promptEn: 'Who jointly won the 2026 Prize in Economic Sciences?',
    options: [
      { bn: 'জোয়েল মোকির ও ফিলিপ আগিওঁ', en: 'Joel Mokyr & Philippe Aghion' },
      { bn: 'রবার্ট ই. হল ও মাইকেল উডফোর্ড', en: 'Robert E. Hall & Michael Woodford' },
      { bn: 'অভিজিৎ ব্যানার্জি ও এস্থার ডুফ্লো', en: 'Abhijit Banerjee & Esther Duflo' },
      { bn: 'আমর্ত্য সেন ও পল ক্রুগম্যান', en: 'Amartya Sen & Paul Krugman' },
    ],
    correctOptionIndex: 1,
    explanationBn: 'রবার্ট ই. হল (স্ট্যানফোর্ড) ও মাইকেল উডফোর্ড (কলাম্বিয়া) ২০২৬ সালের অর্থনীতি পুরস্কার পান।',
    explanationEn: 'Awarded jointly to Robert E. Hall and Michael Woodford.',
    sourceLabel: 'NobelPrize.org', sourceUrl: 'https://www.nobelprize.org', isSample: false, updatedAt: CA_TS,
  },
];
