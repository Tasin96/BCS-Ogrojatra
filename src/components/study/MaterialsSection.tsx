import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  Bookmark,
  ExternalLink,
  FileUp,
  Highlighter,
  Printer,
  Star,
  Video,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { formatShortDate } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { useToast } from '../ui/Toast';

const PRIORITY_NOTE_IDS: readonly string[] = [
  'note-super-one-liners',
  'note-bd-constitution-schedules-amendments',
  'note-bd-constitution-articles',
  'note-bd-history-timeline',
  'note-bn-authors-pseudonyms',
  'note-bn-lit-eras',
  'note-en-literature-authors-works',
  'note-en-grammar-rules',
  'note-math-algebra-geometry-shortcuts',
  'note-math-formulas',
  'note-ict-network-security',
  'note-intl-orgs-hq',
  'note-sci-biology-chem',
  'note-world-geo-capitals-straits',
];

const PRIORITY_NOTE_RANK = new Map<string, number>(
  PRIORITY_NOTE_IDS.map((id, index) => [id, index]),
);

export function MaterialsSection() {
  const { lang } = useLanguage();
  const { showToast } = useToast();
  const {
    subjects,
    notes,
    noteAnnotations,
    toggleNoteBookmark,
    toggleNoteHighlight,
  } = usePlatformData();

  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [localPdfUrl, setLocalPdfUrl] = useState<string | null>(null);
  const [localPdfName, setLocalPdfName] = useState<string>('');

  useEffect(() => {
    return () => {
      if (localPdfUrl) URL.revokeObjectURL(localPdfUrl);
    };
  }, [localPdfUrl]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof subjects)[number]>();
    for (const s of subjects) map.set(s.id, s);
    return map;
  }, [subjects]);

  const filteredNotes = useMemo(
    () =>
      notes
        .filter((note) => {
          if (subjectFilter !== 'all' && note.subjectId !== subjectFilter) return false;
          if (onlyBookmarked && !noteAnnotations[note.id]?.isBookmarked) return false;
          return true;
        })
        .sort((a, b) => {
          const rankA = PRIORITY_NOTE_RANK.get(a.id) ?? Number.MAX_SAFE_INTEGER;
          const rankB = PRIORITY_NOTE_RANK.get(b.id) ?? Number.MAX_SAFE_INTEGER;
          return rankA - rankB;
        }),
    [notes, subjectFilter, onlyBookmarked, noteAnnotations],
  );

  const activeNote =
    filteredNotes.find((n) => n.id === activeNoteId) ?? filteredNotes[0] ?? null;

  function handlePdfFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    if (file.type !== 'application/pdf') {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে কেবল PDF ফাইল নির্বাচন করুন।' : 'Please choose a valid PDF file.', 'error');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showToast(lang === 'bn' ? 'PDF ফাইল ২৫MB-এর কম হতে হবে।' : 'PDF file must be under 25 MB.', 'error');
      return;
    }
    if (localPdfUrl) URL.revokeObjectURL(localPdfUrl);
    setLocalPdfUrl(URL.createObjectURL(file));
    setLocalPdfName(file.name);
  }

  return (
    <div className="space-y-4">
      {/* Filter & Local PDF Reader bar */}
      <GlassCard padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="materials-subject-filter"
            aria-label={lang === 'bn' ? 'বিষয় নির্বাচন' : 'Filter by subject'}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-9 rounded-full border border-line px-3.5 text-xs font-medium text-ink"
          >
            <option value="all">{lang === 'bn' ? 'সকল বিষয়' : 'All subjects'}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>

          <GlassButton
            variant={onlyBookmarked ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            leftIcon={<Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {lang === 'bn' ? 'সংরক্ষিত' : 'Bookmarked'}
          </GlassButton>
        </div>

        <label className="glass-btn-secondary inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold">
          <FileUp className="h-4 w-4 text-[#A65F70]" aria-hidden="true" />
          <span>{lang === 'bn' ? 'নিজস্ব PDF খুলুন' : 'Open local PDF'}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handlePdfFile}
            className="sr-only"
          />
        </label>
      </GlassCard>

      {/* Built-in PDF reader (95% solid reading surface, zero blur) */}
      {localPdfUrl ? (
        <GlassCard variant="reading" padding="sm" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-bold text-heading">
              PDF: {localPdfName}
            </p>
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => {
                URL.revokeObjectURL(localPdfUrl);
                setLocalPdfUrl(null);
                setLocalPdfName('');
              }}
              leftIcon={<X className="h-4 w-4" />}
            >
              {lang === 'bn' ? 'বন্ধ' : 'Close'}
            </GlassButton>
          </div>
          <iframe
            src={localPdfUrl}
            title={localPdfName}
            className="h-[520px] w-full rounded-xl border border-line-subtle bg-white"
          />
        </GlassCard>
      ) : null}

      {/* Notes list + Reading Surface viewer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {filteredNotes.map((note) => {
            const subj = subjectMap.get(note.subjectId);
            const ann = noteAnnotations[note.id];
            const isSelected = activeNote?.id === note.id;

            return (
              <button
                key={note.id}
                type="button"
                onClick={() => setActiveNoteId(note.id)}
                className={cn(
                  'w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all',
                  isSelected
                    ? 'glass-chip-accent shadow-sm'
                    : 'glass-compact hover:border-line',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PRIORITY_NOTE_RANK.has(note.id) ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#713B4B] px-2 py-0.5 text-[10px] font-bold text-white">
                        <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        {lang === 'bn' ? 'গুরুত্বপূর্ণ' : 'Priority'}
                      </span>
                    ) : null}
                    <span className="text-xs font-semibold opacity-80">
                      {note.id === 'note-super-one-liners'
                        ? lang === 'bn'
                          ? 'সকল ১০ বিষয়'
                          : 'All 10 Subjects'
                        : subj
                          ? lang === 'bn'
                            ? subj.nameBn
                            : subj.nameEn
                          : ''}
                    </span>
                  </div>
                  {ann?.isBookmarked ? (
                    <Bookmark className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                  ) : null}
                </div>
                <p className="mt-1 text-sm font-bold leading-snug">
                  {lang === 'bn' ? note.titleBn : note.titleEn}
                </p>
                <p className="mt-1 line-clamp-2 text-xs opacity-80">
                  {lang === 'bn' ? note.summaryBn : note.summaryEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* High-readability 95% opaque NO-BLUR reading panel */}
        <div className="lg:col-span-8">
          {activeNote ? (
            <GlassCard variant="reading" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">
                      {activeNote.id === 'note-super-one-liners'
                        ? lang === 'bn'
                          ? 'সকল ১০ বিষয় (সমন্বিত)'
                          : 'All 10 Subjects (Combined)'
                        : subjectMap.get(activeNote.subjectId)
                          ? lang === 'bn'
                            ? subjectMap.get(activeNote.subjectId)!.nameBn
                            : subjectMap.get(activeNote.subjectId)!.nameEn
                          : ''}
                    </Badge>
                    {PRIORITY_NOTE_RANK.has(activeNote.id) ? (
                      <Badge variant="soft">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        {lang === 'bn' ? 'সর্বোচ্চ গুরুত্বপূর্ণ' : 'Top Priority'}
                      </Badge>
                    ) : null}
                    {activeNote.isSample ? (
                      <SampleDataBadge label={lang === 'bn' ? 'নমুনা তথ্য' : 'Sample Data'} />
                    ) : null}
                  </div>
                  <h2 className="text-xl font-bold text-heading">
                    {lang === 'bn' ? activeNote.titleBn : activeNote.titleEn}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => window.print()}
                    leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
                    className="no-print"
                  >
                    {lang === 'bn' ? 'প্রিন্ট / PDF' : 'Print / PDF'}
                  </GlassButton>
                  <GlassButton
                    variant={noteAnnotations[activeNote.id]?.isBookmarked ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => toggleNoteBookmark(activeNote.id)}
                    leftIcon={
                      <Bookmark
                        className={cn(
                          'h-4 w-4',
                          noteAnnotations[activeNote.id]?.isBookmarked && 'fill-current',
                        )}
                        aria-hidden="true"
                      />
                    }
                    className="no-print"
                  >
                    {noteAnnotations[activeNote.id]?.isBookmarked
                      ? lang === 'bn' ? 'সংরক্ষিত' : 'Saved'
                      : lang === 'bn' ? 'বুকমার্ক' : 'Bookmark'}
                  </GlassButton>
                </div>
              </div>

              <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <Highlighter className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
                {lang === 'bn'
                  ? 'যেকোনো অনুচ্ছেদে ক্লিক করে হাইলাইট করুন (স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে)।'
                  : 'Click any paragraph below to toggle a highlight (saved automatically).'}
              </p>

              <div className="space-y-3 border-t border-line-subtle pt-4">
                {(lang === 'bn' ? activeNote.bodyBn : activeNote.bodyEn)
                  .split('\n\n')
                  .map((paragraph, idx) => {
                    const isHighlighted =
                      noteAnnotations[activeNote.id]?.highlights.includes(paragraph) ?? false;
                    return (
                      <p
                        key={idx}
                        onClick={() => toggleNoteHighlight(activeNote.id, paragraph)}
                        className={cn(
                          'cursor-pointer rounded-xl px-3.5 py-2.5 text-base leading-relaxed transition-colors',
                          isHighlighted
                            ? 'border border-[#A65F70]/45 bg-[#DDAEAD]/55 text-[#2B1D21]'
                            : 'text-ink hover:bg-brand-accent-soft/45',
                        )}
                      >
                        {paragraph}
                      </p>
                    );
                  })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4 text-xs text-ink-muted">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    {lang === 'bn' ? 'সূত্র' : 'Source'}: {activeNote.sourceLabel}
                  </span>
                  <span>
                    {lang === 'bn' ? 'হালনাগাদ' : 'Updated'}:{' '}
                    {formatShortDate(activeNote.updatedAt, lang)}
                  </span>
                </div>
                {activeNote.videoUrl ? (
                  <a
                    href={activeNote.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-btn-secondary inline-flex min-h-8 items-center gap-1.5 px-3 text-xs font-semibold"
                  >
                    <Video className="h-3.5 w-3.5 text-[#A65F70]" aria-hidden="true" />
                    {lang === 'bn' ? 'ভিডিও অনুসন্ধান' : 'Related video'}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </GlassCard>
          ) : (
            <GlassCard variant="reading" className="text-center text-sm text-ink-muted">
              {lang === 'bn' ? 'এই ফিল্টারে কোনো নোট পাওয়া যায়নি।' : 'No notes match this filter.'}
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
