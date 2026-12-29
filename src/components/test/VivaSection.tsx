import { useMemo, useState } from 'react';
import { Check, Mic } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { VIVA_CHECKLIST_ITEMS } from '../../data/contentSeed';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

export function VivaSection() {
  const { lang } = useLanguage();
  const { stages, vivaQuestions, vivaChecklist, toggleVivaChecklist } = usePlatformData();
  const [cadreFilter, setCadreFilter] = useState('all');

  const vivaStage = stages.find((s) => s.id === 'viva');
  const filtered = useMemo(
    () =>
      cadreFilter === 'all'
        ? vivaQuestions
        : vivaQuestions.filter((q) => q.cadreCode === cadreFilter),
    [vivaQuestions, cadreFilter],
  );

  const checklistPct = Math.round((vivaChecklist.length / VIVA_CHECKLIST_ITEMS.length) * 100);

  return (
    <div className="space-y-5">
      {/* Mock Interview Checklist */}
      <GlassCard variant="reading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mic className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn' ? 'মক ইন্টারভিউ প্রস্তুতি চেকলিস্ট' : 'Mock Interview Checklist'}
              </h2>
              <p className="text-xs text-ink-muted">
                {vivaStage
                  ? `${lang === 'bn' ? vivaStage.nameBn : vivaStage.nameEn}: ${formatNumber(vivaStage.totalMarks, lang)} ${lang === 'bn' ? 'নম্বর' : 'marks'}`
                  : ''}
              </p>
            </div>
          </div>
          <Badge variant="accent">
            {formatNumber(vivaChecklist.length, lang)}/{formatNumber(VIVA_CHECKLIST_ITEMS.length, lang)}
          </Badge>
        </div>

        <ProgressBar
          value={checklistPct}
          label={lang === 'bn' ? 'ভাইভা প্রস্তুতির অগ্রগতি' : 'Viva readiness'}
          size="sm"
        />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {VIVA_CHECKLIST_ITEMS.map((item) => {
            const done = vivaChecklist.includes(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleVivaChecklist(item.key)}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors',
                  done
                    ? 'border-success/40 bg-success-bg font-medium text-success'
                    : 'border-line-subtle bg-surface-elevated text-ink hover:border-brand-secondary',
                )}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/40">
                  {done ? <Check className="h-3.5 w-3.5" /> : null}
                </span>
                <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Filter & Cadre-wise questions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-heading">
          {lang === 'bn' ? 'সাধারণ ও ক্যাডারভিত্তিক প্রশ্নাবলি' : 'Common & Cadre-Wise Questions'}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            { code: 'all', bn: 'সব', en: 'All' },
            { code: 'common', bn: 'সাধারণ', en: 'Common' },
            { code: 'admin', bn: 'প্রশাসন', en: 'Admin' },
            { code: 'foreign', bn: 'পররাষ্ট্র', en: 'Foreign' },
            { code: 'police', bn: 'পুলিশ', en: 'Police' },
            { code: 'tax', bn: 'কর', en: 'Tax' },
            { code: 'customs', bn: 'শুল্ক', en: 'Customs' },
            { code: 'audit', bn: 'নিরীক্ষা', en: 'Audit' },
            { code: 'education', bn: 'শিক্ষা', en: 'Education' },
          ].map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCadreFilter(c.code)}
              className={cn(
                'cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all',
                cadreFilter === c.code ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
              )}
            >
              <span className="relative z-10">{lang === 'bn' ? c.bn : c.en}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((q) => (
          <GlassCard key={q.id} variant="reading" className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="accent">{lang === 'bn' ? q.cadreBn : q.cadreEn}</Badge>
              {q.isSample ? <SampleDataBadge label={lang === 'bn' ? 'নমুনা' : 'Sample'} /> : null}
            </div>
            <h4 className="text-sm font-bold leading-snug text-ink">
              {lang === 'bn' ? q.questionBn : q.questionEn}
            </h4>
            <p className="rounded-xl bg-brand-accent-soft/45 px-3 py-2 text-xs leading-relaxed text-ink">
              <strong>{lang === 'bn' ? 'উত্তরের নির্দেশনা:' : 'Guidance:'}</strong>{' '}
              {lang === 'bn' ? q.guidanceBn : q.guidanceEn}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
