import { describe, expect, it } from 'vitest';
import { escapeCsvCell, parseCsvRows, parseQuestionsCsv, QUESTION_CSV_TEMPLATE } from '../lib/csv';
import {
  SEED_CURRENT_AFFAIRS,
  SEED_FLASHCARDS,
  SEED_QUESTIONS,
  SEED_ROUTINE_BLOCKS,
  SEED_STUDY_NOTES,
  SEED_SYLLABUS_NODES,
  SEED_VIVA_QUESTIONS,
  SEED_VOCAB,
  SEED_WRITTEN_PROMPTS,
} from '../data/contentSeed';
import { BCS_BATCHES, PREVIOUS_YEAR_QUESTIONS } from '../data/previousYearsSeed';
import { LEGACY_PREVIOUS_YEAR_QUESTIONS } from '../data/previousYearsLegacySeed';
import { PYQ_30_TO_34_QUESTIONS } from '../data/previousYears30to34Seed';
import { PYQ_25_TO_29_QUESTIONS } from '../data/previousYears25to29Seed';
import {
  VERIFIED_CA_QUESTIONS,
  VERIFIED_CURRENT_AFFAIRS,
} from '../data/verifiedCurrentAffairs';
import { EXTRA_FLASHCARDS, EXTRA_STUDY_NOTES, EXTRA_SYLLABUS_NODES, EXTRA_VOCAB } from '../data/masterLibrary';
import { DEEP_FLASHCARDS, DEEP_STUDY_NOTES, DEEP_SYLLABUS_NODES, DEEP_VOCAB } from '../data/deepNotesLibrary';
import { DEEP_PRACTICE_QUESTIONS } from '../data/deepPracticeQuestions';
import {
  MEGA_FLASHCARDS,
  MEGA_QUESTIONS,
  MEGA_STUDY_NOTES,
  MEGA_VIVA_QUESTIONS,
  MEGA_VOCAB,
  MEGA_WRITTEN_PROMPTS,
} from '../data/megaExpansionPack';
import {
  SUPER_FLASHCARDS,
  SUPER_QUESTIONS,
  SUPER_STUDY_NOTES,
} from '../data/superRevisionPack';
import {
  ALL_SUBJ_FLASHCARDS,
  ALL_SUBJ_NOTES,
  ALL_SUBJ_QUESTIONS,
  ALL_SUBJ_VOCAB,
  ALL_SUBJ_WRITTEN_PROMPTS,
} from '../data/allSubjectsExpansionPack';
import { BCS_PDF_LIBRARY, BCS_RESOURCES } from '../data/resourcesCatalog';
import { EXAM_SUBJECTS_REFERENCE } from '../data/examCatalog';

