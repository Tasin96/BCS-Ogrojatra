import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Library,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  BCS_PDF_LIBRARY,
  BCS_RESOURCES,
  RESOURCE_CATEGORIES,
  type BcsPdfItem,
  type ResourceCategoryId,
} from '../../data/resourcesCatalog';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

export function ResourcesSection() {
  const { lang } = useLanguage();
  const [category, setCategory] = useState<'all' | ResourceCategoryId>('all');
  const [officialOnly, setOfficialOnly] = useState(false);
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [activePdf, setActivePdf] = useState<BcsPdfItem | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activePdf) {
      readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activePdf]);

  const totalPdfKb = useMemo(
    () => BCS_PDF_LIBRARY.reduce((sum, item) => sum + item.sizeKb, 0),
    [],
  );

  const filteredPdfs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BCS_PDF_LIBRARY.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (officialOnly && !item.isOfficialDoc) return false;
      if (priorityOnly && !item.isPriority) return false;
      if (
        q &&
        !item.titleBn.toLowerCase().includes(q) &&
        !item.titleEn.toLowerCase().includes(q) &&
        !item.descriptionBn.toLowerCase().includes(q) &&
        !item.descriptionEn.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => Number(Boolean(b.isPriority)) - Number(Boolean(a.isPriority)));
  }, [category, officialOnly, priorityOnly, search]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BCS_RESOURCES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (officialOnly && !item.isOfficial) return false;
      if (
        q &&
        !item.titleBn.toLowerCase().includes(q) &&
        !item.titleEn.toLowerCase().includes(q) &&
        !item.descriptionBn.toLowerCase().includes(q) &&
        !item.descriptionEn.toLowerCase().includes(q) &&
        !item.domain.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, officialOnly, search]);

  return (
    <div className="space-y-5">
      {/* Summary Header */}
      <GlassCard variant="reading" className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-accent-soft text-[#A65F70]">
            <Library className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn'
                ? 'ডাউনলোডযোগ্য PDF বই ও নোট লাইব্রেরি'
                : 'Downloadable PDF Library & Verified Resources'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              {lang === 'bn'
                ? 'কোনো বাহ্যিক লিংকে না গিয়ে অ্যাপের ভেতরেই PDF পড়ুন বা অফলাইনে ডাউনলোড করুন — শতভাগ মৌলিক ও বৈধ পাবলিক উপকরণ (কোনো পাইরেটেড বই নয়)।'
                : 'Read PDFs directly inside the app or download for offline study — 100% original & public legal material (zero pirated books).'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="accent">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {formatNumber(BCS_PDF_LIBRARY.length, lang)} PDF ({formatNumber(Math.round(totalPdfKb / 100) / 10, lang)} MB)
          </Badge>
          <Badge variant="success">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {formatNumber(BCS_RESOURCES.length, lang)}{' '}
            {lang === 'bn' ? 'টি বৈধ পোর্টাল' : 'official portals'}
          </Badge>
        </div>
      </GlassCard>

      {/* Search & Category Pills */}
      <GlassCard padding="sm" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-48 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="resources-search"
              name="resourcesSearch"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'bn' ? 'PDF বই, নোট বা পোর্টাল খুঁজুন...' : 'Search PDFs, notes, or portals...'
              }
              style={{ backgroundColor: 'var(--glass-input-bg)' }}
              className="min-h-9 w-full rounded-full border border-line pl-9 pr-3.5 text-sm text-ink"
            />
          </div>
          <button
            type="button"
            aria-pressed={priorityOnly}
            onClick={() => setPriorityOnly((prev) => !prev)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              priorityOnly ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
            )}
          >
            <span className="relative z-10 inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {lang === 'bn' ? 'সর্বোচ্চ গুরুত্বপূর্ণ' : 'Top Priority'}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={officialOnly}
            onClick={() => setOfficialOnly((prev) => !prev)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              officialOnly ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
            )}
          >
            <span className="relative z-10">
              {lang === 'bn' ? 'কেবল সরকারি / দলিল' : 'Official Docs Only'}
            </span>
          </button>
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={cn(
              'shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
              category === 'all' ? 'glass-chip-accent' : 'glass-compact text-ink-muted hover:text-ink',
            )}
          >
            {lang === 'bn' ? 'সব' : 'All'}
          </button>
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={cn(
                'shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
                category === cat.id
                  ? 'glass-chip-accent'
                  : 'glass-compact text-ink-muted hover:text-ink',
              )}
            >
              {lang === 'bn' ? cat.labelBn : cat.labelEn}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* In-App PDF Reader Drawer */}
      {activePdf ? (
        <div ref={readerRef} className="scroll-mt-20">
          <GlassCard variant="reading" padding="sm" className="space-y-3 border-[#713B4B]/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-heading">
                {lang === 'bn' ? activePdf.titleBn : activePdf.titleEn}
              </h3>
              <p className="text-xs text-ink-muted">
                {activePdf.sourceLabel} • {formatNumber(activePdf.sizeKb, lang)} KB
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activePdf.filePath}
                download={activePdf.fileName}
                className="glass-btn-primary inline-flex min-h-8 items-center gap-1.5 px-3 text-xs font-semibold"
              >
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'bn' ? 'ডাউনলোড' : 'Download'}
                </span>
              </a>
              <a
                href={activePdf.filePath}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn-secondary inline-flex min-h-8 items-center gap-1.5 px-3 text-xs font-semibold"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'নতুন ট্যাবে' : 'New Tab'}
              </a>
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={() => setActivePdf(null)}
                leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              >
                {lang === 'bn' ? 'বন্ধ' : 'Close'}
              </GlassButton>
            </div>
          </div>
          <iframe
            src={activePdf.filePath}
            title={lang === 'bn' ? activePdf.titleBn : activePdf.titleEn}
            className="h-[600px] w-full rounded-xl border border-line-subtle bg-white"
          />
          </GlassCard>
        </div>
      ) : null}

      {/* Embedded Downloadable PDF Library Grid */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
          <h3 className="text-base font-bold text-heading sm:text-lg">
            {lang === 'bn'
              ? `ইন-অ্যাপ PDF বই ও নোটসমূহ (${formatNumber(filteredPdfs.length, lang)})`
              : `In-App PDF Booklets & Notes (${filteredPdfs.length})`}
          </h3>
        </div>

        {filteredPdfs.length === 0 ? (
          <GlassCard variant="reading" padding="sm">
            <p className="text-sm text-ink-muted">
              {lang === 'bn'
                ? 'এই ফিল্টারে কোনো PDF পাওয়া যায়নি।'
                : 'No PDF booklets match this filter.'}
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPdfs.map((pdf) => {
              const isOpen = activePdf?.id === pdf.id;
              return (
                <GlassCard
                  key={pdf.id}
                  variant="reading"
                  className={cn(
                    'flex flex-col justify-between gap-3',
                    isOpen && 'ring-2 ring-[#713B4B]',
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pdf.isPriority ? (
                          <Badge variant="soft">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {lang === 'bn' ? 'গুরুত্বপূর্ণ' : 'Priority'}
                          </Badge>
                        ) : null}
                        <Badge variant={pdf.isOfficialDoc ? 'success' : 'accent'}>
                          {lang === 'bn' ? pdf.tagBn : pdf.tagEn}
                        </Badge>
                      </div>
                      <Badge variant="neutral">
                        {formatNumber(pdf.sizeKb, lang)} KB
                      </Badge>
                    </div>
                    <h4 className="text-base font-bold leading-snug text-ink">
                      {lang === 'bn' ? pdf.titleBn : pdf.titleEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {lang === 'bn' ? pdf.descriptionBn : pdf.descriptionEn}
                    </p>
                    <p className="text-[11px] text-ink-muted">{pdf.sourceLabel}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-3">
                    <GlassButton
                      variant="primary"
                      size="sm"
                      onClick={() => setActivePdf(isOpen ? null : pdf)}
                      leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                      className="flex-1"
                    >
                      {isOpen
                        ? lang === 'bn' ? 'বন্ধ করুন' : 'Close'
                        : lang === 'bn' ? 'পড়ুন' : 'Read'}
                    </GlassButton>
                    <a
                      href={pdf.filePath}
                      download={pdf.fileName}
                      className="glass-btn-secondary inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
                      {lang === 'bn' ? 'ডাউনলোড' : 'Download'}
                    </a>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Verified Official Government Portals (for live circulars & large textbooks) */}
      <section className="space-y-3 border-t border-line-subtle pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <h3 className="text-base font-bold text-heading sm:text-lg">
              {lang === 'bn'
                ? 'সরকারি ওয়েব পোর্টাল ও পূর্ণাঙ্গ পাঠ্যবই (NCTB / BPSC)'
                : 'Official Portals & Full Textbooks (NCTB / BPSC)'}
            </h3>
          </div>
        </div>

        {filteredLinks.length === 0 ? (
          <EmptyState
            icon={<Library className="h-5 w-5" aria-hidden="true" />}
            title={lang === 'bn' ? 'কোনো পোর্টাল পাওয়া যায়নি' : 'No matching portals'}
            actionLabel={lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Clear filters'}
            onAction={() => {
              setCategory('all');
              setOfficialOnly(false);
              setPriorityOnly(false);
              setSearch('');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredLinks.map((res) => (
              <GlassCard key={res.id} variant="compact" className="flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={res.isOfficial ? 'accent' : 'soft'}>
                      {res.isOfficial
                        ? lang === 'bn' ? 'সরকারি / অফিশিয়াল' : 'Official'
                        : lang === 'bn' ? 'পাবলিক আর্কাইভ' : 'Public Archive'}
                    </Badge>
                    <Badge variant="neutral">{lang === 'bn' ? res.typeBn : res.typeEn}</Badge>
                  </div>
                  <h4 className="text-sm font-bold leading-snug text-ink sm:text-base">
                    {lang === 'bn' ? res.titleBn : res.titleEn}
                  </h4>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {lang === 'bn' ? res.descriptionBn : res.descriptionEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-2.5">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                    <Globe className="h-3 w-3 text-[#A65F70]" aria-hidden="true" />
                    {res.domain}
                  </span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-btn-secondary inline-flex min-h-8 items-center gap-1.5 px-3 text-xs font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    {lang === 'bn' ? 'ভিজিট' : 'Open'}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
