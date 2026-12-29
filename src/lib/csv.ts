import { z } from 'zod';
import type { QuestionItem } from '../types/domain';
import { generateId, isSafeHttpUrl } from './url';

/**
 * RFC-4180 aware CSV parser (handles quoted cells, commas, escaped quotes, CRLF/LF).
 * Validates imported question rows strictly via Zod before inserting.
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v.length > 0)) rows.push(row);
  return rows;
}

/** Prevents spreadsheet formula injection (OWASP CSV injection defense) */
export function escapeCsvCell(value: string): string {
  const needsPrefix = /^[=+\-@\t\r]/.test(value);
  const safe = needsPrefix ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export const csvQuestionRowSchema = z.object({
  subject_code: z.string().min(1),
  question_type: z.enum(['previous_year', 'practice', 'current_affairs']).default('practice'),
  exam_year_label: z.string().max(40).optional().default(''),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  prompt_bn: z.string().min(4).max(1000),
  prompt_en: z.string().max(1000).optional().default(''),
  option_a_bn: z.string().min(1),
  option_b_bn: z.string().min(1),
  option_c_bn: z.string().min(1),
  option_d_bn: z.string().min(1),
  option_a_en: z.string().optional().default(''),
  option_b_en: z.string().optional().default(''),
  option_c_en: z.string().optional().default(''),
  option_d_en: z.string().optional().default(''),
  correct_option_index: z.coerce.number().int().min(0).max(3),
  explanation_bn: z.string().optional().default(''),
  explanation_en: z.string().optional().default(''),
  source_label: z.string().min(1).default('Admin CSV Import'),
  source_url: z
    .string()
    .optional()
    .default('')
    .refine((v) => v === '' || isSafeHttpUrl(v), 'source_url must start with http(s)://'),
  is_sample: z
    .string()
    .optional()
    .default('false')
    .transform((v) => v.toLowerCase() === 'true' || v === '1'),
});

export interface CsvImportError {
  rowNumber: number;
  message: string;
}

export interface CsvQuestionParseResult {
  items: QuestionItem[];
  errors: CsvImportError[];
}

const MAX_CSV_IMPORT_ROWS = 500;

export function parseQuestionsCsv(
  csvText: string,
  subjectIdByCode: Map<string, string>,
): CsvQuestionParseResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2 || !rows[0]) {
    return {
      items: [],
      errors: [{ rowNumber: 1, message: 'CSV must include a header row and at least one data row.' }],
    };
  }
  if (rows.length - 1 > MAX_CSV_IMPORT_ROWS) {
    return {
      items: [],
      errors: [
        {
          rowNumber: 1,
          message: `CSV exceeds maximum batch size of ${MAX_CSV_IMPORT_ROWS} rows. Split into smaller files.`,
        },
      ],
    };
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const items: QuestionItem[] = [];
  const errors: CsvImportError[] = [];
  const now = new Date().toISOString();

  for (let i = 1; i < rows.length; i += 1) {
    const rawRow = rows[i];
    if (!rawRow) continue;

    const record: Record<string, string> = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (key) record[key] = rawRow[c] ?? '';
    }

    const parsed = csvQuestionRowSchema.safeParse(record);
    if (!parsed.success) {
      errors.push({
        rowNumber: i + 1,
        message: parsed.error.issues.map((iss) => `${iss.path.join('.')}: ${iss.message}`).join('; '),
      });
      continue;
    }

    const subjectId = subjectIdByCode.get(parsed.data.subject_code);
    if (!subjectId) {
      errors.push({
        rowNumber: i + 1,
        message: `Unknown subject_code "${parsed.data.subject_code}"`,
      });
      continue;
    }

    items.push({
      id: generateId('q-csv'),
      subjectId,
      topicNodeId: null,
      questionType: parsed.data.question_type,
      examYearLabel: parsed.data.exam_year_label,
      difficulty: parsed.data.difficulty,
      promptBn: parsed.data.prompt_bn,
      promptEn: parsed.data.prompt_en || parsed.data.prompt_bn,
      options: [
        { bn: parsed.data.option_a_bn, en: parsed.data.option_a_en || parsed.data.option_a_bn },
        { bn: parsed.data.option_b_bn, en: parsed.data.option_b_en || parsed.data.option_b_bn },
        { bn: parsed.data.option_c_bn, en: parsed.data.option_c_en || parsed.data.option_c_bn },
        { bn: parsed.data.option_d_bn, en: parsed.data.option_d_en || parsed.data.option_d_bn },
      ],
      correctOptionIndex: parsed.data.correct_option_index as 0 | 1 | 2 | 3,
      explanationBn: parsed.data.explanation_bn,
      explanationEn: parsed.data.explanation_en || parsed.data.explanation_bn,
      sourceLabel: parsed.data.source_label,
      sourceUrl: parsed.data.source_url || null,
      isSample: parsed.data.is_sample,
      updatedAt: now,
    });
  }

  return { items, errors };
}

export const QUESTION_CSV_TEMPLATE = [
  'subject_code,question_type,exam_year_label,difficulty,prompt_bn,prompt_en,option_a_bn,option_b_bn,option_c_bn,option_d_bn,correct_option_index,explanation_bn,source_label,source_url,is_sample',
  'bangla,practice,,easy,"বাংলা প্রশ্ন লিখুন","Write English prompt here","ক বিকল্প","খ বিকল্প","গ বিকল্প","ঘ বিকল্প",0,"এখানে সঠিক উত্তরের ব্যাখ্যা লিখুন","Admin Verified Source","https://www.bpsc.gov.bd",false',
].join('\n');
