import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  History,
  Info,
  Search,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { BCS_BATCHES } from '../../data/previousYearsSeed';
import { formatNumber, formatShortDate } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Tabs } from '../ui/Tabs';

const OPTION_BN = ['ক', 'খ', 'গ', 'ঘ'] as const;
const OPTION_EN = ['A', 'B', 'C', 'D'] as const;

export function PreviousYearsSection() {
  const { lang } = useLanguage();
  const { subjects, questions, bookmarkedQuestionIds, toggleQuestionBookmark } = usePlatformData();

  const [batchFilter, setBatchFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [viewMode, setViewMode] = useState<'study' | 'quiz'>('study');
  const [search, setSearch] = useState('');
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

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

  const pyqList = useMemo(
    () => questions.filter((q) => q.questionType === 'previous_year'),
    [questions],
  );

  const countByBatch = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of pyqList) {
      map.set(q.examYearLabel, (map.get(q.examYearLabel) ?? 0) + 1);
    }
    return map;
  }, [pyqList]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return pyqList.filter((item) => {
      if (batchFilter !== 'all' && item.examYearLabel !== batchFilter) return false;
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (onlyBookmarked && !bookmarkedSet.has(item.id)) return false;
      if (
        needle &&
        !item.promptBn.toLowerCase().includes(needle) &&
        !item.promptEn.toLowerCase().includes(needle) &&
        !item.explanationBn.toLowerCase().includes(needle) &&
        !item.explanationEn.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [pyqList, batchFilter, subjectFilter, onlyBookmarked, bookmarkedSet, search]);

  const activeBatchMeta = BCS_BATCHES.find((b) => b.id === batchFilter);

  return (
    <div className="space-y-4">
      {/* Transparency banner + mode switch */}
      <GlassCard variant="tinted" className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#DDAEAD]">
              <History className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-bold text-white">
                {lang === 'bn' ? 'বিগত বছরের বিসিএস প্রশ্ন ও উত্তর' : 'Previous Years’ BCS Q&A'}
              </h2>
            </div>
            <p className="max-w-2xl text-xs leading-relaxed text-[#F7EEE5]/90">
              {lang === 'bn'
                ? '২৫তম থেকে ৪৬তম বিসিএস (২১টি ব্যাচ) প্রিলিমিনারির যাচাইকৃত প্রশ্ন ও ব্যাখ্যা। বিপিএসসি চূড়ান্ত MCQ উত্তরপত্র প্রকাশ করে না — বিতর্কিত প্রশ্ন বাদ দেওয়া হয়েছে এবং প্রতিটি উত্তর একাধিক উৎস থেকে যাচাইকৃত।'
                : 'Multi-source verified Q&As across 21 BCS Preliminary batches (25th–46th BCS, including 26th, 32nd & 39th Special). Contested items are excluded.'}
            </p>
          </div>
          <Link to="/admin">
            <GlassButton
              variant="accent"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
            >
              {lang === 'bn' ? 'CSV ইম্পোর্ট' : 'Import CSV'}
            </GlassButton>
          </Link>
        </div>

        {/* Batch filter pills */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setBatchFilter('all')}
            className={cn(
              'shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              batchFilter === 'all'
                ? 'bg-[#DDAEAD] text-[#2B1D21]'
                : 'border border-white/25 bg-white/10 text-white hover:bg-white/20',
            )}
          >
            {lang === 'bn' ? 'সব ব্যাচ' : 'All'} ({formatNumber(pyqList.length, lang)})
          </button>
          {BCS_BATCHES.map((batch) => {
            const count = countByBatch.get(batch.id) ?? 0;
            const active = batchFilter === batch.id;
            return (
              <button
                key={batch.id}
                type="button"
                onClick={() => setBatchFilter(batch.id)}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-[#DDAEAD] text-[#2B1D21]'
                    : 'border border-white/25 bg-white/10 text-white hover:bg-white/20',
                )}
              >
                {lang === 'bn' ? batch.labelBn : batch.labelEn} ({formatNumber(count, lang)}/{formatNumber(batch.expectedTotal, lang)})
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Controls: Study vs Self-Test + Filters */}
      <GlassCard padding="sm" className="flex flex-wrap items-center gap-2.5">
        <Tabs
          ariaLabel={lang === 'bn' ? 'পড়ার ধরন' : 'View mode'}
          value={viewMode}
          onChange={(mode) => {
            setViewMode(mode);
            if (mode === 'quiz') {
              setRevealedIds(new Set());
              setPickedMap({});
            }
          }}
          items={[
            { id: 'study', label: lang === 'bn' ? 'উত্তরসহ পড়ুন' : 'Study Mode' },
            { id: 'quiz', label: lang === 'bn' ? 'নিজেকে যাচাই' : 'Self-Test' },
          ]}
        />

        <div className="relative min-w-44 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="pyq-search"
            name="pyqSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'প্রশ্ন বা ব্যাখ্যা খুঁজুন...' : 'Search questions...'}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-9 w-full rounded-full border border-line pl-9 pr-3.5 text-sm text-ink"
          />
        </div>

        <select
          id="pyq-subject"
          name="pyqSubject"
          aria-label={lang === 'bn' ? 'বিষয় নির্বাচন' : 'Filter by subject'}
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

        <GlassButton
          variant={onlyBookmarked ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          leftIcon={<Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          {lang === 'bn' ? 'সংরক্ষিত' : 'Saved'}
        </GlassButton>
      </GlassCard>

      {activeBatchMeta ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line-subtle bg-surface-elevated px-4 py-2.5 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
            <span>
              <strong className="text-heading">
                {lang === 'bn' ? activeBatchMeta.labelBn : activeBatchMeta.labelEn}
              </strong>{' '}
              — {lang === 'bn' ? 'পরীক্ষার তারিখ:' : 'Exam date:'}{' '}
              {lang === 'bn' ? activeBatchMeta.examDateBn : activeBatchMeta.examDateEn} •{' '}
              {lang === 'bn' ? 'সংগৃহীত যাচাইকৃত:' : 'Verified loaded:'}{' '}
              {formatNumber(countByBatch.get(activeBatchMeta.id) ?? 0, lang)} /{' '}
              {formatNumber(activeBatchMeta.expectedTotal, lang)}
            </span>
          </div>
          {(countByBatch.get(activeBatchMeta.id) ?? 0) > 0 ? (
            <Link to={`/test?tab=model&mode=previous_year&batch=${encodeURIComponent(activeBatchMeta.id)}`}>
              <GlassButton variant="primary" size="sm">
                {lang === 'bn' ? 'এই ব্যাচের সময়বদ্ধ টেস্ট' : 'Timed Batch Test'}
              </GlassButton>
            </Link>
          ) : null}
        </div>
      ) : null}

      {/* Question Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<History className="h-5 w-5" aria-hidden="true" />}
            title={
              lang === 'bn'
                ? 'কোনো প্রশ্ন পাওয়া যায়নি'
                : 'No questions found'
            }
            description={
              lang === 'bn'
                ? 'ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন অথবা অ্যাডমিন প্যানেল থেকে নতুন ব্যাচ CSV ইম্পোর্ট করুন।'
                : 'Try adjusting filters, clearing the search query, or importing a new batch via Admin CSV.'
            }
            actionLabel={lang === 'bn' ? 'সব ব্যাচ দেখুন' : 'Show all batches'}
            onAction={() => {
              setBatchFilter('all');
              setSubjectFilter('all');
              setOnlyBookmarked(false);
              setSearch('');
            }}
          />
        ) : (
          filtered.map((q, idx) => {
            const subj = subjectMap.get(q.subjectId);
            const batchMeta = BCS_BATCHES.find((b) => b.id === q.examYearLabel);
            const picked = pickedMap[q.id];
            const showAnswer =
              viewMode === 'study' || picked !== undefined || revealedIds.has(q.id);
            const isBookmarked = bookmarkedSet.has(q.id);
            const labels = lang === 'bn' ? OPTION_BN : OPTION_EN;

            return (
              <GlassCard key={q.id} variant="reading" className="space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="accent">#{formatNumber(idx + 1, lang)}</Badge>
                    {batchMeta ? (
                      <Badge variant="primary">
                        {lang === 'bn' ? batchMeta.labelBn : batchMeta.labelEn}
                      </Badge>
                    ) : q.examYearLabel ? (
                      <Badge variant="neutral">{q.examYearLabel}</Badge>
                    ) : null}
                    {subj ? (
                      <Badge variant="soft">{lang === 'bn' ? subj.nameBn : subj.nameEn}</Badge>
                    ) : null}
                    {q.isSample ? (
                      <SampleDataBadge label={lang === 'bn' ? 'নমুনা টেমপ্লেট' : 'Sample'} />
                    ) : null}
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
                    <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-current')} />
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
                          setPickedMap((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors',
                          !showAnswer && 'border-line-subtle bg-surface-elevated hover:border-brand-secondary',
                          showAnswer && isCorrect && 'border-success bg-success-bg font-semibold text-success',
                          showAnswer && isPicked && !isCorrect && 'border-danger bg-danger-bg font-semibold text-danger',
                          showAnswer && !isCorrect && !isPicked && 'border-line-subtle opacity-65',
                        )}
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 text-xs font-bold">
                          {labels[optIdx]}
                        </span>
                        <span className="flex-1">{lang === 'bn' ? opt.bn : opt.en}</span>
                        {showAnswer && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                        {showAnswer && isPicked && !isCorrect ? <XCircle className="h-4 w-4 shrink-0" /> : null}
                      </button>
                    );
                  })}
                </div>

                {!showAnswer ? (
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() =>
                      setRevealedIds((prev) => {
                        const next = new Set(prev);
                        next.add(q.id);
                        return next;
                      })
                    }
                  >
                    {lang === 'bn' ? 'উত্তর ও ব্যাখ্যা দেখুন' : 'Show Answer & Explanation'}
                  </GlassButton>
                ) : (
                  <div className="rounded-xl border border-line bg-brand-accent-soft/50 px-3.5 py-2.5 text-sm text-ink">
                    <strong className="text-heading">
                      {lang === 'bn' ? 'সঠিক উত্তর ও ব্যাখ্যা:' : 'Answer & Explanation:'}
                    </strong>{' '}
                    {lang === 'bn' ? q.explanationBn : q.explanationEn}
                  </div>
                )}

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
          })
        )}
      </div>
    </div>
  );
}
