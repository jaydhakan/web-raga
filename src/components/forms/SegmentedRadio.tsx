import { labelClasses } from '@/components/forms/formStyles';

type SegmentedRadioProps = {
  name: string;
  legend: string;
  options: readonly string[];
  value: string;
  optional?: boolean;
  onChange: (value: string) => void;
};

/** Native radio group styled as segments: 2×2 on phones, one row from 640px. */
export function SegmentedRadio({ name, legend, options, value, optional, onChange }: SegmentedRadioProps) {
  return (
    <fieldset>
      <legend className={`${labelClasses} mb-2`}>
        {legend}
        {optional ? <span className="font-normal text-raga-ink/70"> (optional)</span> : null}
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-raga-ink/20 bg-raga-ivory px-3 text-sm font-semibold text-raga-ink transition-colors duration-[160ms] hover:border-raga-pine/50 has-[:checked]:border-raga-pine has-[:checked]:bg-raga-pine has-[:checked]:text-raga-ivory has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-raga-pine"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
