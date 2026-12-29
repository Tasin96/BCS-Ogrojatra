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
  FlaskConical,
  History,
  Library,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import type { DailyTask, DashboardSnapshot, TaskPriority } from '../types/domain';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { usePlatformData } from '../data/platformStore';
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
import { NextStudyCard } from '../components/dashboard/NextStudyCard';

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
  const platform = usePlatformData();

  const [remoteSnap, setRemoteSnap] = useState<DashboardSnapshot | null>(null);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isDemo = Boolean(user?.isDemo);
  const repository = useMemo(() => createDashboardRepository(isDemo), [isDemo]);

  const loadSnapshot = useCallback(async () => {
    if (!user) return;
    setLoadingTasks(true);
    setLoadError(null);
    try {
      const snap = await repository.getDashboardSnapshot(user.id);
      setRemoteSnap(snap);
      setTasks(snap.tasks);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t('dash.loadErrorDesc'));
    } finally {
      setLoadingTasks(false);
    }
  }, [repository, user, t]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  // In live Supabase mode use DB rows; in demo mode use live reactive PlatformDataStore
  const stages = isDemo ? platform.stages : (remoteSnap?.stages ?? platform.stages);
  const subjects = isDemo ? platform.subjects : (remoteSnap?.subjects ?? platform.subjects);
  const subjectProgress = isDemo
    ? platform.derivedSubjectProgress
    : (remoteSnap?.progress ?? []);
  const attempts = isDemo ? platform.attempts : (remoteSnap?.attempts ?? []);
  const notices = isDemo ? platform.notices : (remoteSnap?.notices ?? []);
  const streak = remoteSnap?.streak ?? { currentStreak: 0, longestStreak: 0, lastStudyDate: null };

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
      if (!user) return;
      try {
        const created = await repository.createTask(user.id, input);
        setTasks((prev) => [created, ...prev]);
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
        setTasks((prev) => prev.map((item) => (item.id === taskId ? updated : item)));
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

  const usesSampleData =
    isDemo ||
    notices.some((n) => n.isSample) ||
    attempts.some((a) => a.isSample);

  const displayName = user?.fullName?.trim() || t('dash.defaultName');

  const quickLinks = [
    { to: '/previous-years', label: lang === 'bn' ? 'বিগত প্রশ্ন ও উত্তর' : 'Previous Q&A', icon: History },
    { to: '/resources', label: lang === 'bn' ? 'রিসোর্স হাব' : 'Resources', icon: Library },
    { to: '/study?tab=syllabus', label: lang === 'bn' ? 'সিলেবাস' : 'Syllabus', icon: BookOpenCheck },
    { to: '/study?tab=questions', label: lang === 'bn' ? 'প্রশ্নব্যাংক' : 'Q-Bank', icon: BookOpen },
    { to: '/test?tab=model', label: lang === 'bn' ? 'মডেল টেস্ট' : 'Model Test', icon: ClipboardCheck },
    { to: '/tools', label: lang === 'bn' ? 'টুলস' : 'Tools', icon: Wrench },
    { to: '/notices', label: lang === 'bn' ? 'নোটিশ' : 'Notices', icon: Bell },
    ...(isDemo || user?.role === 'admin'
      ? [{ to: '/admin', label: lang === 'bn' ? 'অ্যাডমিন' : 'Admin', icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Greeting header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {t(getGreetingKey())}, {displayName}
        </h1>
        <p className="text-sm text-ink-muted">{t('dash.subtitle')}</p>
      </div>

      {/* Quick Navigation Shortcut Pills */}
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

      {/* Clear Sample Data notice */}
      {usesSampleData ? (
        <div
          role="note"
          className="flex items-start gap-3 rounded-[20px] border border-warning/35 bg-warning-bg px-4 py-3 text-warning shadow-sm"
        >
          <FlaskConical className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold">{t('dash.sampleBannerTitle')}</p>
            <p className="mt-0.5 opacity-95">
              {lang === 'bn'
                ? 'প্রদর্শিত নমুনা প্রশ্ন, স্কোর ও নোটিশ কেবল প্রদর্শনের জন্য। কোনো কাল্পনিক তারিখ বা পাইরেটেড বই ব্যবহৃত হয়নি।'
                : 'Sample questions, scores, and notices are clearly labeled. No invented dates or pirated books are included.'}
            </p>
          </div>
        </div>
      ) : null}

      {/* Editable Exam Countdown */}
      <ExamCountdownCard
        targetBcsLabel={user?.targetBcsLabel ?? ''}
        targetExamDate={user?.targetExamDate ?? null}
        onSaveTarget={handleSaveTarget}
      />

      {/* Smart "Continue Studying" Hero with Readiness Ring */}
      <NextStudyCard />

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

      {/* Dynamic DB-driven Exam Structure */}
      <ExamStructureCard stages={stages} />

      {/* Score Trend + Today's Tasks */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ScoreTrendChart attempts={attempts} />
        </div>
        <div className="lg:col-span-6">
          {loadingTasks ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <DailyTasksCard
              tasks={tasks}
              subjects={subjects}
              onCreateTask={handleCreateTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </section>

      {/* Subject-wise progress synced with Syllabus checkboxes / Supabase */}
      <SubjectProgressList subjects={subjects} progress={subjectProgress} />

      {/* Notices & Official PSC Source Links */}
      <NoticesPreviewCard notices={notices} />
    </div>
  );
}
