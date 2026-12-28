import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckSquare,
  Flame,
  FlaskConical,
  Target,
} from 'lucide-react';
import type { DashboardSnapshot, TaskPriority } from '../types/domain';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { createDashboardRepository } from '../data/repositories';
import { formatNumber, formatPercent } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { ExamCountdownCard } from '../components/dashboard/ExamCountdownCard';
import { ExamStructureCard } from '../components/dashboard/ExamStructureCard';
import { SubjectProgressList } from '../components/dashboard/SubjectProgressList';
import { ScoreTrendChart } from '../components/dashboard/ScoreTrendChart';
import { DailyTasksCard } from '../components/dashboard/DailyTasksCard';
import { NoticesPreviewCard } from '../components/dashboard/NoticesPreviewCard';

function getGreetingKey(): 'dash.greetingMorning' | 'dash.greetingAfternoon' | 'dash.greetingEvening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'dash.greetingMorning';
  if (hour < 17) return 'dash.greetingAfternoon';
  return 'dash.greetingEvening';
}

export function DashboardPage() {
  const { user, updateProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const repository = useMemo(
    () => createDashboardRepository(Boolean(user?.isDemo)),
    [user?.isDemo],
  );

  const loadSnapshot = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await repository.getDashboardSnapshot(user.id);
      setSnapshot(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('dash.loadErrorDesc'));
    } finally {
      setLoading(false);
    }
  }, [repository, user, t]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const metrics = useMemo(() => {
    if (!snapshot) {
      return {
        completedTopics: 0,
        totalTopics: 0,
        overallPct: 0,
        avgScorePct: 0,
        tasksDone: 0,
        tasksTotal: 0,
      };
    }

    let completedTopics = 0;
    let totalTopics = 0;
    for (const p of snapshot.progress) {
      completedTopics += p.completedTopics;
      totalTopics += p.totalTopics;
    }
    const overallPct = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

    let pctSum = 0;
    let validAttempts = 0;
    for (const attempt of snapshot.attempts) {
      if (attempt.maxScore > 0) {
        pctSum += (attempt.score / attempt.maxScore) * 100;
        validAttempts += 1;
      }
    }
    const avgScorePct = validAttempts > 0 ? pctSum / validAttempts : 0;

    let tasksDone = 0;
    for (const task of snapshot.tasks) {
      if (task.isCompleted) tasksDone += 1;
    }

    return {
      completedTopics,
      totalTopics,
      overallPct,
      avgScorePct,
      tasksDone,
      tasksTotal: snapshot.tasks.length,
    };
  }, [snapshot]);

  const handleCreateTask = useCallback(
    async (input: { title: string; subjectId: string | null; priority: TaskPriority }) => {
      if (!user) return;
      try {
        const created = await repository.createTask(user.id, input);
        setSnapshot((prev) =>
          prev ? { ...prev, tasks: [created, ...prev.tasks] } : prev,
        );
        showToast(t('tasks.addedToast'), 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
      }
    },
    [repository, user, showToast, t],
  );

  const handleToggleTask = useCallback(
    async (taskId: string, isCompleted: boolean) => {
      if (!user) return;
      try {
        const updated = await repository.toggleTask(user.id, taskId, isCompleted);
        setSnapshot((prev) =>
          prev
            ? {
                ...prev,
                tasks: prev.tasks.map((item) => (item.id === taskId ? updated : item)),
              }
            : prev,
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
      }
    },
    [repository, user, showToast, t],
  );

  const handleDeleteTask = useCallback(
    async (taskId: string) => {
      if (!user) return;
      try {
        await repository.deleteTask(user.id, taskId);
        setSnapshot((prev) =>
          prev
            ? { ...prev, tasks: prev.tasks.filter((item) => item.id !== taskId) }
            : prev,
        );
        showToast(t('tasks.deletedToast'), 'info');
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
      }
    },
    [repository, user, showToast, t],
  );

  const handleSaveTarget = useCallback(
    async (targetBcsLabel: string, targetExamDate: string | null) => {
      if (!user) return;
      await updateProfile({
        fullName: user.fullName || t('dash.defaultName'),
        targetBcsLabel,
        targetExamDate,
      });
      showToast(t('profile.savedToast'), 'success');
    },
    [updateProfile, user, showToast, t],
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true" aria-label={t('app.loading')}>
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-44 w-full" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error || !snapshot) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6 text-danger" aria-hidden="true" />}
        title={t('dash.loadErrorTitle')}
        description={error ?? t('dash.loadErrorDesc')}
        actionLabel={t('app.retry')}
        onAction={() => void loadSnapshot()}
      />
    );
  }

  const displayName = user?.fullName?.trim() || t('dash.defaultName');

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Greeting header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {t(getGreetingKey())}, {displayName}
        </h1>
        <p className="text-sm text-ink-muted">{t('dash.subtitle')}</p>
      </div>

      {/* Clear Sample Data notice */}
      {snapshot.usesSampleData ? (
        <div
          role="note"
          className="flex items-start gap-3 rounded-[20px] border border-warning/35 bg-warning-bg px-4 py-3 text-warning shadow-sm"
        >
          <FlaskConical className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold">{t('dash.sampleBannerTitle')}</p>
            <p className="mt-0.5 opacity-95">{t('dash.sampleBannerDesc')}</p>
          </div>
        </div>
      ) : null}

      {/* Editable Exam Countdown */}
      <ExamCountdownCard
        targetBcsLabel={user?.targetBcsLabel ?? ''}
        targetExamDate={user?.targetExamDate ?? null}
        onSaveTarget={handleSaveTarget}
      />

      {/* 4 Glass KPI Stat Cards */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <GlassCard padding="sm" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              {t('dash.statOverallProgress')}
            </span>
            <BookOpenCheck className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-heading tabular-nums">
            {formatPercent(metrics.overallPct, lang)}
          </p>
          <ProgressBar
            value={metrics.overallPct}
            label={t('dash.statOverallProgress')}
            size="sm"
          />
          <p className="text-[11px] text-ink-muted">
            {formatNumber(metrics.completedTopics, lang)}/{formatNumber(metrics.totalTopics, lang)}{' '}
            {t('dash.statTopicsDone')}
          </p>
        </GlassCard>

        <GlassCard padding="sm" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">{t('dash.statAvgScore')}</span>
            <Target className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-heading tabular-nums">
            {formatPercent(metrics.avgScorePct, lang)}
          </p>
          <p className="text-xs text-ink-muted">
            {t('dash.statTestsTaken')}:{' '}
            <strong className="text-ink">{formatNumber(snapshot.attempts.length, lang)}</strong>
          </p>
        </GlassCard>

        <GlassCard padding="sm" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">{t('dash.statTasksToday')}</span>
            <CheckSquare className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-heading tabular-nums">
            {formatNumber(metrics.tasksDone, lang)}/{formatNumber(metrics.tasksTotal, lang)}
          </p>
          <ProgressBar
            value={metrics.tasksTotal > 0 ? (metrics.tasksDone / metrics.tasksTotal) * 100 : 0}
            label={t('dash.statTasksToday')}
            size="sm"
          />
        </GlassCard>

        <GlassCard padding="sm" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">{t('dash.statStreak')}</span>
            <Flame className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-heading tabular-nums">
            {formatNumber(snapshot.streak.currentStreak, lang)}{' '}
            <span className="text-sm font-medium text-ink-muted">{t('dash.daysUnit')}</span>
          </p>
          <p className="inline-flex items-center gap-1 text-xs text-ink-muted">
            <Award className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
            {t('dash.bestStreak')}: {formatNumber(snapshot.streak.longestStreak, lang)}{' '}
            {t('dash.daysUnit')}
          </p>
        </GlassCard>
      </section>

      {/* Dynamic DB-driven Exam Structure (Preliminary 200 / Written 900 / Viva 100) */}
      <ExamStructureCard stages={snapshot.stages} />

      {/* Score Trend + Today's Tasks */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ScoreTrendChart attempts={snapshot.attempts} />
        </div>
        <div className="lg:col-span-6">
          <DailyTasksCard
            tasks={snapshot.tasks}
            subjects={snapshot.subjects}
            onCreateTask={handleCreateTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
          />
        </div>
      </section>

      {/* Subject-wise progress (all 10 Preliminary subjects from DB) */}
      <SubjectProgressList subjects={snapshot.subjects} progress={snapshot.progress} />

      {/* Notices & Official PSC Source Links */}
      <NoticesPreviewCard notices={snapshot.notices} />
    </div>
  );
}
