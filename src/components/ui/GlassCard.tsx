import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

/**
 * Reusable GlassCard primitive backed by shared --glass-* CSS tokens.
 * - `glass` (default): 65% white (light) / 8% white (dark), blur(14px), 20px radius, #713B4B-tinted shadow, top inner highlight.
 * - `reading`: 95% opaque, NO blur — for notes, PDF reader, MCQ & exam screens (readability first).
 * - `compact`: lightweight surface with NO blur — for long lists & low-end Android phones.
 * - `tinted`: frosted burgundy hero glass for countdown & brand panels.
 */
export type GlassCardVariant = 'glass' | 'reading' | 'compact' | 'tinted';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassCardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<GlassCardVariant, string> = {
  glass: 'glass-panel',
  reading: 'glass-reading',
  compact: 'glass-compact',
  tinted: 'glass-tinted text-white',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
} as const;

export function GlassCard({
  variant = 'glass',
  padding = 'md',
  className,
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'transition-colors duration-150',
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
