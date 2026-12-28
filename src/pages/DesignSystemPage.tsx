import { useLanguage } from '../i18n/LanguageContext';
import { getContrastRatio, meetsWcagAA } from '../lib/contrast';
import { formatNumber } from '../lib/format';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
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
  { name: 'Primary', fg: '#FFFFFF', bg: '#713B4B', usage: 'App bar, main buttons' },
  { name: 'Primary Heading (Light)', fg: '#713B4B', bg: '#F7EEE5', usage: 'Headings on cream page bg' },
  { name: 'Secondary (on White)', fg: '#FFFFFF', bg: '#A65F70', usage: 'Active tabs, progress fill, icons' },
  { name: 'Secondary Text (Light)', fg: '#8C4959', bg: '#F7EEE5', usage: 'Links & accent text on cream bg' },
  { name: 'Accent Chip', fg: '#2B1D21', bg: '#DDAEAD', usage: 'Chips & highlights (dark text!)' },
  { name: 'Body on Cream', fg: '#2B1D21', bg: '#F7EEE5', usage: 'Primary body copy on light bg' },
  { name: 'Body on Card', fg: '#2B1D21', bg: '#FFFFFF', usage: 'Card body text' },
  { name: 'Dark Surface Text', fg: '#F7EEE5', bg: '#26191D', usage: 'Dark mode cards' },
  { name: 'Dark Heading', fg: '#DDAEAD', bg: '#26191D', usage: 'Dark mode headings' },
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
      <Card>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.paletteTitle')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE_SWATCHES.map((swatch) => {
            const ratio = getContrastRatio(swatch.fg, swatch.bg);
            const passAA = meetsWcagAA(ratio);
            return (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-xl border border-line-subtle"
              >
                <div
                  className="flex items-center justify-between px-4 py-5"
                  style={{ backgroundColor: swatch.bg, color: swatch.fg }}
                >
                  <span className="text-sm font-bold">{swatch.name}</span>
                  <span className="rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold tabular-nums">
                    {formatNumber(Number(ratio.toFixed(2)), lang)}:1
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-surface px-3.5 py-2.5 text-xs">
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
      </Card>

      {/* Buttons */}
      <Card>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.buttonsTitle')}</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" loading>
            Loading
          </Button>
        </div>
      </Card>

      {/* Chips & Badges */}
      <Card>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('ds.chipsTitle')}</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="accent">Accent (#DDAEAD)</Badge>
          <Badge variant="soft">Soft Surface</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="success">Completed</Badge>
          <SampleDataBadge label={t('app.sampleData')} />
          <Badge variant="danger">−0.50</Badge>
          <Badge variant="neutral">Neutral</Badge>
        </div>
      </Card>

      {/* Progress & Input */}
      <Card className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-heading">{t('ds.progressTitle')}</h2>
          <ProgressBar value={25} label="25%" size="sm" />
          <ProgressBar value={62} label="62%" size="md" />
          <ProgressBar value={88} label="88%" size="lg" />
        </div>
        <div className="space-y-3">
          <Input label="বাংলা ইনপুট নমুনা" placeholder="যেমন: সংবিধান ও প্রশাসন" />
          <Input
            label="Validation state"
            defaultValue="invalid@"
            error="সঠিক ইমেইল ঠিকানা লিখুন।"
          />
        </div>
      </Card>

      {/* Typography */}
      <Card className="space-y-3">
        <h2 className="text-lg font-bold text-heading">{t('ds.typoTitle')}</h2>
        <p className="text-3xl font-bold text-heading">বিসিএস অগ্রযাত্রা — প্রস্তুতি থেকে ক্যাডার</p>
        <p className="text-xl font-semibold text-ink">
          পরিকল্পিত অধ্যয়ন ও নিয়মিত অনুশীলনই সাফল্যের চাবিকাঠি।
        </p>
        <p className="text-base text-ink">
          Body copy (16px): প্রিলিমিনারি পরীক্ষায় ২০০ নম্বরের বহুনির্বাচনী প্রশ্ন থাকে। সময় ২ ঘণ্টা এবং প্রতিটি ভুল উত্তরের জন্য ০.৫০ নম্বর কাটা যায়।
        </p>
        <p className="text-sm text-ink-muted">
          Secondary caption (14px): Readable offline via bundled Hind Siliguri + Inter font weights (400–700).
        </p>
      </Card>
    </div>
  );
}
