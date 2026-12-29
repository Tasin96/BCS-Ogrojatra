import { Bell, ExternalLink } from 'lucide-react';
import type { NoticeCategory, NoticeItem } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/translations';
import { formatShortDate } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

const CATEGORY_KEY: Record<NoticeCategory, TranslationKey> = {
  circular: 'notice.circular',
  exam_date: 'notice.exam_date',
  result: 'notice.result',
  announcement: 'notice.announcement',
};

export function NoticesPreviewCard({ notices }: { notices: NoticeItem[] }) {
  const { lang, t } = useLanguage();

  return (
    <GlassCard>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-brand-accent-soft text-brand-secondary dark:border-white/15">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-heading">{t('dash.noticesTitle')}</h2>
            <p className="text-xs text-ink-muted">{t('dash.noticesSubtitle')}</p>
          </div>
        </div>
        <a
          href="https://www.bpsc.gov.bd"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
        >
          {t('app.openExternal')}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {notices.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" aria-hidden="true" />}
          title={
            lang === 'bn'
              ? 'এখনো কোনো বিজ্ঞপ্তি প্রকাশিত হয়নি'
              : 'No official circulars published yet'
          }
          description={
            lang === 'bn'
              ? 'সর্বশেষ সরকারি বিসিএস বিজ্ঞপ্তি, তারিখ ও ফলাফল দেখতে সরাসরি বিপিএসসি ওয়েবসাইট দেখুন।'
              : 'Check the official BPSC portal directly for live circulars, schedules, and results.'
          }
        />
      ) : (
        <div className="divide-y divide-line-subtle">
          {notices.map((notice) => (
            <article key={notice.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="accent">{t(CATEGORY_KEY[notice.category])}</Badge>
                {notice.isSample ? <SampleDataBadge label={t('app.sampleData')} /> : null}
                {notice.publishedAt ? (
                  <span className="text-xs text-ink-muted">
                    {formatShortDate(notice.publishedAt, lang)}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">
                {lang === 'bn' ? notice.titleBn : notice.titleEn}
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                {lang === 'bn' ? notice.summaryBn : notice.summaryEn}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
                <a
                  href={notice.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-brand-secondary-text hover:underline"
                >
                  {t('app.source')}: {notice.sourceLabel}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <span>
                  {t('app.updated')}: {formatShortDate(notice.updatedAt, lang)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
