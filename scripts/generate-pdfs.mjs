import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

import { EXAM_STAGES_REFERENCE, EXAM_SUBJECTS_REFERENCE } from '../src/data/examCatalog.ts';
import {
  BCS_INTRO_SECTIONS,
  CADRE_CHOICE_TIPS,
  CADRE_LIST_GUIDE,
  OFFICIAL_BOOKLIST,
  STAGE_ROADMAPS,
  STUDY_PLANS,
  TIME_MANAGEMENT_TIPS,
} from '../src/data/guidelineContent.ts';
import {
  SEED_FLASHCARDS,
  SEED_QUESTIONS,
  SEED_STUDY_NOTES,
  SEED_SYLLABUS_NODES,
  SEED_VIVA_QUESTIONS,
  SEED_VOCAB,
  SEED_WRITTEN_PROMPTS,
  VIVA_CHECKLIST_ITEMS,
} from '../src/data/contentSeed.ts';
import { BCS_BATCHES, PREVIOUS_YEAR_QUESTIONS } from '../src/data/previousYearsSeed.ts';
import { LEGACY_PREVIOUS_YEAR_QUESTIONS } from '../src/data/previousYearsLegacySeed.ts';
import { PYQ_30_TO_34_QUESTIONS } from '../src/data/previousYears30to34Seed.ts';
import { PYQ_25_TO_29_QUESTIONS } from '../src/data/previousYears25to29Seed.ts';
import {
  EXTRA_FLASHCARDS,
  EXTRA_STUDY_NOTES,
  EXTRA_SYLLABUS_NODES,
  EXTRA_VOCAB,
} from '../src/data/masterLibrary.ts';
import {
  DEEP_FLASHCARDS,
  DEEP_STUDY_NOTES,
  DEEP_SYLLABUS_NODES,
  DEEP_VOCAB,
} from '../src/data/deepNotesLibrary.ts';
import { DEEP_PRACTICE_QUESTIONS } from '../src/data/deepPracticeQuestions.ts';
import {
  MEGA_FLASHCARDS,
  MEGA_QUESTIONS,
  MEGA_STUDY_NOTES,
  MEGA_VIVA_QUESTIONS,
  MEGA_VOCAB,
  MEGA_WRITTEN_PROMPTS,
} from '../src/data/megaExpansionPack.ts';
import {
  SUPER_FLASHCARDS,
  SUPER_QUESTIONS,
  SUPER_STUDY_NOTES,
} from '../src/data/superRevisionPack.ts';
import {
  ALL_SUBJ_FLASHCARDS,
  ALL_SUBJ_NOTES,
  ALL_SUBJ_QUESTIONS,
  ALL_SUBJ_VOCAB,
  ALL_SUBJ_WRITTEN_PROMPTS,
} from '../src/data/allSubjectsExpansionPack.ts';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'pdfs');
const KALPURUSH_PATH = path.join(ROOT, 'src', 'assets', 'fonts', 'kalpurush.woff2');
const INTER_DIR = path.join(ROOT, 'node_modules', '@fontsource', 'inter', 'files');

const BROWSER_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const BROWSER_PATH = BROWSER_CANDIDATES.find((p) => fs.existsSync(p));
if (!BROWSER_PATH) {
  throw new Error('Chrome or Edge executable not found for PDF generation.');
}

fs.mkdirSync(OUT_DIR, { recursive: true });

