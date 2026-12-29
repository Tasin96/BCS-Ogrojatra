import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePlatformData } from '../../data/platformStore';
import { formatNumber, formatPercent } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { Badge, SampleDataBadge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

export function SyllabusSection() {
  const { lang } = useLanguage();
  const { subjects, syllabusNodes, completedSyllabusIds, toggleSyllabusNode } = usePlatformData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(
    () => new Set(subjects.slice(0, 3).map((s) => s.id)),
  );

  const completedSet = useMemo(() => new Set(completedSyllabusIds), [completedSyllabusIds]);

  // Build subject -> topics -> subtopics index in O(n)
  const tree = useMemo(() => {
    const subtopicsByParent = new Map<string, typeof syllabusNodes>();
    const topicsBySubject = new Map<string, typeof syllabusNodes>();

    for (const node of syllabusNodes) {
      if (node.level === 'subtopic' && node.parentId) {
        const list = subtopicsByParent.get(node.parentId) ?? [];
        list.push(node);
        subtopicsByParent.set(node.parentId, list);
      } else if (node.level === 'topic') {
        const list = topicsBySubject.get(node.subjectId) ?? [];
        list.push(node);
        topicsBySubject.set(node.subjectId, list);
      }
    }
    return { topicsBySubject, subtopicsByParent };
  }, [syllabusNodes]);

  const query = search.trim().toLowerCase();

  function toggleSubjectExpand(subjectId: string) {
    setExpandedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(subjectId)) next.delete(subjectId);
      else next.add(subjectId);
      return next;
    });
  }

  const prelimSubjects = useMemo(
    () => subjects.filter((s) => s.stageId === 'preliminary'),
    [subjects],
  );

  return (
    <div className="space-y-4">
      <GlassCard padding="sm" className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="syllabus-search"
            name="syllabusSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'টপিক বা সাবটপিক খুঁজুন...' : 'Search topics or subtopics...'}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="min-h-10 w-full rounded-full border border-line pl-9 pr-4 text-sm text-ink placeholder:text-ink-muted/75"
          />
        </div>
        <div className="inline-flex rounded-full border border-line-subtle bg-surface-elevated p-0.5 text-xs">
          {(['all', 'pending', 'done'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setStatusFilter(mode)}
              className={cn(
                'cursor-pointer rounded-full px-3 py-1.5 font-semibold',
                statusFilter === mode ? 'glass-btn-primary border-white/25' : 'text-ink-muted hover:text-ink',
              )}
            >
              <span className="relative z-10">
                {mode === 'all'
                  ? lang === 'bn' ? 'সব' : 'All'
                  : mode === 'pending'
                    ? lang === 'bn' ? 'বাকি' : 'Pending'
                    : lang === 'bn' ? 'সম্পন্ন' : 'Done'}
              </span>
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="space-y-3">
        {prelimSubjects.map((subject) => {
          const topics = tree.topicsBySubject.get(subject.id) ?? [];
          let totalSub = 0;
          let doneSub = 0;
          for (const topic of topics) {
            const subs = tree.subtopicsByParent.get(topic.id) ?? [];
            for (const sub of subs) {
              totalSub += 1;
              if (completedSet.has(sub.id)) doneSub += 1;
            }
          }
          const pct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;
          const isExpanded = expandedSubjects.has(subject.id) || query.length > 0;

          const filteredTopics = topics
            .map((topic) => ({
              topic,
              subtopics: (tree.subtopicsByParent.get(topic.id) ?? []).filter((sub) => {
                const matchesSearch =
                  !query ||
                  sub.titleBn.toLowerCase().includes(query) ||
                  sub.titleEn.toLowerCase().includes(query) ||
                  topic.titleBn.toLowerCase().includes(query) ||
                  topic.titleEn.toLowerCase().includes(query);
                const isDone = completedSet.has(sub.id);
                const matchesStatus =
                  statusFilter === 'all' ||
                  (statusFilter === 'done' ? isDone : !isDone);
                return matchesSearch && matchesStatus;
              }),
            }))
            .filter((entry) => entry.subtopics.length > 0);

          if ((query || statusFilter !== 'all') && filteredTopics.length === 0) {
            return null;
          }

          return (
            <GlassCard key={subject.id} variant="reading" padding="sm">
              <button
                type="button"
                onClick={() => toggleSubjectExpand(subject.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-heading">
                      {lang === 'bn' ? subject.nameBn : subject.nameEn}
                    </h2>
                    <p className="text-xs text-ink-muted">
                      {formatNumber(doneSub, lang)}/{formatNumber(totalSub, lang)}{' '}
                      {lang === 'bn' ? 'সাবটপিক সম্পন্ন' : 'subtopics completed'} ({formatPercent(pct, lang)})
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="accent">
                    {formatNumber(subject.marks, lang)} {lang === 'bn' ? 'নম্বর' : 'marks'}
                  </Badge>
                </div>
              </button>

              <div className="mt-2.5">
                <ProgressBar value={pct} label={lang === 'bn' ? subject.nameBn : subject.nameEn} size="sm" />
              </div>

              {isExpanded ? (
                <div className="mt-4 space-y-3 border-t border-line-subtle pt-3">
                  {filteredTopics.map(({ topic, subtopics }) => (
                    <div key={topic.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-ink">
                          {lang === 'bn' ? topic.titleBn : topic.titleEn}
                        </h3>
                        {topic.isSample ? (
                          <SampleDataBadge label={lang === 'bn' ? 'নমুনা' : 'Sample'} />
                        ) : null}
                      </div>
                      <ul className="space-y-1.5 pl-2 sm:pl-4">
                        {subtopics.map((sub) => {
                          const checked = completedSet.has(sub.id);
                          const subLabel = lang === 'bn' ? sub.titleBn : sub.titleEn;
                          return (
                            <li
                              key={sub.id}
                              className="flex items-center gap-3 rounded-xl border border-line-subtle/60 bg-surface-elevated px-3 py-2"
                            >
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={subLabel}
                                onClick={() => toggleSyllabusNode(sub.id)}
                                className={cn(
                                  'flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors',
                                  checked
                                    ? 'border-[#A65F70] bg-[#A65F70] text-white'
                                    : 'border-line bg-surface',
                                )}
                              >
                                {checked ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                              </button>
                              <span
                                className={cn(
                                  'flex-1 text-sm',
                                  checked ? 'text-ink-muted line-through' : 'text-ink',
                                )}
                              >
                                {subLabel}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
