import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import type { PackageVariant } from '@/types/package';

type VariantControlProps = {
  variants: PackageVariant[];
  selected: PackageVariant['variantName'];
  onSelect: (name: PackageVariant['variantName']) => void;
  /** The variant shown with a gold dot (the site's existing "Popular choice"). */
  popular?: PackageVariant['variantName'];
  label?: string;
};

/**
 * Segmented radio group with a sliding pill (A-18). Arrow keys move the selection with no animation
 * (the pill transition is switched off while a segment has :focus-visible).
 */
export function VariantControl({ variants, selected, onSelect, popular, label = 'Comfort level' }: VariantControlProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, variants.findIndex((variant) => variant.variantName === selected));
  const [rect, setRect] = useState<{ x: number; w: number }>();

  useLayoutEffect(() => {
    const el = refs.current[index];
    if (el) setRect({ x: el.offsetLeft, w: el.offsetWidth });
  }, [index]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? variants.length - 1 : (index + step! + variants.length) % variants.length;
    onSelect(variants[next].variantName);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className="variant-control relative grid grid-cols-4 rounded-full border border-line-strong bg-raga-linen p-1">
      <span aria-hidden="true" className="variant-pill" style={{ transform: `translateX(${(rect?.x ?? 0) - 4}px)`, width: rect?.w }} />
      {variants.map((variant, i) => {
        const isSelected = i === index;
        return (
          <button
            key={variant.variantName}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(variant.variantName)}
            className={`focus-ring relative z-10 flex min-h-11 items-center justify-center gap-1 rounded-full px-1 text-sm font-semibold transition-colors duration-fast ${
              isSelected ? 'text-raga-ivory' : 'text-fg-2 hover:text-fg-1'
            }`}
          >
            {variant.variantName}
            {variant.variantName === popular ? (
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-raga-gold" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