function loadFontDataUri(fullPath) {
  const buf = fs.readFileSync(fullPath);
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

const FONT_CSS = `
@font-face {
  font-family: 'Kalpurush';
  src: url('${loadFontDataUri(KALPURUSH_PATH)}') format('woff2');
  font-weight: 400; font-style: normal;
  unicode-range: U+0964-0965, U+0980-09FF, U+200C-200D, U+25CC;
}
@font-face {
  font-family: 'InterPdf';
  src: url('${loadFontDataUri(path.join(INTER_DIR, 'inter-latin-400-normal.woff2'))}') format('woff2');
  font-weight: 400; font-style: normal;
}
@font-face {
  font-family: 'InterPdf';
  src: url('${loadFontDataUri(path.join(INTER_DIR, 'inter-latin-700-normal.woff2'))}') format('woff2');
  font-weight: 700; font-style: normal;
}
`;

const BASE_CSS = `
${FONT_CSS}
@page { size: A4; margin: 14mm 12mm 16mm 12mm; }
* { box-sizing: border-box; }
body {
  font-family: 'Kalpurush', 'InterPdf', sans-serif;
  color: #2B1D21;
  background: #FFFFFF;
  font-size: 10.6pt;
  line-height: 1.58;
  margin: 0;
}
.hero {
  background: linear-gradient(135deg, #713B4B 0%, #522734 100%);
  color: #FFFFFF;
  padding: 20px 24px;
  border-radius: 14px;
  margin-bottom: 18px;
}
.hero .kicker {
  display: inline-block;
  background: #DDAEAD;
  color: #2B1D21;
  font-weight: 700;
  font-size: 8.5pt;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
}
.hero h1 { font-size: 20pt; margin: 0 0 6px 0; line-height: 1.25; }
.hero p { margin: 0; font-size: 10pt; opacity: 0.92; }
.meta-bar {
  display: flex; justify-content: space-between; gap: 12px;
  font-size: 8.5pt; color: #5A4148;
  border-bottom: 1.5px solid #DDAEAD;
  padding-bottom: 8px; margin-bottom: 14px;
}
h2 {
  font-size: 13pt; color: #713B4B;
  border-left: 4px solid #A65F70;
  padding-left: 9px; margin: 18px 0 8px 0;
  break-after: avoid;
}
h3 { font-size: 11pt; color: #2B1D21; margin: 10px 0 4px 0; }
.card {
  border: 1px solid #E8D7D6;
  background: #FCF9F6;
  border-radius: 10px;
  padding: 11px 14px;
  margin-bottom: 10px;
  break-inside: avoid;
}
.card.flow { break-inside: auto; }
.card.highlight { background: #F7EEE5; border-color: #DDAEAD; }
.badge {
  display: inline-block; font-size: 8pt; font-weight: 700;
  background: #DDAEAD; color: #2B1D21;
  padding: 1px 8px; border-radius: 999px; margin-right: 4px; margin-bottom: 4px;
}
.badge.soft { background: #F1E3E3; color: #713B4B; }
.badge.ok { background: #E3F3EA; color: #166534; }
.opts {
  display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px;
  margin: 6px 0; font-size: 9.5pt;
}
.opt {
  border: 1px solid #E6D5D4; border-radius: 7px; padding: 4px 8px; background: #FFFFFF;
}
.opt.correct {
  border-color: #16A34A; background: #ECFDF3; color: #14532D; font-weight: 700;
}
.explain {
  font-size: 9pt; color: #3D2B30; background: #F7EEE5;
  border-left: 3px solid #A65F70; padding: 5px 9px; border-radius: 5px; margin-top: 5px;
}
table { width: 100%; border-collapse: collapse; margin: 8px 0 12px 0; font-size: 9.2pt; break-inside: avoid; }
th { background: #713B4B; color: #FFFFFF; text-align: left; padding: 6px 8px; }
td { border: 1px solid #E5D4D3; padding: 6px 8px; vertical-align: top; }
tr:nth-child(even) td { background: #FCF8F5; }
.checkbox {
  display: inline-block; width: 11px; height: 11px; border: 1.4px solid #713B4B;
  border-radius: 2px; margin-right: 7px; vertical-align: middle;
}
.src { font-size: 7.8pt; color: #6E565C; margin-top: 5px; }
.para { margin: 5px 0; white-space: pre-line; }
.footer-note {
  margin-top: 22px; border-top: 1px solid #DDAEAD; padding-top: 8px;
  font-size: 8pt; color: #6E565C; text-align: center;
}
`;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const OPTION_BN = ['ক', 'খ', 'গ', 'ঘ'];
const subjectById = new Map(EXAM_SUBJECTS_REFERENCE.map((s) => [s.id, s]));
const subjectMapLabel = (n) =>
  n.id === 'note-super-one-liners' ? 'সকল ১০ বিষয় (সমন্বিত)' : (subjectById.get(n.subjectId)?.nameBn ?? '');
const prelimSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'preliminary');
const writtenSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'written_general');
const allSyllabus = [...SEED_SYLLABUS_NODES, ...EXTRA_SYLLABUS_NODES, ...DEEP_SYLLABUS_NODES];
const allNotes = [
  ...SUPER_STUDY_NOTES,
  ...ALL_SUBJ_NOTES,
  ...SEED_STUDY_NOTES,
  ...EXTRA_STUDY_NOTES,
  ...DEEP_STUDY_NOTES,
  ...MEGA_STUDY_NOTES,
];
const allPracticeQuestions = [
  ...SUPER_QUESTIONS,
  ...ALL_SUBJ_QUESTIONS,
  ...DEEP_PRACTICE_QUESTIONS,
  ...MEGA_QUESTIONS,
  ...SEED_QUESTIONS,
];
const allWritten = [...SEED_WRITTEN_PROMPTS, ...MEGA_WRITTEN_PROMPTS, ...ALL_SUBJ_WRITTEN_PROMPTS];
const allViva = [...SEED_VIVA_QUESTIONS, ...MEGA_VIVA_QUESTIONS];
const allFlashcards = [
  ...SUPER_FLASHCARDS,
  ...ALL_SUBJ_FLASHCARDS,
  ...SEED_FLASHCARDS,
  ...EXTRA_FLASHCARDS,
  ...DEEP_FLASHCARDS,
  ...MEGA_FLASHCARDS,
];
const allVocab = [...SEED_VOCAB, ...EXTRA_VOCAB, ...DEEP_VOCAB, ...MEGA_VOCAB, ...ALL_SUBJ_VOCAB];

