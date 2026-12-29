import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  ExternalLink,
  GraduationCap,
  ListChecks,
  Map,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { usePlatformData } from '../../data/platformStore';
import { computeExamCountdown, formatNumber, formatPercent } from '../../lib/format';
import { calculateStudyPace } from '../../lib/studyPace';
import {
  BCS_INTRO_SECTIONS,
  CADRE_CHOICE_TIPS,
  CADRE_LIST_GUIDE,
  OFFICIAL_BOOKLIST,
  STAGE_ROADMAPS,
  STUDY_PLANS,
  TIME_MANAGEMENT_TIPS,
} from '../../data/guidelineContent';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { Tabs } from '../ui/Tabs';

interface ChecklistItemDef {
  id: string;
  phaseBn: string;
  phaseEn: string;
  labelBn: string;
  labelEn: string;
  hintBn: string;
  hintEn: string;
  to?: string;
}

const PREPARATION_CHECKLIST: ChecklistItemDef[] = [
  {
    id: 'chk-target-date',
    phaseBn: 'ধাপ ১: পরিকল্পনা',
    phaseEn: 'Step 1: Planning',
    labelBn: 'টার্গেট বিসিএস ও পরীক্ষার সম্ভাব্য তারিখ সেট করুন',
    labelEn: 'Set target BCS batch & estimated exam date',
    hintBn: 'ড্যাশবোর্ডে তারিখ দিলে দৈনিক টপিক ও MCQ লক্ষ্য স্বয়ংক্রিয়ভাবে তৈরি হবে।',
    hintEn: 'Setting a date unlocks your automated daily topic & MCQ pace.',
    to: '/',
  },
  {
    id: 'chk-eligibility-docs',
    phaseBn: 'ধাপ ১: পরিকল্পনা',
    phaseEn: 'Step 1: Planning',
    labelBn: 'শিক্ষাগত যোগ্যতা, বয়স, NID ও ক্যাডার পছন্দক্রম খসড়া তৈরি করুন',
    labelEn: 'Verify eligibility, NID, certificates & draft cadre choice order',
    hintBn: 'বিপিএসসির সর্বশেষ সার্কুলার অনুযায়ী আবেদনপত্রের তথ্য মিলিয়ে রাখুন।',
    hintEn: 'Double-check against the latest official BPSC circular before applying.',
  },
  {
    id: 'chk-study-plan',
    phaseBn: 'ধাপ ১: পরিকল্পনা',
    phaseEn: 'Step 1: Planning',
    labelBn: '৩ / ৬ / ১২ মাসের অধ্যয়ন পরিকল্পনা ও দৈনিক রুটিন বেছে নিন',
    labelEn: 'Select a 3 / 6 / 12-month study plan & daily routine',
    hintBn: 'টুলস পাতায় ফোকাস টাইমার ও দৈনিক রুটিন ব্লক সাজিয়ে নিন।',
    hintEn: 'Organize deep-work blocks and Pomodoro goals inside Tools.',
    to: '/tools',
  },
  {
    id: 'chk-core-books',
    phaseBn: 'ধাপ ২: ভিত্তি',
    phaseEn: 'Step 2: Core Base',
    labelBn: 'NCTB মূল পাঠ্যবই ও সংবিধানের PDF সংগ্রহ/ডাউনলোড করুন',
    labelEn: 'Collect NCTB textbooks & Constitution PDF handouts',
    hintBn: 'অ্যাপের রিসোর্স হাব থেকে অফলাইন-রেডি PDF বুকলেট ডাউনলোড করুন।',
    hintEn: 'Download built-in offline-ready PDF booklets from Resources.',
    to: '/study?tab=resources',
  },
  {
    id: 'chk-pyq-analysis',
    phaseBn: 'ধাপ ২: ভিত্তি',
    phaseEn: 'Step 2: Core Base',
    labelBn: '২৫তম–৪৬তম বিগত বছরের প্রশ্ন বিশ্লেষণ সম্পন্ন করুন',
    labelEn: 'Analyze verified 25th–46th BCS previous-year questions',
    hintBn: 'প্রশ্নের ধরন ও পুনরাবৃত্তি টপিক বুঝতে প্রথমেই বিগত প্রশ্ন পড়ুন।',
    hintEn: 'Spot high-frequency syllabus areas early with past papers.',
    to: '/study?tab=previous',
  },
  {
    id: 'chk-syllabus-track',
    phaseBn: 'ধাপ ৩: অনুশীলন',
    phaseEn: 'Step 3: Practice',
    labelBn: 'সিলেবাসের ৪৯টি সাবটপিক ধাপে ধাপে সম্পন্ন করুন',
    labelEn: 'Work through all 49 Preliminary syllabus subtopics',
    hintBn: 'প্রতিটি টপিক শেষ করে চেকবক্সে টিক দিন এবং নোটস রিভিশন করুন।',
    hintEn: 'Check off subtopics and bookmark key notes as you progress.',
    to: '/study?tab=syllabus',
  },
  {
    id: 'chk-blueprint-mocks',
    phaseBn: 'ধাপ ৩: অনুশীলন',
    phaseEn: 'Step 3: Practice',
    labelBn: 'বিসিএস ব্লুপ্রিন্ট মক টেস্ট ও ভুলের খাতা নিয়মিত রিভিশন দিন',
    labelEn: 'Take Blueprint mock tests & clear your Error Log weekly',
    hintBn: 'নেগেটিভ মার্কিং (−০.৫০) এড়িয়ে ৬৫%+ স্কোরে পৌঁছানোর লক্ষ্য রাখুন।',
    hintEn: 'Target 65%+ net accuracy while reducing −0.50 negative marks.',
    to: '/test?tab=model',
  },
  {
    id: 'chk-written-viva',
    phaseBn: 'ধাপ ৪: চূড়ান্ত',
    phaseEn: 'Step 4: Final',
    labelBn: 'সাপ্তাহিক লিখিত উত্তর অনুশীলন ও ভাইভা চেকলিস্ট প্রস্তুত করুন',
    labelEn: 'Practice weekly written prompts & review Viva checklist',
    hintBn: 'প্রিলির পাশাপাশি ৯০০ নম্বরের লিখিত ও ১০০ নম্বরের ভাইভার ভিত্তি গড়ুন।',
    hintEn: 'Build parallel readiness for 900-mark Written & 100-mark Viva.',
    to: '/study?tab=written',
  },
];

