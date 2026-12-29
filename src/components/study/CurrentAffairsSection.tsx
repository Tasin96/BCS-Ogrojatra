import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Newspaper, RefreshCw } from 'lucide-react';
import type { CurrentAffairsItem } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { fetchAutoFeed, mapAutoFeedToCurrentAffairs } from '../../lib/autoFeed';
import { formatShortDate } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { Tabs } from '../ui/Tabs';
import { EmptyState } from '../ui/EmptyState';

export function CurrentAffairsSection() {
  const { lang } = useLanguage();
  const { currentAffairs, questions } = usePlatformData();
  const [period, setPeriod] = useState<'all' | 'daily' | 'monthly'>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [autoItems, setAutoItems] = useState<CurrentAffairsItem[]>([]);
  const [autoUpdatedAt, setAutoUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAutoFeed(controller.signal).then((payload) => {
      if (!payload) return;
      setAutoUpdatedAt(payload.generatedAt);
      setAutoItems(mapAutoFeedToCurrentAffairs(payload));
    });
    return () => controller.abort();
  }, []);

  const mergedItems = useMemo(() => {
    const seen = new Set(currentAffairs.map((item) => item.id));
    const extras = autoItems.filter((item) => !seen.has(item.id));
    return [...currentAffairs, ...extras];
  }, [currentAffairs, autoItems]);

  const filtered = useMemo(
    () =>
      period === 'all'
        ? mergedItems
        : mergedItems.filter((item) => item.periodType === period),
    [mergedItems, period],
  );

  const caQuiz = useMemo(
    () => questions.filter((q) => q.questionType === 'current_affairs'),
    [questions],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Newspaper className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-heading">
            {lang === 'bn' ? 'সাম্প্রতিক বিষয়াবলি (দৈনিক ও মাসিক)' : 'Current Affairs (Daily & Monthly)'}
          </h2>
          {autoUpdatedAt ? (
            <Badge variant="success">
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              {lang === 'bn'
                ? `অটো-আপডেট: ${formatShortDate(autoUpdatedAt, lang)}`
                : `Auto-updated: ${formatShortDate(autoUpdatedAt, lang)}`}
            </Badge>
          ) : null}
        </div>
        <Tabs
          ariaLabel={lang === 'bn' ? 'সময়কাল' : 'Period'}
          value={period}
          onChange={setPeriod}
          items={[
            { id: 'all', label: lang === 'bn' ? 'সব' : 'All' },
            { id: 'daily', label: lang === 'bn' ? 'দৈনিক' : 'Daily' },
            { id: 'monthly', label: lang === 'bn' ? 'মাসিক' : 'Monthly' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <GlassCard variant="reading" className="space-y-4">
          <EmptyState
            icon={<Newspaper className="h-6 w-6" aria-hidden="true" />}
            title={
              lang === 'bn'
                ? 'এখনো কোনো সাম্প্রতিক আপডেট যুক্ত হয়নি'
                : 'No current affairs briefings yet'
            }
            description={
              lang === 'bn'
                ? 'কোনো কাল্পনিক সংবাদ দেখানো হয়নি। যাচাইকৃত সাম্প্রতিক তথ্যের জন্য নিচের অফিশিয়াল পোর্টালগুলো ব্যবহার করুন:'
                : 'No fabricated news is shown. Check these authoritative portals for verified updates:'
            }
          />
          <div className="flex flex-wrap justify-center gap-2 pb-2">
            {[
              { label: 'Bangladesh Portal', url: 'https://bangladesh.gov.bd' },
              { label: 'UN News', url: 'https://news.un.org' },
              { label: 'Bangladesh Bank', url: 'https://www.bb.org.bd' },
              { label: 'Ministry of Finance', url: 'https://mof.gov.bd/' },
            ].map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold"
              >
                {portal.label}
                <ExternalLink className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <GlassCard key={item.id} variant="reading" className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="accent">{item.periodLabel}</Badge>
                  {item.isSample ? (
                    <SampleDataBadge label={lang === 'bn' ? 'নমুনা তথ্য' : 'Sample Data'} />
                  ) : null}
                </div>
                <h3 className="text-base font-bold text-ink">
                  {lang === 'bn' ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {lang === 'bn' ? item.summaryBn : item.summaryEn}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-2.5 text-[11px] text-ink-muted">
                {item.sourceUrl ? (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-secondary-text hover:underline"
                  >
                    {item.sourceLabel}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span>{item.sourceLabel}</span>
                )}
                <span>
                  {lang === 'bn' ? 'হালনাগাদ' : 'Updated'}: {formatShortDate(item.updatedAt, lang)}
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {caQuiz.length > 0 ? (
        <GlassCard variant="reading" className="space-y-3">
          <h3 className="text-base font-bold text-heading">
            {lang === 'bn' ? 'সাম্প্রতিক কুইজ' : 'Current Affairs Quick Quiz'}
          </h3>
          {caQuiz.map((q) => {
            const picked = answers[q.id];
            return (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-semibold text-ink">
                  {lang === 'bn' ? q.promptBn : q.promptEn}
                </p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, idx) => {
                    const correct = idx === q.correctOptionIndex;
                    const chosen = picked === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          picked === undefined
                            ? 'border-line bg-surface hover:bg-brand-accent-soft'
                            : correct
                              ? 'border-success bg-success-bg text-success'
                              : chosen
                                ? 'border-danger bg-danger-bg text-danger'
                                : 'border-line-subtle opacity-60'
                        }`}
                      >
                        {lang === 'bn' ? opt.bn : opt.en}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined ? (
                  <p className="text-xs text-ink-muted">
                    {lang === 'bn' ? q.explanationBn : q.explanationEn}
                  </p>
                ) : null}
              </div>
            );
          })}
        </GlassCard>
      ) : null}
    </div>
  );
}
