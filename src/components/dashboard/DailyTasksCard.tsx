import { useMemo, useState, type FormEvent } from 'react';
import { Check, ClipboardList, Plus, Trash2 } from 'lucide-react';
import type { DailyTask, ExamSubject, TaskPriority } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { createTaskSchema } from '../../lib/validation';
import { cn } from '../../lib/cn';
import type { TranslationKey } from '../../i18n/translations';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

type FilterMode = 'all' | 'pending' | 'done';

interface DailyTasksCardProps {
  tasks: DailyTask[];
  subjects: ExamSubject[];
  onCreateTask: (input: { title: string; subjectId: string | null; priority: TaskPriority }) => Promise<void>;
  onToggleTask: (taskId: string, isCompleted: boolean) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const PRIORITY_BADGE_MAP: Record<TaskPriority, { variant: 'danger' | 'warning' | 'neutral'; key: TranslationKey }> = {
  high: { variant: 'danger', key: 'tasks.priorityHigh' },
  medium: { variant: 'warning', key: 'tasks.priorityMedium' },
  low: { variant: 'neutral', key: 'tasks.priorityLow' },
};

export function DailyTasksCard({
  tasks,
  subjects,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
}: DailyTasksCardProps) {
  const { lang, t } = useLanguage();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const subjectMap = useMemo(() => {
    const map = new Map<string, ExamSubject>();
    for (const s of subjects) map.set(s.id, s);
    return map;
  }, [subjects]);

  const filteredTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((item) => !item.isCompleted);
    if (filter === 'done') return tasks.filter((item) => item.isCompleted);
    return tasks;
  }, [tasks, filter]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = createTaskSchema.safeParse({
      title,
      subjectId: subjectId || null,
      priority,
    });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message as TranslationKey | undefined;
      setErrorKey(msg ?? 'tasks.errTitleMin');
      return;
    }

    setSubmitting(true);
    setErrorKey(null);
    try {
      await onCreateTask(parsed.data);
      setTitle('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-heading">{t('tasks.title')}</h2>
          <p className="text-xs text-ink-muted sm:text-sm">{t('tasks.subtitle')}</p>
        </div>

        <div className="inline-flex rounded-xl border border-line-subtle bg-surface-elevated p-0.5 text-xs">
          {(['all', 'pending', 'done'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={cn(
                'cursor-pointer rounded-lg px-2.5 py-1 font-semibold transition-colors',
                filter === mode
                  ? 'bg-brand-primary text-brand-on-primary'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              {mode === 'all'
                ? t('tasks.filterAll')
                : mode === 'pending'
                  ? t('tasks.filterPending')
                  : t('tasks.filterDone')}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-4 space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorKey) setErrorKey(null);
            }}
            placeholder={t('tasks.placeholder')}
            aria-label={t('tasks.placeholder')}
            maxLength={180}
            className="min-h-10 flex-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/75 focus-visible:border-brand-primary"
          />
          <Button
            type="submit"
            size="sm"
            loading={submitting}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            className="shrink-0"
          >
            {t('tasks.addBtn')}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label={t('tasks.subjectOptional')}
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="min-h-8 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 text-xs text-ink"
          >
            <option value="">{t('tasks.noSubject')}</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {lang === 'bn' ? subject.nameBn : subject.nameEn}
              </option>
            ))}
          </select>

          <select
            aria-label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="min-h-8 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 text-xs text-ink"
          >
            <option value="high">{t('tasks.priorityHigh')}</option>
            <option value="medium">{t('tasks.priorityMedium')}</option>
            <option value="low">{t('tasks.priorityLow')}</option>
          </select>
        </div>

        {errorKey ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {t(errorKey)}
          </p>
        ) : null}
      </form>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
          title={
            filter === 'all'
              ? t('tasks.emptyAll')
              : filter === 'pending'
                ? t('tasks.emptyPending')
                : t('tasks.emptyDone')
          }
        />
      ) : (
        <ul className="space-y-2">
          {filteredTasks.map((task) => {
            const subject = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
            const badgeMeta = PRIORITY_BADGE_MAP[task.priority];

            return (
              <li
                key={task.id}
                className={cn(
                  'group flex items-start gap-3 rounded-xl border border-line-subtle p-3 transition-colors',
                  task.isCompleted ? 'bg-surface-elevated/70' : 'bg-surface hover:border-line',
                )}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.isCompleted}
                  aria-label={task.isCompleted ? t('tasks.markUndone') : t('tasks.markDone')}
                  onClick={() => void onToggleTask(task.id, !task.isCompleted)}
                  className={cn(
                    'mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors',
                    task.isCompleted
                      ? 'border-brand-secondary bg-brand-secondary text-white'
                      : 'border-line bg-surface hover:border-brand-primary',
                  )}
                >
                  {task.isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'text-sm font-medium leading-snug break-words',
                      task.isCompleted ? 'text-ink-muted line-through' : 'text-ink',
                    )}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {subject ? (
                      <Badge variant="soft">
                        {lang === 'bn' ? subject.nameBn : subject.nameEn}
                      </Badge>
                    ) : null}
                    <Badge variant={badgeMeta.variant}>{t(badgeMeta.key)}</Badge>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={t('app.delete')}
                  onClick={() => void onDeleteTask(task.id)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-danger-bg hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
