import { Award, Clock, ExternalLink, FileText, Mic } from 'lucide-react';
import type { ExamStage } from '../../types/domain';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatNumber, formatShortDate } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { Badge, SampleDataBadge } from '../ui/Badge';

interface ExamStructureCardProps {
  stages: ExamStage[];
}

function getStageIcon(stageId: string) {
  if (stageId === 'preliminary') return Award;
  if (stageId === 'written_general') return FileText;
  return Mic;
}

export function ExamStructureCard({ stages }: ExamStructureCardProps) {
  const { lang, t } = useLanguage();

  return (
    <section aria-labelledby="exam-structure-heading" className="space-y-3">
      <div>
        <h2 id="exam-structure-heading" className="text-lg font-bold text-heading">
          {t('dash.examStructureTitle')}
        </h2>
        <p className="text-xs text-ink-muted sm:text-sm">{t('dash.examStructureSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {stages.map((stage) => {
          const Icon = getStageIcon(stage.id);
          const stageName = lang === 'bn' ? stage.nameBn : stage.nameEn;
          const stageDesc = lang === 'bn' ? stage.descriptionBn : stage.descriptionEn;
          const hours =
            stage.durationMinutes !== null ? stage.durationMinutes / 60 : null;

          return (
            <GlassCard key={stage.id} padding="sm" className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-brand-accent-soft text-brand-secondary dark:border-white/15">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {stage.isSample ? <SampleDataBadge label={t('app.sampleData')} /> : null}
                    <Badge variant="accent">
                      {formatNumber(stage.totalMarks, lang)} {t('dash.marksLabel')}
                    </Badge>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-bold text-ink">{stageName}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{stageDesc}</p>

                {stage.totalQuestions !== null ||
                hours !== null ||
                stage.negativeMarkPerWrong > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stage.totalQuestions !== null ? (
                      <Badge variant="soft">
                        {formatNumber(stage.totalQuestions, lang)}
                        {t('dash.questionsLabel')}
                      </Badge>
                    ) : null}
                    {hours !== null ? (
                      <Badge variant="soft">
                        <Clock className="h-3 w-3 text-brand-secondary" aria-hidden="true" />
                        {formatNumber(hours, lang)} {t('dash.hoursLabel')}
                      </Badge>
                    ) : null}
                    {stage.negativeMarkPerWrong > 0 ? (
                      <Badge variant="danger">
                        −{formatNumber(stage.negativeMarkPerWrong, lang, { minimumFractionDigits: 2 })}{' '}
                        {t('dash.negativeLabel')}
                      </Badge>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="border-t border-line-subtle pt-2.5 text-[11px] text-ink-muted">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="truncate">
                    {t('app.source')}:{' '}
                    {stage.sourceUrl ? (
                      <a
                        href={stage.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-semibold text-brand-secondary-text hover:underline"
                      >
                        BPSC
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      stage.sourceLabel
                    )}
                  </span>
                  <span>
                    {t('app.updated')}: {formatShortDate(stage.updatedAt, lang)}
                  </span>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}
