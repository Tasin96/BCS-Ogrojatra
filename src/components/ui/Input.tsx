import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  leftIcon,
  rightSlot,
  id,
  name,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputName = name ?? inputId;
  const descId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3 text-ink-muted" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          name={inputName}
          aria-invalid={Boolean(error)}
          aria-describedby={descId}
          style={{ backgroundColor: 'var(--glass-input-bg)' }}
          className={cn(
            'min-h-11 w-full rounded-xl border px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/75 transition-colors sm:text-base',
            error
              ? 'border-danger focus-visible:outline-danger'
              : 'border-line hover:border-brand-secondary focus-visible:border-brand-primary',
            leftIcon ? 'pl-10' : '',
            rightSlot ? 'pr-11' : '',
            className,
          )}
          {...props}
        />
        {rightSlot ? <div className="absolute right-2 flex items-center">{rightSlot}</div> : null}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
