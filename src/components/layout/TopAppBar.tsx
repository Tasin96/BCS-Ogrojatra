import { useEffect, useState } from 'react';
import { Globe, Moon, Sun, WifiOff } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import { AppLogo } from '../brand/AppLogo';
import { Badge } from '../ui/Badge';

export function TopAppBar() {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="glass-appbar sticky top-0 z-30 text-on-appbar pt-safe">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="lg:hidden">
            <AppLogo size={36} className="rounded-xl ring-1 ring-white/25" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-bold leading-tight text-white sm:text-lg">
                {t('app.name')}
              </span>
              {user?.isDemo ? (
                <Badge variant="accent" className="hidden sm:inline-flex">
                  {t('app.demoBadge')}
                </Badge>
              ) : null}
            </div>
            <p className="truncate text-xs text-[#F7EEE5]/90">{t('app.tagline')}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isOnline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t('app.offlineBadge')}</span>
            </span>
          ) : null}

          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'bn' ? 'ভাষা ইংরেজিতে পরিবর্তন করুন' : 'Switch language to Bangla'}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/28 bg-white/12 px-3 py-1.5 text-xs font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/22 active:scale-[0.97] sm:text-sm"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('app.langToggle')}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? t('app.themeToDark') : t('app.themeToLight')}
            title={theme === 'light' ? t('app.themeToDark') : t('app.themeToLight')}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/28 bg-white/12 text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/22 active:scale-[0.97]"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
