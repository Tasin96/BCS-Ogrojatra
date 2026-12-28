import { useState } from 'react';
import { BookOpen, Clock, Compass, ExternalLink, GraduationCap, Map } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  BCS_INTRO_SECTIONS,
  CADRE_CHOICE_TIPS,
  CADRE_LIST_GUIDE,
  OFFICIAL_BOOKLIST,
  STAGE_ROADMAPS,
  STUDY_PLANS,
  TIME_MANAGEMENT_TIPS,
} from '../../data/guidelineContent';
import { GlassCard } from '../ui/GlassCard';
import { Badge } from '../ui/Badge';
import { Tabs } from '../ui/Tabs';

export function GuidelineSection() {
  const { lang } = useLanguage();
  const [planMonths, setPlanMonths] = useState<'3' | '6' | '12'>('6');
  const activePlan = STUDY_PLANS.find((p) => String(p.months) === planMonths) ?? STUDY_PLANS[1]!;

  return (
    <div className="space-y-6">
      {/* Intro, Eligibility, Application */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {BCS_INTRO_SECTIONS.map((item) => (
          <GlassCard key={item.id} variant="reading" className="space-y-2">
            <div className="flex items-center gap-2 text-heading">
              <GraduationCap className="h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
              <h2 className="text-base font-bold">{lang === 'bn' ? item.titleBn : item.titleEn}</h2>
            </div>
            <p className="text-sm leading-relaxed text-ink">
              {lang === 'bn' ? item.bodyBn : item.bodyEn}
            </p>
          </GlassCard>
        ))}
      </div>

      {/* Stage Roadmap */}
      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Map className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-heading">
            {lang === 'bn' ? 'প্রিলিমিনারি, লিখিত ও ভাইভা রোডম্যাপ' : 'Preliminary, Written & Viva Roadmap'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {STAGE_ROADMAPS.map((rm) => (
            <GlassCard key={rm.id} variant="compact" padding="sm">
              <h3 className="text-sm font-bold text-heading">{lang === 'bn' ? rm.titleBn : rm.titleEn}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {lang === 'bn' ? rm.bodyBn : rm.bodyEn}
              </p>
            </GlassCard>
          ))}
        </div>
      </GlassCard>

      {/* 3 / 6 / 12-Month Study Plans */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? '৩ / ৬ / ১২ মাসের অধ্যয়ন পরিকল্পনা' : '3 / 6 / 12-Month Study Plans'}
            </h2>
          </div>
          <Tabs
            ariaLabel={lang === 'bn' ? 'পরিকল্পনার মেয়াদ' : 'Study plan duration'}
            value={planMonths}
            onChange={setPlanMonths}
            items={[
              { id: '3', label: lang === 'bn' ? '৩ মাস' : '3 Mo' },
              { id: '6', label: lang === 'bn' ? '৬ মাস' : '6 Mo' },
              { id: '12', label: lang === 'bn' ? '১২ মাস' : '12 Mo' },
            ]}
          />
        </div>

        <div>
          <h3 className="text-base font-bold text-ink">
            {lang === 'bn' ? activePlan.titleBn : activePlan.titleEn}
          </h3>
          <p className="text-sm text-ink-muted">
            {lang === 'bn' ? activePlan.summaryBn : activePlan.summaryEn}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {activePlan.phases.map((phase) => (
            <GlassCard key={phase.phaseEn} variant="compact" padding="sm" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="accent">{lang === 'bn' ? phase.phaseBn : phase.phaseEn}</Badge>
                <span className="text-xs font-medium text-ink-muted">
                  {lang === 'bn' ? phase.dailyHoursBn : phase.dailyHoursEn}
                </span>
              </div>
              <p className="text-sm text-ink">{lang === 'bn' ? phase.focusBn : phase.focusEn}</p>
            </GlassCard>
          ))}
        </div>
      </GlassCard>

      {/* Cadre List & Choice Guide */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-heading">
            {lang === 'bn' ? 'ক্যাডার তালিকা ও পছন্দক্রম নির্দেশিকা' : 'Cadre List & Choice Guide'}
          </h2>
          <Badge variant="soft">
            {lang === 'bn' ? 'সর্বশেষ গেজেট যাচাই করুন' : 'Verify latest BPSC circular'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CADRE_LIST_GUIDE.map((cadre) => (
            <GlassCard key={cadre.nameEn} variant="compact" padding="sm" className="space-y-1.5">
              <Badge variant="accent">{lang === 'bn' ? cadre.groupBn : cadre.groupEn}</Badge>
              <h3 className="text-sm font-bold text-ink">{lang === 'bn' ? cadre.nameBn : cadre.nameEn}</h3>
              <p className="text-xs text-ink-muted">{lang === 'bn' ? cadre.fitBn : cadre.fitEn}</p>
            </GlassCard>
          ))}
        </div>

        {CADRE_CHOICE_TIPS.map((tip) => (
          <GlassCard key={tip.id} variant="reading" padding="sm">
            <h3 className="text-sm font-bold text-heading">{lang === 'bn' ? tip.titleBn : tip.titleEn}</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              {lang === 'bn' ? tip.bodyBn : tip.bodyEn}
            </p>
          </GlassCard>
        ))}
      </GlassCard>

      {/* Legitimate / Official Booklist + Time Management */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="space-y-3 lg:col-span-7">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'বৈধ ও অফিশিয়াল বইয়ের তালিকা' : 'Official & Public Booklist'}
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            {lang === 'bn'
              ? 'কোনো পাইরেটেড বই নয় — কেবল সরকারি পাঠ্যবই ও উন্মুক্ত অফিশিয়াল উৎস।'
              : 'No pirated books — only official textbooks and legitimate public references.'}
          </p>
          <div className="space-y-2.5">
            {OFFICIAL_BOOKLIST.map((book) => (
              <div
                key={book.titleEn}
                className="glass-compact flex flex-wrap items-start justify-between gap-2 p-3"
              >
                <div className="min-w-0 flex-1">
                  <Badge variant="soft">{lang === 'bn' ? book.subjectBn : book.subjectEn}</Badge>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {lang === 'bn' ? book.titleBn : book.titleEn}
                  </p>
                  <p className="text-xs text-ink-muted">{lang === 'bn' ? book.noteBn : book.noteEn}</p>
                </div>
                {book.officialUrl ? (
                  <a
                    href={book.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-secondary-text hover:underline"
                  >
                    {lang === 'bn' ? 'পোর্টাল' : 'Portal'}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-3 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'সময় ব্যবস্থাপনা ও কৌশল' : 'Time Management Tips'}
            </h2>
          </div>
          <div className="space-y-2.5">
            {TIME_MANAGEMENT_TIPS.map((tip) => (
              <GlassCard key={tip.id} variant="reading" padding="sm">
                <h3 className="text-sm font-bold text-heading">
                  {lang === 'bn' ? tip.titleBn : tip.titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink">
                  {lang === 'bn' ? tip.bodyBn : tip.bodyEn}
                </p>
              </GlassCard>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
