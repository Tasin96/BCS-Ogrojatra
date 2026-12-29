import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, ExternalLink, Search, XCircle } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { BCS_BATCHES } from '../../data/previousYearsSeed';
import { formatNumber, formatShortDate } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge, SampleDataBadge } from '../ui/Badge';

const OPTION_LABELS_BN = ['ক', 'খ', 'গ', 'ঘ'] as const;
const OPTION_LABELS_EN = ['A', 'B', 'C', 'D'] as const;

export function QuestionBankSection() {
  const { lang } = useLanguage();
  const { subjects, questions, bookmarkedQuestionIds, toggleQuestionBookmark } = usePlatformData();
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'previous_year' | 'practice' | 'current_affairs'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const prelimSubjects = useMemo(
    () => subjects.filter((s) => s.stageId === 'preliminary'),
    [subjects],
  );
  const bookmarkedSet = useMemo(() => new Set(bookmarkedQuestionIds), [bookmarkedQuestionIds]);
  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of prelimSubjects) map.set(s.id, s);
    return map;
  }, [prelimSubjects]);
  const batchMap = useMemo(
    () => new Map(BCS_BATCHES.map((b) => [b.id, b])),
    [],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const typeRank = { previous_year: 0, current_affairs: 1, practice: 2 } as const;
    return questions
      .filter((item) => {
        if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
        if (typeFilter !== 'all' && item.questionType !== typeFilter) return false;
        if (onlyBookmarked && !bookmarkedSet.has(item.id)) return false;
        if (
          q &&
          !item.promptBn.toLowerCase().includes(q) &&
          !item.promptEn.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => typeRank[a.questionType] - typeRank[b.questionType]);
  }, [questions, subjectFilter, typeFilter, onlyBookmarked, bookmarkedSet, search]);

  return (
    <div className="space-y-4">
      <GlassCard padding="sm" className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="qbank-search"
            name="qbankSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'প্রশ্ন খুঁজুন...' : 'Search questions...'}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-9 w-full rounded-full border border-line pl-9 pr-3.5 text-sm text-ink"
          />
        </div>

        <select
          id="qbank-subject-filter"
          name="qbankSubject"
          aria-label={lang === 'bn' ? 'বিষয়' : 'Subject'}
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          style={{ backgroundColor: 'var(--glass-input-bg)' }}
          className="min-h-9 rounded-full border border-line px-3 text-xs font-medium text-ink"
        >
          <option value="all">{lang === 'bn' ? 'সকল বিষয়' : 'All subjects'}</option>
          {prelimSubjects.map((s) => (
            <option key={s.id} value={s.id}>
              {lang === 'bn' ? s.nameBn : s.nameEn}
            </option>
          ))}
        </select>

        <select
          id="qbank-type-filter"
          name="qbankType"
          aria-label={lang === 'bn' ? 'ধরন' : 'Type'}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
          style={{ backgroundColor: 'var(--glass-input-bg)' }}
          className="min-h-9 rounded-full border border-line px-3 text-xs font-medium text-ink"
        >
          <option value="all">{lang === 'bn' ? 'সব ধরন' : 'All types'}</option>
          <option value="previous_year">{lang === 'bn' ? 'বিগত বছরের প্রশ্ন' : 'Previous years'}</option>
          <option value="practice">{lang === 'bn' ? 'অনুশীলন MCQ' : 'Practice MCQ'}</option>
          <option value="current_affairs">{lang === 'bn' ? 'সাম্প্রতিক' : 'Current Affairs'}</option>
        </select>

        <GlassButton
          variant={onlyBookmarked ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          leftIcon={<Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          {lang === 'bn' ? 'সংরক্ষিত' : 'Saved'} ({formatNumber(bookmarkedQuestionIds.length, lang)})
        </GlassButton>
      </GlassCard>

      <p className="text-xs text-ink-muted">
        {formatNumber(filtered.length, lang)}{' '}
        {lang === 'bn' ? 'টি প্রশ্ন দেখানো হচ্ছে (পড়ার সুবিধায় ৯৫% সলিড সারফেস ব্যবহৃত)।' : 'questions shown (rendered on 95% opaque no-blur reading surfaces).'}
      </p>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title={lang === 'bn' ? 'কোনো প্রশ্ন পাওয়া যায়নি' : 'No matching questions found'}
            description={
              lang === 'bn'
                ? 'ফিল্টার পরিবর্তন করে অথবা সব প্রশ্ন দেখুন।'
                : 'Try adjusting your filters or clearing the search query.'
            }
            actionLabel={lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Clear filters'}
            onAction={() => {
              setSubjectFilter('all');
              setTypeFilter('all');
              setOnlyBookmarked(false);
              setSearch('');
            }}
          />
        ) : null}
        {filtered.map((q, index) => {
          const subj = subjectMap.get(q.subjectId);
          const picked = selectedAnswers[q.id];
          const answered = picked !== undefined;
          const isBookmarked = bookmarkedSet.has(q.id);
          const labels = lang === 'bn' ? OPTION_LABELS_BN : OPTION_LABELS_EN;

          return (
            <GlassCard key={q.id} variant="reading" className="space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="accent">#{formatNumber(index + 1, lang)}</Badge>
                  {subj ? <Badge variant="soft">{lang === 'bn' ? subj.nameBn : subj.nameEn}</Badge> : null}
                  {q.examYearLabel ? (
                    <Badge variant="neutral">
                      {(() => {
                        const batch = batchMap.get(q.examYearLabel);
                        return batch
                          ? lang === 'bn'
                            ? batch.labelBn
                            : batch.labelEn
                          : q.examYearLabel;
                      })()}
                    </Badge>
                  ) : null}
                  {q.isSample ? <SampleDataBadge label={lang === 'bn' ? 'নমুনা প্রশ্ন' : 'Sample'} /> : null}
                </div>
                <button
                  type="button"
                  aria-label={lang === 'bn' ? 'প্রশ্ন সংরক্ষণ করুন' : 'Bookmark question'}
                  onClick={() => toggleQuestionBookmark(q.id)}
                  className={cn(
                    'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors',
                    isBookmarked
                      ? 'border-[#A65F70] bg-[#A65F70] text-white'
                      : 'border-line text-ink-muted hover:text-heading',
                  )}
                >
                  <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-current')} aria-hidden="true" />
                </button>
              </div>

              <h3 className="text-base font-bold leading-relaxed text-ink">
                {lang === 'bn' ? q.promptBn : q.promptEn}
              </h3>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctOptionIndex;
                  const isPicked = picked === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors',
                        !answered && 'border-line-subtle bg-surface-elevated hover:border-brand-secondary',
                        answered && isCorrect && 'border-success bg-success-bg font-semibold text-success',
                        answered && isPicked && !isCorrect && 'border-danger bg-danger-bg font-semibold text-danger',
                        answered && !isCorrect && !isPicked && 'border-line-subtle opacity-65',
                      )}
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 text-xs font-bold">
                        {labels[optIdx]}
                      </span>
                      <span className="flex-1">{lang === 'bn' ? opt.bn : opt.en}</span>
                      {answered && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                      {answered && isPicked && !isCorrect ? <XCircle className="h-4 w-4 shrink-0" /> : null}
                    </button>
                  );
                })}
              </div>

              {answered ? (
                <div className="rounded-xl border border-line bg-brand-accent-soft/50 px-3.5 py-2.5 text-sm text-ink">
                  <strong className="text-heading">
                    {lang === 'bn' ? 'ব্যাখ্যা:' : 'Explanation:'}
                  </strong>{' '}
                  {lang === 'bn' ? q.explanationBn : q.explanationEn}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-2.5 text-[11px] text-ink-muted">
                <span>
                  {lang === 'bn' ? 'সূত্র' : 'Source'}:{' '}
                  {q.sourceUrl ? (
                    <a
                      href={q.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-brand-secondary-text hover:underline"
                    >
                      {q.sourceLabel}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    q.sourceLabel
                  )}
                </span>
                <span>
                  {lang === 'bn' ? 'হালনাগাদ' : 'Updated'}: {formatShortDate(q.updatedAt, lang)}
                </span>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