function wrapDoc(titleBn, subtitleBn, badgeBn, bodyHtml, sourceNote) {
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<title>${esc(titleBn)}</title>
<style>${BASE_CSS}</style>
</head>
<body>
  <div class="hero">
    <span class="kicker">${esc(badgeBn)}</span>
    <h1>${esc(titleBn)}</h1>
    <p>${esc(subtitleBn)}</p>
  </div>
  <div class="meta-bar">
    <span><strong>বিসিএস অগ্রযাত্রা</strong> — প্রস্তুতি থেকে ক্যাডার</span>
    <span>${esc(sourceNote)}</span>
    <span>প্রকাশকাল: ডিসেম্বর ২০২৬</span>
  </div>
  ${bodyHtml}
  <div class="footer-note">
    বিসিএস অগ্রযাত্রা (bcs-ogrojatra.vercel.app) — মৌলিক ও অফিশিয়াল পাবলিক তথ্যভিত্তিক প্রস্তুতি উপকরণ। কোনো পাইরেটেড বই ব্যবহৃত হয়নি। সর্বশেষ সরকারি বিজ্ঞপ্তি যাচাই করুন: www.bpsc.gov.bd
  </div>
</body>
</html>`;
}

function renderPdf(filename, html) {
  const tmpHtml = path.join(os.tmpdir(), `ogrojatra-${filename}.html`);
  const outPdf = path.join(OUT_DIR, filename);
  fs.writeFileSync(tmpHtml, html, 'utf8');
  const fileUrl = `file:///${tmpHtml.replace(/\\/g, '/')}`;
  execFileSync(
    BROWSER_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outPdf}`,
      fileUrl,
    ],
    { stdio: 'pipe', timeout: 45000 },
  );
  fs.unlinkSync(tmpHtml);
  const sizeKb = Math.round(fs.statSync(outPdf).size / 1024);
  console.log(`Generated ${filename} (${sizeKb} KB)`);
}

// 1. Guideline & Roadmap
{
  const stagesTable = `
    <table>
      <tr><th>ধাপ</th><th>মোট নম্বর</th><th>প্রশ্ন / সময়</th><th>নেগেটিভ মার্কিং</th></tr>
      ${EXAM_STAGES_REFERENCE.map(
        (s) => `<tr>
          <td><strong>${esc(s.nameBn)}</strong><br/><span class="src">${esc(s.nameEn)}</span></td>
          <td>${bn(s.totalMarks)}</td>
          <td>${s.totalQuestions ? `${bn(s.totalQuestions)}টি MCQ` : '—'}${s.durationMinutes ? ` / ${bn(s.durationMinutes)} মিনিট` : ''}</td>
          <td>${s.negativeMarkPerWrong > 0 ? `−${bn(s.negativeMarkPerWrong.toFixed(2))}` : 'নেই'}</td>
        </tr>`,
      ).join('')}
    </table>`;

  const introHtml = BCS_INTRO_SECTIONS.map(
    (item) => `<div class="card"><h3>${esc(item.titleBn)}</h3><p class="para">${esc(item.bodyBn)}</p></div>`,
  ).join('');

  const roadmapHtml = STAGE_ROADMAPS.map(
    (item) => `<div class="card highlight"><h3>${esc(item.titleBn)}</h3><p class="para">${esc(item.bodyBn)}</p></div>`,
  ).join('');

  const cadreTable = `
    <table>
      <tr><th>ধরন</th><th>ক্যাডার</th><th>উপযোগিতা</th></tr>
      ${CADRE_LIST_GUIDE.map(
        (c) => `<tr><td>${esc(c.groupBn)}</td><td><strong>${esc(c.nameBn)}</strong></td><td>${esc(c.fitBn)}</td></tr>`,
      ).join('')}
    </table>
    ${CADRE_CHOICE_TIPS.map((t) => `<div class="card"><h3>${esc(t.titleBn)}</h3><p class="para">${esc(t.bodyBn)}</p></div>`).join('')}`;

  const plansHtml = STUDY_PLANS.map(
    (plan) => `
      <div class="card">
        <h3>${esc(plan.titleBn)} — <span style="font-weight:400;color:#5A4148">${esc(plan.summaryBn)}</span></h3>
        <table>
          <tr><th>পর্যায়</th><th>মূল ফোকাস</th><th>দৈনিক সময়</th></tr>
          ${plan.phases.map((p) => `<tr><td><strong>${esc(p.phaseBn)}</strong></td><td>${esc(p.focusBn)}</td><td>${esc(p.dailyHoursBn)}</td></tr>`).join('')}
        </table>
      </div>`,
  ).join('');

  const booksTable = `
    <table>
      <tr><th>বিষয়</th><th>অফিশিয়াল বই / উৎস</th><th>মন্তব্য</th></tr>
      ${OFFICIAL_BOOKLIST.map(
        (b) => `<tr><td><strong>${esc(b.subjectBn)}</strong></td><td>${esc(b.titleBn)}${b.officialUrl ? `<br/><span class="src">${esc(b.officialUrl)}</span>` : ''}</td><td>${esc(b.noteBn)}</td></tr>`,
      ).join('')}
    </table>`;

  const tipsHtml = TIME_MANAGEMENT_TIPS.map(
    (t) => `<div class="card"><h3>${esc(t.titleBn)}</h3><p class="para">${esc(t.bodyBn)}</p></div>`,
  ).join('');

  renderPdf(
    '01-bcs-guideline-roadmap.pdf',
    wrapDoc(
      'বিসিএস সম্পূর্ণ গাইডলাইন ও প্রস্তুতি রোডম্যাপ',
      'পরিচিতি, যোগ্যতা, আবেদন প্রক্রিয়া, ক্যাডার পছন্দক্রম, ৩/৬/১২ মাসের স্টাডি প্ল্যান ও অফিশিয়াল বইয়ের তালিকা',
      'পূর্ণাঙ্গ গাইডবুক PDF',
      `<h2>১. পরীক্ষার মূল কাঠামো</h2>${stagesTable}
       <h2>২. পরিচিতি, যোগ্যতা ও আবেদন প্রক্রিয়া</h2>${introHtml}
       <h2>৩. ধাপভিত্তিক রোডম্যাপ</h2>${roadmapHtml}
       <h2>৪. ক্যাডার তালিকা ও পছন্দক্রম</h2>${cadreTable}
       <h2>৫. ৩, ৬ ও ১২ মাসের স্টাডি প্ল্যান</h2>${plansHtml}
       <h2>৬. অফিশিয়াল পাঠ্যবই ও নির্ভরযোগ্য উৎস</h2>${booksTable}
       <h2>৭. সময় ব্যবস্থাপনা ও পরীক্ষার কৌশল</h2>${tipsHtml}`,
      'সূত্র: বিপিএসসি ও এনসিটিবি অফিশিয়াল কাঠামো',
    ),
  );
}

// 2. Previous Years' BCS Q&A (40th–46th, 54 verified questions)
{
  const byBatch = new Map();
  for (const q of PREVIOUS_YEAR_QUESTIONS) {
    const list = byBatch.get(q.examYearLabel) ?? [];
    list.push(q);
    byBatch.set(q.examYearLabel, list);
  }
  const sections = BCS_BATCHES.map((b) => {
    const list = byBatch.get(b.id) ?? [];
    if (list.length === 0) return '';
    return `
      <h2>${esc(b.labelBn)} — ${esc(b.examDateBn)} (${bn(list.length)}টি যাচাইকৃত প্রশ্ন)</h2>
      ${list
        .map((q, idx) => {
          const subj = subjectById.get(q.subjectId);
          return `<div class="card">
            <div>
              <span class="badge">${bn(idx + 1)}</span>
              ${subj ? `<span class="badge soft">${esc(subj.nameBn)}</span>` : ''}
            </div>
            <h3 style="margin-top:4px">${esc(q.promptBn)}</h3>
            <div class="opts">
              ${q.options
                .map(
                  (opt, oi) =>
                    `<div class="opt ${oi === q.correctOptionIndex ? 'correct' : ''}">${OPTION_BN[oi]}) ${esc(opt.bn)}${oi === q.correctOptionIndex ? ' ✓' : ''}</div>`,
                )
                .join('')}
            </div>
            <div class="explain"><strong>ব্যাখ্যা:</strong> ${esc(q.explanationBn)}</div>
            <div class="src">সূত্র: ${esc(q.sourceLabel)}</div>
          </div>`;
        })
        .join('')}`;
  }).join('');

  renderPdf(
    '02-bcs-previous-years-40th-46th.pdf',
    wrapDoc(
      'বিসিএস বিগত বছরের প্রশ্ন ও উত্তর ব্যাংক (৪০তম–৪৬তম)',
      `মোট ${bn(PREVIOUS_YEAR_QUESTIONS.length)}টি যাচাইকৃত প্রিলিমিনারি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা (বিতর্কিত প্রশ্ন বাদ দেওয়া হয়েছে)`,
      'বিগত প্রশ্ন আর্কাইভ PDF',
      sections,
      'ব্যাচ: ৪০, ৪১, ৪৩, ৪৪, ৪৫ ও ৪৬তম',
    ),
  );
}

// 3. Master Revision Notes (All 10 Subjects)
{
  const body = allNotes
    .map((n, i) => {
      const subj = subjectMapLabel(n);
      const paras = n.bodyBn
        .split('\n\n')
        .map((p) => `<p class="para">${esc(p)}</p>`)
        .join('');
      return `<div class="card${n.bodyBn.length > 900 ? ' flow' : ''}">
        <span class="badge">${bn(i + 1)}</span>
        ${subj ? `<span class="badge soft">${esc(subj)}</span>` : ''}
        <h3>${esc(n.titleBn)}</h3>
        <p style="font-size:9pt;color:#5A4148;margin:0 0 6px 0">${esc(n.summaryBn)}</p>
        ${paras}
        <div class="src">সূত্র: ${esc(n.sourceLabel)}${n.sourceUrl ? ` (${esc(n.sourceUrl)})` : ''}</div>
      </div>`;
    })
    .join('');

  renderPdf(
    '03-bcs-master-notes-10-subjects.pdf',
    wrapDoc(
      'বিসিএস প্রিলিমিনারি ১০ বিষয়ের মাস্টার রিভিশন নোটস',
      'বাংলা, ইংরেজি, বাংলাদেশ, আন্তর্জাতিক, গণিত, বিজ্ঞান, আইসিটি, মানসিক দক্ষতা, সুশাসন ও ভূগোলের মৌলিক নোট ও সূত্র শিট',
      'মাস্টার নোটস PDF',
      body,
      `মোট ${bn(allNotes.length)}টি অধ্যায়`,
    ),
  );
}

// 4. Printable Syllabus Checklist (Preliminary 200 + Written 900)
{
  const prelimTable = `
    <table>
      <tr><th>বিষয়</th><th>নম্বর</th><th>সাবটপিক ও প্রস্তুতি চেকলিস্ট</th></tr>
      ${prelimSubjects
        .map((subj) => {
          const topics = allSyllabus.filter((n) => n.subjectId === subj.id && n.level === 'topic');
          const subHtml = topics
            .map((t) => {
              const subs = allSyllabus.filter((n) => n.parentId === t.id && n.level === 'subtopic');
              return `<div style="margin-bottom:5px"><strong>${esc(t.titleBn)}:</strong><br/>${subs
                .map((s) => `<div><span class="checkbox"></span>${esc(s.titleBn)}</div>`)
                .join('')}</div>`;
            })
            .join('');
          return `<tr><td><strong>${esc(subj.nameBn)}</strong><br/><span class="src">${esc(subj.nameEn)}</span></td><td style="text-align:center"><strong>${bn(subj.marks)}</strong></td><td>${subHtml}</td></tr>`;
        })
        .join('')}
      <tr><td><strong>মোট (প্রিলিমিনারি)</strong></td><td style="text-align:center"><strong>২০০</strong></td><td>সময়: ২ ঘণ্টা | নেগেটিভ: −০.৫০ / ভুল</td></tr>
    </table>`;

  const writtenTable = `
    <table>
      <tr><th>পেপার (সাধারণ ক্যাডার)</th><th>ইংরেজি নাম</th><th>নম্বর</th></tr>
      ${writtenSubjects
        .map(
          (w) => `<tr><td><span class="checkbox"></span><strong>${esc(w.nameBn)}</strong></td><td>${esc(w.nameEn)}</td><td style="text-align:center"><strong>${bn(w.marks)}</strong></td></tr>`,
        )
        .join('')}
      <tr><td colspan="2"><strong>মোট (লিখিত — সাধারণ ক্যাডার)</strong></td><td style="text-align:center"><strong>৯০০</strong></td></tr>
    </table>`;

  const subtopicCount = allSyllabus.filter((n) => n.level === 'subtopic').length;
  renderPdf(
    '04-bcs-syllabus-checklist.pdf',
    wrapDoc(
      'বিসিএস প্রিলিমিনারি ও লিখিত সম্পূর্ণ সিলেবাস চেকলিস্ট',
      `প্রিন্ট করে টিক দেওয়ার উপযোগী ১০ বিষয়ের ${bn(subtopicCount)}টি সাবটপিক এবং লিখিত ৯০০ নম্বরের পেপার বণ্টন`,
      'প্রিন্টেবল চেকলিস্ট PDF',
      `<h2>১. প্রিলিমিনারি পরীক্ষা (২০০ নম্বর)</h2>${prelimTable}
       <h2>২. লিখিত পরীক্ষা — সাধারণ ক্যাডার (৯০০ নম্বর)</h2>${writtenTable}`,
      'বিপিএসসি কাঠামো ভিত্তিক',
    ),
  );
}

// 5. Flashcards & Bilingual Vocabulary Pack
{
  const fcRows = allFlashcards
    .map((f, i) => {
      const subj = f.subjectId ? subjectById.get(f.subjectId) : null;
      return `<tr><td>${bn(i + 1)}</td><td>${subj ? esc(subj.nameBn) : '—'}</td><td><strong>${esc(f.front)}</strong></td><td>${esc(f.back)}</td></tr>`;
    })
    .join('');

  const vcRows = allVocab
    .map(
      (v, i) => `<tr>
        <td>${bn(i + 1)}</td>
        <td><span class="badge ${v.language === 'bn' ? 'soft' : ''}">${v.language === 'bn' ? 'বাংলা' : 'EN'}</span> <strong>${esc(v.word)}</strong></td>
        <td>${esc(v.meaning)}</td>
        <td>${esc(v.synonym || '—')}</td>
        <td>${esc(v.example || '—')}</td>
      </tr>`,
    )
    .join('');

  renderPdf(
    '05-bcs-vocabulary-flashcards.pdf',
    wrapDoc(
      'বিসিএস ফ্ল্যাশকার্ড ও দ্বিভাষিক ভোকাবুলারি প্যাক',
      `দ্রুত রিভিশনের জন্য ${bn(allFlashcards.length)}টি উচ্চ-ফলনশীল ফ্ল্যাশকার্ড এবং ${bn(allVocab.length)}টি ইংরেজি ও বাংলা শব্দভান্ডার, শুদ্ধ বানান ও বাগধারা`,
      'রিভিশন প্যাক PDF',
      `<h2>১. গুরুত্বপূর্ণ ফ্ল্যাশকার্ড (${bn(allFlashcards.length)}টি)</h2>
       <table><tr><th>#</th><th>বিষয়</th><th>প্রশ্ন / সংকেত</th><th>উত্তর</th></tr>${fcRows}</table>
       <h2>২. দ্বিভাষিক ভোকাবুলারি বিল্ডার (${bn(allVocab.length)}টি)</h2>
       <table><tr><th>#</th><th>শব্দ</th><th>অর্থ</th><th>সমার্থক</th><th>বাক্যে প্রয়োগ</th></tr>${vcRows}</table>`,
      'দ্রুত রিভিশন শিট',
    ),
  );
}

