import { Minus, Plus } from 'lucide-react';
import { controlBaseClasses, labelClasses } from '@/components/forms/formStyles';

type StepperProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  /** Singular noun for the button labels, e.g. "adult" gives "Add an adult". */
  unit: string;
  onChange: (value: number) => void;
};

const stepButton =
  'focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-raga-ink/20 text-raga-pine ' +
  'transition-colors duration-[160ms] hover:bg-raga-ink/5 disabled:opacity-40';

export function Stepper({ id, label, value, min, max, unit, onChange }: StepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const article = /^[aeiou]/i.test(unit) ? 'an' : 'a';

  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id} className={labelClasses}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <button type="button" className={stepButton} disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>
          <Minus size={18} aria-hidden="true" />
          <span className="sr-only">Remove {article} {unit}</span>
        </button>
        <input
          id={id}
          className={`${controlBaseClasses} w-16 px-2 text-center tabular-nums`}
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(event) => {
            const parsed = Number.parseInt(event.target.value.replace(/\D/g, ''), 10);
            onChange(Number.isNaN(parsed) ? min : clamp(parsed));
          }}
        />
        <button type="button" className={stepButton} disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>
          <Plus size={18} aria-hidden="true" />
          <span className="sr-only">Add {article} {unit}</span>
        </button>
      </div>
    </div>
  );
}
