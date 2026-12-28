import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, BookOpen, CheckCircle2, ClipboardCheck, Circle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { GlassButton } from '../components/ui/GlassButton';

interface PhasePlaceholderPageProps {
  section: 'study' | 'test' | 'progress';
}

const ROADMAP_ITEMS = [
  { key: 'phase.p1', done: true },
  { key: 'phase.p2', done: false },
  { key: 'phase.p3', done: false },
  { key: 'phase.p4', done: false },
  { key: 'phase.p5', done: false },
] as const;

export function PhasePlaceholderPage({ section }: PhasePlaceholderPageProps) {
  const { t } = useLanguage();

  const Icon =
    section === 'study' ? BookOpen : section === 'test' ? ClipboardCheck : BarChart3;
  const titleKey =
    section === 'study'
      ? 'phase.studyTitle'
      : section === 'test'
        ? 'phase.testTitle'
        : 'phase.progressTitle';
  const descKey =
    section === 'study'
      ? 'phase.studyDesc'
      : section === 'test'
        ? 'phase.testDesc'
        : 'phase.progressDesc';

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in-up">
      <GlassCard padding="lg" className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/60 bg-brand-accent-soft text-[#A65F70] dark:border-white/15">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="mt-4 flex justify-center">
          <Badge variant="accent">{t('phase.comingSoon')}</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-heading">{t(titleKey)}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
          {t(descKey)}
        </p>
        <div className="mt-6">
          <Link to="/">
            <GlassButton variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t('phase.backHome')}
            </GlassButton>
          </Link>
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="mb-3 text-base font-bold text-heading">{t('phase.roadmapTitle')}</h2>
        <ul className="space-y-2.5">
          {ROADMAP_ITEMS.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-2.5 text-sm text-ink"
            >
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              )}
              <span className={item.done ? 'font-semibold text-heading' : 'text-ink-muted'}>
                {t(item.key)}
              </span>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
