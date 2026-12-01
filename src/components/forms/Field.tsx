import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { controlClasses, describedBy, labelClasses } from '@/components/forms/formStyles';

export type FieldShellProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
};

/** Label, control slot, then the error (or hint). The control uses `id` and `describedBy(id, …)`. */
export function FieldShell({ id, label, hint, error, optional, className = '', children }: FieldShellProps) {
  return (
    <div className={`grid content-start gap-2 ${className}`}>
      <label htmlFor={id} className={labelClasses}>
        {label}
        {optional ? <span className="font-normal text-raga-ink/70"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-raga-rust">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-raga-ink/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = Omit<FieldShellProps, 'children'> & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function Field({ id, label, hint, error, optional, className, ...inputProps }: FieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input
        id={id}
        className={controlClasses}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...inputProps}
      />
    </FieldShell>
  );
}

type TextAreaProps = Omit<FieldShellProps, 'children'> & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

export function TextArea({ id, label, hint, error, optional, className, ...areaProps }: TextAreaProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea
        id={id}
        className={`${controlClasses} min-h-32 py-3`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...areaProps}
      />
    </FieldShell>
  );
}
