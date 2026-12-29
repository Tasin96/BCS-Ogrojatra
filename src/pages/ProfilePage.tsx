import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudDownload,
  Database,
  Globe,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { usePlatformData } from '../data/platformStore';
import { updateProfileSchema } from '../lib/validation';
import { formatNumber, formatShortDate } from '../lib/format';
import type { TranslationKey } from '../i18n/translations';
import { LocalDemoRepository } from '../data/repositories/localDemoRepository';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';

export function ProfilePage() {
  const { user, isSupabaseConfigured, signOut, updateProfile, refreshDemoProfile } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const {
    offlinePacks,
    pendingSyncCount,
    lastSyncedAt,
    downloadOfflineStudyPack,
    syncNow,
    clearOfflineCache,
    resetAllDemoContent,
  } = usePlatformData();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [targetBcsLabel, setTargetBcsLabel] = useState(user?.targetBcsLabel ?? '');
  const [targetExamDate, setTargetExamDate] = useState(user?.targetExamDate ?? '');
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errors, setErrors] = useState<Record<string, TranslationKey>>({});

  useEffect(() => {
    setFullName(user?.fullName ?? '');
    setTargetBcsLabel(user?.targetBcsLabel ?? '');
    setTargetExamDate(user?.targetExamDate ?? '');
  }, [user?.fullName, user?.targetBcsLabel, user?.targetExamDate]);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const parsed = updateProfileSchema.safeParse({
      fullName,
      targetBcsLabel,
      targetExamDate,
    });
    if (!parsed.success) {
      const nextErrors: Record<string, TranslationKey> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message as TranslationKey;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await updateProfile({
        fullName: parsed.data.fullName,
        targetBcsLabel: parsed.data.targetBcsLabel,
        targetExamDate: parsed.data.targetExamDate || null,
      });
      showToast(t('profile.savedToast'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadOffline() {
    setSyncing(true);
    try {
      const bytes = await downloadOfflineStudyPack();
      const kb = Math.max(1, Math.round(bytes / 1024));
      showToast(
        lang === 'bn'
          ? `অফলাইন প্যাক সংরক্ষিত (${formatNumber(kb, lang)} KB)`
          : `Offline pack saved (${kb} KB)`,
        'success',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error');
    } finally {
      setSyncing(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await syncNow();
      showToast(
        lang === 'bn' ? 'অফলাইন ডেটা সিঙ্ক সম্পন্ন হয়েছে।' : 'Offline data synced.',
        'success',
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : lang === 'bn' ? 'সিঙ্ক সম্পন্ন করা যায়নি।' : 'Sync failed.',
        'error',
      );
    } finally {
      setSyncing(false);
    }
  }

  function handleResetDemo() {
    const repo = new LocalDemoRepository();
    repo.resetDemoData();
    resetAllDemoContent();
    refreshDemoProfile();
    setFullName('ডেমো পরীক্ষার্থী');
    setTargetBcsLabel('নমুনা লক্ষ্য ব্যাচ');
    setTargetExamDate('');
    showToast(t('profile.resetDemoDone'), 'info');
  }

  const roleLabel =
    user?.role === 'admin'
      ? t('profile.roleAdmin')
      : user?.role === 'editor'
        ? t('profile.roleEditor')
        : t('profile.roleLearner');

  const cachedBytes = offlinePacks.reduce((sum, p) => sum + p.sizeBytes, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('profile.title')}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t('profile.subtitle')}</p>
      </div>

      {/* Account header */}
      <GlassCard>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#713B4B]/92 text-white shadow-md">
            <UserCircle className="h-9 w-9" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-ink">
                {user?.fullName || t('dash.defaultName')}
              </h2>
              <Badge variant="accent">
                {t('profile.roleLabel')}: {roleLabel}
              </Badge>
              {user?.isDemo ? <Badge variant="warning">{t('app.demoBadge')}</Badge> : null}
            </div>
            <p className="truncate text-sm text-ink-muted">{user?.email}</p>
          </div>
        </div>
      </GlassCard>

      {/* Edit Account Form */}
      <GlassCard>
        <h2 className="mb-4 text-lg font-bold text-heading">{t('profile.accountSection')}</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            id="profile-fullname"
            name="fullName"
            label={t('auth.fullName')}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName ? t(errors.fullName) : undefined}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="profile-target-bcs"
              name="targetBcsLabel"
              label={t('auth.targetBcs')}
              placeholder={t('auth.targetBcsPlaceholder')}
              value={targetBcsLabel}
              onChange={(e) => setTargetBcsLabel(e.target.value)}
              error={errors.targetBcsLabel ? t(errors.targetBcsLabel) : undefined}
            />
            <Input
              id="profile-target-date"
              name="targetExamDate"
              label={t('profile.targetDateLabel')}
              type="date"
              value={targetExamDate}
              onChange={(e) => setTargetExamDate(e.target.value)}
              error={errors.targetExamDate ? t(errors.targetExamDate) : undefined}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <GlassButton type="submit" loading={saving}>
              {t('app.save')}
            </GlassButton>
            {targetExamDate ? (
              <GlassButton variant="secondary" onClick={() => setTargetExamDate('')}>
                {t('profile.clearDate')}
              </GlassButton>
            ) : null}
          </div>
        </form>
      </GlassCard>

      {/* Offline Storage & Sync Manager (IndexedDB) */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CloudDownload className="h-5 w-5 text-[#A65F70]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-heading">
                {lang === 'bn' ? 'অফলাইন মোড ও সিঙ্ক ব্যবস্থাপনা' : 'Offline Mode & Sync'}
              </h2>
              <p className="text-xs text-ink-muted">
                {lang === 'bn'
                  ? 'ইন্টারনেট ছাড়াই নোট, সিলেবাস ও সংরক্ষিত প্রশ্ন পড়ুন (IndexedDB)।'
                  : 'Cache notes, syllabus & saved questions in IndexedDB for offline reading.'}
              </p>
            </div>
          </div>
          <Badge variant={offlinePacks.length > 0 ? 'success' : 'neutral'}>
            {formatNumber(Math.round(cachedBytes / 1024), lang)} KB
          </Badge>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
          <span>
            {lang === 'bn' ? 'সংরক্ষিত প্যাক' : 'Cached packs'}:{' '}
            <strong className="text-ink">{formatNumber(offlinePacks.length, lang)}</strong>
          </span>
          <span>
            {lang === 'bn' ? 'অপেক্ষমাণ সিঙ্ক' : 'Pending sync items'}:{' '}
            <strong className="text-ink">{formatNumber(pendingSyncCount, lang)}</strong>
          </span>
          {lastSyncedAt ? (
            <span>
              {lang === 'bn' ? 'সর্বশেষ সিঙ্ক' : 'Last sync'}:{' '}
              <strong className="text-ink">{formatShortDate(lastSyncedAt, lang)}</strong>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <GlassButton
            variant="primary"
            size="sm"
            loading={syncing}
            leftIcon={<CloudDownload className="h-4 w-4" />}
            onClick={() => void handleDownloadOffline()}
          >
            {lang === 'bn' ? 'অফলাইন প্যাক ডাউনলোড' : 'Download Study Pack'}
          </GlassButton>
          <GlassButton
            variant="secondary"
            size="sm"
            loading={syncing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void handleSync()}
          >
            {lang === 'bn' ? 'এখনই সিঙ্ক করুন' : 'Sync Now'}
          </GlassButton>
          <GlassButton
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              void clearOfflineCache()
                .then(() =>
                  showToast(lang === 'bn' ? 'অফলাইন ক্যাশ মুছে ফেলা হয়েছে।' : 'Offline cache cleared.', 'info'),
                )
                .catch((err: unknown) =>
                  showToast(err instanceof Error ? err.message : t('dash.loadErrorTitle'), 'error'),
                );
            }}
          >
            {lang === 'bn' ? 'ক্যাশ পরিষ্কার' : 'Clear Cache'}
          </GlassButton>
        </div>
      </GlassCard>

      {/* Preferences: Language & Theme */}
      <GlassCard className="space-y-5">
        <h2 className="text-lg font-bold text-heading">{t('profile.prefsSection')}</h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">{t('profile.languageLabel')}</p>
              <p className="text-xs text-ink-muted">{t('profile.languageDesc')}</p>
            </div>
          </div>
          <Tabs
            ariaLabel={t('profile.languageLabel')}
            value={lang}
            onChange={setLang}
            items={[
              { id: 'bn', label: 'বাংলা' },
              { id: 'en', label: 'English' },
            ]}
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-line-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {theme === 'dark' ? (
              <Moon className="mt-0.5 h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
            ) : (
              <Sun className="mt-0.5 h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
            )}
            <div>
              <p className="text-sm font-semibold text-ink">{t('profile.themeLabel')}</p>
              <p className="text-xs text-ink-muted">{t('profile.themeDesc')}</p>
            </div>
          </div>
          <Tabs
            ariaLabel={t('profile.themeLabel')}
            value={theme}
            onChange={setTheme}
            items={[
              { id: 'light', label: t('profile.themeLight') },
              { id: 'dark', label: t('profile.themeDark') },
            ]}
          />
        </div>
      </GlassCard>

      {/* Data Source, Design System & Sign Out */}
      <GlassCard className="space-y-4">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#A65F70]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">{t('profile.connectionTitle')}</p>
            <p className="text-xs text-ink-muted">
              {user?.isDemo || !isSupabaseConfigured
                ? t('profile.modeDemo')
                : t('profile.modeSupabase')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line-subtle pt-4">
          <Link to="/design-system">
            <GlassButton variant="secondary" size="sm" leftIcon={<Palette className="h-4 w-4" />}>
              {t('profile.designSystemBtn')}
            </GlassButton>
          </Link>

          {user?.isDemo ? (
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={handleResetDemo}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              {t('profile.resetDemoBtn')}
            </GlassButton>
          ) : null}

          <GlassButton
            variant="danger"
            size="sm"
            onClick={() => void signOut()}
            leftIcon={<LogOut className="h-4 w-4" />}
            className="ml-auto"
          >
            {t('profile.signOutBtn')}
          </GlassButton>
        </div>

        <p className="text-xs text-ink-muted">
          {t('app.name')} • {t('app.tagline')} • v1.0 (Phases 1–5)
        </p>
      </GlassCard>
    </div>
  );
}