// 6. Written 900-Mark Practice & Rubric Guide
{
  const papersTable = `
    <table>
      <tr><th>লিখিত পেপার</th><th>নম্বর</th></tr>
      ${writtenSubjects.map((w) => `<tr><td><strong>${esc(w.nameBn)}</strong></td><td>${bn(w.marks)}</td></tr>`).join('')}
      <tr><td><strong>মোট</strong></td><td><strong>৯০০</strong></td></tr>
    </table>`;

  const promptsHtml = allWritten.map(
    (p, idx) => `<div class="card">
      <div><span class="badge">${bn(idx + 1)}</span><span class="badge soft">${esc(p.categoryBn)}</span><span class="badge ok">${bn(p.marks)} নম্বর</span></div>
      <h3>${esc(p.promptBn)}</h3>
      <div class="explain"><strong>মডেল উত্তর কাঠামো:</strong><br/>${esc(p.modelAnswerBn).replace(/\n/g, '<br/>')}</div>
      <table style="margin-top:8px">
        <tr><th>স্ব-মূল্যায়ন রুব্রিক</th><th>নম্বর</th></tr>
        ${p.rubric.map((r) => `<tr><td><span class="checkbox"></span>${esc(r.labelBn)}</td><td style="text-align:center">${bn(r.maxPoints)}</td></tr>`).join('')}
      </table>
    </div>`,
  ).join('');

  renderPdf(
    '06-bcs-written-900-rubric.pdf',
    wrapDoc(
      'বিসিএস লিখিত পরীক্ষা (৯০০ নম্বর) অনুশীলন ও রুব্রিক গাইড',
      '৬টি পেপারের নম্বর বণ্টন, মৌলিক লিখিত প্রশ্ন, মডেল উত্তর কাঠামো এবং স্ব-মূল্যায়ন রুব্রিক',
      'লিখিত প্রস্তুতি PDF',
      `<h2>১. সাধারণ ক্যাডার নম্বর বণ্টন (৯০০)</h2>${papersTable}
       <h2>২. অনুশীলন প্রশ্ন, মডেল উত্তর ও রুব্রিক</h2>${promptsHtml}`,
      '৬টি লিখিত পেপার কভার্ড',
    ),
  );
}

