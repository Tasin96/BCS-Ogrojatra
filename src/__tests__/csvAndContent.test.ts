import { describe, expect, it } from 'vitest';
import { escapeCsvCell, parseCsvRows, parseQuestionsCsv, QUESTION_CSV_TEMPLATE } from '../lib/csv';
import { SEED_QUESTIONS, SEED_SYLLABUS_NODES } from '../data/contentSeed';
import { SAMPLE_EXAM_SUBJECTS } from '../data/sampleSeed';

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
    const codeMap = new Map(SAMPLE_EXAM_SUBJECTS.map((s) => [s.code, s.id]));
    const result = parseQuestionsCsv(QUESTION_CSV_TEMPLATE, codeMap);
    expect(result.errors).toHaveLength(0);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.subjectId).toBe('subj-bangla');
    expect(result.items[0]?.isSample).toBe(true);
  });

  it('rejects unknown subject codes and out-of-range answer indices', () => {
    const codeMap = new Map(SAMPLE_EXAM_SUBJECTS.map((s) => [s.code, s.id]));
    const badCsv = [
      'subject_code,question_type,exam_year_label,difficulty,prompt_bn,option_a_bn,option_b_bn,option_c_bn,option_d_bn,correct_option_index,source_label',
      'unknown_subj,practice,,easy,"Valid prompt text","A","B","C","D",0,"Src"',
      'bangla,practice,,easy,"Valid prompt text","A","B","C","D",9,"Src"',
    ].join('\n');
    const result = parseQuestionsCsv(badCsv, codeMap);
    expect(result.items).toHaveLength(0);
    expect(result.errors).toHaveLength(2);
  });
});

describe('Content integrity & syllabus coverage', () => {
  it('covers all 10 Preliminary subjects with sample practice questions', () => {
    const covered = new Set(SEED_QUESTIONS.map((q) => q.subjectId));
    expect(covered.size).toBe(10);
    for (const q of SEED_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctOptionIndex).toBeLessThanOrEqual(3);
      expect(q.sourceLabel.length).toBeGreaterThan(0);
      expect(q.isSample).toBe(true);
    }
  });

  it('covers all 10 Preliminary subjects in the syllabus tree', () => {
    const covered = new Set(SEED_SYLLABUS_NODES.map((n) => n.subjectId));
    expect(covered.size).toBe(10);
  });
});
