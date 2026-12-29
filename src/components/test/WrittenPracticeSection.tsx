import { useMemo, useState, type ChangeEvent } from 'react';
import { Check, Eye, EyeOff, FileUp, Save, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { usePlatformData } from '../../data/platformStore';
import { getSupabaseClient } from '../../lib/supabase';
import { SupabasePlatformRepository } from '../../data/repositories/supabasePlatformRepository';
import { formatNumber } from '../../lib/format';
import { cn } from '../../lib/cn';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';

export function WrittenPracticeSection() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { stages, subjects, writtenPrompts, writtenSubmissions, saveWrittenSubmission } =
    usePlatformData();
  const { showToast } = useToast();

  const writtenStage = stages.find((s) => s.id === 'written_general');
  const writtenPapers = useMemo(
    () => subjects.filter((s) => s.stageId === 'written_general'),
    [subjects],
  );
  const writtenPapersTotal = useMemo(
    () => writtenPapers.reduce((sum, p) => sum + p.marks, 0),
    [writtenPapers],
  );
  const [openModelIds, setOpenModelIds] = useState<Set<string>>(new Set());
  const [draftTexts, setDraftTexts] = useState<Record<string, string>>({});
  const [draftFiles, setDraftFiles] = useState<Record<string, string>>({});
  const [storagePaths, setStoragePaths] = useState<Record<string, string>>({});
  const [uploadingPromptId, setUploadingPromptId] = useState<string | null>(null);

  function toggleModelAnswer(id: string) {
    setOpenModelIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function syncSubmissionToSupabase(
    promptId: string,
    payload: {
      answerText: string;
      attachmentName: string | null;
      checkedRubricIds: string[];
      selfScore: number;
    },
    attachmentPath: string | null,
  ) {
    if (!user) return;
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const repo = new SupabasePlatformRepository(client);
      await repo.saveWrittenSubmission(
        user.id,
        { promptId, ...payload, updatedAt: new Date().toISOString() },
        attachmentPath,
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'ক্লাউডে সংরক্ষণ করা যায়নি।'
            : 'Failed to sync submission.',
        'error',
      );
    }
  }

  async function handleFileUpload(promptId: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast(
        lang === 'bn'
          ? 'কেবল PDF, PNG, JPG বা WEBP ফাইল আপলোড করা যাবে।'
          : 'Only PDF, PNG, JPG, or WEBP files are allowed.',
        'error',
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast(lang === 'bn' ? 'ফাইল ৫MB-এর কম হতে হবে।' : 'File must be under 5 MB.', 'error');
      return;
    }

    const existing = writtenSubmissions[promptId];
    const nextPayload = {
      promptId,
      answerText: draftTexts[promptId] ?? existing?.answerText ?? '',
      attachmentName: file.name,
      checkedRubricIds: existing?.checkedRubricIds ?? [],
      selfScore: existing?.selfScore ?? 0,
    };

    const client = user ? getSupabaseClient() : null;
    if (client && user) {
      setUploadingPromptId(promptId);
      try {
        const repo = new SupabasePlatformRepository(client);
        const path = await repo.uploadWrittenAnswerFile(user.id, promptId, file);
        setStoragePaths((prev) => ({ ...prev, [promptId]: path }));
        await repo.saveWrittenSubmission(
          user.id,
          { ...nextPayload, updatedAt: new Date().toISOString() },
          path,
        );
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : lang === 'bn'
              ? 'ফাইল আপলোড ব্যর্থ হয়েছে।'
              : 'File upload failed.',
          'error',
        );
        return;
      } finally {
        setUploadingPromptId(null);
      }
    }

    setDraftFiles((prev) => ({ ...prev, [promptId]: file.name }));
    saveWrittenSubmission(nextPayload);
    showToast(
      client
        ? lang === 'bn'
          ? `নিরাপদ স্টোরেজে আপলোড হয়েছে: ${file.name}`
          : `Uploaded to secure storage: ${file.name}`
        : lang === 'bn'
          ? `লোকালি সংযুক্ত হয়েছে: ${file.name}`
          : `Attached locally: ${file.name}`,
      'success',
    );
  }

  return (
    <div className="space-y-4">
      <GlassCard padding="sm" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-heading">
              {lang === 'bn' ? 'লিখিত পরীক্ষা অনুশীলন' : 'Written Exam Practice'}
            </h2>
            <p className="text-xs text-ink-muted">
              {writtenStage
                ? `${lang === 'bn' ? writtenStage.nameBn : writtenStage.nameEn}: ${formatNumber(writtenPapersTotal || writtenStage.totalMarks, lang)} ${lang === 'bn' ? 'নম্বর' : 'marks'}`
                : ''}
            </p>
          </div>
        </div>

        {writtenPapers.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {writtenPapers.map((paper) => (
              <div
                key={paper.id}
                className="glass-compact flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <span className="truncate font-semibold text-ink">
                  {lang === 'bn' ? paper.nameBn : paper.nameEn}
                </span>
                <Badge variant="accent">
                  {formatNumber(paper.marks, lang)} {lang === 'bn' ? 'নম্বর' : 'm'}
                </Badge>
              </div>
            ))}
          </div>
        ) : null}
      </GlassCard>

      {writtenPrompts.map((prompt) => {
        const sub = writtenSubmissions[prompt.id];
        const text = draftTexts[prompt.id] ?? sub?.answerText ?? '';
        const checkedIds = sub?.checkedRubricIds ?? [];
        const fileName = draftFiles[prompt.id] ?? sub?.attachmentName ?? null;
        const selfScore = prompt.rubric
          .filter((r) => checkedIds.includes(r.id))
          .reduce((sum, r) => sum + r.maxPoints, 0);
        const showModel = openModelIds.has(prompt.id);

        function toggleCriterion(cid: string) {
          const nextChecked = checkedIds.includes(cid)
            ? checkedIds.filter((id) => id !== cid)
            : [...checkedIds, cid];
          const nextScore = prompt.rubric
            .filter((r) => nextChecked.includes(r.id))
            .reduce((sum, r) => sum + r.maxPoints, 0);
          saveWrittenSubmission({
            promptId: prompt.id,
            answerText: text,
            attachmentName: fileName,
            checkedRubricIds: nextChecked,
            selfScore: nextScore,
          });
          void syncSubmissionToSupabase(
            prompt.id,
            {
              answerText: text,
              attachmentName: fileName,
              checkedRubricIds: nextChecked,
              selfScore: nextScore,
            },
            storagePaths[prompt.id] ?? null,
          );
        }

        return (
          <GlassCard key={prompt.id} variant="reading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="accent">{lang === 'bn' ? prompt.categoryBn : prompt.categoryEn}</Badge>
                <Badge variant="soft">
                  {formatNumber(prompt.marks, lang)} {lang === 'bn' ? 'নম্বর' : 'marks'}
                </Badge>
              </div>
              <Badge variant="primary">
                {lang === 'bn' ? 'স্ব-মূল্যায়ন' : 'Self-score'}: {formatNumber(selfScore, lang)}/
                {formatNumber(prompt.marks, lang)}
              </Badge>
            </div>

            <h3 className="text-base font-bold text-ink">
              {lang === 'bn' ? prompt.promptBn : prompt.promptEn}
            </h3>

            <textarea
              id={`written-answer-${prompt.id}`}
              name={`writtenAnswer_${prompt.id}`}
              rows={4}
              value={text}
              onChange={(e) => setDraftTexts((prev) => ({ ...prev, [prompt.id]: e.target.value }))}
              placeholder={
                lang === 'bn'
                  ? 'এখানে আপনার উত্তর খসড়া লিখুন অথবা খাতার ছবি/PDF সংযুক্ত করুন...'
                  : 'Draft your answer here or upload your handwritten script (PDF/Image)...'
              }
              style={{ backgroundColor: 'var(--glass-input-bg)' }}
              className="w-full rounded-xl border border-line p-3 text-sm text-ink"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <label
                className={cn(
                  'glass-btn-secondary inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold',
                  uploadingPromptId === prompt.id && 'opacity-60 pointer-events-none',
                )}
              >
                <FileUp className="h-4 w-4 text-[#A65F70]" aria-hidden="true" />
                <span>
                  {uploadingPromptId === prompt.id
                    ? lang === 'bn'
                      ? 'আপলোড হচ্ছে...'
                      : 'Uploading...'
                    : (fileName ?? (lang === 'bn' ? 'উত্তর আপলোড (PDF/ছবি)' : 'Upload answer (PDF/Img)'))}
                </span>
                <input
                  id={`written-file-${prompt.id}`}
                  name={`writtenFile_${prompt.id}`}
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  disabled={uploadingPromptId === prompt.id}
                  onChange={(e) => void handleFileUpload(prompt.id, e)}
                  className="sr-only"
                />
              </label>
              {fileName ? (
                <button
                  type="button"
                  aria-label={lang === 'bn' ? 'সংযুক্তি সরান' : 'Remove attachment'}
                  onClick={() => {
                    setDraftFiles((prev) => {
                      const next = { ...prev };
                      delete next[prompt.id];
                      return next;
                    });
                    setStoragePaths((prev) => {
                      const next = { ...prev };
                      delete next[prompt.id];
                      return next;
                    });
                    saveWrittenSubmission({
                      promptId: prompt.id,
                      answerText: text,
                      attachmentName: null,
                      checkedRubricIds: checkedIds,
                      selfScore,
                    });
                    void syncSubmissionToSupabase(
                      prompt.id,
                      { answerText: text, attachmentName: null, checkedRubricIds: checkedIds, selfScore },
                      null,
                    );
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line text-ink-muted hover:bg-danger-bg hover:text-danger"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}

              <GlassButton
                variant="primary"
                size="sm"
                leftIcon={<Save className="h-3.5 w-3.5" />}
                onClick={() => {
                  saveWrittenSubmission({
                    promptId: prompt.id,
                    answerText: text,
                    attachmentName: fileName,
                    checkedRubricIds: checkedIds,
                    selfScore,
                  });
                  void syncSubmissionToSupabase(
                    prompt.id,
                    { answerText: text, attachmentName: fileName, checkedRubricIds: checkedIds, selfScore },
                    storagePaths[prompt.id] ?? null,
                  );
                  showToast(lang === 'bn' ? 'উত্তর খসড়া সংরক্ষিত হয়েছে।' : 'Draft saved.', 'success');
                }}
              >
                {lang === 'bn' ? 'খসড়া সংরক্ষণ' : 'Save Draft'}
              </GlassButton>

              <GlassButton
                variant="secondary"
                size="sm"
                leftIcon={showModel ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                onClick={() => toggleModelAnswer(prompt.id)}
              >
                {showModel
                  ? lang === 'bn' ? 'মডেল উত্তর লুকান' : 'Hide Model Answer'
                  : lang === 'bn' ? 'মডেল উত্তর দেখুন' : 'Model Answer'}
              </GlassButton>
            </div>

            {showModel ? (
              <div className="rounded-xl border border-line bg-brand-accent-soft/45 p-3.5 text-sm leading-relaxed whitespace-pre-line text-ink">
                {lang === 'bn' ? prompt.modelAnswerBn : prompt.modelAnswerEn}
              </div>
            ) : null}

            {/* Self-check rubric */}
            <div className="space-y-2 border-t border-line-subtle pt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                {lang === 'bn' ? 'স্ব-মূল্যায়ন রুব্রিক চেকলিস্ট' : 'Self-Check Rubric'}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {prompt.rubric.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCriterion(item.id)}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors',
                        checked
                          ? 'border-success/40 bg-success-bg font-semibold text-success'
                          : 'border-line-subtle bg-surface-elevated text-ink',
                      )}
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-current/40">
                        {checked ? <Check className="h-3 w-3" /> : null}
                      </span>
                      <span className="flex-1">{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                      <span className="font-bold">+{formatNumber(item.maxPoints, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