// 7. Viva Voce & Cadre Preparation Guide
{
  const vivaHtml = allViva.map(
    (v, i) => `<div class="card">
      <span class="badge">${bn(i + 1)}</span><span class="badge soft">${esc(v.cadreBn)}</span>
      <h3>${esc(v.questionBn)}</h3>
      <div class="explain"><strong>উত্তরের নির্দেশনা:</strong> ${esc(v.guidanceBn)}</div>
    </div>`,
  ).join('');

  const checklistHtml = `<div class="card highlight"><h3>ভাইভা বোর্ডের আগে চূড়ান্ত চেকলিস্ট</h3>${VIVA_CHECKLIST_ITEMS.map(
    (item) => `<div style="margin:4px 0"><span class="checkbox"></span>${esc(item.labelBn)}</div>`,
  ).join('')}</div>`;

  renderPdf(
    '07-bcs-viva-cadre-guide.pdf',
    wrapDoc(
      'বিসিএস ভাইভা (১০০ নম্বর) ও ক্যাডারভিত্তিক প্রস্তুতি গাইড',
      'সাধারণ, প্রশাসন, পররাষ্ট্র, পুলিশ, কর, শুল্ক, নিরীক্ষা ও শিক্ষা ক্যাডারের প্রশ্নোত্তর নির্দেশনা ও চেকলিস্ট',
      'ভাইভা গাইড PDF',
      `<h2>১. ক্যাডারভিত্তিক সম্ভাব্য প্রশ্ন ও দিকনির্দেশনা</h2>${vivaHtml}
       <h2>২. ইন্টারভিউ প্রস্তুতি চেকলিস্ট</h2>${checklistHtml}`,
      '৮টি ক্যাডার বিভাগ',
    ),
  );
}

