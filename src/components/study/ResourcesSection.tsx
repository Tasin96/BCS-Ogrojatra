import { useMemo, useState } from 'react';
import { ExternalLink, Globe, Library, Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  BCS_RESOURCES,
  RESOURCE_CATEGORIES,
  type ResourceCategoryId,
} from '../../data/resourcesCatalog';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

export function ResourcesSection() {
  const { lang } = useLanguage();
  const [category, setCategory] = useState<'all' | ResourceCategoryId>('all');
  const [officialOnly, setOfficialOnly] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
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
    <div className="space-y-4">
      <GlassCard variant="reading" className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-accent-soft text-[#A65F70]">
            <Library className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn'
                ? 'বিসিএস প্রস্তুতির যাচাইকৃত রিসোর্স হাব'
                : 'Verified BCS Preparation Resources'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              {lang === 'bn'
                ? 'সকল সরকারি পাঠ্যবই, সংবিধান, পরিসংখ্যান, মুক্ত ই-লার্নিং ও বৈধ প্রশ্ন আর্কাইভ — কোনো পাইরেটেড বই নয়।'
                : 'Official textbooks, law archives, economic data, open e-learning & legal question archives — zero pirated books.'}
            </p>
          </div>
        </div>
        <Badge variant="success">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {formatNumber(BCS_RESOURCES.length, lang)}{' '}
          {lang === 'bn' ? 'টি বৈধ উৎস' : 'verified links'}
        </Badge>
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
                lang === 'bn' ? 'রিসোর্স বা ডোমেইন খুঁজুন...' : 'Search resources or domain...'
              }
              style={{ backgroundColor: 'var(--glass-input-bg)' }}
              className="min-h-9 w-full rounded-full border border-line pl-9 pr-3.5 text-sm text-ink"
            />
          </div>
          <button
            type="button"
            onClick={() => setOfficialOnly((prev) => !prev)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              officialOnly ? 'glass-btn-primary border-white/25' : 'glass-btn-secondary',
            )}
          >
            <span className="relative z-10">
              {lang === 'bn' ? 'কেবল সরকারি উৎস' : 'Official Govt Only'}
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

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Library className="h-5 w-5" aria-hidden="true" />}
          title={lang === 'bn' ? 'কোনো রিসোর্স পাওয়া যায়নি' : 'No matching resources'}
          actionLabel={lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Clear filters'}
          onAction={() => {
            setCategory('all');
            setOfficialOnly(false);
            setSearch('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((res) => (
            <GlassCard key={res.id} variant="reading" className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={res.isOfficial ? 'accent' : 'soft'}>
                    {res.isOfficial
                      ? lang === 'bn' ? 'সরকারি / অফিশিয়াল' : 'Official'
                      : lang === 'bn' ? 'পাবলিক আর্কাইভ' : 'Public Archive'}
                  </Badge>
                  <Badge variant="neutral">{lang === 'bn' ? res.typeBn : res.typeEn}</Badge>
                </div>
                <h3 className="text-base font-bold leading-snug text-ink">
                  {lang === 'bn' ? res.titleBn : res.titleEn}
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {lang === 'bn' ? res.descriptionBn : res.descriptionEn}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-3">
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
                  {lang === 'bn' ? 'ভিজিট করুন' : 'Open'}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
