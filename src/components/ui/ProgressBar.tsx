import { cn } from '../../lib/cn';

interface ProgressBarProps {
  value: number;
  max?: number;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const HEIGHT_CLASSES = {
  sm: 'h-2',
  md: 'h-2.5',
  lg: 'h-3.5',
} as const;

export function ProgressBar({ value, max = 100, label, size = 'md', className }: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const pct = Math.round((clamped / safeMax) * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ backgroundColor: 'var(--glass-progress-track)' }}
      className={cn(
        'w-full overflow-hidden rounded-full border border-white/40 dark:border-white/10',
        HEIGHT_CLASSES[size],
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-[#A65F70] transition-all duration-500 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