// 8. Practice MCQ Workbook (49 original MCQs across 10 subjects)
{
  const qHtml = allPracticeQuestions.map((q, idx) => {
    const subj = subjectById.get(q.subjectId);
    return `<div class="card">
      <span class="badge">${bn(idx + 1)}</span>
      ${subj ? `<span class="badge soft">${esc(subj.nameBn)}</span>` : ''}
      <h3>${esc(q.promptBn)}</h3>
      <div class="opts">
        ${q.options.map((o, oi) => `<div class="opt">${OPTION_BN[oi]}) ${esc(o.bn)}</div>`).join('')}
      </div>
    </div>`;
  }).join('');

  const answerKeyRows = allPracticeQuestions.map((q, idx) => {
    return `<tr><td><strong>${bn(idx + 1)}</strong></td><td><strong>${OPTION_BN[q.correctOptionIndex]}</strong></td><td>${esc(q.explanationBn)}</td></tr>`;
  }).join('');

  renderPdf(
    '08-bcs-practice-mcq-workbook.pdf',
    wrapDoc(
      'বিসিএস প্রিলিমিনারি মৌলিক অনুশীলন MCQ ওয়ার্কবুক',
      `১০টি বিষয়ের ${bn(allPracticeQuestions.length)}টি মৌলিক ও যাচাইকৃত MCQ প্রশ্নপত্র (শেষে পূর্ণাঙ্গ উত্তরমালা ও ব্যাখ্যাসহ)`,
      'অনুশীলন ওয়ার্কবুক PDF',
      `<h2>১. প্রশ্নপত্র (নিজেকে যাচাই করুন)</h2>${qHtml}
       <h2>২. উত্তরমালা ও ব্যাখ্যা</h2>
       <table><tr><th>#</th><th>উত্তর</th><th>ব্যাখ্যা</th></tr>${answerKeyRows}</table>`,
      `${bn(allPracticeQuestions.length)}টি প্রশ্ন • ১০ বিষয়`,
    ),
  );
}

function renderNotesPack(filename, titleBn, subtitleBn, badgeBn, noteIds) {
  const chosen = allNotes.filter((n) => noteIds.includes(n.id));
  const body = chosen
    .map((n, i) => {
      const subj = subjectMapLabel(n);
      const paras = n.bodyBn
        .split('\n\n')
        .map((p) => `<p class="para">${esc(p)}</p>`)
        .join('');
      return `<div class="card${n.bodyBn.length > 900 ? ' flow' : ''}">
        <span class="badge">${bn(i + 1)}</span>
        ${subj ? `<span class="badge soft">${esc(subj)}</span>` : ''}
        <h3>${esc(n.titleBn)}</h3>
        <p style="font-size:9pt;color:#5A4148;margin:0 0 6px 0">${esc(n.summaryBn)}</p>
        ${paras}
        <div class="src">সূত্র: ${esc(n.sourceLabel)}${n.sourceUrl ? ` (${esc(n.sourceUrl)})` : ''}</div>
      </div>`;
    })
    .join('');

  renderPdf(filename, wrapDoc(titleBn, subtitleBn, badgeBn, body, `${bn(chosen.length)}টি অধ্যায়`));
}

// 9. Bangladesh Constitution Articles & 1952–1971 Timeline Handbook
renderNotesPack(
  '09-bcs-bangladesh-constitution-timeline.pdf',
  'বাংলাদেশের সংবিধান ও ঐতিহাসিক কালপঞ্জি (১৯৫২–১৯৭১)',
  'সংবিধানের অপরিহার্য অনুচ্ছেদ, সাংবিধানিক প্রতিষ্ঠান, ভাষা আন্দোলন থেকে মুক্তিযুদ্ধ এবং বাংলাদেশের ভূগোল',
  'বাংলাদেশ বিষয়াবলি PDF',
  ['note-bd-constitution', 'note-bd-constitution-articles', 'note-bd-history-timeline', 'note-geo-bd-rivers-ethics'],
);

// 10. International Organizations, HQ, Blocs & Environmental Treaties
renderNotesPack(
  '10-bcs-international-orgs-treaties.pdf',
  'আন্তর্জাতিক সংস্থা, সদর দপ্তর, জোট ও পরিবেশ চুক্তি',
  'জাতিসংঘের ৬টি অঙ্গ, বিশেষায়িত সংস্থা, আঞ্চলিক জোট, রামসার/মন্ট্রিল/কিয়োটো/প্যারিস চুক্তি ও বিশ্বদিবস',
  'আন্তর্জাতিক হ্যান্ডবুক PDF',
  ['note-intl-un-organs', 'note-intl-orgs-hq', 'note-intl-treaties-days', 'note-geo-disaster'],
);

// 11. Math, General Science, ICT & Mental Ability Cheat Sheet
renderNotesPack(
  '11-bcs-math-science-ict-cheatsheet.pdf',
  'গণিত, বিজ্ঞান, আইসিটি ও মানসিক দক্ষতা চিট-শিট',
  'সকল সূত্র, শর্টকাট, রক্ত/রোগ/এসিড-ক্ষার, SI একক, সংখ্যা পদ্ধতি, OSI লেয়ার ও সাইবার নিরাপত্তা',
  'বিজ্ঞান ও গণিত PDF',
  ['note-math-formulas', 'note-math-word-shortcuts', 'note-science-si-vitamins', 'note-sci-biology-chem', 'note-ict-number', 'note-ict-network-security', 'note-mental-shortcuts', 'note-mental-reasoning-pack'],
);

// 12. Bangla & English Literature + Grammar Handbook
renderNotesPack(
  '12-bcs-english-bangla-grammar-handbook.pdf',
  'বাংলা ও ইংরেজি সাহিত্য ও ব্যাকরণ হ্যান্ডবুক',
  'সন্ধি, কারক, সমাস, বানান, বাংলা সাহিত্যের যুগবিভাগ, English Literature Eras, Grammar Rules & Idioms',
  'ভাষা ও সাহিত্য PDF',
  ['note-bn-sandhi', 'note-bn-lit-eras', 'note-bn-grammar-core', 'note-en-literature-eras', 'note-en-grammar-rules'],
);

// 13. Bangla One-Word Substitutions, Idioms & Antonyms
renderNotesPack(
  '13-bcs-bangla-ek-kothay-bagdhara.pdf',
  'বাংলা এক কথায় প্রকাশ, বাগধারা ও বিপরীতার্থক শব্দ',
  'বিসিএস প্রিলিমিনারি ও লিখিত বাংলার সর্বাধিক পরীক্ষিত এক কথায় প্রকাশ, বাগধারা ও বানান শিট',
  'বাংলা ব্যাকরণ PDF',
  ['note-bn-ek-kothay-bagdhara', 'note-bn-grammar-core'],
);

// 14. English Synonyms, Antonyms, Literary Devices & Famous Quotes
renderNotesPack(
  '14-bcs-english-synonyms-literature-quotes.pdf',
  'English Synonyms, Literary Terms & Famous Quotes',
  'Shakespeare, Romantic Poets, Literary Devices, High-Yield Synonyms, Antonyms & Prepositions',
  'English Prep PDF',
  ['note-en-synonyms-quotes', 'note-en-literature-eras', 'note-en-grammar-rules'],
);

