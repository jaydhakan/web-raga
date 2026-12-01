import type { ReactNode } from 'react';

type HeadingProps = {
  as?: 'h1' | 'h2';
  /** Only pass one when it carries information (a step, a category, a count). */
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: 'left' | 'center';
  /** Rendered on the right from 640px up, e.g. a "See all trips" link. */
  action?: ReactNode;
  className?: string;
};

/** Section or page heading. Colours adapt inside `.surface-dark`. */
export function Heading({ as: Tag = 'h2', eyebrow, title, lede, align = 'left', action, className = '' }: HeadingProps) {
  const centered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-6 ${action ? 'sm:flex-row sm:items-end sm:justify-between' : ''} ${
        centered ? 'items-center text-center' : ''
      } ${className}`}
    >
      <div className={`max-w-3xl ${centered ? 'mx-auto' : ''}`}>
        {eyebrow ? (
          <p className="mb-4 text-eyebrow font-semibold uppercase text-fg-rust [.surface-dark_&]:text-raga-amber">{eyebrow}</p>
        ) : null}
        <Tag className={`font-display font-semibold ${Tag === 'h1' ? 'text-display-l' : 'text-display-m'}`}>{title}</Tag>
        {lede ? <p className="mt-5 text-body-l text-fg-2 [.surface-dark_&]:text-fg-inv-2">{lede}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
