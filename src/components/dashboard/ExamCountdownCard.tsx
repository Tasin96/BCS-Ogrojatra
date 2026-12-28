import { useState, type FormEvent } from 'react';
import { CalendarClock, Edit3 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { computeExamCountdown, formatNumber, formatShortDate } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { GlassButton } from '../ui/GlassButton';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';

interface ExamCountdownCardProps {
  targetBcsLabel: string;
  targetExamDate: string | null;
  onSaveTarget: (label: string, date: string | null) => Promise<void>;
}

export function ExamCountdownCard({
  targetBcsLabel,
  targetExamDate,
  onSaveTarget,
}: ExamCountdownCardProps) {
  const { lang, t } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [labelDraft, setLabelDraft] = useState(targetBcsLabel);
  const [dateDraft, setDateDraft] = useState(targetExamDate ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const countdown = computeExamCountdown(targetExamDate);

  function openEditor() {
    setLabelDraft(targetBcsLabel);
    setDateDraft(targetExamDate ?? '');
    setError(null);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanedDate = dateDraft.trim();
    if (cleanedDate && !/^\d{4}-\d{2}-\d{2}$/.test(cleanedDate)) {
      setError(t('profile.errDateInvalid'));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSaveTarget(labelDraft.trim(), cleanedDate || null);
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('dash.loadErrorTitle'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <GlassCard variant="tinted" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(221,174,173,0.34) 0%, transparent 70%)',
          }}
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/14 text-[#DDAEAD]">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#F7EEE5]/88 uppercase">
                {t('dash.countdownTitle')}
                {targetBcsLabel ? ` • ${targetBcsLabel}` : ''}
              </p>
              {countdown.status === 'unset' ? (
                <>
                  <p className="mt-1 text-lg font-bold text-white">{t('dash.countdownUnset')}</p>
                  <p className="mt-0.5 text-xs text-[#F7EEE5]/88">{t('dash.countdownUnsetHint')}</p>
                </>
              ) : countdown.status === 'upcoming' ? (
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="text-3xl font-bold text-white tabular-nums">
                    {formatNumber(countdown.days, lang)}
                  </span>
                  <span className="text-sm font-medium text-[#DDAEAD]">
                    {t('dash.countdownDaysLeft')}
                  </span>
                  <span className="text-xs text-[#F7EEE5]/85">
                    ({formatShortDate(targetExamDate, lang)})
                  </span>
                </div>
              ) : countdown.status === 'today' ? (
                <p className="mt-1 text-xl font-bold text-[#DDAEAD]">
                  {t('dash.countdownToday')}
                </p>
              ) : (
                <p className="mt-1 text-base font-semibold text-[#F7EEE5]">
                  {formatNumber(countdown.days, lang)} {t('dash.countdownPast')} (
                  {formatShortDate(targetExamDate, lang)})
                </p>
              )}
            </div>
          </div>

          <GlassButton
            variant="accent"
            size="sm"
            onClick={openEditor}
            leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
            className="shrink-0 self-start sm:self-center"
          >
            {t('dash.countdownSetBtn')}
          </GlassButton>
        </div>
      </GlassCard>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('dash.countdownModalTitle')}
        closeLabel={t('app.close')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="countdown-label"
            name="targetBcsLabel"
            label={t('dash.countdownLabelField')}
            placeholder={t('auth.targetBcsPlaceholder')}
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            maxLength={60}
          />
          <Input
            id="countdown-date"
            name="targetExamDate"
            label={t('dash.countdownDateField')}
            type="date"
            value={dateDraft}
            onChange={(e) => setDateDraft(e.target.value)}
            error={error ?? undefined}
          />
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              {t('app.cancel')}
            </GlassButton>
            {dateDraft ? (
              <GlassButton variant="secondary" size="sm" onClick={() => setDateDraft('')}>
                {t('profile.clearDate')}
              </GlassButton>
            ) : null}
            <GlassButton type="submit" variant="primary" size="sm" loading={saving}>
              {t('app.save')}
            </GlassButton>
          </div>
        </form>
      </Modal>
    </>
  );
}