// 15. Super Golden One-Liners (Last-Minute Top Priority Revision Sheet)
renderNotesPack(
  '15-bcs-super-golden-one-liners.pdf',
  'লাস্ট-মিনিট রিভিশন: ৫০টি সোনালি তথ্য (Top Priority)',
  'পরীক্ষার আগের রাতে ১০টি বিষয়ের সবচেয়ে গুরুত্বপূর্ণ ৫০টি তথ্য এক নজরে',
  'সর্বোচ্চ গুরুত্বপূর্ণ PDF',
  ['note-super-one-liners'],
);

// 16. World Geography, Straits, Canals, Discoveries & Bangladesh Rivers
renderNotesPack(
  '16-bcs-world-geo-discoveries-table.pdf',
  'বিশ্ব ভূগোল, প্রণালী, খাল, আবিষ্কার ও বাংলাদেশের নদী',
  'আন্তর্জাতিক প্রণালী, খাল, মহাসাগরীয় খাত, বৈজ্ঞানিক আবিষ্কার এবং বাংলাদেশের নদ-নদী ও সুশাসন',
  'সাধারণ জ্ঞান PDF',
  ['note-world-geo-capitals-straits', 'note-geo-bd-rivers-ethics'],
);

// 17. Bangla Authors, Pseudonyms, Titles & Firsts (Priority)
renderNotesPack(
  '17-bcs-bangla-authors-pseudonyms.pdf',
  'বাংলা সাহিত্য: ছদ্মনাম, উপাধি ও প্রথম রচনা',
  'বিসিএস বাংলা সাহিত্যের শীর্ষ লেখক, ছদ্মনাম, উপাধি, প্রথম কীর্তি এবং যুগবিভাগ',
  'বাংলা সাহিত্য PDF',
  ['note-bn-authors-pseudonyms', 'note-bn-lit-eras'],
);

// 18. English Literature Master Guide (Priority)
renderNotesPack(
  '18-bcs-english-literature-master-guide.pdf',
  'English Literature: Authors, Plays, Novels & Periods',
  'Elizabethan থেকে Modern যুগ পর্যন্ত শীর্ষ ইংরেজি লেখক, নাটক, উপন্যাস ও সাহিত্য অলংকার',
  'English Lit PDF',
  ['note-en-literature-authors-works', 'note-en-synonyms-quotes'],
);

// 19. Bangladesh Constitution Parts, Schedules & Amendments (Priority)
renderNotesPack(
  '19-bcs-bd-constitution-amendments.pdf',
  'বাংলাদেশের সংবিধান: ১১ ভাগ, ৭ তফসিল ও সংশোধনী',
  'সংবিধানের পূর্ণ কাঠামো, ঐতিহাসিক সংশোধনী ও মূল অনুচ্ছেদসমূহের প্রামাণ্য সারসংক্ষেপ',
  'সংবিধান মাস্টার PDF',
  ['note-bd-constitution-schedules-amendments', 'note-bd-constitution-articles'],
);

// 20. Math Algebra, Indices, Logs & Geometry Shortcuts (Priority)
renderNotesPack(
  '20-bcs-math-algebra-geometry-shortcuts.pdf',
  'গণিত শর্টকাট পার্ট-২: বীজগণিত, লগ ও জ্যামিতি',
  'বীজগণিতীয় অভেদ, সূচক-লগারিদম, ধারা, জ্যামিতি, ত্রিকোণমিতি ও পাটিগণিত সূত্র সংকলন',
  'গণিত মাস্টার PDF',
  ['note-math-algebra-geometry-shortcuts', 'note-math-formulas'],
);

// 21. Science & ICT Deep Revision (Part 2)
renderNotesPack(
  '21-bcs-science-ict-deep-notes.pdf',
  'বিজ্ঞান ও আইসিটি পার্ট-২: পদার্থ, রসায়ন, DBMS ও AI',
  'আলো, বিদ্যুৎ, দৈনন্দিন রসায়ন, মানবদেহ, অপারেটিং সিস্টেম, SQL/DBMS, ক্লাউড ও কৃত্রিম বুদ্ধিমত্তা',
  'বিজ্ঞান ও ICT PDF',
  ['note-sci-physics-chemistry-everyday', 'note-ict-dbms-os-cloud-ai'],
);

// 22. Ethics, Mental Ability, Global Blocs & Environment (Part 2)
renderNotesPack(
  '22-bcs-ethics-mental-geo-master.pdf',
  'নৈতিকতা, মানসিক দক্ষতা, বৈশ্বিক জোট ও ভূগোল পার্ট-২',
  'দার্শনিক মতবাদ, UNESCAP ৮ স্তম্ভ, দুদক/তথ্য অধিকার, রক্তের সম্পর্ক/দর্পণ, BRICS/ASEAN ও রামসার সাইট',
  'সমন্বিত মাস্টার PDF',
  ['note-ethics-thinkers-laws-bd', 'note-mental-verbal-spatial-drills', 'note-geo-climate-bd-resources', 'note-intl-geopolitics-nobel-awards'],
);

