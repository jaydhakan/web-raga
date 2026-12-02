import { Check, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { PackageVariant, TravelPackage } from '@/types/package';
import { formatINR } from '@/utils/format';

type InclusionsCompareProps = {
  item: TravelPackage;
  variant: PackageVariant;
};

const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

/** What's in (and not in) the selected level, re-listed on change (A-20), plus a table of all four. */
export function InclusionsCompare({ item, variant }: InclusionsCompareProps) {
  return (
    <section aria-labelledby="included-title" className="mt-16">
      <h2 id="included-title" className="font-display text-display-m font-semibold">
        What&apos;s included in {variant.variantName}
      </h2>
      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <ul className="grid content-start gap-3">
          {variant.inclusions.map((text, i) => (
            <li key={variant.variantName + text} className="incl-in flex gap-3 text-base text-fg-1" style={stagger(i)}>
              <Check size={20} className="mt-0.5 shrink-0 text-fg-gold" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        <ul className="grid content-start gap-3">
          {variant.exclusions.map((text, i) => (
            <li key={variant.variantName + text} className="incl-in flex gap-3 text-base text-fg-3" style={stagger(i)}>
              <X size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="sr-only">Not included: </span>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <details className="faq-item group mt-8 border-y border-line">
        <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-5 text-lg font-semibold">
          Compare all {item.variants.length} levels
          <span aria-hidden="true" className="faq-plus relative size-4 shrink-0 text-raga-rust">
            <span className="absolute left-0 top-[7px] h-0.5 w-4 rounded-full bg-current" />
            <span className="absolute left-[7px] top-0 h-4 w-0.5 rounded-full bg-current" />
          </span>
        </summary>
        <div className="-mx-5 overflow-x-auto px-5 pb-6 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">{item.title}: comfort levels compared</caption>
            <thead>
              <tr>
                <td />
                {item.variants.map((v) => (
                  <th
                    key={v.variantName}
                    scope="col"
                    aria-current={v.variantName === variant.variantName || undefined}
                    className={`px-3 py-3 font-semibold ${v.variantName === variant.variantName ? 'rounded-t-control bg-raga-pine/5 text-raga-pine' : 'text-fg-1'}`}
                  >
                    {v.variantName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="align-top tabular-nums text-fg-2">
              {(
                [
                  ['Price', (v: PackageVariant) => {
                    const price = v.discountedPrice ?? v.actualPrice;
                    return price ? formatINR(price) : v.priceLabel;
                  }],
                  ['Hotels', (v: PackageVariant) => v.hotelCategory],
                  ['Duration', (v: PackageVariant) => v.duration],
                  ['Key inclusions', (v: PackageVariant) => v.inclusions.slice(0, 3).join(' · ')],
                ] as const
              ).map(([label, value]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-3 pr-3 font-semibold text-fg-1">
                    {label}
                  </th>
                  {item.variants.map((v) => (
                    <td key={v.variantName} className={`px-3 py-3 tabular-nums ${v.variantName === variant.variantName ? 'bg-raga-pine/5 text-fg-1' : ''}`}>
                      {value(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
