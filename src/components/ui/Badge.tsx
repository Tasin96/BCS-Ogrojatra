import type { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';
import { cn } from '../../lib/cn';

export type BadgeVariant = 'accent' | 'soft' | 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  // Always dark text #2B1D21 on Accent #DDAEAD (8.25:1 contrast)
  accent: 'bg-[#DDAEAD] text-[#2B1D21] border border-[#C99695]',
  soft: 'bg-brand-accent-soft text-heading border border-line-subtle',
  primary: 'bg-brand-primary text-brand-on-primary border border-transparent',
  success: 'bg-success-bg text-success border border-success/25',
  warning: 'bg-warning-bg text-warning border border-warning/25',
  danger: 'bg-danger-bg text-danger border border-danger/25',
  neutral: 'bg-surface-elevated text-ink-muted border border-line-subtle',
};

export function Badge({ variant = 'accent', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap',
        BADGE_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SampleDataBadge({ label }: { label: string }) {
  return (
    <Badge variant="warning">
      <FlaskConical className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
