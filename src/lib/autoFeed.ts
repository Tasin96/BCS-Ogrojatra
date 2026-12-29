import { z } from 'zod';
import type { CurrentAffairsItem, NoticeItem } from '../types/domain';
import { isSafeHttpUrl } from './url';

const autoFeedItemSchema = z.object({
  id: z.string().min(4).max(120),
  title: z.string().min(4).max(240),
  summary: z.string().max(400),
  category: z.enum(['bangladesh', 'international', 'economy', 'science_tech', 'sports']),
  lang: z.enum(['bn', 'en']).default('en'),
  sourceId: z.string().min(1).max(60),
  sourceLabel: z.string().min(1).max(100),
  sourceUrl: z.string().refine((v) => isSafeHttpUrl(v), 'sourceUrl must be http(s)'),
  publishedAt: z.string().min(10).max(40),
});

const autoNoticeItemSchema = z.object({
  id: z.string().min(4).max(120),
  titleBn: z.string().min(2).max(240),
  titleEn: z.string().min(2).max(240),
  summaryBn: z.string().max(400).default(''),
  summaryEn: z.string().max(400).default(''),
  category: z.enum(['circular', 'exam_date', 'result', 'announcement']),
  sourceLabel: z.string().min(1).max(120),
  sourceUrl: z.string().refine((v) => isSafeHttpUrl(v), 'sourceUrl must be http(s)'),
  publishedAt: z.string().nullable().default(null),
});

export const autoFeedPayloadSchema = z.object({
  version: z.literal(1),
  generatedAt: z.string().min(10).max(40),
  sources: z.array(z.string()).default([]),
  notices: z.array(autoNoticeItemSchema).default([]),
  currentAffairs: z.array(autoFeedItemSchema).default([]),
});

export type AutoFeedPayload = z.infer<typeof autoFeedPayloadSchema>;

/**
 * Safely fetches and Zod-validates `/data/auto-feed.json` (same-origin, offline-cached via SW).
 * Returns `null` when offline or invalid so the UI degrades cleanly without crashing.
 */
export async function fetchAutoFeed(signal?: AbortSignal): Promise<AutoFeedPayload | null> {
  try {
    const res = await fetch('/data/auto-feed.json', {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = autoFeedPayloadSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function mapAutoFeedToCurrentAffairs(payload: AutoFeedPayload): CurrentAffairsItem[] {
  return payload.currentAffairs.map((item) => ({
    id: item.id,
    periodType: 'daily',
    periodLabel: item.category === 'bangladesh' ? 'দৈনিক বাংলাদেশ' : 'দৈনিক আন্তর্জাতিক',
    category: item.category,
    publishedAt: item.publishedAt.slice(0, 10),
    titleBn: item.title,
    titleEn: item.title,
    summaryBn: item.summary,
    summaryEn: item.summary,
    sourceLabel: item.sourceLabel,
    sourceUrl: item.sourceUrl,
    isSample: false,
    updatedAt: item.publishedAt,
  }));
}

export function mapAutoFeedToNotices(payload: AutoFeedPayload): NoticeItem[] {
  return payload.notices.map((n) => ({
    id: n.id,
    titleBn: n.titleBn,
    titleEn: n.titleEn,
    summaryBn: n.summaryBn,
    summaryEn: n.summaryEn,
    category: n.category,
    sourceLabel: n.sourceLabel,
    sourceUrl: n.sourceUrl,
    publishedAt: n.publishedAt,
    isSample: false,
    updatedAt: n.publishedAt ?? payload.generatedAt,
  }));
}
