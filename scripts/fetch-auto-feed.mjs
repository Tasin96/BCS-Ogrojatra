import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const OUT_PATH = path.join(process.cwd(), 'public', 'data', 'auto-feed.json');
const TIMEOUT_MS = 10_000;
const MAX_FEED_BYTES = 2 * 1024 * 1024;
const MAX_ITEM_AGE_MS = 30 * 86_400_000;
const USER_AGENT = 'BCS-Ogrojatra-FeedBot/1.0 (+https://bcs-ogrojatra.vercel.app)';

const RSS_SOURCES = [
  {
    id: 'bbc-bangla',
    label: 'BBC News বাংলা',
    url: 'https://feeds.bbci.co.uk/bengali/rss.xml',
    category: 'bangladesh',
    lang: 'bn',
    limit: 6,
  },
  {
    id: 'daily-star',
    label: 'The Daily Star',
    url: 'https://www.thedailystar.net/news/bangladesh/rss.xml',
    category: 'bangladesh',
    lang: 'en',
    limit: 5,
  },
  {
    id: 'un-news',
    label: 'UN News (Official)',
    url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
    category: 'international',
    lang: 'en',
    limit: 6,
  },
  {
    id: 'bbc-world',
    label: 'BBC World News',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    category: 'international',
    lang: 'en',
    limit: 4,
  },
];

function decodeEntities(raw) {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    });
}

function cleanText(raw, maxLen) {
  const decoded = decodeEntities(String(raw ?? ''));
  const stripped = decoded
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= maxLen) return stripped;
  return `${stripped.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

function isSafeHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match ? match[1] : '';
}

function normalizeDate(raw, fallbackIso = null) {
  const parsed = Date.parse(String(raw ?? '').trim());
  if (!Number.isFinite(parsed)) return fallbackIso ?? new Date().toISOString();
  return new Date(parsed).toISOString();
}

function makeStableId(prefix, url) {
  const hash = crypto.createHash('sha256').update(url).digest('hex').slice(0, 12);
  return `${prefix}-${hash}`;
}

export function parseRssItems(xmlText, source, existingDatesById = new Map()) {
  const items = [];
  const itemMatches = xmlText.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  const seenUrls = new Set();

  for (const block of itemMatches) {
    if (items.length >= source.limit) break;

    const title = cleanText(extractTag(block, 'title'), 200);
    const rawLink = decodeEntities(extractTag(block, 'link')).trim();
    const summary = cleanText(
      extractTag(block, 'description') || extractTag(block, 'content:encoded'),
      260,
    );

    if (!title || title.length < 6 || !isSafeHttpsUrl(rawLink)) continue;
    const cleanUrl = new URL(rawLink).toString();
    if (seenUrls.has(cleanUrl)) continue;
    seenUrls.add(cleanUrl);

    const id = makeStableId(`auto-${source.id}`, cleanUrl);
    const rawDate = extractTag(block, 'pubDate') || extractTag(block, 'dc:date');
    const pubDate = normalizeDate(rawDate, existingDatesById.get(id) ?? null);
    const ageMs = Date.now() - Date.parse(pubDate);
    if (Number.isFinite(ageMs) && ageMs > MAX_ITEM_AGE_MS) continue;

    items.push({
      id,
      title,
      summary: summary || title,
      category: source.category,
      lang: source.lang,
      sourceId: source.id,
      sourceLabel: source.label,
      sourceUrl: cleanUrl,
      publishedAt: pubDate,
    });
  }

  return items;
}

async function fetchSource(source, existingDatesById) {
  const res = await fetch(source.url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.1',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${source.url}`);
  }
  if (res.url && !isSafeHttpsUrl(res.url)) {
    throw new Error(`Unsafe redirect destination from ${source.url}`);
  }
  const declaredLen = Number(res.headers.get('content-length') ?? 0);
  if (declaredLen > MAX_FEED_BYTES) {
    throw new Error(`Feed too large (${declaredLen} bytes) from ${source.url}`);
  }
  const xml = await res.text();
  if (Buffer.byteLength(xml, 'utf8') > MAX_FEED_BYTES) {
    throw new Error(`Feed body exceeded ${MAX_FEED_BYTES} bytes from ${source.url}`);
  }
  return parseRssItems(xml, source, existingDatesById);
}

function readExistingFeed() {
  try {
    const raw = fs.readFileSync(OUT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function signatureOf(items) {
  return items.map((item) => `${item.id}|${item.title}`).sort().join('\n');
}

async function main() {
  const existing = readExistingFeed();
  const existingDatesById = new Map();
  if (existing && Array.isArray(existing.currentAffairs)) {
    for (const item of existing.currentAffairs) {
      if (item?.id && item?.publishedAt) existingDatesById.set(item.id, item.publishedAt);
    }
  }

  const results = await Promise.allSettled(
    RSS_SOURCES.map((src) => fetchSource(src, existingDatesById)),
  );
  const collected = [];
  const activeSources = [];
  const seenGlobal = new Set();

  results.forEach((result, idx) => {
    const src = RSS_SOURCES[idx];
    if (result.status === 'fulfilled' && result.value.length > 0) {
      activeSources.push(src.id);
      for (const item of result.value) {
        if (seenGlobal.has(item.sourceUrl)) continue;
        seenGlobal.add(item.sourceUrl);
        collected.push(item);
      }
      console.log(`[auto-feed] OK ${src.id}: ${result.value.length} items`);
    } else {
      const reason = result.status === 'rejected' ? result.reason?.message : '0 items';
      console.warn(`[auto-feed] SKIP ${src.id}: ${reason}`);
    }
  });

  // Sort newest first
  collected.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  if (collected.length === 0) {
    if (existing && Array.isArray(existing.currentAffairs) && existing.currentAffairs.length > 0) {
      console.warn('[auto-feed] All feeds failed; keeping existing auto-feed.json intact.');
      return;
    }
    throw new Error('All public RSS feeds failed and no fallback auto-feed.json exists.');
  }

  // Avoid noisy timestamp-only commits when headlines haven't changed
  if (
    existing &&
    Array.isArray(existing.currentAffairs) &&
    signatureOf(existing.currentAffairs) === signatureOf(collected)
  ) {
    console.log('[auto-feed] No content changes; skipping write.');
    return;
  }

  const payload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    sources: activeSources,
    notices: Array.isArray(existing?.notices) ? existing.notices : [],
    currentAffairs: collected,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`[auto-feed] Wrote ${collected.length} items across ${activeSources.length} sources to ${OUT_PATH}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error('[auto-feed] Fatal error:', err);
    process.exitCode = 1;
  });
}
