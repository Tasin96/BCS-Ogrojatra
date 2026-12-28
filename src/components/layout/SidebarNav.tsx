import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Home,
  Palette,
  UserCircle,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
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
  const { t } = useLanguage();

  return (
    <aside
      aria-label={t('nav.mainLabel')}
      className="hidden w-64 shrink-0 flex-col border-r border-line-subtle bg-surface lg:flex"
    >
      <div className="flex h-16 items-center gap-3 border-b border-line-subtle px-5">
        <AppLogo size={38} />
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-heading leading-tight">
            {t('app.name')}
          </p>
          <p className="truncate text-xs text-ink-muted">{t('app.tagline')}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {PRIMARY_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-accent-soft font-semibold text-heading border border-line/60'
                  : 'text-ink-muted hover:bg-surface-hover hover:text-ink border border-transparent',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0',
                    isActive ? 'text-brand-secondary' : 'text-ink-muted',
                  )}
                  aria-hidden="true"
                />
                <span>{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}

        <div className="my-3 border-t border-line-subtle pt-3">
          <NavLink
            to="/design-system"
            className={({ isActive }) =>
              cn(
                'flex min-h-10 items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-accent-soft font-semibold text-heading border border-line/60'
                  : 'text-ink-muted hover:bg-surface-hover hover:text-ink border border-transparent',
              )
            }
          >
            <Palette className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
            <span>{t('nav.designSystem')}</span>
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-line-subtle p-4">
        <div className="rounded-xl bg-surface-elevated p-3 border border-line-subtle">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">{t('app.phaseBadge')}</Badge>
            <span className="text-[11px] font-medium text-ink-muted">v0.1.0</span>
          </div>
          <p className="mt-2 text-xs text-ink-muted">{t('app.tagline')}</p>
        </div>
      </div>
    </aside>
  );
}
