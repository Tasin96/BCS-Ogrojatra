import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ExamSubject, SubjectProgress } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatNumber, formatPercent } from '../../lib/format';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

interface SubjectProgressListProps {
  subjects: ExamSubject[];
  progress: SubjectProgress[];
}

export function SubjectProgressList({ subjects, progress }: SubjectProgressListProps) {
  const { lang, t } = useLanguage();

  // O(1) lookup map instead of O(n^2) .find() inside render loop
  const progressMap = useMemo(() => {
    const map = new Map<string, SubjectProgress>();
    for (const item of progress) {
      map.set(item.subjectId, item);
    }
    return map;
  }, [progress]);

  const totalMarks = useMemo(
    () => subjects.reduce((sum, subject) => sum + subject.marks, 0),
    [subjects],
  );

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-heading">{t('dash.subjectProgressTitle')}</h2>
          <p className="text-xs text-ink-muted sm:text-sm">{t('dash.subjectProgressSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="accent">
            {t('dash.totalMarksSum')}: {formatNumber(totalMarks, lang)}
          </Badge>
          <Link
            to="/study"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary-text hover:underline sm:text-sm"
          >
            {t('dash.quickGuideLink')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {subjects.map((subject) => {
          const item = progressMap.get(subject.id);
          const completed = item?.completedTopics ?? 0;
          const total = item?.totalTopics ?? 0;
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
          const name = lang === 'bn' ? subject.nameBn : subject.nameEn;

          return (
            <div
              key={subject.id}
              className="rounded-xl border border-line-subtle bg-surface-elevated p-3.5 transition-colors hover:border-line"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink leading-snug">{name}</h3>
                <Badge variant="soft" className="shrink-0">
                  {formatNumber(subject.marks, lang)} {t('dash.marksBadge')}
                </Badge>
              </div>

              <div className="mt-2.5">
                <ProgressBar value={pct} label={name} size="sm" />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
                <span>
                  {formatNumber(completed, lang)}/{formatNumber(total, lang)}{' '}
                  {t('dash.statTopicsDone')} ({formatPercent(pct, lang)})
                </span>
                {item?.accuracyPct !== null && item?.accuracyPct !== undefined ? (
                  <span className="font-medium text-brand-secondary-text">
                    {t('dash.accuracyLabel')}: {formatPercent(item.accuracyPct, lang)}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
