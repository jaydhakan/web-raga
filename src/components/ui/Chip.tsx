import type { ReactNode } from 'react';

type ChipVariant = 'onImage' | 'muted' | 'outline';

const variants: Record<ChipVariant, string> = {
  onImage: 'bg-raga-ivory/90 text-fg-1',
  muted: 'bg-raga-sand text-raga-pine',
  outline: 'border border-line text-fg-2 [.surface-dark_&]:border-line-inv [.surface-dark_&]:text-fg-inv-2',
};

type ChipProps = {
  variant?: ChipVariant;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Small uppercase label: categories, comfort levels, badges. Not interactive. */
export function Chip({ variant = 'muted', icon, className = '', children }: ChipProps) {
  return (
    <span className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-chip font-semibold uppercase ${variants[variant]} ${className}`}>
      {icon ? <span aria-hidden="true" className="inline-flex">{icon}</span> : null}
      {children}
    </span>
  );
}
