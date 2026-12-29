import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { TranslationKey } from '../i18n/translations';
import { forgotPasswordSchema, signInSchema, signUpSchema } from '../lib/validation';
import { AppLogo } from '../components/brand/AppLogo';
import { GlowBackdrop } from '../components/layout/GlowBackdrop';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { useToast } from '../components/ui/Toast';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'recovery';

export function AuthPage() {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const {
    user,
    isSupabaseConfigured,
    isPasswordRecovery,
    recoveryUrlError,
    clearRecoveryUrlError,
    signIn,
    signUp,
    requestPasswordReset,
    completePasswordRecovery,
    signOut,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(() => (isPasswordRecovery ? 'recovery' : 'signin'));
  const activeMode: AuthMode = isPasswordRecovery ? 'recovery' : mode;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetBcsLabel, setTargetBcsLabel] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, TranslationKey>>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!recoveryUrlError) return;
    setBannerError(
      lang === 'bn'
        ? 'পাসওয়ার্ড রিসেট লিংকটির মেয়াদ শেষ বা অবৈধ। অনুগ্রহ করে নতুন লিংক পাঠান।'
        : `Reset link is invalid or expired (${recoveryUrlError}). Please request a new link.`,
    );
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/auth');
    }
  }, [recoveryUrlError, lang]);

  function switchMode(next: AuthMode) {
    setMode(next);
    setFieldErrors({});
    setBannerError(null);
    setBannerSuccess(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setBannerError(null);
    setBannerSuccess(null);

    if (activeMode === 'recovery') {
      if (password.length < 8) {
        setFieldErrors({ password: 'auth.errPasswordSignupMin' });
        return;
      }
      if (password !== confirmPassword) {
        setFieldErrors({ confirmPassword: 'auth.errPasswordMismatch' });
        return;
      }
      setSubmitting(true);
      try {
        const result = await completePasswordRecovery(password);
        if (result.errorMessageKey) setBannerError(t(result.errorMessageKey));
        else if (result.errorText) setBannerError(result.errorText);
        else {
          const msg =
            lang === 'bn' ? 'নতুন পাসওয়ার্ড সফলভাবে সেট হয়েছে।' : 'Password updated successfully.';
          showToast(msg, 'success');
          setBannerSuccess(msg);
          setMode('signin');
          setPassword('');
          setConfirmPassword('');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeMode === 'signin') {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        const errors: Record<string, TranslationKey> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? 'form');
          errors[key] = issue.message as TranslationKey;
        }
        setFieldErrors(errors);
        return;
      }

      setSubmitting(true);
      try {
        const result = await signIn(parsed.data.email, parsed.data.password);
        if (result.errorMessageKey) setBannerError(t(result.errorMessageKey));
        else if (result.errorText) setBannerError(result.errorText);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeMode === 'signup') {
      const parsed = signUpSchema.safeParse({
        fullName,
        email,
        password,
        confirmPassword,
        targetBcsLabel,
      });
      if (!parsed.success) {
        const errors: Record<string, TranslationKey> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? 'form');
          if (!errors[key]) errors[key] = issue.message as TranslationKey;
        }
        setFieldErrors(errors);
        return;
      }

      setSubmitting(true);
      try {
        const result = await signUp({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          password: parsed.data.password,
          targetBcsLabel: parsed.data.targetBcsLabel ?? '',
          preferredLanguage: lang,
        });
        if (result.errorMessageKey) {
          setBannerError(t(result.errorMessageKey));
        } else if (result.errorText) {
          setBannerError(result.errorText);
        } else {
          setBannerSuccess(t('auth.signUpSuccess'));
          setMode('signin');
          setPassword('');
          setConfirmPassword('');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Forgot password
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors({ email: (parsed.error.issues[0]?.message ?? 'auth.errEmailInvalid') as TranslationKey });
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset(parsed.data.email);
      if (result.errorMessageKey) setBannerError(t(result.errorMessageKey));
      else if (result.errorText) setBannerError(result.errorText);
      else setBannerSuccess(t('auth.resetSent'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col text-ink">
      <GlowBackdrop />

      {/* Top utility bar */}
      <header className="flex items-center justify-end gap-2 px-4 py-3 sm:px-6 pt-safe">
        <GlassButton
          variant="secondary"
          size="sm"
          onClick={toggleLang}
          leftIcon={<Globe className="h-4 w-4" aria-hidden="true" />}
        >
          {t('app.langToggle')}
        </GlassButton>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? t('app.themeToDark') : t('app.themeToLight')}
          className="glass-btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 pt-2 pb-10 sm:px-6">
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Frosted Burgundy Brand Panel */}
          <GlassCard
            variant="tinted"
            padding="lg"
            className="relative flex flex-col justify-between overflow-hidden rounded-[24px] p-6 sm:p-8 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(221,174,173,0.34) 0%, transparent 70%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(166,95,112,0.45) 0%, transparent 70%)',
              }}
            />

            <div className="relative">
              <div className="flex items-center gap-3.5">
                <div className="rounded-2xl border border-[#DDAEAD]/45 bg-white/12 p-1.5">
                  <AppLogo size={52} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold leading-tight text-white">{t('app.name')}</h1>
                  <p className="text-xs font-medium text-[#F7EEE5]/90">{t('app.nameEn')}</p>
                </div>
              </div>

              <div className="mt-5">
                <Badge variant="accent">{t('app.tagline')}</Badge>
              </div>

              <h2 className="mt-5 text-2xl font-bold leading-snug text-white sm:text-3xl">
                {t('auth.welcomeTitle')}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F7EEE5]/92">
                {t('auth.welcomeSubtitle')}
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#F7EEE5]/95">
                {(['auth.heroPoint1', 'auth.heroPoint2', 'auth.heroPoint3'] as const).map((key) => (
                  <li key={key} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#DDAEAD]"
                      aria-hidden="true"
                    />
                    <span>{t(key)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-8 hidden border-t border-white/18 pt-4 text-xs text-[#F7EEE5]/82 lg:block">
              {t('app.name')} • {t('app.phaseBadge')} • {t('app.tagline')}
            </div>
          </GlassCard>

          {/* Glass Auth form card */}
          <GlassCard padding="lg" className="flex flex-col justify-center lg:col-span-7">
            {activeMode === 'recovery' ? (
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => {
                    void signOut().then(() => switchMode('signin'));
                  }}
                  className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-secondary-text hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {lang === 'bn' ? 'বাতিল করে লগইনে ফিরুন' : 'Cancel & back to sign in'}
                </button>
                <h2 className="text-xl font-bold text-heading">
                  {lang === 'bn' ? 'নতুন পাসওয়ার্ড সেট করুন' : 'Set New Password'}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {lang === 'bn'
                    ? 'কমপক্ষে ৮ অক্ষরের একটি শক্তিশালী নতুন পাসওয়ার্ড দিন।'
                    : 'Choose a strong password of at least 8 characters.'}
                </p>
              </div>
            ) : activeMode === 'forgot' ? (
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-secondary-text hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t('auth.backToSignIn')}
                </button>
                <h2 className="text-xl font-bold text-heading">{t('auth.forgotTitle')}</h2>
                <p className="mt-1 text-sm text-ink-muted">{t('auth.forgotSubtitle')}</p>
              </div>
            ) : (
              <div className="mb-6">
                <Tabs
                  fullWidth
                  ariaLabel={lang === 'bn' ? 'প্রবেশের ধরন' : 'Authentication mode'}
                  value={activeMode}
                  onChange={switchMode}
                  items={[
                    { id: 'signin', label: t('auth.signInTab') },
                    { id: 'signup', label: t('auth.signUpTab') },
                  ]}
                />
              </div>
            )}

            {bannerError ? (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger"
              >
                <span>{bannerError}</span>
                {user && recoveryUrlError ? (
                  <button
                    type="button"
                    onClick={() => clearRecoveryUrlError()}
                    className="cursor-pointer rounded-full border border-danger/40 px-2.5 py-0.5 text-xs font-semibold hover:bg-danger/10"
                  >
                    {lang === 'bn' ? 'ড্যাশবোর্ডে ফিরুন' : 'Back to Dashboard'}
                  </button>
                ) : null}
              </div>
            ) : null}

            {bannerSuccess ? (
              <div
                role="status"
                className="mb-4 rounded-2xl border border-success/30 bg-success-bg px-3.5 py-2.5 text-sm font-medium text-success"
              >
                {bannerSuccess}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {activeMode === 'signup' ? (
                <Input
                  id="auth-fullname"
                  name="fullName"
                  label={t('auth.fullName')}
                  placeholder={t('auth.fullNamePlaceholder')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  leftIcon={<User className="h-4 w-4" />}
                  autoComplete="name"
                  error={fieldErrors.fullName ? t(fieldErrors.fullName) : undefined}
                />
              ) : null}

              {activeMode !== 'recovery' ? (
                <Input
                  id="auth-email"
                  name="email"
                  label={t('auth.email')}
                  type="email"
                  placeholder={t('auth.emailPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail className="h-4 w-4" />}
                  autoComplete="email"
                  error={fieldErrors.email ? t(fieldErrors.email) : undefined}
                />
              ) : null}

              {activeMode !== 'forgot' ? (
                <Input
                  id="auth-password"
                  name="password"
                  label={t('auth.password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={
                    activeMode === 'signin'
                      ? t('auth.passwordPlaceholder')
                      : lang === 'bn'
                        ? 'কমপক্ষে ৮ অক্ষর'
                        : 'At least 8 characters'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock className="h-4 w-4" />}
                  autoComplete={activeMode === 'signin' ? 'current-password' : 'new-password'}
                  hint={activeMode !== 'signin' ? t('auth.passwordSignupHint') : undefined}
                  error={fieldErrors.password ? t(fieldErrors.password) : undefined}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        lang === 'bn'
                          ? showPassword
                            ? 'পাসওয়ার্ড লুকান'
                            : 'পাসওয়ার্ড দেখুন'
                          : showPassword
                            ? 'Hide password'
                            : 'Show password'
                      }
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-surface-hover hover:text-ink"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
              ) : null}

              {activeMode === 'signup' || activeMode === 'recovery' ? (
                <Input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  label={t('auth.confirmPassword')}
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  leftIcon={<Lock className="h-4 w-4" />}
                  autoComplete="new-password"
                  error={
                    fieldErrors.confirmPassword ? t(fieldErrors.confirmPassword) : undefined
                  }
                />
              ) : null}

              {activeMode === 'signup' ? (
                <Input
                  id="auth-target-bcs"
                  name="targetBcsLabel"
                  label={t('auth.targetBcs')}
                  placeholder={t('auth.targetBcsPlaceholder')}
                  value={targetBcsLabel}
                  onChange={(e) => setTargetBcsLabel(e.target.value)}
                  error={fieldErrors.targetBcsLabel ? t(fieldErrors.targetBcsLabel) : undefined}
                />
              ) : null}

              {activeMode === 'signin' ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="cursor-pointer text-xs font-semibold text-brand-secondary-text hover:underline sm:text-sm"
                  >
                    {t('auth.forgotLink')}
                  </button>
                </div>
              ) : null}

              <GlassButton
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                loading={submitting}
                disabled={!isSupabaseConfigured}
              >
                {activeMode === 'recovery'
                  ? lang === 'bn' ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'
                  : activeMode === 'signin'
                    ? t('auth.signInBtn')
                    : activeMode === 'signup'
                      ? t('auth.signUpBtn')
                      : t('auth.sendResetBtn')}
              </GlassButton>
            </form>

            {!isSupabaseConfigured ? (
              <p role="alert" className="mt-4 text-center text-xs font-medium text-danger">
                {t('auth.supabaseMissingErr')}
              </p>
            ) : (
              <p className="mt-5 text-center text-xs leading-relaxed text-ink-muted">
                {lang === 'bn'
                  ? 'আপনার সকল অগ্রগতি, মডেল টেস্ট স্কোর ও নোট নিরাপদ ক্লাউড অ্যাকাউন্টে সংরক্ষিত থাকবে।'
                  : 'Your progress, model test scores, and study notes sync securely with your account.'}
              </p>
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
