import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Award, Trophy } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { usePlatformData } from '../data/platformStore';
import { SAMPLE_LEADERBOARD } from '../data/contentSeed';
import { formatNumber, formatPercent } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge, SampleDataBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ScoreTrendChart } from '../components/dashboard/ScoreTrendChart';

export function ProgressPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { subjects, derivedSubjectProgress, attempts } = usePlatformData();

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of subjects) map.set(s.id, s);
    return map;
  }, [subjects]);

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
  }, [attempts, user?.fullName, user?.isDemo, lang]);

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

      {/* Leaderboard */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'মডেল টেস্ট লিডারবোর্ড' : 'Model Test Leaderboard'}
            </h2>
          </div>
          <SampleDataBadge label={lang === 'bn' ? 'নমুনা লিডারবোর্ড' : 'Sample Leaderboard'} />
        </div>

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
