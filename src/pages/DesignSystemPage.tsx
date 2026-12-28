import { useLanguage } from '../i18n/LanguageContext';
import { getContrastRatio, meetsWcagAA } from '../lib/contrast';
import { formatNumber } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { Badge, SampleDataBadge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Input } from '../components/ui/Input';

interface SwatchPair {
  name: string;
  fg: string;
  bg: string;
  usage: string;
}

const PALETTE_SWATCHES: SwatchPair[] = [
  { name: 'Primary Glass Pill', fg: '#FFFFFF', bg: '#713B4B', usage: 'App bar (90%) & glossy pill (92%)' },
  { name: 'Light Glass Card (65%)', fg: '#2B1D21', bg: '#FCF9F6', usage: 'White@65% over #F7EEE5 cream' },
  { name: 'Primary Heading (Light)', fg: '#713B4B', bg: '#FCF9F6', usage: 'Headings on light glass card' },
  { name: 'Secondary (Icon / Bar)', fg: '#FFFFFF', bg: '#A65F70', usage: 'Icons, bars & large text only' },
  { name: 'Secondary Text (Light)', fg: '#7D3F50', bg: '#FCF9F6', usage: 'Small links & accent text' },
  { name: 'Translucent Accent Chip', fg: '#2B1D21', bg: '#E6C4C1', usage: '#DDAEAD@65% light chip w/ dark text' },
  { name: 'Dark Glass Card (8%)', fg: '#F7EEE5', bg: '#302529', usage: 'White@8% over #1E1216 dark bg' },
  { name: 'Dark Heading', fg: '#DDAEAD', bg: '#302529', usage: 'Headings on dark glass card' },
  { name: 'Dark Accent Chip (85%)', fg: '#2B1D21', bg: '#C09595', usage: '#DDAEAD@85% dark chip w/ dark text' },
];

export function DesignSystemPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('ds.title')}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t('ds.subtitle')}</p>
      </div>

      {/* Palette + WCAG AA verification */}
      <GlassCard>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.paletteTitle')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE_SWATCHES.map((swatch) => {
            const ratio = getContrastRatio(swatch.fg, swatch.bg);
            const passAA = meetsWcagAA(ratio);
            return (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-2xl border border-line-subtle"
              >
                <div
                  className="flex items-center justify-between px-4 py-5"
                  style={{ backgroundColor: swatch.bg, color: swatch.fg }}
                >
                  <span className="text-sm font-bold">{swatch.name}</span>
                  <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                    {formatNumber(Number(ratio.toFixed(2)), lang, { minimumFractionDigits: 2 })}:1
                  </span>
                </div>
                <div className="glass-compact flex items-center justify-between gap-2 rounded-none border-0 px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-medium text-ink">{swatch.usage}</p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {swatch.fg} on {swatch.bg}
                    </p>
                  </div>
                  <Badge variant={passAA ? 'success' : 'danger'}>
                    {passAA ? 'WCAG AA' : 'Check'}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* GlassCard Surfaces Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <GlassCard variant="glass">
          <Badge variant="accent">glass (blur 14px)</Badge>
          <h3 className="mt-2.5 text-base font-bold text-heading">Standard GlassCard</h3>
          <p className="mt-1 text-xs text-ink-muted">
            White 65% (light) / 8% (dark), 1px white border, 20px radius, #713B4B-tinted shadow, top inner highlight.
          </p>
        </GlassCard>

        <GlassCard variant="reading">
          <Badge variant="soft">reading (95%, no blur)</Badge>
          <h3 className="mt-2.5 text-base font-bold text-heading">Reading Surface</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Reserved for notes, PDF reader, MCQ and timed exam screens — crisp readability first, zero blur overhead.
          </p>
        </GlassCard>

        <GlassCard variant="compact">
          <Badge variant="neutral">compact (no blur)</Badge>
          <h3 className="mt-2.5 text-base font-bold text-heading">List Item Surface</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Lightweight surface without backdrop blur for long lists and low-end Android phones.
          </p>
        </GlassCard>
      </div>

      {/* GlassButtons */}
      <GlassCard>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.buttonsTitle')}</h2>
        <div className="flex flex-wrap gap-3">
          <GlassButton variant="primary">Primary Glossy Pill</GlassButton>
          <GlassButton variant="secondary">Secondary Clear Glass</GlassButton>
          <GlassButton variant="accent">Accent Pill</GlassButton>
          <GlassButton variant="ghost">Ghost</GlassButton>
          <GlassButton variant="danger">Danger</GlassButton>
          <GlassButton variant="primary" disabled>
            Disabled
          </GlassButton>
          <GlassButton variant="primary" loading>
            Loading
          </GlassButton>
        </div>
      </GlassCard>

      {/* Chips & Badges */}
      <GlassCard>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.chipsTitle')}</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="accent">Translucent #DDAEAD</Badge>
          <Badge variant="soft">Soft Surface</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="success">Completed</Badge>
          <SampleDataBadge label={t('app.sampleData')} />
          <Badge variant="danger">−0.50</Badge>
          <Badge variant="neutral">Neutral</Badge>
        </div>
      </GlassCard>

      {/* Progress & Input */}
      <GlassCard className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-heading">{t('ds.progressTitle')}</h2>
          <ProgressBar value={25} label="25%" size="sm" />
          <ProgressBar value={62} label="62%" size="md" />
          <ProgressBar value={88} label="88%" size="lg" />
        </div>
        <div className="space-y-3">
          <Input id="ds-sample-bn" label="বাংলা ইনপুট নমুনা" placeholder="যেমন: সংবিধান ও প্রশাসন" />
          <Input
            id="ds-sample-error"
            label="Validation state"
            defaultValue="invalid@"
            error="সঠিক ইমেইল ঠিকানা লিখুন।"
          />
        </div>
      </GlassCard>

      {/* Typography (nearly solid reading surface preview) */}
      <GlassCard variant="reading" className="space-y-3">
        <h2 className="text-lg font-bold text-heading">{t('ds.typoTitle')}</h2>
        <p className="text-3xl font-bold text-heading">বিসিএস অগ্রযাত্রা — প্রস্তুতি থেকে ক্যাডার</p>
        <p className="text-xl font-semibold text-ink">
          পরিকল্পিত অধ্যয়ন ও নিয়মিত অনুশীলনই সাফল্যের চাবিকাঠি।
        </p>
        <p className="text-base text-ink">
          Body copy (16px on 95% reading surface): প্রিলিমিনারি পরীক্ষায় ২০০ নম্বরের বহুনির্বাচনী প্রশ্ন থাকে। সময় ২ ঘণ্টা এবং প্রতিটি ভুল উত্তরের জন্য ০.৫০ নম্বর কাটা যায়।
        </p>
        <p className="text-sm text-ink-muted">
          Secondary caption (14px): Readable offline via bundled Hind Siliguri + Inter font weights (400–700).
        </p>
      </GlassCard>
    </div>
  );
}
