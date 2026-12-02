import { useCountUp } from '@/hooks/useCountUp';

type StatProps = {
  value: number;
  /** e.g. "+" for "10,000+" */
  suffix?: string;
  label: string;
  countUp?: boolean;
  className?: string;
};

const format = (n: number) => n.toLocaleString('en-IN');

/** A number and its label. Screen readers get the final value once, never the moving count. */
export function Stat({ value, suffix = '', label, countUp = false, className = '' }: StatProps) {
  const { ref, display } = useCountUp<HTMLParagraphElement>(value, { enabled: countUp });

  return (
    <div className={className}>
      <p ref={ref} className="font-display text-display-s font-semibold lining-nums tabular-nums text-raga-pine [.surface-dark_&]:text-raga-amber">
        <span aria-hidden="true">
          {format(display)}
          {suffix}
        </span>
        <span className="sr-only">
          {format(value)}
          {suffix} {label}
        </span>
      </p>
      <p aria-hidden="true" className="mt-1 text-chip font-semibold uppercase text-fg-3 [.surface-dark_&]:text-fg-inv-3">
        {label}
      </p>
    </div>
  );
}
