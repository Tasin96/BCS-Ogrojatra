import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  History,
  Home,
  Library,
  Palette,
  ShieldCheck,
  UserCircle,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { cn } from '../../lib/cn';
import { AppLogo } from '../brand/AppLogo';
import { Badge } from '../ui/Badge';

const PRIMARY_ITEMS = [
  { to: '/', labelKey: 'nav.home', icon: Home, end: true },
  { to: '/study', labelKey: 'nav.study', icon: BookOpen, end: false },
  { to: '/test', labelKey: 'nav.test', icon: ClipboardCheck, end: false },
  { to: '/progress', labelKey: 'nav.progress', icon: BarChart3, end: false },
  { to: '/profile', labelKey: 'nav.profile', icon: UserCircle, end: false },
] as const;

export function SidebarNav() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const secondaryItems = [
    { to: '/previous-years', label: lang === 'bn' ? 'বিগত প্রশ্ন ও উত্তর' : 'Previous Q&A', icon: History },
    { to: '/resources', label: lang === 'bn' ? 'রিসোর্স হাব' : 'Resources Hub', icon: Library },
    { to: '/tools', label: lang === 'bn' ? 'টুলস ও ফ্ল্যাশকার্ড' : 'Study Tools', icon: Wrench },
    { to: '/notices', label: lang === 'bn' ? 'নোটিশ বোর্ড' : 'Notices', icon: Bell },
    ...(user?.role === 'admin'
      ? [
          { to: '/admin', label: lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel', icon: ShieldCheck },
          { to: '/design-system', label: t('nav.designSystem'), icon: Palette },
        ]
      : []),
  ] as const;

  return (
    <aside
      aria-label={t('nav.mainLabel')}
      className="glass-chrome sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-white/80 dark:border-white/14 lg:flex"
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line-subtle px-5">
        <AppLogo size={38} />
        <div className="min-w-0">
          <p className="truncate text-base font-bold leading-tight text-heading">
            {t('app.name')}
          </p>
          <p className="truncate text-xs text-ink-muted">{t('app.tagline')}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {PRIMARY_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'glass-chip-accent font-semibold shadow-sm'
                  : 'border border-transparent text-ink-muted hover:bg-surface-hover hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0',
                    isActive ? 'text-[#2B1D21]' : 'text-brand-secondary',
                  )}
                  aria-hidden="true"
                />
                <span>{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}

        <div className="my-3 space-y-1 border-t border-line-subtle pt-3">
          {secondaryItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-10 items-center gap-3 rounded-full px-4 py-2 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'glass-chip-accent font-semibold shadow-sm'
                    : 'border border-transparent text-ink-muted hover:bg-surface-hover hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-[#2B1D21]' : 'text-brand-secondary',
                    )}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-line-subtle p-4">
        <div className="glass-compact p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <Badge variant="accent">
              {lang === 'bn' ? 'পূর্ণাঙ্গ প্রস্তুতি' : 'Complete Prep'}
            </Badge>
            <span className="text-[11px] font-medium text-ink-muted">
              {lang === 'bn' ? 'প্রিলি • লিখিত • ভাইভা' : 'Prelim • Written • Viva'}
            </span>
          </div>
          <p className="mt-2 text-xs text-ink-muted">{t('app.tagline')}</p>
        </div>
      </div>
    </aside>
  );
}
