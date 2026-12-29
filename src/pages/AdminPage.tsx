import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  FileSpreadsheet,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ExamStage, ExamSubject } from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { usePlatformData } from '../data/platformStore';
import { parseQuestionsCsv, QUESTION_CSV_TEMPLATE } from '../lib/csv';
import { isSafeHttpUrl } from '../lib/url';
import { formatNumber, formatShortDate } from '../lib/format';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { Badge, SampleDataBadge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';

type AdminTab = 'structure' | 'questions' | 'csv' | 'notices';

export function AdminPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    stages,
    subjects,
    questions,
    notices,
    updateExamStage,
    updateExamSubject,
    upsertQuestion,
    bulkImportQuestions,
    deleteQuestion,
    upsertNotice,
    deleteNotice,
  } = usePlatformData();

  const [tab, setTab] = useState<AdminTab>('structure');

  // Exam stage editing drafts
  const [stageDrafts, setStageDrafts] = useState<Record<string, ExamStage>>({});
  const [subjectDrafts, setSubjectDrafts] = useState<Record<string, ExamSubject>>({});

  const prelimSubjects = useMemo(
    () => subjects.filter((s) => s.stageId === 'preliminary'),
    [subjects],
  );
  const writtenSubjects = useMemo(
    () => subjects.filter((s) => s.stageId === 'written_general'),
    [subjects],
  );
  const prelimTotal = useMemo(
    () => prelimSubjects.reduce((sum, s) => sum + s.marks, 0),
    [prelimSubjects],
  );
  const writtenTotal = useMemo(
    () => writtenSubjects.reduce((sum, s) => sum + s.marks, 0),
    [writtenSubjects],
  );

  // Quick Add MCQ form
  const [qSubjectId, setQSubjectId] = useState(prelimSubjects[0]?.id ?? '');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qExplain, setQExplain] = useState('');
  const [qSource, setQSource] = useState('অ্যাডমিন এন্ট্রি');

  // CSV bulk import state
  const [csvText, setCsvText] = useState('');
  const [csvErrors, setCsvErrors] = useState<Array<{ rowNumber: number; message: string }>>([]);
  const [csvPreviewCount, setCsvPreviewCount] = useState<number | null>(null);

  // Notice form
  const [nTitleBn, setNTitleBn] = useState('');
  const [nTitleEn, setNTitleEn] = useState('');
  const [nUrl, setNUrl] = useState('https://bpsc.gov.bd');

  const subjectCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of prelimSubjects) map.set(s.code, s.id);
    return map;
  }, [prelimSubjects]);

  function downloadTemplate() {
    const blob = new Blob([QUESTION_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bcs-ogrojatra-questions-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleCsvFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      showToast(lang === 'bn' ? 'কেবল .csv ফাইল নির্বাচন করুন।' : 'Please choose a valid .csv file.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast(lang === 'bn' ? 'CSV ফাইল সর্বোচ্চ ২MB হতে পারবে।' : 'CSV file must be 2 MB or smaller.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result ?? ''));
    reader.onerror = () =>
      showToast(lang === 'bn' ? 'CSV ফাইল পড়া যায়নি।' : 'Failed to read CSV file.', 'error');
    reader.readAsText(file, 'utf-8');
  }

  async function handleImportCsv() {
    const res = parseQuestionsCsv(csvText, subjectCodeMap);
    setCsvErrors(res.errors);
    setCsvPreviewCount(res.items.length);
    if (res.items.length > 0) {
      try {
        await bulkImportQuestions(res.items);
        showToast(
          lang === 'bn'
            ? `${formatNumber(res.items.length, lang)}টি প্রশ্ন সফলভাবে আমদানি হয়েছে।`
            : `Imported ${res.items.length} questions successfully.`,
          'success',
        );
        setCsvText('');
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : lang === 'bn' ? 'ডাটাবেসে ইম্পোর্ট ব্যর্থ হয়েছে।' : 'Database import failed.',
          'error',
        );
      }
    } else if (res.errors.length > 0) {
      showToast(lang === 'bn' ? 'CSV ফাইলে ত্রুটি পাওয়া গেছে।' : 'CSV contains validation errors.', 'error');
    }
  }

  async function handleAddQuestion(e: FormEvent) {
    e.preventDefault();
    if (!qPrompt.trim() || !qOptA.trim() || !qOptB.trim() || !qOptC.trim() || !qOptD.trim()) {
      showToast(lang === 'bn' ? 'সবগুলো আবশ্যক ঘর পূরণ করুন।' : 'Fill all required fields.', 'error');
      return;
    }
    try {
      await upsertQuestion({
        subjectId: qSubjectId || prelimSubjects[0]?.id || subjects[0]!.id,
        topicNodeId: null,
        questionType: 'practice',
        examYearLabel: '',
        difficulty: 'medium',
        promptBn: qPrompt.trim(),
        promptEn: qPrompt.trim(),
        options: [
          { bn: qOptA.trim(), en: qOptA.trim() },
          { bn: qOptB.trim(), en: qOptB.trim() },
          { bn: qOptC.trim(), en: qOptC.trim() },
          { bn: qOptD.trim(), en: qOptD.trim() },
        ],
        correctOptionIndex: qCorrect,
        explanationBn: qExplain.trim(),
        explanationEn: qExplain.trim(),
        sourceLabel: qSource.trim() || 'Admin Verified Entry',
        sourceUrl: null,
        isSample: false,
      });
      setQPrompt('');
      setQOptA('');
      setQOptB('');
      setQOptC('');
      setQOptD('');
      setQExplain('');
      showToast(lang === 'bn' ? 'নতুন প্রশ্ন যুক্ত হয়েছে।' : 'Question added.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : lang === 'bn' ? 'প্রশ্ন সংরক্ষণ ব্যর্থ।' : 'Failed to save question.', 'error');
    }
  }

  async function handleAddNotice(e: FormEvent) {
    e.preventDefault();
    if (!nTitleBn.trim() || !isSafeHttpUrl(nUrl)) {
      showToast(lang === 'bn' ? 'সঠিক শিরোনাম ও বৈধ https লিংক দিন।' : 'Enter title and valid http(s) URL.', 'error');
      return;
    }
    try {
      await upsertNotice({
        titleBn: nTitleBn.trim(),
        titleEn: nTitleEn.trim() || nTitleBn.trim(),
        summaryBn: '',
        summaryEn: '',
        category: 'circular',
        sourceLabel: 'Bangladesh Public Service Commission',
        sourceUrl: nUrl.trim(),
        publishedAt: new Date().toISOString(),
        isSample: false,
      });
      setNTitleBn('');
      setNTitleEn('');
      showToast(lang === 'bn' ? 'নোটিশ প্রকাশিত হয়েছে।' : 'Notice published.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : lang === 'bn' ? 'নোটিশ প্রকাশ ব্যর্থ।' : 'Failed to publish notice.', 'error');
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <GlassCard variant="reading" padding="lg" className="mx-auto max-w-lg space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-heading">
          {lang === 'bn' ? 'অ্যাডমিন অনুমতি প্রয়োজন' : 'Admin Access Required'}
        </h1>
        <p className="text-sm text-ink-muted">
          {lang === 'bn'
            ? 'এই পৃষ্ঠাটি কেবল অনুমোদিত অ্যাডমিন অ্যাকাউন্টের জন্য সংরক্ষিত।'
            : 'This panel is restricted to accounts with the admin role.'}
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading sm:text-3xl">
            {lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {lang === 'bn'
              ? 'পরীক্ষার কাঠামো সম্পাদনা, প্রশ্ন ও নোটিশ পরিচালনা এবং CSV বাল্ক ইম্পোর্ট।'
              : 'Edit exam structure, manage questions & notices, and bulk-import via CSV.'}
          </p>
        </div>
        <Badge variant="accent">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'bn' ? 'রোল-ভিত্তিক RLS সুরক্ষিত' : 'Role-protected RLS'}
        </Badge>
      </div>

      <div className="no-scrollbar overflow-x-auto pb-1">
        <Tabs
          ariaLabel="Admin sections"
          value={tab}
          onChange={setTab}
          items={[
            { id: 'structure', label: lang === 'bn' ? 'পরীক্ষার কাঠামো' : 'Exam Structure' },
            { id: 'questions', label: lang === 'bn' ? 'প্রশ্ন পরিচালনা' : 'Questions' },
            { id: 'csv', label: lang === 'bn' ? 'CSV ইম্পোর্ট' : 'CSV Import' },
            { id: 'notices', label: lang === 'bn' ? 'নোটিশ' : 'Notices' },
          ]}
        />
      </div>

      {/* Editable DB-driven Exam Structure */}
      {tab === 'structure' ? (
        <div className="space-y-4">
          <GlassCard className="space-y-3">
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'পরীক্ষার ধাপসমূহ (সম্পাদনাযোগ্য)' : 'Exam Stages (Editable)'}
            </h2>
            {stages.map((stage) => {
              const draft = stageDrafts[stage.id] ?? stage;
              return (
                <div
                  key={stage.id}
                  className="glass-compact grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4">
                    <p className="text-sm font-bold text-ink">
                      {lang === 'bn' ? stage.nameBn : stage.nameEn}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {stage.sourceLabel} • {formatShortDate(stage.updatedAt, lang)}
                    </p>
                  </div>
                  <label className="text-xs text-ink-muted sm:col-span-2">
                    {lang === 'bn' ? 'মোট নম্বর' : 'Marks'}
                    <input
                      id={`stage-marks-${stage.id}`}
                      name={`stageMarks_${stage.id}`}
                      type="number"
                      value={draft.totalMarks}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [stage.id]: { ...draft, totalMarks: Number(e.target.value) },
                        }))
                      }
                      style={{ backgroundColor: 'var(--glass-input-bg)' }}
                      className="mt-1 min-h-9 w-full rounded-lg border border-line px-2 text-sm text-ink"
                    />
                  </label>
                  <label className="text-xs text-ink-muted sm:col-span-2">
                    {lang === 'bn' ? 'সময় (মিনিট)' : 'Duration (min)'}
                    <input
                      id={`stage-duration-${stage.id}`}
                      name={`stageDuration_${stage.id}`}
                      type="number"
                      value={draft.durationMinutes ?? ''}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [stage.id]: {
                            ...draft,
                            durationMinutes: e.target.value ? Number(e.target.value) : null,
                          },
                        }))
                      }
                      style={{ backgroundColor: 'var(--glass-input-bg)' }}
                      className="mt-1 min-h-9 w-full rounded-lg border border-line px-2 text-sm text-ink"
                    />
                  </label>
                  <label className="text-xs text-ink-muted sm:col-span-2">
                    {lang === 'bn' ? 'নেগেটিভ' : 'Negative'}
                    <input
                      id={`stage-neg-${stage.id}`}
                      name={`stageNeg_${stage.id}`}
                      type="number"
                      step="0.05"
                      value={draft.negativeMarkPerWrong}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [stage.id]: { ...draft, negativeMarkPerWrong: Number(e.target.value) },
                        }))
                      }
                      style={{ backgroundColor: 'var(--glass-input-bg)' }}
                      className="mt-1 min-h-9 w-full rounded-lg border border-line px-2 text-sm text-ink"
                    />
                  </label>
                  <GlassButton
                    size="sm"
                    leftIcon={<Save className="h-3.5 w-3.5" />}
                    onClick={() => {
                      if (!Number.isFinite(draft.totalMarks) || draft.totalMarks <= 0) {
                        showToast(lang === 'bn' ? 'মোট নম্বর অবশ্যই ০-এর বেশি হতে হবে।' : 'Total marks must be greater than 0.', 'error');
                        return;
                      }
                      if (draft.durationMinutes !== null && (!Number.isFinite(draft.durationMinutes) || draft.durationMinutes <= 0)) {
                        showToast(lang === 'bn' ? 'সময় অবশ্যই ০ মিনিটের বেশি হতে হবে।' : 'Duration must be greater than 0 minutes.', 'error');
                        return;
                      }
                      if (!Number.isFinite(draft.negativeMarkPerWrong) || draft.negativeMarkPerWrong < 0) {
                        showToast(lang === 'bn' ? 'নেগেটিভ মার্ক ঋণাত্মক হতে পারবে না।' : 'Negative mark cannot be negative.', 'error');
                        return;
                      }
                      void updateExamStage(draft)
                        .then(() => showToast(lang === 'bn' ? 'কাঠামো সংরক্ষিত হয়েছে।' : 'Stage updated.', 'success'))
                        .catch((err: unknown) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'));
                    }}
                    className="sm:col-span-2"
                  >
                    {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                  </GlassButton>
                </div>
              );
            })}
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn' ? 'প্রিলিমিনারি বিষয়ভিত্তিক নম্বর বণ্টন' : 'Preliminary Subject Allocations'}
              </h2>
              <Badge variant={prelimTotal === 200 ? 'accent' : 'warning'}>
                {lang === 'bn' ? 'মোট' : 'Total'}: {formatNumber(prelimTotal, lang)}
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {prelimSubjects.map((subj) => {
                const draft = subjectDrafts[subj.id] ?? subj;
                return (
                  <div key={subj.id} className="glass-compact flex items-center gap-2 p-2.5">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                      {lang === 'bn' ? subj.nameBn : subj.nameEn}
                    </span>
                    <input
                      id={`subj-marks-${subj.id}`}
                      name={`subjMarks_${subj.code}`}
                      type="number"
                      value={draft.marks}
                      aria-label={lang === 'bn' ? `${subj.nameBn} নম্বর` : `${subj.nameEn} marks`}
                      onChange={(e) =>
                        setSubjectDrafts((prev) => ({
                          ...prev,
                          [subj.id]: { ...draft, marks: Number(e.target.value) },
                        }))
                      }
                      style={{ backgroundColor: 'var(--glass-input-bg)' }}
                      className="min-h-8 w-20 rounded-lg border border-line px-2 text-sm text-ink"
                    />
                    <GlassButton
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        if (!Number.isFinite(draft.marks) || draft.marks <= 0) {
                          showToast(lang === 'bn' ? 'বিষয়ের নম্বর অবশ্যই ০-এর বেশি হতে হবে।' : 'Subject marks must be greater than 0.', 'error');
                          return;
                        }
                        void updateExamSubject(draft)
                          .then(() => showToast(lang === 'bn' ? 'বিষয়ের নম্বর আপডেট হয়েছে।' : 'Subject saved.', 'success'))
                          .catch((err: unknown) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'));
                      }}
                    >
                      {lang === 'bn' ? 'সেভ' : 'Save'}
                    </GlassButton>
                  </div>
                );
              })}
            </div>

            {writtenSubjects.length > 0 ? (
              <div className="space-y-3 border-t border-line-subtle pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-heading">
                    {lang === 'bn' ? 'লিখিত পরীক্ষা (সাধারণ ক্যাডার) নম্বর বণ্টন' : 'Written (General Cadre) Paper Allocations'}
                  </h3>
                  <Badge variant={writtenTotal === 900 ? 'accent' : 'warning'}>
                    {lang === 'bn' ? 'মোট' : 'Total'}: {formatNumber(writtenTotal, lang)}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {writtenSubjects.map((subj) => {
                    const draft = subjectDrafts[subj.id] ?? subj;
                    return (
                      <div key={subj.id} className="glass-compact flex items-center gap-2 p-2.5">
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                          {lang === 'bn' ? subj.nameBn : subj.nameEn}
                        </span>
                        <input
                          id={`subj-marks-${subj.id}`}
                          name={`subjMarks_${subj.code}`}
                          type="number"
                          value={draft.marks}
                          aria-label={lang === 'bn' ? `${subj.nameBn} নম্বর` : `${subj.nameEn} marks`}
                          onChange={(e) =>
                            setSubjectDrafts((prev) => ({
                              ...prev,
                              [subj.id]: { ...draft, marks: Number(e.target.value) },
                            }))
                          }
                          style={{ backgroundColor: 'var(--glass-input-bg)' }}
                          className="min-h-8 w-20 rounded-lg border border-line px-2 text-sm text-ink"
                        />
                        <GlassButton
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (!Number.isFinite(draft.marks) || draft.marks <= 0) {
                              showToast(lang === 'bn' ? 'বিষয়ের নম্বর অবশ্যই ০-এর বেশি হতে হবে।' : 'Subject marks must be greater than 0.', 'error');
                              return;
                            }
                            void updateExamSubject(draft)
                              .then(() => showToast(lang === 'bn' ? 'বিষয়ের নম্বর আপডেট হয়েছে।' : 'Subject saved.', 'success'))
                              .catch((err: unknown) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'));
                          }}
                        >
                          {lang === 'bn' ? 'সেভ' : 'Save'}
                        </GlassButton>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </GlassCard>
        </div>
      ) : null}

      {/* Add / Delete Questions */}
      {tab === 'questions' ? (
        <div className="space-y-4">
          <GlassCard>
            <h2 className="mb-3 text-lg font-bold text-heading">
              {lang === 'bn' ? 'নতুন MCQ যুক্ত করুন' : 'Add New MCQ'}
            </h2>
            <form onSubmit={(e) => void handleAddQuestion(e)} className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <select
                  id="admin-q-subject"
                  name="qSubjectId"
                  aria-label={lang === 'bn' ? 'বিষয়' : 'Subject'}
                  value={qSubjectId}
                  onChange={(e) => setQSubjectId(e.target.value)}
                  style={{ backgroundColor: 'var(--glass-input-bg)' }}
                  className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink"
                >
                  {prelimSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'bn' ? s.nameBn : s.nameEn}
                    </option>
                  ))}
                </select>
                <input
                  id="admin-q-source"
                  name="qSource"
                  value={qSource}
                  onChange={(e) => setQSource(e.target.value)}
                  placeholder={lang === 'bn' ? 'তথ্যসূত্র (Source)' : 'Source label'}
                  style={{ backgroundColor: 'var(--glass-input-bg)' }}
                  className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink"
                />
              </div>
              <textarea
                id="admin-q-prompt"
                name="qPrompt"
                rows={2}
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder={lang === 'bn' ? 'প্রশ্ন লিখুন...' : 'Question prompt...'}
                style={{ backgroundColor: 'var(--glass-input-bg)' }}
                className="w-full rounded-xl border border-line p-3 text-sm text-ink"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input id="admin-q-opt-a" name="qOptA" value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Option A / ক" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-9 rounded-xl border border-line px-3 text-sm text-ink" />
                <input id="admin-q-opt-b" name="qOptB" value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Option B / খ" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-9 rounded-xl border border-line px-3 text-sm text-ink" />
                <input id="admin-q-opt-c" name="qOptC" value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="Option C / গ" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-9 rounded-xl border border-line px-3 text-sm text-ink" />
                <input id="admin-q-opt-d" name="qOptD" value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="Option D / ঘ" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-9 rounded-xl border border-line px-3 text-sm text-ink" />
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <select
                  id="admin-q-correct"
                  name="qCorrect"
                  aria-label={lang === 'bn' ? 'সঠিক উত্তর' : 'Correct option'}
                  value={qCorrect}
                  onChange={(e) => setQCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}
                  style={{ backgroundColor: 'var(--glass-input-bg)' }}
                  className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink"
                >
                  <option value={0}>{lang === 'bn' ? 'সঠিক: ক / A' : 'Correct: A'}</option>
                  <option value={1}>{lang === 'bn' ? 'সঠিক: খ / B' : 'Correct: B'}</option>
                  <option value={2}>{lang === 'bn' ? 'সঠিক: গ / C' : 'Correct: C'}</option>
                  <option value={3}>{lang === 'bn' ? 'সঠিক: ঘ / D' : 'Correct: D'}</option>
                </select>
                <input
                  id="admin-q-explain"
                  name="qExplain"
                  value={qExplain}
                  onChange={(e) => setQExplain(e.target.value)}
                  placeholder={lang === 'bn' ? 'ব্যাখ্যা...' : 'Explanation...'}
                  style={{ backgroundColor: 'var(--glass-input-bg)' }}
                  className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2"
                />
              </div>
              <GlassButton type="submit" leftIcon={<Plus className="h-4 w-4" />}>
                {lang === 'bn' ? 'প্রশ্ন সংরক্ষণ করুন' : 'Add Question'}
              </GlassButton>
            </form>
          </GlassCard>

          <GlassCard variant="reading" className="space-y-2.5">
            <p className="text-sm font-bold text-heading">
              {lang === 'bn' ? 'বর্তমান প্রশ্নসমূহ' : 'Current Questions'} ({formatNumber(questions.length, lang)})
            </p>
            <div className="divide-y divide-line-subtle">
              {questions.slice(0, 15).map((q) => (
                <div key={q.id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {lang === 'bn' ? q.promptBn : q.promptEn}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {q.sourceLabel} • {formatShortDate(q.updatedAt, lang)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {q.isSample ? <SampleDataBadge label={lang === 'bn' ? 'নমুনা' : 'Sample'} /> : null}
                    <button
                      type="button"
                      aria-label={lang === 'bn' ? 'প্রশ্ন মুছুন' : 'Delete question'}
                      onClick={() => {
                        void deleteQuestion(q.id)
                          .then(() => showToast(lang === 'bn' ? 'প্রশ্ন মুছে ফেলা হয়েছে।' : 'Question deleted.', 'info'))
                          .catch((err: unknown) =>
                            showToast(err instanceof Error ? err.message : lang === 'bn' ? 'মুছে ফেলা যায়নি।' : 'Delete failed.', 'error'),
                          );
                      }}
                      className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-danger-bg hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      ) : null}

      {/* CSV Bulk Import */}
      {tab === 'csv' ? (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn' ? 'CSV বাল্ক প্রশ্ন ইম্পোর্ট' : 'Bulk Question Import (CSV)'}
              </h2>
            </div>
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={downloadTemplate}
              leftIcon={<Download className="h-4 w-4" />}
            >
              {lang === 'bn' ? 'টেমপ্লেট ডাউনলোড' : 'Download Template'}
            </GlassButton>
          </div>

          <div className="rounded-xl border border-line-subtle bg-brand-accent-soft/35 p-3 text-xs leading-relaxed text-ink">
            <p className="font-bold text-heading">
              {lang === 'bn'
                ? '২০০ প্রশ্নের বিসিএস ব্যাচ শিট ইম্পোর্ট নির্দেশিকা (UTF-8 CSV):'
                : '200-Question BCS Batch Import Guide (UTF-8 CSV):'}
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-muted">
              <li>
                {lang === 'bn'
                  ? 'বিগত ব্যাচের জন্য question_type ঘরে previous_year এবং exam_year_label ঘরে ব্যাচ নম্বর (যেমন 46, 45, 32, 25) লিখুন।'
                  : 'Use question_type=previous_year and exam_year_label (e.g. 46, 45, 32, 25) for historical batches.'}
              </li>
              <li>
                {lang === 'bn'
                  ? 'subject_code মান: bangla, english, bd_affairs, intl_affairs, math, science, ict, mental, ethics, geography।'
                  : 'Valid subject_code values: bangla, english, bd_affairs, intl_affairs, math, science, ict, mental, ethics, geography.'}
              </li>
              <li>
                {lang === 'bn'
                  ? 'correct_option_index হলো 0–3 (0 = ক/A, 1 = খ/B, 2 = গ/C, 3 = ঘ/D); ফাইলটি UTF-8 এনকোডিং ও সর্বোচ্চ ২ MB হতে হবে।'
                  : 'correct_option_index is 0–3 (0=A, 1=B, 2=C, 3=D); save as UTF-8 CSV (max 2 MB).'}
              </li>
            </ul>
          </div>

          <label htmlFor="admin-csv-file" className="glass-btn-secondary inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 text-sm font-semibold">
            <FileSpreadsheet className="h-4 w-4 text-[#A65F70]" />
            <span>{lang === 'bn' ? 'CSV ফাইল নির্বাচন করুন' : 'Choose CSV File'}</span>
            <input id="admin-csv-file" name="csvFile" type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="sr-only" />
          </label>

          <textarea
            id="admin-csv-text"
            name="csvText"
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={QUESTION_CSV_TEMPLATE}
            style={{ backgroundColor: 'var(--glass-input-bg)' }}
            className="w-full rounded-xl border border-line p-3 font-mono text-xs text-ink"
          />

          <GlassButton variant="primary" onClick={() => void handleImportCsv()}>
            {lang === 'bn' ? 'যাচাই ও আমদানি করুন' : 'Validate & Import CSV'}
          </GlassButton>

          {csvPreviewCount !== null ? (
            <p className="text-sm font-medium text-success">
              {lang === 'bn'
                ? `আমদানিকৃত সারি: ${formatNumber(csvPreviewCount, lang)}`
                : `Imported rows: ${csvPreviewCount}`}
            </p>
          ) : null}

          {csvErrors.length > 0 ? (
            <div className="rounded-xl border border-danger/35 bg-danger-bg p-3 text-xs text-danger">
              <p className="font-bold">
                {lang === 'bn' ? 'যাচাইকরণ ত্রুটি:' : 'Validation Errors:'}
              </p>
              <ul className="mt-1 list-disc pl-4">
                {csvErrors.map((err, i) => (
                  <li key={i}>
                    Row {err.rowNumber}: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </GlassCard>
      ) : null}

      {/* Notices Management */}
      {tab === 'notices' ? (
        <div className="space-y-4">
          <GlassCard>
            <h2 className="mb-3 text-lg font-bold text-heading">
              {lang === 'bn' ? 'নতুন বিজ্ঞপ্তি যুক্ত করুন' : 'Publish Notice'}
            </h2>
            <form onSubmit={(e) => void handleAddNotice(e)} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input id="admin-notice-title-bn" name="nTitleBn" value={nTitleBn} onChange={(e) => setNTitleBn(e.target.value)} placeholder="শিরোনাম (বাংলা)" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-4" />
              <input id="admin-notice-title-en" name="nTitleEn" value={nTitleEn} onChange={(e) => setNTitleEn(e.target.value)} placeholder="Title (English)" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-4" />
              <input id="admin-notice-url" name="nUrl" value={nUrl} onChange={(e) => setNUrl(e.target.value)} placeholder="https://bpsc.gov.bd" style={{ backgroundColor: 'var(--glass-input-bg)' }} className="min-h-10 rounded-xl border border-line px-3 text-sm text-ink sm:col-span-2" />
              <GlassButton type="submit" size="sm" className="sm:col-span-2">
                {lang === 'bn' ? 'প্রকাশ করুন' : 'Publish'}
              </GlassButton>
            </form>
          </GlassCard>

          <GlassCard variant="reading" className="divide-y divide-line-subtle">
            {notices.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {lang === 'bn' ? n.titleBn : n.titleEn}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {n.sourceLabel} • {formatShortDate(n.updatedAt, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={lang === 'bn' ? 'নোটিশ মুছুন' : 'Delete notice'}
                  onClick={() => {
                    void deleteNotice(n.id)
                      .then(() => showToast(lang === 'bn' ? 'নোটিশ মুছে ফেলা হয়েছে।' : 'Notice deleted.', 'info'))
                      .catch((err: unknown) => showToast(err instanceof Error ? err.message : 'Delete failed', 'error'));
                  }}
                  className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-danger-bg hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}
