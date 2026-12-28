import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

/**
 * Reusable GlassButton primitive backed by shared --glass-* CSS tokens.
 * - `primary`: glossy glass pill (#713B4B @92%, top-half white shine, white text)
 * - `secondary`: clear glass pill (#DDAEAD border, #2B1D21 light / #F7EEE5 dark text)
 * - `accent`: translucent #DDAEAD pill with WCAG AA dark text
 * - All variants lift slightly on hover, scale down on press, keep visible focus outline & clear disabled state.
 */
export type GlassButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type GlassButtonSize = 'sm' | 'md' | 'lg';

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<GlassButtonVariant, string> = {
  primary: 'glass-btn-primary',
  secondary: 'glass-btn-secondary',
  accent:
    'rounded-full bg-[#DDAEAD] text-[#2B1D21] border border-white/60 shadow-[0_6px_16px_-8px_rgba(113,59,75,0.40),inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-[0.97]',
  outline: 'glass-btn-secondary',
  ghost:
    'rounded-full bg-transparent text-ink border border-transparent hover:bg-surface-hover',
  danger:
    'rounded-full bg-danger/92 text-white border border-white/20 shadow-[0_8px_18px_-8px_rgba(158,38,53,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] hover:opacity-95',
};

const SIZE_CLASSES: Record<GlassButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm gap-1.5',
  md: 'min-h-11 px-5 py-2 text-sm sm:text-base gap-2',
  lg: 'min-h-12 px-6 py-2.5 text-base gap-2',
};

export function GlassButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center font-semibold transition-all duration-150 ease-out',
        'hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 disabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
        <span>{children}</span>
        {!loading ? rightIcon : null}
      </span>
    </button>
  );
}
