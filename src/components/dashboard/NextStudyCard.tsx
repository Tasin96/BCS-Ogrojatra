import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, BookX, ClipboardCheck, History, Layers } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { formatNumber, formatPercent } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { Badge } from '../ui/Badge';

export function NextStudyCard() {
  const { lang } = useLanguage();
  const { subjects, syllabusNodes, completedSyllabusIds, questions, flashcards, wrongQuestionIds } =
    usePlatformData();

  const { nextSubtopic, nextSubjectName, overallPct } = useMemo(() => {
    const done = new Set(completedSyllabusIds);
    const subjMap = new Map(subjects.map((s) => [s.id, s]));
    const subtopics = syllabusNodes.filter((n) => n.level === 'subtopic');
    const pending = subtopics.find((n) => !done.has(n.id)) ?? null;
    const completed = subtopics.length - subtopics.filter((n) => !done.has(n.id)).length;
    const pct = subtopics.length > 0 ? Math.round((completed / subtopics.length) * 100) : 0;
    const subj = pending ? subjMap.get(pending.subjectId) : undefined;
    return {
      nextSubtopic: pending,
      nextSubjectName: subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : '',
      overallPct: pct,
    };
  }, [subjects, syllabusNodes, completedSyllabusIds, lang]);

  const radius = 30;
  const circ = 2 * Math.PI * radius;
  const pyqCount = useMemo(
    () => questions.filter((q) => q.questionType === 'previous_year').length,
    [questions],
  );
  const dueCardsCount = useMemo(() => {
    const now = Date.now();
    return flashcards.filter((fc) => Date.parse(fc.nextReviewAt) <= now).length;
  }, [flashcards]);

  return (
    <GlassCard className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
            <circle cx="36" cy="36" r={radius} fill="none" stroke="var(--glass-progress-track)" strokeWidth="7" />
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="#A65F70"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - overallPct / 100)}
            />
          </svg>
          <span className="absolute text-sm font-bold text-heading tabular-nums">
            {formatPercent(overallPct, lang)}
          </span>
        </div>

        <div className="min-w-0 space-y-1">
          <Badge variant="accent">
            {lang === 'bn' ? 'পরবর্তী পড়ার ধাপ' : 'Up Next for You'}
          </Badge>
          <h2 className="text-base font-bold leading-snug text-ink">
            {nextSubtopic
              ? lang === 'bn'
                ? nextSubtopic.titleBn
                : nextSubtopic.titleEn
              : lang === 'bn'
                ? 'দারুণ! সকল সিলেবাস টপিক সম্পন্ন'
                : 'Great! All syllabus subtopics completed'}
          </h2>
          {nextSubjectName ? (
            <p className="text-xs text-ink-muted">{nextSubjectName}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/study?tab=syllabus"
          className="glass-btn-primary inline-flex min-h-9 items-center gap-1.5 px-4 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <span className="relative z-10 inline-flex items-center gap-1.5">
            <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === 'bn' ? 'সিলেবাস চালিয়ে যান' : 'Continue Study'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
        <Link
          to="/previous-years"
          className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <History className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
          {formatNumber(pyqCount, lang)} {lang === 'bn' ? 'বিগত প্রশ্ন' : 'PYQs'}
        </Link>
        <Link
          to="/test?tab=model"
          className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <ClipboardCheck className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
          {lang === 'bn' ? 'ডেইলি টেস্ট' : 'Quick Test'}
        </Link>
        <Link
          to="/tools"
          className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <Layers className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
          {dueCardsCount > 0
            ? `${formatNumber(dueCardsCount, lang)} ${lang === 'bn' ? 'রিভিশন বাকি' : 'Due Cards'}`
            : `${formatNumber(flashcards.length, lang)} ${lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Cards'}`}
        </Link>
        {wrongQuestionIds.length > 0 ? (
          <Link
            to="/progress#error-log"
            className="glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 border-danger/35 px-3.5 text-xs font-semibold text-danger transition-all hover:-translate-y-0.5 active:scale-[0.97]"
          >
            <BookX className="h-3.5 w-3.5" aria-hidden="true" />
            {formatNumber(wrongQuestionIds.length, lang)} {lang === 'bn' ? 'ভুলের খাতা' : 'Error Log'}
          </Link>
        ) : null}
      </div>
    </GlassCard>
  );
}
