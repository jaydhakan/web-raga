import type { FAQ } from '@/types/shared';

type FaqListProps = {
  items: FAQ[];
  className?: string;
};

/** Hairline-divided accordion (§6.10). The panel eases open where `::details-content` is supported (A-23). */
export function FaqList({ items, className = '' }: FaqListProps) {
  return (
    <div className={`divide-y divide-line border-y border-line ${className}`}>
      {items.map((item) => (
        <details key={item.id} id={item.id} className="faq-item group">
          <summary className="focus-ring flex cursor-pointer list-none items-start justify-between gap-6 rounded-sm py-6 text-lg font-semibold">
            {item.question}
            <span aria-hidden="true" className="faq-plus relative mt-1.5 size-4 shrink-0 text-raga-rust">
              <span className="absolute left-0 top-[7px] h-0.5 w-4 rounded-full bg-current" />
              <span className="absolute left-[7px] top-0 h-4 w-0.5 rounded-full bg-current" />
            </span>
          </summary>
          <p className="max-w-[68ch] pb-6 text-base leading-7 text-fg-2">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