function getChecklistKey(userId: string | undefined): string {
  return `bcs_ogrojatra_guideline_checklist_${userId ?? 'guest'}_v1`;
}

function loadCheckedIds(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function GuidelineSection() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { syllabusNodes, completedSyllabusIds, questions, flashcards } = usePlatformData();
  const [planMonths, setPlanMonths] = useState<'3' | '6' | '12'>('6');
  const activePlan = STUDY_PLANS.find((p) => String(p.months) === planMonths) ?? STUDY_PLANS[1]!;

  const storageKey = getChecklistKey(user?.id);
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedIds(storageKey));

  useEffect(() => {
    setCheckedIds(loadCheckedIds(storageKey));
  }, [storageKey]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const completedCount = PREPARATION_CHECKLIST.filter((i) => checkedSet.has(i.id)).length;
  const pct = (completedCount / PREPARATION_CHECKLIST.length) * 100;

  function toggleItem(id: string) {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues safely
      }
      return next;
    });
  }

  function resetChecklist() {
    setCheckedIds([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors safely
    }
  }

  const subtopicsTotal = useMemo(
    () => syllabusNodes.filter((n) => n.level === 'subtopic').length,
    [syllabusNodes],
  );
  const completedSet = useMemo(() => new Set(completedSyllabusIds), [completedSyllabusIds]);
  const remainingSubtopics = useMemo(
    () => syllabusNodes.filter((n) => n.level === 'subtopic' && !completedSet.has(n.id)).length,
    [syllabusNodes, completedSet],
  );
  const dueFlashcards = useMemo(() => {
    const nowMs = Date.now();
    return flashcards.filter((c) => !c.nextReviewAt || Date.parse(c.nextReviewAt) <= nowMs).length;
  }, [flashcards]);

  const countdown = computeExamCountdown(user?.targetExamDate ?? null);
  const pace =
    countdown.status === 'upcoming' || countdown.status === 'today'
      ? calculateStudyPace({
          daysLeft: countdown.status === 'today' ? 0 : countdown.days,
          remainingSubtopics,
          totalQuestions: questions.length,
          dueFlashcards,
        })
      : null;

  return (
    <div className="space-y-6">
      {/* Interactive Preparation Checklist tied to Daily Study Pace */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ListChecks className="mt-0.5 h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn'
                  ? 'ইন্টার‍্যাক্টিভ প্রস্তুতি চেকলিস্ট'
                  : 'Interactive Preparation Checklist'}
              </h2>
              <p className="text-xs text-ink-muted">
                {lang === 'bn'
                  ? 'আবেদন থেকে ভাইভা পর্যন্ত প্রতিটি বাস্তব মাইলফলক টিক দিয়ে নিজের প্রস্তুতি ট্র্যাক করুন।'
                  : 'Track real readiness milestones from exam target setup through Written & Viva.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">
              {formatNumber(completedCount, lang)} / {formatNumber(PREPARATION_CHECKLIST.length, lang)} ({formatPercent(pct, lang)})
            </Badge>
            {completedCount > 0 ? (
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={resetChecklist}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                {lang === 'bn' ? 'রিসেট' : 'Reset'}
              </GlassButton>
            ) : null}
          </div>
        </div>

        <ProgressBar
          value={pct}
          label={lang === 'bn' ? 'গাইডলাইন চেকলিস্ট অগ্রগতি' : 'Guideline checklist progress'}
          size="sm"
        />

        {/* Live Study Pace banner synced with Dashboard target date */}
        <div className="glass-compact flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-ink">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#A65F70]" aria-hidden="true" />
            {pace ? (
              <span>
                <strong className="text-heading">
                  {lang === 'bn'
                    ? `দৈনিক স্টাডি পেস (${formatNumber(countdown.status === 'today' ? 0 : countdown.days, lang)} দিন বাকি):`
                    : `Daily Study Pace (${countdown.status === 'today' ? 0 : countdown.days}d left):`}
                </strong>{' '}
                {pace.dailyTopics > 0
                  ? `${formatNumber(pace.dailyTopics, lang)} ${lang === 'bn' ? 'টপিক' : 'topic(s)'} • `
                  : ''}
                {formatNumber(pace.dailyMcqs, lang)} MCQ
                {pace.dailyFlashcards > 0
                  ? ` • ${formatNumber(pace.dailyFlashcards, lang)} ${lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'cards'}`
                  : ''}{' '}
                ({formatNumber(subtopicsTotal - remainingSubtopics, lang)}/{formatNumber(subtopicsTotal, lang)}{' '}
                {lang === 'bn' ? 'সাবটপিক সম্পন্ন' : 'subtopics done'})
              </span>
            ) : (
              <span>
                {lang === 'bn'
                  ? 'টার্গেট পরীক্ষার তারিখ সেট করলে এখানে আপনার দৈনিক টপিক ও MCQ লক্ষ্য দেখা যাবে।'
                  : 'Set your target exam date on the Dashboard to unlock your personalized daily pace.'}
              </span>
            )}
          </div>
          {!pace ? (
            <Link to="/" className="font-semibold text-brand-secondary-text hover:underline">
              {lang === 'bn' ? 'তারিখ সেট করুন →' : 'Set target date →'}
            </Link>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {PREPARATION_CHECKLIST.map((item) => {
            const done = checkedSet.has(item.id);
            return (
              <div
                key={item.id}
                className={cn(
                  'flex items-start gap-2.5 rounded-2xl border p-3 transition-colors',
                  done
                    ? 'border-success/35 bg-success-bg/55'
                    : 'border-line-subtle bg-surface-elevated',
                )}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 shrink-0 cursor-pointer text-heading"
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={done ? 'success' : 'soft'}>
                      {lang === 'bn' ? item.phaseBn : item.phaseEn}
                    </Badge>
                  </div>
                  <p
                    onClick={() => toggleItem(item.id)}
                    className={cn(
                      'cursor-pointer text-sm font-semibold leading-snug text-ink',
                      done && 'line-through opacity-80',
                    )}
                  >
                    {lang === 'bn' ? item.labelBn : item.labelEn}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {lang === 'bn' ? item.hintBn : item.hintEn}
                  </p>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="inline-block text-xs font-semibold text-brand-secondary-text hover:underline"
                    >
                      {lang === 'bn' ? 'পাতা খুলুন →' : 'Open section →'}
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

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
