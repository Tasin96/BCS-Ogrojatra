import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  BookOpenCheck,
  CheckSquare,
  ClipboardCheck,
  Flame,
  History,
  Library,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import type { DailyTask, TaskPriority } from '../types/domain';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { usePlatformData } from '../data/platformStore';
import { createDashboardRepository } from '../data/repositories';
import { formatNumber, formatPercent, getGreetingKey } from '../lib/format';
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
import { NextStudyCard } from '../components/dashboard/NextStudyCard';

export function DashboardPage() {
  const { user, updateProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const platform = usePlatformData();

  const [greetingKey, setGreetingKey] = useState(() => getGreetingKey());
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Refresh greeting automatically whenever the local time bracket changes
  useEffect(() => {
    const syncGreeting = () => {
      const next = getGreetingKey();
      setGreetingKey((prev) => (prev === next ? prev : next));
    };
    const id = window.setInterval(syncGreeting, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const repository = useMemo(() => {
    try {
      return createDashboardRepository();
    } catch {
      return null;
    }
  }, []);

  const userId = user?.id ?? null;

  const loadSnapshot = useCallback(async () => {
    if (!userId || !repository) {
      setLoadingTasks(false);
      return;
    }
    setLoadingTasks(true);
    setLoadError(null);
    try {
      const snap = await repository.getDashboardSnapshot(userId);
      setTasks(snap.tasks);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t('dash.loadErrorDesc'));
    } finally {
      setLoadingTasks(false);
    }
  }, [repository, userId, t]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const stages = platform.stages;
  const subjects = platform.subjects;
  const subjectProgress = platform.derivedSubjectProgress;
  const attempts = platform.attempts;
  const notices = platform.notices;
  const streak = platform.streak;

  const subjectCodeById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.code])),
    [subjects],
  );
  const refSubjectIdByDbId = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subjects) {
      const dbId = platform.dbSubjectIdByCode.get(s.code);
      if (dbId) map.set(dbId, s.id);
    }
    return map;
  }, [subjects, platform.dbSubjectIdByCode]);

  const mappedTasks = useMemo(
    () =>
      tasks.map((task) => ({
        ...task,
        subjectId: task.subjectId ? (refSubjectIdByDbId.get(task.subjectId) ?? task.subjectId) : null,
      })),
    [tasks, refSubjectIdByDbId],
  );

  const metrics = useMemo(() => {
    let completedTopics = 0;
    let totalTopics = 0;
    for (const p of subjectProgress) {
      completedTopics += p.completedTopics;
      totalTopics += p.totalTopics;
    }
    const overallPct = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

    let pctSum = 0;
    let validAttempts = 0;
    for (const attempt of attempts) {
      if (attempt.maxScore > 0) {
        pctSum += (attempt.score / attempt.maxScore) * 100;
        validAttempts += 1;
      }
    }
    const avgScorePct = validAttempts > 0 ? pctSum / validAttempts : 0;

    let tasksDone = 0;
    for (const task of tasks) {
      if (task.isCompleted) tasksDone += 1;
    }

    return {
      completedTopics,
      totalTopics,
      overallPct,
      avgScorePct,
      tasksDone,
      tasksTotal: tasks.length,
    };
  }, [subjectProgress, attempts, tasks]);

  const handleCreateTask = useCallback(
    async (input: { title: string; subjectId: string | null; priority: TaskPriority }) => {
      if (!user || !repository) return;
      try {
        // Resolve client reference ID (e.g. "subj-bangla") to live Postgres UUID
        const code = input.subjectId ? subjectCodeById.get(input.subjectId) : undefined;
        const dbSubjectUuid = code ? (platform.dbSubjectIdByCode.get(code) ?? null) : null;
        const created = await repository.createTask(user.id, {
          ...input,
          subjectId: dbSubjectUuid,
        });
        setTasks((prev) => [created, ...prev]);
        showToast(t('tasks.addedToast'), 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
      }
    },
    [repository, user, subjectCodeById, platform.dbSubjectIdByCode, showToast, t],
  );

  const handleToggleTask = useCallback(
    async (taskId: string, isCompleted: boolean) => {
      if (!user || !repository) return;
      try {
        const updated = await repository.toggleTask(user.id, taskId, isCompleted);
        setTasks((prev) => prev.map((item) => (item.id === taskId ? updated : item)));
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
      }
    },
    [repository, user, showToast, t],
  );

  const handleDeleteTask = useCallback(
    async (taskId: string) => {
      if (!user || !repository) return;
      try {
        await repository.deleteTask(user.id, taskId);
        setTasks((prev) => prev.filter((item) => item.id !== taskId));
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

  const displayName = user?.fullName?.trim() || t('dash.defaultName');

  const quickLinks = [
    { to: '/previous-years', label: lang === 'bn' ? 'বিগত প্রশ্ন ও উত্তর' : 'Previous Q&A', icon: History },
    { to: '/resources', label: lang === 'bn' ? 'রিসোর্স হাব' : 'Resources', icon: Library },
    { to: '/study?tab=syllabus', label: lang === 'bn' ? 'সিলেবাস' : 'Syllabus', icon: BookOpenCheck },
    { to: '/study?tab=questions', label: lang === 'bn' ? 'প্রশ্নব্যাংক' : 'Q-Bank', icon: BookOpen },
    { to: '/test?tab=model', label: lang === 'bn' ? 'মডেল টেস্ট' : 'Model Test', icon: ClipboardCheck },
    { to: '/tools', label: lang === 'bn' ? 'টুলস' : 'Tools', icon: Wrench },
    { to: '/notices', label: lang === 'bn' ? 'নোটিশ' : 'Notices', icon: Bell },
    ...(user?.role === 'admin'
      ? [{ to: '/admin', label: lang === 'bn' ? 'অ্যাডমিন' : 'Admin', icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {t(greetingKey)}, {displayName}
        </h1>
        <p className="text-sm text-ink-muted">{t('dash.subtitle')}</p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {quickLinks.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="glass-btn-secondary inline-flex shrink-0 items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
          >
            <Icon className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </div>

      {loadError ? (
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6 text-danger" aria-hidden="true" />}
          title={t('dash.loadErrorTitle')}
          description={loadError}
          actionLabel={t('app.retry')}
          onAction={() => void loadSnapshot()}
        />
      ) : null}

      <ExamCountdownCard
        targetBcsLabel={user?.targetBcsLabel ?? ''}
        targetExamDate={user?.targetExamDate ?? null}
        onSaveTarget={handleSaveTarget}
        remainingSubtopics={Math.max(0, metrics.totalTopics - metrics.completedTopics)}
        totalQuestions={platform.questions.length}
        dueFlashcards={platform.flashcards.filter((fc) => Date.parse(fc.nextReviewAt) <= Date.now()).length}
      />

      <NextStudyCard />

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
            <strong className="text-ink">{formatNumber(attempts.length, lang)}</strong>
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
            {formatNumber(streak.currentStreak, lang)}{' '}
            <span className="text-sm font-medium text-ink-muted">{t('dash.daysUnit')}</span>
          </p>
          <p className="inline-flex items-center gap-1 text-xs text-ink-muted">
            <Award className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
            {t('dash.bestStreak')}: {formatNumber(streak.longestStreak, lang)}{' '}
            {t('dash.daysUnit')}
          </p>
        </GlassCard>
      </section>

      <ExamStructureCard stages={stages} />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ScoreTrendChart attempts={attempts} />
        </div>
        <div className="lg:col-span-6">
          {loadingTasks ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <DailyTasksCard
              tasks={mappedTasks}
              subjects={subjects}
              onCreateTask={handleCreateTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </section>

      <SubjectProgressList subjects={subjects} progress={subjectProgress} />

      <NoticesPreviewCard notices={notices} />
    </div>
  );
}
