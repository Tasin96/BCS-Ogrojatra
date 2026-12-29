import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuestionItem, TestAttempt } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { usePlatformData } from '../../data/platformStore';
import { buildProportionalBlueprint } from '../../lib/examBlueprint';
import { BCS_BATCHES } from '../../data/previousYearsSeed';
import { formatNumber, formatPercent, toBanglaDigits } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

const OPTION_BN = ['ক', 'খ', 'গ', 'ঘ'] as const;
const OPTION_EN = ['A', 'B', 'C', 'D'] as const;

type Phase = 'setup' | 'running' | 'result';

export function ModelTestSection() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const rawMode = searchParams.get('mode');
  const initialMode =
    rawMode === 'blueprint' ||
    rawMode === 'full' ||
    rawMode === 'subject' ||
    rawMode === 'previous_year' ||
    rawMode === 'saved' ||
    rawMode === 'errors'
      ? rawMode
      : 'blueprint';
  const {
    stages,
    subjects,
    questions,
    bookmarkedQuestionIds,
    wrongQuestionIds,
    recordTestAttempt,
    recordWrongQuestions,
  } = usePlatformData();

  const prelimSubjects = useMemo(
    () => subjects.filter((s) => s.stageId === 'preliminary'),
    [subjects],
  );
  const prelimStage = stages.find((s) => s.id === 'preliminary') ?? stages[0]!;
  const negativeMark = prelimStage.negativeMarkPerWrong;

  const [mode, setMode] = useState<'blueprint' | 'full' | 'subject' | 'previous_year' | 'saved' | 'errors'>(initialMode);
  const [questionLimit, setQuestionLimit] = useState<10 | 20 | 50 | 100 | 200 | 0>(20);
  const [resultFilter, setResultFilter] = useState<'all' | 'wrong' | 'skipped'>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(prelimSubjects[0]?.id ?? '');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    () => searchParams.get('batch') || 'all',
  );
  const [phase, setPhase] = useState<Phase>('setup');
  const [activeQuestions, setActiveQuestions] = useState<QuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submittingResult, setSubmittingResult] = useState(false);
  const [lastResult, setLastResult] = useState<TestAttempt | null>(null);

  const answersRef = useRef<Record<string, number>>({});
  const secondsLeftRef = useRef(0);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of prelimSubjects) map.set(s.id, s);
    return map;
  }, [prelimSubjects]);

  const finishTest = useCallback(
    async (elapsedOverride?: number) => {
      if (!user) return;
      const currentAnswers = answersRef.current;
      const breakdownMap = new Map<
        string,
        { subjectId: string; total: number; correct: number; wrong: number; skipped: number; score: number }
      >();
      let correct = 0;
      let wrong = 0;
      let skipped = 0;
      const wrongIds: string[] = [];

      for (const q of activeQuestions) {
        const bucket = breakdownMap.get(q.subjectId) ?? {
          subjectId: q.subjectId,
          total: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          score: 0,
        };
        bucket.total += 1;

        const picked = currentAnswers[q.id];
        if (picked === undefined) {
          skipped += 1;
          bucket.skipped += 1;
        } else if (picked === q.correctOptionIndex) {
          correct += 1;
          bucket.correct += 1;
          bucket.score += 1;
        } else {
          wrong += 1;
          bucket.wrong += 1;
          bucket.score -= negativeMark;
          wrongIds.push(q.id);
        }
        breakdownMap.set(q.subjectId, bucket);
      }

      if (wrongIds.length > 0) {
        recordWrongQuestions(wrongIds);
      }

      const netScore = Number((correct - wrong * negativeMark).toFixed(2));
      const maxScore = activeQuestions.length;
      const durationSeconds = elapsedOverride ?? Math.max(0, totalSeconds - secondsLeftRef.current);
      const subj = mode === 'subject' ? subjectMap.get(selectedSubjectId) : undefined;
      const titleBn =
        mode === 'blueprint'
          ? 'বিসিএস ব্লুপ্রিন্ট মক টেস্ট'
          : mode === 'subject' && subj
            ? `${subj.nameBn} টেস্ট`
            : mode === 'previous_year'
              ? 'বিগত বছরের প্রশ্ন টেস্ট'
              : mode === 'saved'
                ? 'সংরক্ষিত প্রশ্ন টেস্ট'
                : mode === 'errors'
                  ? 'ভুলের খাতা রিভিশন টেস্ট'
                  : 'পূর্ণাঙ্গ মডেল টেস্ট';
      const titleEn =
        mode === 'blueprint'
          ? 'BCS Blueprint Mock Test'
          : mode === 'subject' && subj
            ? `${subj.nameEn} Test`
            : mode === 'previous_year'
              ? 'Previous Years Test'
              : mode === 'saved'
                ? 'Saved Questions Test'
                : mode === 'errors'
                  ? 'Error Log Revision Test'
                  : 'Full Model Test';

      setSubmittingResult(true);
      try {
        const saved = await recordTestAttempt({
          userId: user.id,
          stageId: prelimStage.id,
          subjectId: mode === 'subject' ? selectedSubjectId : null,
          titleBn,
          titleEn,
          totalQuestions: activeQuestions.length,
          correctCount: correct,
          wrongCount: wrong,
          skippedCount: skipped,
          score: netScore,
          maxScore,
          durationSeconds,
          subjectBreakdown: Array.from(breakdownMap.values()).map((b) => ({
            ...b,
            score: Number(b.score.toFixed(2)),
          })),
          isSample: false,
        });
        setLastResult(saved);
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : lang === 'bn'
              ? 'ফলাফল ডাটাবেসে সংরক্ষণ করা যায়নি।'
              : 'Failed to save result to database.',
          'error',
        );
        // Still display scored breakdown locally so the candidate never loses their review
        setLastResult({
          id: 'local-unsaved',
          userId: user.id,
          stageId: prelimStage.id,
          subjectId: mode === 'subject' ? selectedSubjectId : null,
          titleBn,
          titleEn,
          totalQuestions: activeQuestions.length,
          correctCount: correct,
          wrongCount: wrong,
          skippedCount: skipped,
          score: netScore,
          maxScore,
          durationSeconds,
          subjectBreakdown: Array.from(breakdownMap.values()).map((b) => ({
            ...b,
            score: Number(b.score.toFixed(2)),
          })),
          takenAt: new Date().toISOString(),
          isSample: false,
        });
      } finally {
        setSubmittingResult(false);
        setConfirmSubmitOpen(false);
        setPhase('result');
      }
    },
    [activeQuestions, mode, negativeMark, prelimStage.id, recordTestAttempt, recordWrongQuestions, selectedSubjectId, subjectMap, totalSeconds, user, showToast, lang],
  );

  // Countdown timer (uses refs inside finishTest so timeout auto-submit is never stale)
  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      void finishTest(totalSeconds);
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, secondsLeft, totalSeconds, finishTest]);

  const availablePool = useMemo(() => {
    if (mode === 'subject') {
      return questions.filter((q) => q.subjectId === selectedSubjectId);
    }
    if (mode === 'previous_year') {
      return questions.filter(
        (q) =>
          q.questionType === 'previous_year' &&
          (selectedBatchId === 'all' || q.examYearLabel === selectedBatchId),
      );
    }
    if (mode === 'saved') {
      const savedSet = new Set(bookmarkedQuestionIds);
      return questions.filter((q) => savedSet.has(q.id));
    }
    if (mode === 'errors') {
      const wrongSet = new Set(wrongQuestionIds);
      return questions.filter((q) => wrongSet.has(q.id));
    }
    return questions;
  }, [mode, questions, selectedSubjectId, selectedBatchId, bookmarkedQuestionIds, wrongQuestionIds]);

  function startTest() {
    if (availablePool.length === 0) return;

    let chosen: QuestionItem[];
    if (mode === 'blueprint') {
      const target =
        questionLimit === 0 ? (prelimStage.totalQuestions ?? 200) : questionLimit;
      const bp = buildProportionalBlueprint(questions, prelimSubjects, target);
      chosen = bp.selected;
    } else {
      const shuffled = [...availablePool];
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shuffled[i]!;
        shuffled[i] = shuffled[j]!;
        shuffled[j] = tmp;
      }
      chosen =
        questionLimit > 0 && questionLimit < shuffled.length
          ? shuffled.slice(0, questionLimit)
          : shuffled;
    }

    // Proportional duration based on DB stage ratio (e.g. 120 min / 200 MCQ = 36s per MCQ)
    const perQuestionSec =
      prelimStage.durationMinutes && prelimStage.totalQuestions
        ? Math.max(30, Math.round((prelimStage.durationMinutes * 60) / prelimStage.totalQuestions))
        : 36;
    const duration = chosen.length * perQuestionSec;

    setActiveQuestions(chosen);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged(new Set());
    setTotalSeconds(duration);
    setSecondsLeft(duration);
    setLastResult(null);
    setResultFilter('all');
    setPhase('running');
  }

  function formatClock(total: number): string {
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    const ascii = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    return lang === 'bn' ? toBanglaDigits(ascii) : ascii;
  }

  if (phase === 'running') {
    const q = activeQuestions[currentIdx];
    if (!q) return null;
    const labels = lang === 'bn' ? OPTION_BN : OPTION_EN;
    const picked = answers[q.id];
    const isFlagged = flagged.has(q.id);
    const answeredCount = Object.keys(answers).length;
    const lowTime = secondsLeft <= 60;

    return (
      <div className="space-y-4">
        {/* Timer bar */}
        <GlassCard variant="reading" padding="sm" className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Badge variant={lowTime ? 'danger' : 'accent'}>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{formatClock(secondsLeft)}</span>
            </Badge>
            <span className="text-xs font-medium text-ink-muted">
              {formatNumber(answeredCount, lang)}/{formatNumber(activeQuestions.length, lang)}{' '}
              {lang === 'bn' ? 'উত্তর দেওয়া হয়েছে' : 'answered'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="danger">
              −{formatNumber(negativeMark, lang, { minimumFractionDigits: 2 })}
            </Badge>
            <GlassButton variant="primary" size="sm" onClick={() => setConfirmSubmitOpen(true)}>
              {lang === 'bn' ? 'পরীক্ষা শেষ করুন' : 'Submit Test'}
            </GlassButton>
          </div>
        </GlassCard>

        {/* Active question on 95% opaque NO-BLUR reading surface */}
        <GlassCard variant="reading" padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {lang === 'bn' ? 'প্রশ্ন' : 'Q'} {formatNumber(currentIdx + 1, lang)} /{' '}
                {formatNumber(activeQuestions.length, lang)}
              </Badge>
            </div>
            <GlassButton
              variant={isFlagged ? 'accent' : 'secondary'}
              size="sm"
              onClick={() =>
                setFlagged((prev) => {
                  const next = new Set(prev);
                  if (next.has(q.id)) next.delete(q.id);
                  else next.add(q.id);
                  return next;
                })
              }
              leftIcon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {isFlagged
                ? lang === 'bn' ? 'চিহ্নিত' : 'Flagged'
                : lang === 'bn' ? 'চিহ্নিত করুন' : 'Flag'}
            </GlassButton>
          </div>

          <h2 className="text-lg font-bold leading-relaxed text-ink">
            {lang === 'bn' ? q.promptBn : q.promptEn}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = picked === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors sm:text-base',
                    selected
                      ? 'border-[#713B4B] bg-[#DDAEAD]/55 font-semibold text-[#2B1D21]'
                      : 'border-line-subtle bg-surface-elevated text-ink hover:border-brand-secondary',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      selected ? 'bg-[#713B4B] text-white' : 'border border-line text-ink-muted',
                    )}
                  >
                    {labels[idx]}
                  </span>
                  <span>{lang === 'bn' ? opt.bn : opt.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-4">
            <GlassButton
              variant="secondary"
              size="sm"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              {lang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
            </GlassButton>
            {picked !== undefined ? (
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={() =>
                  setAnswers((prev) => {
                    const next = { ...prev };
                    delete next[q.id];
                    return next;
                  })
                }
              >
                {lang === 'bn' ? 'উত্তর বাদ দিন' : 'Clear choice'}
              </GlassButton>
            ) : null}
            <GlassButton
              variant="primary"
              size="sm"
              disabled={currentIdx === activeQuestions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
            >
              {lang === 'bn' ? 'পরবর্তী' : 'Next'}
            </GlassButton>
          </div>
        </GlassCard>

        {/* Question Palette */}
        <GlassCard variant="reading" padding="sm">
          <p className="mb-2 text-xs font-semibold text-ink-muted">
            {lang === 'bn' ? 'প্রশ্ন নেভিগেটর' : 'Question Palette'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {activeQuestions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = answers[item.id] !== undefined;
              const isItemFlagged = flagged.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={cn(
                    'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-transform',
                    isCurrent && 'ring-2 ring-[#713B4B] ring-offset-1',
                    isItemFlagged
                      ? 'bg-warning-bg text-warning border border-warning/40'
                      : isAnswered
                        ? 'bg-[#713B4B] text-white'
                        : 'bg-surface-elevated text-ink-muted border border-line-subtle',
                  )}
                >
                  {formatNumber(idx + 1, lang)}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <Modal
          open={confirmSubmitOpen}
          onClose={() => setConfirmSubmitOpen(false)}
          title={lang === 'bn' ? 'পরীক্ষা জমা দেবেন?' : 'Submit your test?'}
          closeLabel={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
        >
          <div className="space-y-4">
            <p className="text-sm text-ink">
              {lang === 'bn'
                ? `আপনি ${formatNumber(activeQuestions.length, lang)}টির মধ্যে ${formatNumber(answeredCount, lang)}টি প্রশ্নের উত্তর দিয়েছেন এবং ${formatNumber(activeQuestions.length - answeredCount, lang)}টি বাদ দিয়েছেন। ভুল উত্তরের জন্য −${formatNumber(negativeMark, lang, { minimumFractionDigits: 2 })} নম্বর কাটা যাবে।`
                : `You answered ${answeredCount} of ${activeQuestions.length} questions (${activeQuestions.length - answeredCount} skipped). Negative mark: −${negativeMark.toFixed(2)} per wrong answer.`}
            </p>
            <div className="flex justify-end gap-2">
              <GlassButton variant="ghost" size="sm" onClick={() => setConfirmSubmitOpen(false)}>
                {lang === 'bn' ? 'ফিরে যান' : 'Keep Going'}
              </GlassButton>
              <GlassButton
                variant="primary"
                size="sm"
                loading={submittingResult}
                onClick={() => void finishTest()}
              >
                {lang === 'bn' ? 'নিশ্চিত ও জমা দিন' : 'Confirm Submit'}
              </GlassButton>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  if (phase === 'result' && lastResult) {
    const pct = lastResult.maxScore > 0 ? Math.max(0, (lastResult.score / lastResult.maxScore) * 100) : 0;
    const attempted = lastResult.correctCount + lastResult.wrongCount;
    const accuracy = attempted > 0 ? (lastResult.correctCount / attempted) * 100 : 0;
    const weakTopics = (lastResult.subjectBreakdown ?? []).filter((b) => {
      const att = b.correct + b.wrong;
      const acc = att > 0 ? (b.correct / att) * 100 : 0;
      return b.skipped === b.total || acc < 60;
    });
    const labels = lang === 'bn' ? OPTION_BN : OPTION_EN;
    const readiness =
      pct >= 65
        ? {
            label: lang === 'bn' ? 'প্রস্তুতি: নিরাপদ অঞ্চল (৬৫%+)' : 'Readiness: Safe Zone (65%+)',
            cls: 'border-success/40 bg-success-bg/90 text-success',
          }
        : pct >= 50
          ? {
              label:
                lang === 'bn'
                  ? 'প্রস্তুতি: প্রতিযোগিতামূলক — ভুল কমিয়ে ৬৫%+ এ তুলুন'
                  : 'Readiness: Competitive — aim for 65%+',
              cls: 'border-warning/40 bg-warning-bg/90 text-warning',
            }
          : {
              label:
                lang === 'bn'
                  ? 'প্রস্তুতি: আরও অনুশীলন ও রিভিশন প্রয়োজন'
                  : 'Readiness: Focus on revision & error log',
              cls: 'border-danger/40 bg-danger-bg/90 text-danger',
            };
    const filteredReview = activeQuestions
      .map((q, idx) => ({ q, idx, picked: answers[q.id] }))
      .filter(({ q, picked }) => {
        if (resultFilter === 'wrong') return picked !== undefined && picked !== q.correctOptionIndex;
        if (resultFilter === 'skipped') return picked === undefined;
        return true;
      });

    return (
      <div className="space-y-5">
        <GlassCard variant="tinted" padding="lg" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="accent">
                {lang === 'bn' ? 'মডেল টেস্ট ফলাফল' : 'Model Test Result'}
              </Badge>
              <h2 className="mt-2 text-3xl font-bold text-white tabular-nums">
                {formatNumber(lastResult.score, lang, { maximumFractionDigits: 2 }).replace(/-/g, '−')} /{' '}
                {formatNumber(lastResult.maxScore, lang)} ({formatPercent(pct, lang)})
              </h2>
            </div>
            <GlassButton
              variant="accent"
              size="sm"
              onClick={() => setPhase('setup')}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              {lang === 'bn' ? 'আবার পরীক্ষা দিন' : 'New Test'}
            </GlassButton>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[#F7EEE5]/95">
            <span>✓ {lang === 'bn' ? 'সঠিক' : 'Correct'}: {formatNumber(lastResult.correctCount, lang)}</span>
            <span>✕ {lang === 'bn' ? 'ভুল' : 'Wrong'}: {formatNumber(lastResult.wrongCount, lang)} (−{formatNumber(Number((lastResult.wrongCount * negativeMark).toFixed(2)), lang)})</span>
            <span>○ {lang === 'bn' ? 'বাদ' : 'Skipped'}: {formatNumber(lastResult.skippedCount, lang)}</span>
            <span>{lang === 'bn' ? 'নির্ভুলতা' : 'Accuracy'}: {formatPercent(accuracy, lang)}</span>
          </div>
          <div className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold', readiness.cls)}>
            {readiness.label}
          </div>
        </GlassCard>

        {lastResult.wrongCount > 0 ? (
          <GlassCard variant="reading" padding="sm" className="flex flex-wrap items-center justify-between gap-2 border-danger/30">
            <p className="text-xs font-medium text-ink sm:text-sm">
              {lang === 'bn'
                ? `${formatNumber(lastResult.wrongCount, lang)}টি ভুল প্রশ্ন স্বয়ংক্রিয়ভাবে “ভুলের খাতা”-য় যুক্ত হয়েছে।`
                : `${lastResult.wrongCount} wrong question(s) were automatically added to your Error Log.`}
            </p>
            <Link to="/progress#error-log">
              <GlassButton variant="secondary" size="sm">
                {lang === 'bn' ? 'ভুলের খাতা দেখুন' : 'Open Error Log'}
              </GlassButton>
            </Link>
          </GlassCard>
        ) : null}

        {weakTopics.length > 0 ? (
          <GlassCard variant="reading" className="space-y-3 border-warning/40">
            <div className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold">
                {lang === 'bn' ? 'দুর্বল বিষয় শনাক্ত হয়েছে (রিভিশন পরামর্শ)' : 'Weak Topics Detected'}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {weakTopics.map((b) => {
                const subj = subjectMap.get(b.subjectId);
                return (
                  <Link
                    key={b.subjectId}
                    to="/study?tab=syllabus"
                    className="inline-flex items-center gap-1.5 rounded-full border border-warning/35 bg-warning-bg px-3 py-1 text-xs font-semibold text-warning hover:underline"
                  >
                    {subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : b.subjectId} (
                    {formatNumber(b.score, lang).replace(/-/g, '−')}/{formatNumber(b.total, lang)})
                  </Link>
                );
              })}
            </div>
          </GlassCard>
        ) : null}

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'বিস্তারিত উত্তর ও ব্যাখ্যা পর্যালোচনা' : 'Answer Review & Explanations'}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: lang === 'bn' ? 'সব' : 'All', count: activeQuestions.length },
                  { id: 'wrong', label: lang === 'bn' ? 'কেবল ভুল' : 'Wrong Only', count: lastResult.wrongCount },
                  { id: 'skipped', label: lang === 'bn' ? 'বাদ দেওয়া' : 'Skipped', count: lastResult.skippedCount },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={resultFilter === pill.id}
                  onClick={() => setResultFilter(pill.id)}
                  className={cn(
                    'cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all',
                    resultFilter === pill.id ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
                  )}
                >
                  <span className="relative z-10">
                    {pill.label} ({formatNumber(pill.count, lang)})
                  </span>
                </button>
              ))}
            </div>
          </div>
          {filteredReview.length === 0 ? (
            <GlassCard variant="reading" padding="sm">
              <p className="text-sm text-ink-muted">
                {lang === 'bn' ? 'এই ফিল্টারে কোনো প্রশ্ন নেই — দারুণ!' : 'No questions match this filter — nice work!'}
              </p>
            </GlassCard>
          ) : (
            filteredReview.map(({ q, idx, picked }) => {
              const isCorrect = picked === q.correctOptionIndex;
              return (
                <GlassCard key={q.id} variant="reading" padding="sm" className="space-y-2">
                  <div className="flex items-start gap-2">
                    {picked === undefined ? (
                      <Badge variant="neutral">{lang === 'bn' ? 'বাদ' : 'Skipped'}</Badge>
                    ) : isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
                    )}
                    <p className="text-sm font-bold text-ink">
                      {formatNumber(idx + 1, lang)}. {lang === 'bn' ? q.promptBn : q.promptEn}
                    </p>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {lang === 'bn' ? 'সঠিক উত্তর' : 'Correct'}:{' '}
                    <strong className="text-success">
                      {labels[q.correctOptionIndex]}) {lang === 'bn' ? q.options[q.correctOptionIndex].bn : q.options[q.correctOptionIndex].en}
                    </strong>
                    {picked !== undefined && !isCorrect ? (
                      <>
                        {' '}• {lang === 'bn' ? 'আপনার উত্তর' : 'Yours'}:{' '}
                        <strong className="text-danger">{labels[picked]}</strong>
                      </>
                    ) : null}
                  </p>
                  <p className="text-xs text-ink">
                    {lang === 'bn' ? q.explanationBn : q.explanationEn}
                  </p>
                </GlassCard>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <GlassCard className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-heading">
            {lang === 'bn' ? 'সময়বদ্ধ মডেল টেস্ট' : 'Timed Model Test'}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {lang === 'bn'
              ? `ডাটাবেস-নিয়ন্ত্রিত নেগেটিভ মার্কিং: প্রতিটি ভুল উত্তরে −${formatNumber(negativeMark, lang, { minimumFractionDigits: 2 })} নম্বর কাটা যাবে।`
              : `DB-driven negative marking: −${negativeMark.toFixed(2)} deducted per wrong answer.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => setMode('blueprint')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'blueprint' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'বিসিএস ব্লুপ্রিন্ট (আনুপাতিক)' : 'BCS Blueprint (Weighted)'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {lang === 'bn'
              ? '১০ বিষয়ের আসল নম্বর অনুপাতে প্রশ্ন'
              : 'Exact DB subject-mark weighting'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('full')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'full' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'পূর্ণাঙ্গ মিক্সড' : 'Full Mixed'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {formatNumber(questions.length, lang)}{' '}
            {lang === 'bn' ? 'টি সকল প্রশ্ন' : 'total MCQs'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('previous_year')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'previous_year' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'বিগত বছরের প্রশ্ন' : 'Previous Years'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {lang === 'bn' ? '২৫তম–৪৬তম যাচাইকৃত (২১ ব্যাচ)' : 'Verified 25th–46th (21 batches)'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('subject')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'subject' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'বিষয়ভিত্তিক টেস্ট' : 'Subject-Wise'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {lang === 'bn' ? 'নির্দিষ্ট বিষয়ে অনুশীলন' : 'Single subject drill'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('saved')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'saved' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'সংরক্ষিত প্রশ্ন' : 'Saved Questions'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {formatNumber(bookmarkedQuestionIds.length, lang)}{' '}
            {lang === 'bn' ? 'টি বুকমার্ক' : 'bookmarked'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('errors')}
          className={cn(
            'cursor-pointer rounded-2xl border p-4 text-left transition-all',
            mode === 'errors' ? 'glass-chip-accent shadow-sm' : 'glass-compact hover:border-line',
          )}
        >
          <p className="text-sm font-bold">
            {lang === 'bn' ? 'ভুলের খাতা' : 'Error Log'}
          </p>
          <p className="mt-1 text-xs opacity-85">
            {formatNumber(wrongQuestionIds.length, lang)}{' '}
            {lang === 'bn' ? 'টি রিভিশন প্রশ্ন' : 'to review'}
          </p>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold text-ink-muted">
          {lang === 'bn' ? 'প্রশ্ন সংখ্যা:' : 'Questions:'}
        </span>
        {([10, 20, 50, 100, 200, 0] as const).map((cnt) => (
          <button
            key={cnt}
            type="button"
            onClick={() => setQuestionLimit(cnt)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all',
              questionLimit === cnt ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
            )}
          >
            <span className="relative z-10">
              {cnt === 0 ? (lang === 'bn' ? 'সব' : 'All') : formatNumber(cnt, lang)}
            </span>
          </button>
        ))}
      </div>

      {mode === 'subject' ? (
        <div className="max-w-sm space-y-1.5">
          <label htmlFor="model-test-subject" className="text-sm font-medium text-ink">
            {lang === 'bn' ? 'বিষয় নির্বাচন করুন' : 'Select Subject'}
          </label>
          <select
            id="model-test-subject"
            name="modelTestSubject"
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-11 w-full rounded-xl border border-line px-3.5 text-sm text-ink"
          >
            {prelimSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {mode === 'previous_year' ? (
        <div className="max-w-sm space-y-1.5">
          <label htmlFor="model-test-batch" className="text-sm font-medium text-ink">
            {lang === 'bn' ? 'বিসিএস ব্যাচ নির্বাচন করুন' : 'Select BCS Batch'}
          </label>
          <select
            id="model-test-batch"
            name="modelTestBatch"
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-11 w-full rounded-xl border border-line px-3.5 text-sm text-ink"
          >
            <option value="all">
              {lang === 'bn' ? 'সব যাচাইকৃত ব্যাচ (২৫তম–৪৬তম)' : 'All verified batches (25th–46th)'}
            </option>
            {BCS_BATCHES.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {lang === 'bn' ? batch.labelBn : batch.labelEn}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <GlassButton
          variant="primary"
          size="lg"
          disabled={availablePool.length === 0}
          onClick={startTest}
          leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
        >
          {lang === 'bn' ? 'পরীক্ষা শুরু করুন' : 'Start Timed Test'}
        </GlassButton>
        <p className="text-xs text-ink-muted">
          {availablePool.length === 0
            ? mode === 'errors'
              ? lang === 'bn'
                ? 'আপনার ভুলের খাতা এখনো খালি — মডেল টেস্টে ভুল উত্তর দিলে এখানে রিভিশনের জন্য স্বয়ংক্রিয়ভাবে যুক্ত হবে।'
                : 'Your Error Log is empty — wrong answers from model tests are automatically added here for revision.'
              : mode === 'saved'
                ? lang === 'bn'
                  ? 'এখনো কোনো প্রশ্ন সংরক্ষিত নেই — প্রশ্নব্যাংক বা বিগত প্রশ্ন থেকে বুকমার্ক করুন।'
                  : 'No saved questions yet — bookmark questions from the Question Bank or Previous Years.'
                : lang === 'bn'
                  ? 'এই বিষয়ে এখনো কোনো প্রশ্ন নেই — অন্য বিষয় বা পূর্ণাঙ্গ টেস্ট নির্বাচন করুন।'
                  : 'No questions available for this subject yet — choose another subject or full test.'
            : lang === 'bn'
              ? 'পরীক্ষার স্ক্রিন পড়ার সুবিধার্থে ৯৫% সলিড সারফেসে (ব্লারবিহীন) চালু হবে।'
              : 'Exam view uses a 95% opaque no-blur surface for crisp readability.'}
        </p>
      </div>
    </GlassCard>
  );
}
