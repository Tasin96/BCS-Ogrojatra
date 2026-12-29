import { describe, expect, it } from 'vitest';
import { computeExamCountdown, formatNumber, formatPercent, toBanglaDigits } from '../lib/format';

describe('format utilities', () => {
  it('converts ASCII digits to Bangla digits', () => {
    expect(toBanglaDigits(200)).toBe('২০০');
    expect(toBanglaDigits('0.50')).toBe('০.৫০');
  });

  it('formats numbers and percentages by language', () => {
    expect(formatNumber(900, 'bn')).toBe('৯০০');
    expect(formatNumber(900, 'en')).toBe('900');
    expect(formatNumber(-0.5, 'bn')).toBe('−০.৫');
    expect(formatNumber(-0.5, 'en')).toBe('−0.5');
    expect(formatPercent(120, 'en')).toBe('100%');
    expect(formatPercent(-5, 'bn')).toBe('০%');
  });

  it('computes countdown deterministically', () => {
    const ref = new Date(2026, 11, 29); // 2026-12-29
    expect(computeExamCountdown(null, ref)).toEqual({ status: 'unset', days: 0 });
    expect(computeExamCountdown('', ref)).toEqual({ status: 'unset', days: 0 });
    expect(computeExamCountdown('bad-date', ref)).toEqual({ status: 'unset', days: 0 });
    expect(computeExamCountdown('2026-02-31', ref)).toEqual({ status: 'unset', days: 0 });
    expect(computeExamCountdown('2026-12-29', ref)).toEqual({ status: 'today', days: 0 });
    expect(computeExamCountdown('2027-01-08', ref)).toEqual({ status: 'upcoming', days: 10 });
    expect(computeExamCountdown('2026-12-24', ref)).toEqual({ status: 'past', days: 5 });
  });
});
