import { describe, expect, it, vi } from 'vitest';
import { EXAM_STAGES_REFERENCE, EXAM_SUBJECTS_REFERENCE } from '../data/examCatalog';
import { generateId, isSafeHttpUrl } from '../lib/url';
import * as supabaseMod from '../lib/supabase';
import { isUuid } from '../data/repositories/supabasePlatformRepository';
import { createDashboardRepository } from '../data/repositories';

describe('Production integrity & security guards', () => {
  it('enforces exact BCS exam stage and subject mark totals with zero sample flags', () => {
    const prelim = EXAM_STAGES_REFERENCE.find((s) => s.id === 'preliminary');
    const written = EXAM_STAGES_REFERENCE.find((s) => s.id === 'written_general');
    const viva = EXAM_STAGES_REFERENCE.find((s) => s.id === 'viva');

    expect(prelim?.totalMarks).toBe(200);
    expect(prelim?.totalQuestions).toBe(200);
    expect(prelim?.durationMinutes).toBe(120);
    expect(prelim?.negativeMarkPerWrong).toBe(0.5);
    expect(written?.totalMarks).toBe(900);
    expect(viva?.totalMarks).toBe(100);

    for (const stage of EXAM_STAGES_REFERENCE) {
      expect(stage.isSample).toBe(false);
    }

    const prelimSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'preliminary');
    const writtenSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'written_general');
    expect(prelimSubjects).toHaveLength(10);
    expect(prelimSubjects.reduce((s, item) => s + item.marks, 0)).toBe(200);
    expect(writtenSubjects).toHaveLength(6);
    expect(writtenSubjects.reduce((s, item) => s + item.marks, 0)).toBe(900);
  });

  it('rejects dangerous URL schemes (XSS/injection defense)', () => {
    expect(isSafeHttpUrl('https://www.bpsc.gov.bd')).toBe(true);
    expect(isSafeHttpUrl('http://example.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeHttpUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
  });

  it('generates unique CSPRNG-backed IDs and validates UUIDs strictly', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      ids.add(generateId('q'));
    }
    expect(ids.size).toBe(100);
    expect(isUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isUuid('subj-bangla')).toBe(false);
    expect(isUuid(null)).toBe(false);
  });

  it('fails closed when Supabase client is unavailable', () => {
    const spy = vi.spyOn(supabaseMod, 'getSupabaseClient').mockReturnValue(null);
    try {
      expect(() => createDashboardRepository()).toThrow(/Supabase configuration missing/);
    } finally {
      spy.mockRestore();
    }
  });
});
