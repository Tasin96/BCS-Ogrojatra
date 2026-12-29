import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Award, BookX, CheckCircle2, Trash2, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { usePlatformData } from '../data/platformStore';
import { SAMPLE_LEADERBOARD } from '../data/contentSeed';
import { getSupabaseClient } from '../lib/supabase';
import { SupabasePlatformRepository } from '../data/repositories/supabasePlatformRepository';
import { formatNumber, formatPercent } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { Badge, SampleDataBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ScoreTrendChart } from '../components/dashboard/ScoreTrendChart';

const OPTION_BN = ['ক', 'খ', 'গ', 'ঘ'] as const;
const OPTION_EN = ['A', 'B', 'C', 'D'] as const;

export function ProgressPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const {
    subjects,
    questions,
    wrongQuestionIds,
    markQuestionMastered,
    clearErrorLog,
    derivedSubjectProgress,
    attempts,
  } = usePlatformData();
  const [liveBoard, setLiveBoard] = useState<LeaderboardEntry[] | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user || user.isDemo) {
      setLiveBoard(null);
      setBoardError(null);
      return;
    }
    const client = getSupabaseClient();
    if (!client) return;
    const repo = new SupabasePlatformRepository(client);
    repo
      .fetchLeaderboard(user.id)
      .then((rows) => {
        if (active) {
          setLiveBoard(rows);
          setBoardError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setBoardError(err instanceof Error ? err.message : 'Failed to load leaderboard.');
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of subjects) map.set(s.id, s);
    return map;
  }, [subjects]);

  const wrongQuestions = useMemo(() => {
    const wrongSet = new Set(wrongQuestionIds);
    return questions.filter((q) => wrongSet.has(q.id));
  }, [questions, wrongQuestionIds]);

  const weakSubjects = useMemo(
    () =>
      derivedSubjectProgress
        .filter((p) => {
          const pct = p.totalTopics > 0 ? (p.completedTopics / p.totalTopics) * 100 : 0;
          return pct < 40 || (p.accuracyPct !== null && p.accuracyPct < 60);
        })
        .slice(0, 5),
    [derivedSubjectProgress],
  );

  const leaderboard = useMemo(() => {
    if (liveBoard && user && !user.isDemo) {
      return liveBoard;
    }

    const valid = attempts.filter((a) => a.maxScore > 0);
    const avgPct =
      valid.length > 0
        ? Number(
            (
              valid.reduce((sum, a) => sum + (a.score / a.maxScore) * 100, 0) / valid.length
            ).toFixed(1),
          )
        : 0;
    const bestPct =
      valid.length > 0
        ? Math.max(...valid.map((a) => Math.round((a.score / a.maxScore) * 100)))
        : 0;

    const baseBoard = user?.isDemo ? SAMPLE_LEADERBOARD : [];
    const combined = [
      ...baseBoard,
      {
        rank: 0,
        displayName: user?.fullName || (lang === 'bn' ? 'আপনি' : 'You'),
        attemptsCount: valid.length,
        avgPct,
        bestPct: Math.max(0, bestPct),
        isCurrentUser: true,
        isSample: valid.some((a) => a.isSample),
      },
    ].sort((a, b) => b.avgPct - a.avgPct);

    return combined.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [liveBoard, attempts, user, lang]);

  const labels = lang === 'bn' ? OPTION_BN : OPTION_EN;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">
          {lang === 'bn' ? 'অগ্রগতি, বিশ্লেষণ ও লিডারবোর্ড' : 'Progress, Analytics & Leaderboard'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {lang === 'bn'
            ? 'সিলেবাস সম্পন্নতার হার, দুর্বল বিষয় শনাক্তকরণ ও সাম্প্রতিক টেস্ট পারফরম্যান্স।'
            : 'Syllabus completion, weak-topic detection, and longitudinal test analytics.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ScoreTrendChart attempts={attempts} />
        </div>

        <GlassCard className="space-y-3 lg:col-span-5">
          <div className="flex items-center gap-2 text-heading">
            <AlertTriangle className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold">
              {lang === 'bn' ? 'ফোকাস প্রয়োজন (দুর্বল বিষয়)' : 'Focus Needed (Weak Areas)'}
            </h2>
          </div>
          {weakSubjects.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {lang === 'bn' ? 'সব বিষয়ে দারুণ অগ্রগতি বজায় আছে!' : 'All subjects are tracking strongly!'}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {weakSubjects.map((p) => {
                const subj = subjectMap.get(p.subjectId);
                const pct = p.totalTopics > 0 ? Math.round((p.completedTopics / p.totalTopics) * 100) : 0;
                return (
                  <li key={p.subjectId} className="glass-compact space-y-1.5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to="/study?tab=syllabus"
                        className="text-sm font-bold text-ink hover:text-heading hover:underline"
                      >
                        {subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : p.subjectId}
                      </Link>
                      <Badge variant="warning">{formatPercent(pct, lang)}</Badge>
                    </div>
                    <ProgressBar
                      value={pct}
                      label={subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : p.subjectId}
                      size="sm"
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </GlassCard>
      </div>

      {/* Auto Error Log (ভুলের খাতা) */}
      <section id="error-log" className="scroll-mt-20">
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookX className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn' ? 'ভুলের খাতা (Error Log)' : 'Error Log'}
              </h2>
              <Badge variant={wrongQuestions.length > 0 ? 'danger' : 'accent'}>
                {formatNumber(wrongQuestions.length, lang)}
              </Badge>
            </div>
            {wrongQuestions.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link to="/test?tab=model">
                  <GlassButton variant="primary" size="sm">
                    {lang === 'bn' ? 'ভুলের খাতা টেস্ট দিন' : 'Practice Error Log'}
                  </GlassButton>
                </Link>
                <GlassButton
                  variant="secondary"
                  size="sm"
                  onClick={clearErrorLog}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {lang === 'bn' ? 'সব মুছুন' : 'Clear All'}
                </GlassButton>
              </div>
            ) : null}
          </div>

          {wrongQuestions.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {lang === 'bn'
                ? 'এখনো কোনো ভুল প্রশ্ন জমা হয়নি। মডেল টেস্টে কোনো উত্তর ভুল হলে তা স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।'
                : 'No missed questions yet. Any wrong answer in Model Tests will be logged here automatically for revision.'}
            </p>
          ) : (
            <div className="space-y-3">
              {wrongQuestions.map((q) => {
                const subj = subjectMap.get(q.subjectId);
                return (
                  <GlassCard key={q.id} variant="reading" padding="sm" className="space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {subj ? (
                          <Badge variant="soft">{lang === 'bn' ? subj.nameBn : subj.nameEn}</Badge>
                        ) : null}
                        {q.examYearLabel ? <Badge variant="neutral">{q.examYearLabel}</Badge> : null}
                      </div>
                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => markQuestionMastered(q.id)}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {lang === 'bn' ? 'মাস্টার্ড' : 'Mastered'}
                      </GlassButton>
                    </div>
                    <p className="text-sm font-bold text-ink">
                      {lang === 'bn' ? q.promptBn : q.promptEn}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {lang === 'bn' ? 'সঠিক উত্তর:' : 'Correct answer:'}{' '}
                      <strong className="text-success">
                        {labels[q.correctOptionIndex]}) {lang === 'bn' ? q.options[q.correctOptionIndex].bn : q.options[q.correctOptionIndex].en}
                      </strong>
                    </p>
                    {q.explanationBn || q.explanationEn ? (
                      <p className="rounded-xl border border-line-subtle bg-brand-accent-soft/45 px-3 py-2 text-xs text-ink">
                        {lang === 'bn' ? q.explanationBn : q.explanationEn}
                      </p>
                    ) : null}
                  </GlassCard>
                );
              })}
            </div>
          )}
        </GlassCard>
      </section>

      {/* Leaderboard */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'মডেল টেস্ট লিডারবোর্ড' : 'Model Test Leaderboard'}
            </h2>
          </div>
          {leaderboard.some((r) => r.isSample) ? (
            <SampleDataBadge label={lang === 'bn' ? 'নমুনা লিডারবোর্ড' : 'Sample Leaderboard'} />
          ) : null}
        </div>
        {boardError ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {boardError}
          </p>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line-subtle text-xs text-ink-muted">
                <th className="py-2 pr-3">{lang === 'bn' ? 'ক্রম' : 'Rank'}</th>
                <th className="py-2 pr-3">{lang === 'bn' ? 'প্রার্থী' : 'Candidate'}</th>
                <th className="py-2 pr-3">{lang === 'bn' ? 'টেস্ট' : 'Tests'}</th>
                <th className="py-2 pr-3">{lang === 'bn' ? 'গড় %' : 'Avg %'}</th>
                <th className="py-2">{lang === 'bn' ? 'সর্বোচ্চ %' : 'Best %'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle/60">
              {leaderboard.map((row) => (
                <tr
                  key={`${row.rank}-${row.displayName}`}
                  className={row.isCurrentUser ? 'bg-brand-accent-soft/50 font-semibold' : ''}
                >
                  <td className="py-2.5 pr-3">
                    <span className="inline-flex items-center gap-1">
                      {row.rank === 1 ? <Award className="h-4 w-4 text-[#A65F70]" /> : null}
                      #{formatNumber(row.rank, lang)}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    {row.displayName}{' '}
                    {row.isCurrentUser ? (
                      <Badge variant="accent">{lang === 'bn' ? 'আপনি' : 'You'}</Badge>
                    ) : null}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums">{formatNumber(row.attemptsCount, lang)}</td>
                  <td className="py-2.5 pr-3 tabular-nums">{formatPercent(row.avgPct, lang)}</td>
                  <td className="py-2.5 tabular-nums">{formatPercent(row.bestPct, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
