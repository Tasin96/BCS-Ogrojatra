import { cn } from '../../lib/cn';

export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex rounded-full border border-line/65 bg-brand-accent-soft/45 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-line-subtle dark:bg-surface-elevated dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
        fullWidth && 'w-full',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-150',
              fullWidth && 'flex-1',
              isActive
                ? 'glass-btn-primary border-white/25'
                : 'text-ink-muted hover:bg-surface-hover hover:text-ink',
            )}
          >
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
