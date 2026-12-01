import type { SelectHTMLAttributes } from 'react';
import { FieldShell, type FieldShellProps } from '@/components/forms/Field';
import { controlClasses, describedBy } from '@/components/forms/formStyles';

type SelectProps = Omit<FieldShellProps, 'children'> &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> & {
    options: readonly string[];
    /** Label of the empty first option */
    placeholder: string;
  };

export function Select({ id, label, hint, error, optional, className, options, placeholder, ...selectProps }: SelectProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <select
        id={id}
        className={controlClasses}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...selectProps}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
