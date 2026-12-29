import { useEffect, useMemo, useState } from 'react';
import { Bell, ExternalLink, RefreshCw, Search } from 'lucide-react';
import type { NoticeCategory, NoticeItem } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { usePlatformData } from '../data/platformStore';
import { fetchAutoFeed, mapAutoFeedToNotices } from '../lib/autoFeed';
import type { TranslationKey } from '../i18n/translations';
import { formatShortDate } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge, SampleDataBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

const CATEGORY_KEY: Record<NoticeCategory, TranslationKey> = {
  circular: 'notice.circular',
  exam_date: 'notice.exam_date',
  result: 'notice.result',
  announcement: 'notice.announcement',
};

export function NoticesPage() {
  const { lang, t } = useLanguage();
  const { notices } = usePlatformData();
  const [category, setCategory] = useState<'all' | NoticeCategory>('all');
  const [search, setSearch] = useState('');
  const [autoNotices, setAutoNotices] = useState<NoticeItem[]>([]);
  const [autoUpdatedAt, setAutoUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAutoFeed(controller.signal).then((payload) => {
      if (!payload) return;
      setAutoUpdatedAt(payload.generatedAt);
      setAutoNotices(mapAutoFeedToNotices(payload));
    });
    return () => controller.abort();
  }, []);

  const mergedNotices = useMemo(() => {
    const seen = new Set(notices.map((n) => n.id));
    return [...notices, ...autoNotices.filter((n) => !seen.has(n.id))];
  }, [notices, autoNotices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedNotices.filter((n) => {
      if (category !== 'all' && n.category !== category) return false;
      if (q && !n.titleBn.toLowerCase().includes(q) && !n.titleEn.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [mergedNotices, category, search]);

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading sm:text-3xl">
            {lang === 'bn' ? 'পিএসসি নোটিশ ও বিজ্ঞপ্তি বোর্ড' : 'PSC Notices & Circulars'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {lang === 'bn'
              ? 'সকল বিজ্ঞপ্তি, পরীক্ষার তারিখ ও ফলাফল — যাচাইকৃত অফিশিয়াল সূত্রসহ।'
              : 'All circulars, exam schedules, and results with official source links.'}
          </p>
        </div>
        <a
          href="https://www.bpsc.gov.bd"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-btn-primary inline-flex min-h-10 items-center gap-2 px-4 text-sm font-semibold"
        >
          <span className="relative z-10 inline-flex items-center gap-1.5">
            {t('app.openExternal')}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
      </div>

      <GlassCard padding="sm" className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            id="notices-search"
            name="noticesSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'নোটিশ খুঁজুন...' : 'Search notices...'}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-9 w-full rounded-full border border-line pl-9 pr-4 text-sm text-ink"
          />
        </div>
        <select
          id="notices-category"
          name="noticesCategory"
          aria-label={lang === 'bn' ? 'বিভাগ' : 'Category'}
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          style={{ backgroundColor: 'var(--glass-input-bg)' }}
          className="min-h-9 rounded-full border border-line px-3 text-xs font-medium text-ink"
        >
          <option value="all">{lang === 'bn' ? 'সব বিভাগ' : 'All categories'}</option>
          <option value="circular">{t('notice.circular')}</option>
          <option value="exam_date">{t('notice.exam_date')}</option>
          <option value="result">{t('notice.result')}</option>
          <option value="announcement">{t('notice.announcement')}</option>
        </select>
      </GlassCard>

      <GlassCard variant="compact" padding="sm" className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-heading">
            {lang === 'bn' ? 'অফিশিয়াল সরাসরি লিংক:' : 'Official Quick Links:'}
          </span>
          {[
            { label: 'BPSC Portal', url: 'https://www.bpsc.gov.bd' },
            { label: 'Teletalk Apply', url: 'https://bpsc.teletalk.com.bd' },
            { label: 'Bangladesh Portal', url: 'https://bangladesh.gov.bd' },
            { label: 'Laws of Bangladesh', url: 'https://bdlaws.minlaw.gov.bd/' },
          ].map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn-secondary inline-flex min-h-8 items-center gap-1 px-3 text-xs font-semibold"
            >
              {link.label}
              <ExternalLink className="h-3 w-3 text-[#A65F70]" aria-hidden="true" />
            </a>
          ))}
        </div>
        {autoUpdatedAt ? (
          <Badge variant="success">
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            {lang === 'bn'
              ? `ফিড যাচাই: ${formatShortDate(autoUpdatedAt, lang)}`
              : `Feed checked: ${formatShortDate(autoUpdatedAt, lang)}`}
          </Badge>
        ) : null}
      </GlassCard>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-6 w-6" aria-hidden="true" />}
            title={
              lang === 'bn'
                ? 'কোনো বিজ্ঞপ্তি পাওয়া যায়নি'
                : 'No official notices published yet'
            }
            description={
              lang === 'bn'
                ? 'যাচাইকৃত বিজ্ঞপ্তি অ্যাডমিন কর্তৃক প্রকাশিত হলে এখানে দেখা যাবে। সর্বশেষ আপডেটের জন্য উপরের বাটন থেকে বিপিএসসি ওয়েবসাইট দেখুন।'
                : 'Verified circulars published by admins will appear here. Visit the official BPSC website above for live updates.'
            }
          />
        ) : null}
        {filtered.map((notice) => (
          <GlassCard key={notice.id} variant="reading" className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Bell className="h-4 w-4 text-[#A65F70]" aria-hidden="true" />
              <Badge variant="accent">{t(CATEGORY_KEY[notice.category])}</Badge>
              {notice.isSample ? <SampleDataBadge label={t('app.sampleData')} /> : null}
              {notice.publishedAt ? (
                <span className="text-xs text-ink-muted">{formatShortDate(notice.publishedAt, lang)}</span>
              ) : null}
            </div>
            <h2 className="text-base font-bold text-ink">
              {lang === 'bn' ? notice.titleBn : notice.titleEn}
            </h2>
            <p className="text-sm text-ink-muted">
              {lang === 'bn' ? notice.summaryBn : notice.summaryEn}
            </p>
            <div className="flex flex-wrap items-center gap-4 border-t border-line-subtle pt-2.5 text-xs text-ink-muted">
              <a
                href={notice.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-brand-secondary-text hover:underline"
              >
                {t('app.source')}: {notice.sourceLabel}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span>
                {t('app.updated')}: {formatShortDate(notice.updatedAt, lang)}
              </span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
