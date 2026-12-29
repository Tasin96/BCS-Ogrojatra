import { describe, expect, it } from 'vitest';
import rawAutoFeed from '../../public/data/auto-feed.json';
import {
  autoFeedPayloadSchema,
  mapAutoFeedToCurrentAffairs,
  mapAutoFeedToNotices,
} from '../lib/autoFeed';

describe('Zero-admin auto-feed schema and integrity', () => {
  it('validates the live generated public/data/auto-feed.json file', () => {
    const parsed = autoFeedPayloadSchema.safeParse(rawAutoFeed as unknown);

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.currentAffairs.length).toBeGreaterThanOrEqual(1);
    const ids = new Set<string>();
    for (const item of parsed.data.currentAffairs) {
      expect(ids.has(item.id), `Duplicate auto-feed id: ${item.id}`).toBe(false);
      ids.add(item.id);
      expect(item.sourceUrl.startsWith('https://')).toBe(true);
      expect(item.title.length).toBeGreaterThanOrEqual(4);
      expect(item.title).not.toMatch(/<script/i);
      const ageDays = (Date.now() - Date.parse(item.publishedAt)) / 86_400_000;
      expect(ageDays, `Stale auto-feed item: ${item.id} (${item.publishedAt})`).toBeLessThanOrEqual(31);
    }

    const mapped = mapAutoFeedToCurrentAffairs(parsed.data);
    expect(mapped).toHaveLength(parsed.data.currentAffairs.length);
    expect(mapped.every((m) => m.periodType === 'daily' && m.isSample === false)).toBe(true);
  });

  it('rejects insecure javascript: URLs and malformed payloads', () => {
    const bad = {
      version: 1,
      generatedAt: '2026-12-30T00:00:00.000Z',
      sources: ['test'],
      notices: [],
      currentAffairs: [
        {
          id: 'bad-1',
          title: 'Malicious link',
          summary: 'XSS test',
          category: 'bangladesh',
          lang: 'en',
          sourceId: 'test',
          sourceLabel: 'Test',
          sourceUrl: 'javascript:alert(1)',
          publishedAt: '2026-12-30T00:00:00.000Z',
        },
      ],
    };
    expect(autoFeedPayloadSchema.safeParse(bad).success).toBe(false);
  });

  it('maps auto-feed notices cleanly with isSample false', () => {
    const valid = autoFeedPayloadSchema.parse({
      version: 1,
      generatedAt: '2026-12-30T00:00:00.000Z',
      sources: ['bpsc'],
      notices: [
        {
          id: 'notice-auto-1',
          titleBn: 'বিজ্ঞপ্তি পরীক্ষামূলক',
          titleEn: 'Official Notice Sample',
          summaryBn: '',
          summaryEn: '',
          category: 'circular',
          sourceLabel: 'BPSC',
          sourceUrl: 'https://www.bpsc.gov.bd',
          publishedAt: '2026-12-30',
        },
      ],
      currentAffairs: [],
    });
    const notices = mapAutoFeedToNotices(valid);
    expect(notices).toHaveLength(1);
    expect(notices[0]?.isSample).toBe(false);
    expect(notices[0]?.sourceUrl).toBe('https://www.bpsc.gov.bd');
  });
});
