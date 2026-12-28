import { NavLink } from 'react-router-dom';
import { BarChart3, BookOpen, ClipboardCheck, Home, UserCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { cn } from '../../lib/cn';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.home', icon: Home, end: true },
  { to: '/study', labelKey: 'nav.study', icon: BookOpen, end: false },
  { to: '/test', labelKey: 'nav.test', icon: ClipboardCheck, end: false },
  { to: '/progress', labelKey: 'nav.progress', icon: BarChart3, end: false },
  { to: '/profile', labelKey: 'nav.profile', icon: UserCircle, end: false },
] as const;

export function BottomNav() {
  const { t } = useLanguage();

  return (
    <nav
      aria-label={t('nav.mainLabel')}
      className="glass-chrome fixed right-0 bottom-0 left-0 z-30 border-t border-white/85 shadow-[0_-6px_24px_-12px_rgba(113,59,75,0.20)] pb-safe dark:border-white/14 lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-16 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors',
                  isActive ? 'font-semibold text-heading' : 'text-ink-muted hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 h-0.5 w-8 rounded-b-full bg-[#A65F70]"
                    />
                  ) : null}
                  <span
                    className={cn(
                      'flex h-8 w-12 items-center justify-center rounded-full transition-colors',
                      isActive ? 'glass-chip-accent' : '',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-5 w-5',
                        isActive ? 'text-[#2B1D21]' : 'text-ink-muted',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="max-w-full truncate">{t(labelKey)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