describe('CSV parser, sanitizer, and bulk import', () => {
  it('handles quoted commas and escaped quotes', () => {
    const rows = parseCsvRows('a,b,c\n"hello, world","say ""hi""",plain');
    expect(rows).toEqual([
      ['a', 'b', 'c'],
      ['hello, world', 'say "hi"', 'plain'],
    ]);
  });

  it('neutralizes spreadsheet formula injection', () => {
    expect(escapeCsvCell('=CMD|calc')).toBe("'=CMD|calc");
    expect(escapeCsvCell('+1+2')).toBe("'+1+2");
    expect(escapeCsvCell('normal text')).toBe('normal text');
  });

  it('parses the official CSV template cleanly', () => {
    const codeMap = new Map(EXAM_SUBJECTS_REFERENCE.map((s) => [s.code, s.id]));
    const result = parseQuestionsCsv(QUESTION_CSV_TEMPLATE, codeMap);
    expect(result.errors).toHaveLength(0);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.subjectId).toBe('subj-bangla');
    expect(result.items[0]?.isSample).toBe(false);
  });

  it('rejects unknown subject codes and out-of-range answer indices', () => {
    const codeMap = new Map(EXAM_SUBJECTS_REFERENCE.map((s) => [s.code, s.id]));
    const badCsv = [
      'subject_code,question_type,exam_year_label,difficulty,prompt_bn,option_a_bn,option_b_bn,option_c_bn,option_d_bn,correct_option_index,source_label',
      'unknown_subj,practice,,easy,"Valid prompt text","A","B","C","D",0,"Src"',
      'bangla,practice,,easy,"Valid prompt text","A","B","C","D",9,"Src"',
    ].join('\n');
    const result = parseQuestionsCsv(badCsv, codeMap);
    expect(result.items).toHaveLength(0);
    expect(result.errors).toHaveLength(2);
  });

  it('rejects oversized CSV batches above 500 rows (DoS defense)', () => {
    const codeMap = new Map(EXAM_SUBJECTS_REFERENCE.map((s) => [s.code, s.id]));
    const header = 'subject_code,question_type,exam_year_label,difficulty,prompt_bn,option_a_bn,option_b_bn,option_c_bn,option_d_bn,correct_option_index,source_label';
    const row = 'bangla,practice,,easy,"Valid prompt text","A","B","C","D",0,"Src"';
    const giant = [header, ...Array.from({ length: 501 }, () => row)].join('\n');
    const result = parseQuestionsCsv(giant, codeMap);
    expect(result.items).toHaveLength(0);
    expect(result.errors[0]?.message).toMatch(/500/);
  });
});