// 23. Previous Years' BCS Q&A (35th–39th, 35 verified questions)
{
  const byBatch = new Map();
  for (const q of LEGACY_PREVIOUS_YEAR_QUESTIONS) {
    const list = byBatch.get(q.examYearLabel) ?? [];
    list.push(q);
    byBatch.set(q.examYearLabel, list);
  }
  const sections = BCS_BATCHES.filter((b) => ['39', '38', '37', '36', '35'].includes(b.id))
    .map((b) => {
      const list = byBatch.get(b.id) ?? [];
      if (list.length === 0) return '';
      return `
        <h2>${esc(b.labelBn)} — ${esc(b.examDateBn)} (${bn(list.length)}টি যাচাইকৃত প্রশ্ন)</h2>
        ${list
          .map((q, idx) => {
            const subj = subjectById.get(q.subjectId);
            return `<div class="card">
              <div>
                <span class="badge">${bn(idx + 1)}</span>
                ${subj ? `<span class="badge soft">${esc(subj.nameBn)}</span>` : ''}
              </div>
              <h3 style="margin-top:4px">${esc(q.promptBn)}</h3>
              <div class="opts">
                ${q.options
                  .map(
                    (opt, oi) =>
                      `<div class="opt ${oi === q.correctOptionIndex ? 'correct' : ''}">${OPTION_BN[oi]}) ${esc(opt.bn)}${oi === q.correctOptionIndex ? ' ✓' : ''}</div>`,
                  )
                  .join('')}
              </div>
              <div class="explain"><strong>ব্যাখ্যা:</strong> ${esc(q.explanationBn)}</div>
              <div class="src">সূত্র: ${esc(q.sourceLabel)}</div>
            </div>`;
          })
          .join('')}`;
    })
    .join('');

  renderPdf(
    '23-bcs-previous-years-35th-39th.pdf',
    wrapDoc(
      'বিসিএস বিগত বছরের প্রশ্ন ও উত্তর ব্যাংক (৩৫তম–৩৯তম)',
      `মোট ${bn(LEGACY_PREVIOUS_YEAR_QUESTIONS.length)}টি যাচাইকৃত প্রিলিমিনারি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা`,
      'বিগত প্রশ্ন আর্কাইভ PDF',
      sections,
      'ব্যাচ: ৩৫, ৩৬, ৩৭, ৩৮ ও ৩৯তম বিশেষ',
    ),
  );
}

// 24. Previous Years' BCS Q&A (30th–34th, 25 verified questions)
{
  const byBatch = new Map();
  for (const q of PYQ_30_TO_34_QUESTIONS) {
    const list = byBatch.get(q.examYearLabel) ?? [];
    list.push(q);
    byBatch.set(q.examYearLabel, list);
  }
  const sections = BCS_BATCHES.filter((b) => ['34', '33', '32', '31', '30'].includes(b.id))
    .map((b) => {
      const list = byBatch.get(b.id) ?? [];
      if (list.length === 0) return '';
      return `
        <h2>${esc(b.labelBn)} — ${esc(b.examDateBn)} (${bn(list.length)}টি যাচাইকৃত প্রশ্ন)</h2>
        ${list
          .map((q, idx) => {
            const subj = subjectById.get(q.subjectId);
            return `<div class="card">
              <div>
                <span class="badge">${bn(idx + 1)}</span>
                ${subj ? `<span class="badge soft">${esc(subj.nameBn)}</span>` : ''}
              </div>
              <h3 style="margin-top:4px">${esc(q.promptBn)}</h3>
              <div class="opts">
                ${q.options
                  .map(
                    (opt, oi) =>
                      `<div class="opt ${oi === q.correctOptionIndex ? 'correct' : ''}">${OPTION_BN[oi]}) ${esc(opt.bn)}${oi === q.correctOptionIndex ? ' ✓' : ''}</div>`,
                  )
                  .join('')}
              </div>
              <div class="explain"><strong>ব্যাখ্যা:</strong> ${esc(q.explanationBn)}</div>
              <div class="src">সূত্র: ${esc(q.sourceLabel)}</div>
            </div>`;
          })
          .join('')}`;
    })
    .join('');

  renderPdf(
    '24-bcs-previous-years-30th-34th.pdf',
    wrapDoc(
      'বিসিএস বিগত বছরের প্রশ্ন ও উত্তর ব্যাংক (৩০তম–৩৪তম)',
      `মোট ${bn(PYQ_30_TO_34_QUESTIONS.length)}টি যাচাইকৃত প্রিলিমিনারি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা`,
      'বিগত প্রশ্ন আর্কাইভ PDF',
      sections,
      'ব্যাচ: ৩০, ৩১, ৩২ বিশেষ, ৩৩ ও ৩৪তম',
    ),
  );
}

// 25. Previous Years' BCS Q&A (25th–29th, 25 verified questions)
{
  const byBatch = new Map();
  for (const q of PYQ_25_TO_29_QUESTIONS) {
    const list = byBatch.get(q.examYearLabel) ?? [];
    list.push(q);
    byBatch.set(q.examYearLabel, list);
  }
  const sections = BCS_BATCHES.filter((b) => ['29', '28', '27', '26', '25'].includes(b.id))
    .map((b) => {
      const list = byBatch.get(b.id) ?? [];
      if (list.length === 0) return '';
      return `
        <h2>${esc(b.labelBn)} — ${esc(b.examDateBn)} (${bn(list.length)}টি যাচাইকৃত প্রশ্ন)</h2>
        ${list
          .map((q, idx) => {
            const subj = subjectById.get(q.subjectId);
            return `<div class="card">
              <div>
                <span class="badge">${bn(idx + 1)}</span>
                ${subj ? `<span class="badge soft">${esc(subj.nameBn)}</span>` : ''}
              </div>
              <h3 style="margin-top:4px">${esc(q.promptBn)}</h3>
              <div class="opts">
                ${q.options
                  .map(
                    (opt, oi) =>
                      `<div class="opt ${oi === q.correctOptionIndex ? 'correct' : ''}">${OPTION_BN[oi]}) ${esc(opt.bn)}${oi === q.correctOptionIndex ? ' ✓' : ''}</div>`,
                  )
                  .join('')}
              </div>
              <div class="explain"><strong>ব্যাখ্যা:</strong> ${esc(q.explanationBn)}</div>
              <div class="src">সূত্র: ${esc(q.sourceLabel)}</div>
            </div>`;
          })
          .join('')}`;
    })
    .join('');

  renderPdf(
    '25-bcs-previous-years-25th-29th.pdf',
    wrapDoc(
      'বিসিএস বিগত বছরের প্রশ্ন ও উত্তর ব্যাংক (২৫তম–২৯তম)',
      `মোট ${bn(PYQ_25_TO_29_QUESTIONS.length)}টি যাচাইকৃত প্রিলিমিনারি প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা`,
      'বিগত প্রশ্ন আর্কাইভ PDF',
      sections,
      'ব্যাচ: ২৫, ২৬ বিশেষ, ২৭, ২৮ ও ২৯তম',
    ),
  );
}
