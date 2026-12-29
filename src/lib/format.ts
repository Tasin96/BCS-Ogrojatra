import type { Language } from '../types/domain';

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatNumber(
  value: number,
  lang: Language,
  options?: { maximumFractionDigits?: number; minimumFractionDigits?: number },
): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    minimumFractionDigits: options?.minimumFractionDigits ?? 0,
  })
    .format(value)
    .replace(/-/g, '−');
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatPercent(value: number, lang: Language): string {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return `${formatNumber(clamped, lang)}%`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface CountdownResult {
  status: 'unset' | 'upcoming' | 'today' | 'past';
  days: number;
}

/**
 * Computes day difference between local midnight today and a YYYY-MM-DD target date.
 * Pure & deterministic when `referenceDate` is supplied.
 */
export function computeExamCountdown(
  targetIsoDate: string | null | undefined,
  referenceDate: Date = new Date(),
): CountdownResult {
  if (!targetIsoDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetIsoDate)) {
    return { status: 'unset', days: 0 };
  }

  const parts = targetIsoDate.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) {
    return { status: 'unset', days: 0 };
  }

  const targetUtc = Date.UTC(year, month - 1, day);
  // Guard against calendar rollover (e.g., 2026-02-31 rolling to March 3)
  const verifyDate = new Date(targetUtc);
  if (
    verifyDate.getUTCFullYear() !== year ||
    verifyDate.getUTCMonth() !== month - 1 ||
    verifyDate.getUTCDate() !== day
  ) {
    return { status: 'unset', days: 0 };
  }
  const refUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const diffDays = Math.round((targetUtc - refUtc) / 86_400_000);

  if (diffDays > 0) return { status: 'upcoming', days: diffDays };
  if (diffDays === 0) return { status: 'today', days: 0 };
  return { status: 'past', days: Math.abs(diffDays) };
}

export type GreetingKey =
  | 'dash.greetingDawn'
  | 'dash.greetingMorning'
  | 'dash.greetingNoon'
  | 'dash.greetingAfternoon'
  | 'dash.greetingEvening'
  | 'dash.greetingNight';

/**
 * Returns a natural Bangladeshi time-of-day greeting key (pure & deterministic).
 * - 04:00–05:59: Dawn (শুভ ভোর)
 * - 06:00–11:59: Morning (সুপ্রভাত)
 * - 12:00–14:59: Noon (শুভ দুপুর)
 * - 15:00–17:59: Afternoon (শুভ বিকেল)
 * - 18:00–20:59: Evening (শুভ সন্ধ্যা)
 * - 21:00–03:59: Night (শুভ রাত্রি)
 */
export function getGreetingKey(referenceDate: Date = new Date()): GreetingKey {
  const hour = referenceDate.getHours();
  if (hour >= 4 && hour < 6) return 'dash.greetingDawn';
  if (hour >= 6 && hour < 12) return 'dash.greetingMorning';
  if (hour >= 12 && hour < 15) return 'dash.greetingNoon';
  if (hour >= 15 && hour < 18) return 'dash.greetingAfternoon';
  if (hour >= 18 && hour < 21) return 'dash.greetingEvening';
  return 'dash.greetingNight';
}

export function formatShortDate(isoDate: string | null | undefined, lang: Language): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(parsed.getTime())) return '';

  const formatted = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);

  return formatted;
}