describe('Content integrity & syllabus coverage', () => {
  it('covers all 10 Preliminary subjects with original production practice questions', () => {
    const covered = new Set(SEED_QUESTIONS.map((q) => q.subjectId));
    expect(covered.size).toBe(10);
    for (const q of SEED_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctOptionIndex).toBeLessThanOrEqual(3);
      expect(q.sourceLabel.length).toBeGreaterThan(0);
      expect(q.isSample).toBe(false);
    }
    expect(SEED_CURRENT_AFFAIRS).toHaveLength(0);
    expect(SEED_ROUTINE_BLOCKS).toHaveLength(0);
  });

  it('covers all 10 Preliminary subjects in the syllabus tree', () => {
    const covered = new Set(SEED_SYLLABUS_NODES.map((n) => n.subjectId));
    expect(covered.size).toBe(10);
  });

  it('validates all verified previous-year BCS Q&As across all 21 batches and prevents ID collisions', () => {
    const validSubjects = new Set(EXAM_SUBJECTS_REFERENCE.map((s) => s.id));
    const validBatches = new Set(BCS_BATCHES.map((b) => b.id));
    const allIds = new Set<string>();
    const allPyqs = [
      ...PREVIOUS_YEAR_QUESTIONS,
      ...LEGACY_PREVIOUS_YEAR_QUESTIONS,
      ...PYQ_30_TO_34_QUESTIONS,
      ...PYQ_25_TO_29_QUESTIONS,
    ];
    const coveredBatches = new Set(allPyqs.map((q) => q.examYearLabel));

    expect(allPyqs.length).toBeGreaterThanOrEqual(139);
    expect(coveredBatches.size).toBe(21);
    for (const q of [
      ...SEED_QUESTIONS,
      ...DEEP_PRACTICE_QUESTIONS,
      ...MEGA_QUESTIONS,
      ...SUPER_QUESTIONS,
      ...ALL_SUBJ_QUESTIONS,
      ...VERIFIED_CA_QUESTIONS,
      ...allPyqs,
    ]) {
      expect(allIds.has(q.id), `Duplicate id: ${q.id}`).toBe(false);
      allIds.add(q.id);
    }
    expect(
      SEED_QUESTIONS.length +
        DEEP_PRACTICE_QUESTIONS.length +
        MEGA_QUESTIONS.length +
        SUPER_QUESTIONS.length +
        ALL_SUBJ_QUESTIONS.length +
        VERIFIED_CA_QUESTIONS.length +
        allPyqs.length,
    ).toBeGreaterThanOrEqual(324);

    for (const q of allPyqs) {
      expect(q.questionType).toBe('previous_year');
      expect(validSubjects.has(q.subjectId)).toBe(true);
      expect(validBatches.has(q.examYearLabel)).toBe(true);
      expect(q.options).toHaveLength(4);
      expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctOptionIndex).toBeLessThanOrEqual(3);
      expect(q.sourceLabel.length).toBeGreaterThan(0);
      expect(q.isSample).toBe(false);
      if (q.sourceUrl) {
        expect(q.sourceUrl.startsWith('https://'), `Insecure URL: ${q.sourceUrl}`).toBe(true);
      }
    }
  });

  it('validates master, deep, mega, super, and all-subject libraries cover all 10 subjects cleanly', () => {
    const allNotes = [
      ...SUPER_STUDY_NOTES,
      ...ALL_SUBJ_NOTES,
      ...SEED_STUDY_NOTES,
      ...EXTRA_STUDY_NOTES,
      ...DEEP_STUDY_NOTES,
      ...MEGA_STUDY_NOTES,
    ];
    const noteSubjects = new Set(allNotes.map((n) => n.subjectId));
    expect(noteSubjects.size).toBe(10);
    expect(allNotes.length).toBeGreaterThanOrEqual(36);

    const syllabusSubtopics = [...SEED_SYLLABUS_NODES, ...EXTRA_SYLLABUS_NODES, ...DEEP_SYLLABUS_NODES].filter(
      (n) => n.level === 'subtopic',
    );
    expect(syllabusSubtopics.length).toBeGreaterThanOrEqual(49);
    const allFlashcards = [
      ...SUPER_FLASHCARDS,
      ...ALL_SUBJ_FLASHCARDS,
      ...SEED_FLASHCARDS,
      ...EXTRA_FLASHCARDS,
      ...DEEP_FLASHCARDS,
      ...MEGA_FLASHCARDS,
    ];
    expect(allFlashcards.length).toBeGreaterThanOrEqual(100);
    const allVocab = [...SEED_VOCAB, ...EXTRA_VOCAB, ...DEEP_VOCAB, ...MEGA_VOCAB, ...ALL_SUBJ_VOCAB];
    expect(allVocab.length).toBeGreaterThanOrEqual(85);
    expect(new Set(allVocab.map((v) => v.id)).size).toBe(allVocab.length);
    const allWritten = [...SEED_WRITTEN_PROMPTS, ...MEGA_WRITTEN_PROMPTS, ...ALL_SUBJ_WRITTEN_PROMPTS];
    expect(allWritten.length).toBe(18);
    expect(new Set(allWritten.map((w) => w.id)).size).toBe(allWritten.length);
    expect([...SEED_VIVA_QUESTIONS, ...MEGA_VIVA_QUESTIONS].length).toBe(16);

    // Verify no duplicate note or flashcard IDs
    expect(new Set(allNotes.map((n) => n.id)).size).toBe(allNotes.length);
    expect(new Set(allFlashcards.map((f) => f.id)).size).toBe(allFlashcards.length);
  });

  it('validates all curated BCS PDF library entries, priority ordering, and resource links', () => {
    expect(BCS_PDF_LIBRARY.length).toBeGreaterThanOrEqual(27);
    expect(BCS_PDF_LIBRARY[0]?.isPriority).toBe(true);
    const firstNonPriorityIdx = BCS_PDF_LIBRARY.findIndex((p) => !p.isPriority);
    if (firstNonPriorityIdx !== -1) {
      for (const pdf of BCS_PDF_LIBRARY.slice(firstNonPriorityIdx)) {
        expect(Boolean(pdf.isPriority)).toBe(false);
      }
    }
    const pdfIds = new Set<string>();
    const pdfPaths = new Set<string>();
    for (const pdf of BCS_PDF_LIBRARY) {
      expect(pdfIds.has(pdf.id)).toBe(false);
      expect(pdfPaths.has(pdf.filePath)).toBe(false);
      pdfIds.add(pdf.id);
      pdfPaths.add(pdf.filePath);
      expect(pdf.filePath.startsWith('/pdfs/')).toBe(true);
      expect(pdf.filePath.endsWith('.pdf')).toBe(true);
      expect(pdf.sizeKb).toBeGreaterThan(0);
    }

    expect(BCS_RESOURCES.length).toBeGreaterThanOrEqual(15);
    const ids = new Set<string>();
    for (const res of BCS_RESOURCES) {
      expect(ids.has(res.id)).toBe(false);
      ids.add(res.id);
      expect(res.url.startsWith('https://')).toBe(true);
    }
    for (const item of [
      ...PREVIOUS_YEAR_QUESTIONS,
      ...SUPER_QUESTIONS,
      ...ALL_SUBJ_QUESTIONS,
      ...DEEP_PRACTICE_QUESTIONS,
      ...MEGA_QUESTIONS,
      ...SUPER_STUDY_NOTES,
      ...ALL_SUBJ_NOTES,
      ...SEED_STUDY_NOTES,
      ...EXTRA_STUDY_NOTES,
      ...DEEP_STUDY_NOTES,
      ...MEGA_STUDY_NOTES,
      ...SEED_SYLLABUS_NODES,
      ...EXTRA_SYLLABUS_NODES,
      ...DEEP_SYLLABUS_NODES,
    ]) {
      if (item.sourceUrl) {
        expect(item.sourceUrl.startsWith('https://'), `Insecure URL: ${item.sourceUrl}`).toBe(true);
      }
    }
  });

  it('validates verified 2025-2026 Current Affairs briefings and quiz MCQs', () => {
    expect(VERIFIED_CURRENT_AFFAIRS.length).toBeGreaterThanOrEqual(8);
    expect(VERIFIED_CA_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set<string>();
    for (const item of VERIFIED_CURRENT_AFFAIRS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.isSample).toBe(false);
      expect(item.sourceUrl?.startsWith('https://')).toBe(true);
    }
    for (const q of VERIFIED_CA_QUESTIONS) {
      expect(q.questionType).toBe('current_affairs');
      expect(q.isSample).toBe(false);
      expect(q.sourceUrl?.startsWith('https://')).toBe(true);
      expect(q.options).toHaveLength(4);
    }
  });

  it('validates Written 900-mark breakdown, 6 written prompts, and 8 viva cadre questions', () => {
    const prelimSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'preliminary');
    const writtenSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'written_general');

    expect(prelimSubjects).toHaveLength(10);
    expect(prelimSubjects.reduce((sum, s) => sum + s.marks, 0)).toBe(200);

    expect(writtenSubjects).toHaveLength(6);
    expect(writtenSubjects.reduce((sum, s) => sum + s.marks, 0)).toBe(900);

    const writtenSubjectIds = new Set(writtenSubjects.map((s) => s.id));
    expect(SEED_WRITTEN_PROMPTS).toHaveLength(6);
    const coveredWritten = new Set<string>();
    for (const prompt of SEED_WRITTEN_PROMPTS) {
      expect(prompt.subjectId).not.toBeNull();
      expect(writtenSubjectIds.has(prompt.subjectId!)).toBe(true);
      coveredWritten.add(prompt.subjectId!);
      expect(prompt.rubric.reduce((sum, r) => sum + r.maxPoints, 0)).toBe(prompt.marks);
    }
    expect(coveredWritten.size).toBe(6);

    expect(SEED_VIVA_QUESTIONS).toHaveLength(8);
    const cadreCodes = new Set(SEED_VIVA_QUESTIONS.map((v) => v.cadreCode));
    expect(cadreCodes.size).toBe(8);
  });
});
