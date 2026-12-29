import type { StudyNote, FlashcardItem, VocabItem, SyllabusNode } from '../types/domain';

const LIB_TS = '2026-12-29T00:00:00.000Z';

/**
 * Additional structured syllabus subtopics, original master revision notes for ALL 10
 * Preliminary subjects, high-yield flashcards, and bilingual BCS vocabulary.
 * Strictly original & official textbook-grounded — zero pirated text, zero invented facts.
 */

export const EXTRA_SYLLABUS_NODES: SyllabusNode[] = [
  // Bangla extras
  { id: 'syl-bn-1c', subjectId: 'subj-bangla', parentId: 'syl-bn-1', level: 'subtopic', titleBn: 'শুদ্ধ বানান ও বাক্যশুদ্ধি', titleEn: 'Correct Spelling & Sentence Usage', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-bn-1d', subjectId: 'subj-bangla', parentId: 'syl-bn-1', level: 'subtopic', titleBn: 'বাগধারা, সমার্থক ও পরিভাষা', titleEn: 'Idioms, Synonyms & Terminology', sortOrder: 4, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  // English extras
  { id: 'syl-en-1c', subjectId: 'subj-english', parentId: 'syl-en-1', level: 'subtopic', titleBn: 'Idioms, Phrases ও Vocabulary', titleEn: 'Idioms, Phrases & Vocabulary', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-en-2b', subjectId: 'subj-english', parentId: 'syl-en-2', level: 'subtopic', titleBn: 'Romantic ও Modern সাহিত্যিকবৃন্দ', titleEn: 'Romantic & Modern Authors', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  // Bangladesh Affairs extras
  { id: 'syl-bd-3', subjectId: 'subj-bd', parentId: null, level: 'topic', titleBn: 'অর্থনীতি, কৃষি ও শিল্প', titleEn: 'Economy, Agriculture & Industry', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://mof.gov.bd/', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-bd-3a', subjectId: 'subj-bd', parentId: 'syl-bd-3', level: 'subtopic', titleBn: 'অর্থনৈতিক সমীক্ষা, বাজেট ও রেমিট্যান্স', titleEn: 'Economic Review, Budget & Remittance', sortOrder: 1, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://mof.gov.bd/', isSample: false, updatedAt: LIB_TS },
  // Intl extras
  { id: 'syl-intl-1b', subjectId: 'subj-intl', parentId: 'syl-intl-1', level: 'subtopic', titleBn: 'আন্তর্জাতিক চুক্তি, পরিবেশ ও COP সম্মেলন', titleEn: 'Treaties, Climate & COP Summits', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.un.org', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-intl-1c', subjectId: 'subj-intl', parentId: 'syl-intl-1', level: 'subtopic', titleBn: 'বৈশ্বিক অর্থনৈতিক প্রতিষ্ঠান (WB, IMF, WTO)', titleEn: 'Global Economic Institutions (WB, IMF, WTO)', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.un.org', isSample: false, updatedAt: LIB_TS },
  // Math extras
  { id: 'syl-math-1c', subjectId: 'subj-math', parentId: 'syl-math-1', level: 'subtopic', titleBn: 'জ্যামিতি, ক্ষেত্রফল ও ত্রিকোণমিতি', titleEn: 'Geometry, Area & Trigonometry', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-math-1d', subjectId: 'subj-math', parentId: 'syl-math-1', level: 'subtopic', titleBn: 'বিন্যাস, সমাবেশ ও সম্ভাবনা', titleEn: 'Permutation, Combination & Probability', sortOrder: 4, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
  // Science extras
  { id: 'syl-sci-1b', subjectId: 'subj-sci', parentId: 'syl-sci-1', level: 'subtopic', titleBn: 'মানবদেহ, পুষ্টি, ভিটামিন ও রোগব্যাধি', titleEn: 'Human Body, Nutrition & Diseases', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
  { id: 'syl-sci-1c', subjectId: 'subj-sci', parentId: 'syl-sci-1', level: 'subtopic', titleBn: 'দৈনন্দিন রসায়ন, এসিড-ক্ষার ও মৌল', titleEn: 'Chemistry Basics, Acids & Elements', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
  // ICT extras
  { id: 'syl-ict-1c', subjectId: 'subj-ict', parentId: 'syl-ict-1', level: 'subtopic', titleBn: 'ক্লাউড কম্পিউটিং, নেটওয়ার্ক (LAN/WAN) ও AI', titleEn: 'Cloud Computing, Networks & AI', sortOrder: 3, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
  // Mental Ability extras
  { id: 'syl-mental-1b', subjectId: 'subj-mental', parentId: 'syl-mental-1', level: 'subtopic', titleBn: 'ঘড়ি, ক্যালেন্ডার ও দিক নির্ণয়', titleEn: 'Clocks, Calendar & Direction Sense', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  // Ethics extras
  { id: 'syl-ethics-1b', subjectId: 'subj-ethics', parentId: 'syl-ethics-1', level: 'subtopic', titleBn: 'মূল্যবোধের উৎস, নৈতিকতা ও নাগরিক দায়িত্ব', titleEn: 'Sources of Values, Ethics & Civic Duty', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://www.bpsc.gov.bd', isSample: false, updatedAt: LIB_TS },
  // Geography extras
  { id: 'syl-geo-1b', subjectId: 'subj-geo', parentId: 'syl-geo-1', level: 'subtopic', titleBn: 'নদী, সীমানা, ভূ-প্রকৃতি ও প্রাকৃতিক সম্পদ', titleEn: 'Rivers, Borders, Physiography & Resources', sortOrder: 2, sourceLabel: 'নির্ধারিত বিসিএস সিলেবাস কাঠামো', sourceUrl: 'https://nctb.gov.bd', isSample: false, updatedAt: LIB_TS },
];

export const EXTRA_STUDY_NOTES: StudyNote[] = [
  {
    id: 'note-en-literature-eras',
    subjectId: 'subj-english',
    topicNodeId: 'syl-en-2b',
    titleBn: 'ইংরেজি সাহিত্যের প্রধান যুগসমূহ (দ্রুত রিভিশন)',
    titleEn: 'Major Periods of English Literature (Quick Guide)',
    summaryBn: 'Elizabethan থেকে Modern যুগ পর্যন্ত প্রধান লেখক ও সাহিত্যধারা মনে রাখার সংক্ষিপ্ত ছক।',
    summaryEn: 'Compact timeline from the Elizabethan age through Modernism with landmark authors.',
    bodyBn:
      '১) Elizabethan Period (১৫৫৮–১৬০৩): নাটক ও সনেটের স্বর্ণযুগ। প্রধান লেখক: William Shakespeare (Hamlet, Macbeth, As You Like It, The Merchant of Venice), Christopher Marlowe, Edmund Spenser।\n\n২) Restoration & Neoclassical (১৬৬০–১৭৯৮): ব্যঙ্গাত্মক রচনা ও কমেডি। প্রধান লেখক: John Milton (Paradise Lost), William Congreve (The Way of the World), Jonathan Swift, Alexander Pope।\n\n৩) Romantic Period (১৭৯৮–১৮৩২): প্রকৃতি, কল্পনা ও ব্যক্তিস্বাতন্ত্র্য। প্রধান কবি: William Wordsworth, S. T. Coleridge, P. B. Shelley (Ozymandias, Ode to the West Wind), John Keats, Lord Byron।\n\n৪) Victorian Period (১৮৩২–১৯০১): শিল্পবিপ্লব ও সামাজিক বাস্তবতা। প্রধান লেখক: Alfred Tennyson, Robert Browning, Matthew Arnold, Charles Dickens (Great Expectations, A Tale of Two Cities), Charlotte Brontë (Jane Eyre), Thackeray (Vanity Fair)।\n\n৫) Modern Period (১৯০১–১৯৩৯+): D. H. Lawrence (The Rainbow, Lady Chatterley’s Lover), James Joyce (Ulysses), T. S. Eliot, Virginia Woolf, George Orwell (1984)।',
    bodyEn:
      '1) Elizabethan (1558–1603): Golden age of drama & sonnets — William Shakespeare, Christopher Marlowe, Edmund Spenser.\n\n2) Restoration & Neoclassical (1660–1798): John Milton (Paradise Lost), William Congreve (The Way of the World), Jonathan Swift, Alexander Pope.\n\n3) Romantic (1798–1832): Nature & emotion — Wordsworth, Coleridge, P. B. Shelley (Ozymandias), John Keats, Lord Byron.\n\n4) Victorian (1832–1901): Social realism — Tennyson, Browning, Matthew Arnold, Charles Dickens, Charlotte Brontë, W. M. Thackeray.\n\n5) Modern (1901–1939+): D. H. Lawrence, James Joyce (Ulysses), Virginia Woolf, T. S. Eliot, George Orwell (1984).',
    pdfUrl: null,
    videoUrl: 'https://www.youtube.com/results?search_query=BCS+English+Literature+periods+summary',
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (সাহিত্য ইতিহাস)',
    sourceUrl: 'https://www.bpsc.gov.bd',
    isSample: false,
    updatedAt: LIB_TS,
  },
  {
    id: 'note-intl-un-organs',
    subjectId: 'subj-intl',
    topicNodeId: 'syl-intl-1a',
    titleBn: 'জাতিসংঘের ৬টি প্রধান অঙ্গসংস্থা ও মূল তথ্য',
    titleEn: 'Six Principal Organs of the United Nations',
    summaryBn: 'সাধারণ পরিষদ, নিরাপত্তা পরিষদ, ICJ, সচিবালয়, ECOSOC ও অছি পরিষদের সংক্ষিপ্ত সারসংক্ষেপ।',
    summaryEn: 'Quick-reference guide to the UN’s six principal organs and headquarters.',
    bodyBn:
      'জাতিসংঘ সনদের অধীনে ৬টি প্রধান অঙ্গসংস্থা কাজ করে:\n\n১) সাধারণ পরিষদ (General Assembly) — সকল সদস্য রাষ্ট্রের প্রতিনিধিত্ব, সদর দপ্তর: নিউইয়র্ক।\n২) নিরাপত্তা পরিষদ (Security Council) — ১৫ সদস্য (৫ স্থায়ী ভেটো ক্ষমতাসম্পন্ন: যুক্তরাষ্ট্র, যুক্তরাজ্য, ফ্রান্স, রাশিয়া, চীন; ১০ অস্থায়ী)।\n৩) অর্থনৈতিক ও সামাজিক পরিষদ (ECOSOC) — উন্নয়ন, শিক্ষা ও মানবাধিকার সমন্বয়।\n৪) আন্তর্জাতিক বিচার আদালত (ICJ) — একমাত্র অঙ্গ যার সদর দপ্তর হেগ (নেদারল্যান্ডস)।\n৫) সচিবালয় (Secretariat) — প্রধান নির্বাহী মহাসচিব।\n৬) অছি পরিষদ (Trusteeship Council) — বর্তমানে নিষ্ক্রিয়।\n\nএছাড়াও টেকসই উন্নয়ন লক্ষ্যমাত্রা (SDGs) মোট ১৭টি বৈশ্বিক লক্ষ্য নিয়ে গঠিত।',
    bodyEn:
      'Six principal organs operate under the UN Charter:\n\n1) General Assembly — universal representation (New York).\n2) Security Council — 15 members (5 permanent with veto power: US, UK, France, Russia, China; 10 rotating).\n3) Economic and Social Council (ECOSOC) — coordinates global development.\n4) International Court of Justice (ICJ) — located in The Hague, Netherlands.\n5) Secretariat — administrative arm led by the Secretary-General.\n6) Trusteeship Council — currently inactive.\n\nThe UN Sustainable Development Goals (SDGs) comprise 17 global goals.',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'United Nations Official Charter Info',
    sourceUrl: 'https://www.un.org',
    isSample: false,
    updatedAt: LIB_TS,
  },
  {
    id: 'note-math-formulas',
    subjectId: 'subj-math',
    topicNodeId: 'syl-math-1c',
    titleBn: 'গণিতের অপরিহার্য সূত্রাবলি (মাস্টার শিট)',
    titleEn: 'Essential Math Formulas Sheet (BCS Quick Sheet)',
    summaryBn: 'বীজগণিত, চক্রবৃদ্ধি মুনাফা, পরিমিতি ও সম্ভাবনার দ্রুত রিভিশন সূত্র।',
    summaryEn: 'High-yield algebra, compound interest, mensuration, and probability formulas.',
    bodyBn:
      'বীজগণিত:\n• (a + b)² = a² + 2ab + b² | (a − b)² = a² − 2ab + b²\n• a³ + b³ = (a + b)³ − 3ab(a + b)\n• দ্বিঘাত সমীকরণ ax² + bx + c = 0 ⇒ x = [−b ± √(b² − 4ac)] / 2a\n\nমুনাফা ও শতকরা:\n• সরল মুনাফা I = Pnr\n• চক্রবৃদ্ধি মূলধন C = P(1 + r/100)ⁿ\n\nপরিমিতি ও জ্যামিতি:\n• বৃত্তের পরিধি = 2πr, ক্ষেত্রফল = πr²\n• সিলিন্ডারের সমগ্রতলের ক্ষেত্রফল = 2πr(h + r), আয়তন = πr²h\n• ত্রিভুজের তিন কোণের সমষ্টি = ১৮০°; n-ভুজের অন্তঃকোণের সমষ্টি = (n − 2) × ১৮০°\n\nসমাবেশ ও বিন্যাস:\n• nPr = n! / (n − r)! | nCr = n! / [r!(n − r)!]',
    bodyEn:
      'Algebra:\n• (a + b)² = a² + 2ab + b² | (a − b)² = a² − 2ab + b²\n• a³ + b³ = (a + b)³ − 3ab(a + b)\n• Quadratic formula: x = [−b ± √(b² − 4ac)] / 2a\n\nInterest:\n• Simple interest: I = Pnr\n• Compound amount: C = P(1 + r/100)ⁿ\n\nGeometry & Mensuration:\n• Circle: circumference = 2πr, area = πr²\n• Cylinder total surface area = 2πr(h + r), volume = πr²h\n• Sum of interior angles of an n-gon = (n − 2) × 180°\n\nCombinatorics:\n• nPr = n! / (n − r)! | nCr = n! / [r!(n − r)!]',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (NCTB গণিত ভিত্তিক)',
    sourceUrl: 'https://nctb.gov.bd',
    isSample: false,
    updatedAt: LIB_TS,
  },
  {
    id: 'note-science-si-vitamins',
    subjectId: 'subj-sci',
    topicNodeId: 'syl-sci-1b',
    titleBn: 'SI একক, ভিটামিন ও বায়ুমণ্ডল (দ্রুত নোট)',
    titleEn: 'SI Units, Vitamins & Atmosphere (Quick Note)',
    summaryBn: 'পরীক্ষায় বারবার আসা ভৌত রাশির SI একক, ভিটামিন অভাবজনিত রোগ ও গ্যাসের অনুপাত।',
    summaryEn: 'Frequently tested SI units, vitamin deficiencies, and atmospheric gas composition.',
    bodyBn:
      'প্রধান SI এককসমূহ:\n• তড়িৎ প্রবাহ — অ্যাম্পিয়ার (A) | বিভব পার্থক্য — ভোল্ট (V) | রোধ — ওহম (Ω)\n• ক্ষমতা — ওয়াট (W) | কাজ/শক্তি — জুল (J) | বল — নিউটন (N) | কম্পাঙ্ক — হার্জ (Hz)\n• পরম শূন্য তাপমাত্রা: 0 K বা −273.15°C\n\nভিটামিন ও অভাবজনিত রোগ:\n• ভিটামিন A → রাতকানা | ভিটামিন C → স্কার্ভি | ভিটামিন D → রিকেটস (শিশুদের) | ভিটামিন K → রক্ত জমাট বাঁধায় বিলম্ব।\n\nবায়ুমণ্ডলের প্রধান উপাদান:\n• নাইট্রোজেন (N₂) ≈ ৭৮.০৯%, অক্সিজেন (O₂) ≈ ২০.৯৫%, আর্গন ≈ ০.৯৩%, কার্বন ডাই-অক্সাইড (CO₂) ≈ ০.০৪%।',
    bodyEn:
      'Common SI Units:\n• Electric current: Ampere (A) | Voltage: Volt (V) | Resistance: Ohm (Ω)\n• Power: Watt (W) | Energy/Work: Joule (J) | Force: Newton (N) | Frequency: Hertz (Hz)\n• Absolute zero: 0 K ≈ −273.15°C\n\nVitamins & Deficiency:\n• Vitamin A → Night blindness | Vitamin C → Scurvy | Vitamin D → Rickets | Vitamin K → Impaired clotting.\n\nAtmosphere Composition:\n• Nitrogen ~78.09%, Oxygen ~20.95%, Argon ~0.93%, CO₂ ~0.04%.',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (NCTB সাধারণ বিজ্ঞান ভিত্তিক)',
    sourceUrl: 'https://nctb.gov.bd',
    isSample: false,
    updatedAt: LIB_TS,
  },
  {
    id: 'note-mental-shortcuts',
    subjectId: 'subj-mental',
    topicNodeId: 'syl-mental-1b',
    titleBn: 'মানসিক দক্ষতা: ঘড়ির কোণ ও সিরিজ শর্টকাট',
    titleEn: 'Mental Ability: Clock Angles & Series Shortcuts',
    summaryBn: 'দ্রুত সময় বাঁচিয়ে ঘড়ির কাঁটার কোণ, দিক নির্ণয় ও সংখ্যা ধারা সমাধানের কৌশল।',
    summaryEn: 'Fast techniques for clock hand angles, direction sense, and number sequences.',
    bodyBn:
      'ঘড়ির কাঁটার মধ্যবর্তী কোণ নির্ণয়ের সূত্র:\nθ = |(11M − 60H) / 2| (যেখানে H = ঘণ্টা, M = মিনিট; কোণ ১৮০°-এর বড় হলে ৩৬০° − θ নিন)।\nউদাহরণ: ৩টা বাজে (H=3, M=0) ⇒ |(0 − 180)/2| = ৯০°।\n\nসংখ্যা ধারা সমাধানের ধাপ:\n১) পরপর দুটি পদের পার্থক্য দেখুন (+2, +4, +6...)।\n২) অনুপাত দেখুন (×2, ×3...)।\n৩) বর্গ বা ঘন সংখ্যা (n², n³ ± 1) যাচাই করুন।',
    bodyEn:
      'Clock Hand Angle Formula:\nθ = |(11M − 60H) / 2| (where H = hour, M = minute; subtract from 360° if θ > 180°).\nExample: At 3:00 (H=3, M=0) ⇒ |(0 − 180)/2| = 90°.\n\nNumber Series Strategy:\n1) Check consecutive differences (+4, +6, +8...).\n2) Check ratios (×2, ×3...).\n3) Test squares or cubes (n², n³ ± 1).',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট',
    sourceUrl: null,
    isSample: false,
    updatedAt: LIB_TS,
  },
  {
    id: 'note-geo-disaster',
    subjectId: 'subj-geo',
    topicNodeId: 'syl-geo-1a',
    titleBn: 'দুর্যোগ ব্যবস্থাপনা চক্র ও পরিবেশগত ধারণা',
    titleEn: 'Disaster Management Cycle & Environmental Basics',
    summaryBn: 'প্রশমন, প্রস্তুতি, সাড়াদান ও পুনরুদ্ধার — দুর্যোগ ব্যবস্থাপনার ৪টি মূল ধাপ।',
    summaryEn: 'The four core stages of disaster management and greenhouse basics.',
    bodyBn:
      'দুর্যোগ ব্যবস্থাপনা চক্রের ৪টি প্রধান ধাপ:\n১) প্রশমন (Mitigation): দুর্যোগের ঝুঁকি ও ক্ষয়ক্ষতি আগে থেকেই কমানোর দীর্ঘমেয়াদি ব্যবস্থা।\n২) প্রস্তুতি (Preparedness): পূর্বাভাস ব্যবস্থা, আশ্রয়কেন্দ্র ও প্রশিক্ষণ।\n৩) সাড়াদান (Response): তাৎক্ষণিক উদ্ধার, প্রাথমিক চিকিৎসা ও জরুরি ত্রাণ।\n৪) পুনরুদ্ধার (Recovery): পুনর্বাসন ও অবকাঠামো পুনর্গঠন।\n\nগ্রিনহাউস গ্যাস: CO₂, মিথেন (CH₄), নাইট্রাস অক্সাইড (N₂O) ও জলীয় বাষ্প বায়ুমণ্ডলে তাপ ধরে রাখে।',
    bodyEn:
      'Four Stages of the Disaster Management Cycle:\n1) Mitigation: Long-term risk reduction before a hazard strikes.\n2) Preparedness: Early warning systems, shelters, and drills.\n3) Response: Immediate rescue, medical aid, and relief.\n4) Recovery: Rehabilitation and rebuilding infrastructure.\n\nKey greenhouse gases: CO₂, CH₄, N₂O, and water vapor.',
    pdfUrl: null,
    videoUrl: null,
    sourceLabel: 'বিসিএস অগ্রযাত্রা মৌলিক নোট (NCTB ভূগোল ভিত্তিক)',
    sourceUrl: 'https://nctb.gov.bd',
    isSample: false,
    updatedAt: LIB_TS,
  },
];

export const EXTRA_FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-4', subjectId: 'subj-bangla', front: 'সর্বপ্রথম বাংলা ব্যাকরণ রচনা করেন কে?', back: 'মানোএল দ্য আস্সুম্পসাঁও (১৭৪৩, পর্তুগিজ ভাষায়)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-5', subjectId: 'subj-english', front: '"By and large" এর অর্থ কী?', back: 'On the whole (মোটের ওপর / সামগ্রিকভাবে)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-6', subjectId: 'subj-english', front: '"Frailty, thy name is woman" — কোন নাটকের?', back: 'Hamlet (William Shakespeare, Act 1 Scene 2)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-7', subjectId: 'subj-bd', front: 'অ্যাটর্নি জেনারেল রাষ্ট্রের কোন বিভাগের কর্মকর্তা?', back: 'নির্বাহী বিভাগ (সংবিধানের অনুচ্ছেদ ৬৪)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-8', subjectId: 'subj-intl', front: 'ICJ-এর সদর দপ্তর কোথায়?', back: 'হেগ, নেদারল্যান্ডস।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-9', subjectId: 'subj-intl', front: 'UN SDGs মোট কয়টি লক্ষ্য নিয়ে গঠিত?', back: '১৭টি বৈশ্বিক লক্ষ্যমাত্রা।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-10', subjectId: 'subj-math', front: 'সিলিন্ডারের সমগ্রতলের ক্ষেত্রফল সূত্র?', back: '2πr(h + r)', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-11', subjectId: 'subj-sci', front: 'পরম শূন্য তাপমাত্রা কত?', back: '0 K বা প্রায় −273.15°C।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-12', subjectId: 'subj-sci', front: 'তড়িৎ প্রবাহের SI একক কী?', back: 'অ্যাম্পিয়ার (Ampere, A)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-13', subjectId: 'subj-ict', front: 'Mbps-এর পূর্ণরূপ কী?', back: 'Megabits per second (ছোট "b" = bit)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-14', subjectId: 'subj-mental', front: 'ঘড়ির কাঁটার কোণ নির্ণয়ের সূত্র?', back: 'θ = |(11M − 60H) / 2|', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
  { id: 'fc-15', subjectId: 'subj-geo', front: '১৯৯৬ সালের গঙ্গা চুক্তির মেয়াদ শেষ হয় কোন সালে?', back: '২০২৬ সালে (৩০ বছর মেয়াদি)।', confidence: 'new', reviewCount: 0, nextReviewAt: LIB_TS },
];

export const EXTRA_VOCAB: VocabItem[] = [
  { id: 'vc-4', language: 'en', word: 'Acme', meaning: 'চূড়া, সর্বোচ্চ পর্যায়', synonym: 'Peak, zenith, pinnacle', example: 'He reached the acme of his literary career.', isBookmarked: false },
  { id: 'vc-5', language: 'en', word: 'Boisterous', meaning: 'কোলাহলপূর্ণ, উচ্ছৃঙ্খল', synonym: 'Noisy, rowdy (Ant: quiet)', example: 'The boisterous crowd grew silent as the speech began.', isBookmarked: false },
  { id: 'vc-6', language: 'en', word: 'Dearth', meaning: 'অভাব, স্বল্পতা', synonym: 'Scarcity, shortage (Ant: abundance)', example: 'There is no dearth of talent among rural students.', isBookmarked: false },
  { id: 'vc-7', language: 'en', word: 'Plagiarism', meaning: 'কুম্ভীলকবৃত্তি (অন্যের লেখা চুরি)', synonym: 'Literary theft, copying', example: 'Academic integrity forbids plagiarism in research.', isBookmarked: false },
  { id: 'vc-8', language: 'en', word: 'Put up with', meaning: 'সহ্য করা', synonym: 'Tolerate, endure', example: 'I cannot put up with careless mistakes anymore.', isBookmarked: false },
  { id: 'vc-9', language: 'en', word: 'Accountability', meaning: 'জবাবদিহিতা', synonym: 'Responsibility, answerability', example: 'Public institutions rely on strong accountability.', isBookmarked: false },
  { id: 'vc-10', language: 'en', word: 'Mitigation', meaning: 'প্রশমন, ক্ষয়ক্ষতি কমানো', synonym: 'Alleviation, reduction', example: 'Mitigation planning reduces cyclone losses.', isBookmarked: false },
  { id: 'vc-11', language: 'bn', word: 'মুমূর্ষু', meaning: 'মৃত্যুকাল আসন্ন এমন (শুদ্ধ বানান)', synonym: 'মৃতপ্রায়', example: 'মুমূর্ষু বানানে প্রথম ও শেষ অক্ষরে উ-কার, মাঝে ঊ-কার।', isBookmarked: false },
  { id: 'vc-12', language: 'bn', word: 'ইতরবিশেষ', meaning: 'পার্থক্য বা ভিন্নতা', synonym: 'ভেদাভেদ, তফাত', example: 'সকলের জন্য আইনের দৃষ্টিতে কোনো ইতরবিশেষ নেই।', isBookmarked: false },
  { id: 'vc-13', language: 'bn', word: 'অভিরাম', meaning: 'সুন্দর বা মনোরম', synonym: 'মনোজ্ঞ, শোভন', example: 'নদীর তীরের অভিরাম দৃশ্য মন ভরিয়ে দেয়।', isBookmarked: false },
  { id: 'vc-14', language: 'bn', word: 'প্রোজ্জ্বল', meaning: 'অত্যন্ত উজ্জ্বল (শুদ্ধ বানান)', synonym: 'দীপ্তিমান, উজ্জ্বল', example: 'সন্ধির নিয়মে প্র + উজ্জ্বল = প্রোজ্জ্বল।', isBookmarked: false },
  { id: 'vc-15', language: 'bn', word: 'সুশাসন', meaning: 'স্বচ্ছ, জবাবদিহিমূলক ও ন্যায়নিষ্ঠ শাসন', synonym: 'সৎ প্রশাসন', example: 'উন্নয়ন টেকসই করতে সুশাসন অপরিহার্য।', isBookmarked: false },
];
