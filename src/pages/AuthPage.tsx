import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { TranslationKey } from '../i18n/translations';
import { forgotPasswordSchema, signInSchema, signUpSchema } from '../lib/validation';
import { AppLogo } from '../components/brand/AppLogo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Tabs } from '../components/ui/Tabs';
import { Badge } from '../components/ui/Badge';

type AuthMode = 'signin' | 'signup' | 'forgot';

export function AuthPage() {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { isSupabaseConfigured, signIn, signUp, requestPasswordReset, enterDemoMode } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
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

    if (mode === 'signin') {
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

    if (mode === 'signup') {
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
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      {/* Top utility bar */}
      <header className="flex items-center justify-end gap-2 px-4 py-3 sm:px-6 pt-safe">
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-heading transition-colors hover:bg-brand-accent-soft sm:text-sm"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>{t('app.langToggle')}</span>
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? t('app.themeToDark') : t('app.themeToLight')}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-heading transition-colors hover:bg-brand-accent-soft"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 pt-2 pb-10 sm:px-6">
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Brand panel */}
          <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#713B4B] p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#A65F70]/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#DDAEAD]/20 blur-3xl"
            />

            <div className="relative">
              <div className="flex items-center gap-3.5">
                <div className="rounded-2xl border border-[#DDAEAD]/40 bg-white/10 p-1.5">
                  <AppLogo size={52} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold leading-tight text-white">{t('app.name')}</h1>
                  <p className="text-xs font-medium text-[#F7EEE5]/85">{t('app.nameEn')}</p>
                </div>
              </div>

              <div className="mt-5">
                <Badge variant="accent">{t('app.tagline')}</Badge>
              </div>

              <h2 className="mt-5 text-2xl font-bold leading-snug text-white sm:text-3xl">
                {t('auth.welcomeTitle')}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F7EEE5]/90">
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

            <div className="relative mt-8 hidden border-t border-white/15 pt-4 text-xs text-[#F7EEE5]/80 lg:block">
              {t('app.name')} • {t('app.phaseBadge')} • {t('app.tagline')}
            </div>
          </section>

          {/* Auth form card */}
          <Card padding="lg" elevated className="flex flex-col justify-center lg:col-span-7">
            {mode === 'forgot' ? (
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-secondary-text hover:underline"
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
                  ariaLabel="Authentication mode"
                  value={mode}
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
                className="mb-4 rounded-xl border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger"
              >
                {bannerError}
              </div>
            ) : null}

            {bannerSuccess ? (
              <div
                role="status"
                className="mb-4 rounded-xl border border-success/30 bg-success-bg px-3.5 py-2.5 text-sm font-medium text-success"
              >
                {bannerSuccess}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' ? (
                <Input
                  label={t('auth.fullName')}
                  placeholder={t('auth.fullNamePlaceholder')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  leftIcon={<User className="h-4 w-4" />}
                  autoComplete="name"
                  error={fieldErrors.fullName ? t(fieldErrors.fullName) : undefined}
                />
              ) : null}

              <Input
                label={t('auth.email')}
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
                autoComplete="email"
                error={fieldErrors.email ? t(fieldErrors.email) : undefined}
              />

              {mode !== 'forgot' ? (
                <Input
                  label={t('auth.password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('auth.passwordPlaceholder')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock className="h-4 w-4" />}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  hint={mode === 'signup' ? t('auth.passwordSignupHint') : undefined}
                  error={fieldErrors.password ? t(fieldErrors.password) : undefined}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface-hover hover:text-ink"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
              ) : null}

              {mode === 'signup' ? (
                <>
                  <Input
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
                  <Input
                    label={t('auth.targetBcs')}
                    placeholder={t('auth.targetBcsPlaceholder')}
                    value={targetBcsLabel}
                    onChange={(e) => setTargetBcsLabel(e.target.value)}
                    error={fieldErrors.targetBcsLabel ? t(fieldErrors.targetBcsLabel) : undefined}
                  />
                </>
              ) : null}

              {mode === 'signin' ? (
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

              <Button type="submit" fullWidth size="lg" loading={submitting}>
                {mode === 'signin'
                  ? t('auth.signInBtn')
                  : mode === 'signup'
                    ? t('auth.signUpBtn')
                    : t('auth.sendResetBtn')}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
              <div className="h-px flex-1 bg-line-subtle" />
              <span>{t('auth.orDivider')}</span>
              <div className="h-px flex-1 bg-line-subtle" />
            </div>

            <div className="space-y-2.5">
              <Button
                variant="accent"
                fullWidth
                size="md"
                onClick={enterDemoMode}
                leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                {t('auth.demoBtn')}
              </Button>
              <p className="text-center text-xs leading-relaxed text-ink-muted">
                {isSupabaseConfigured ? t('auth.demoNoteConfigured') : t('auth.demoNote')}
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
