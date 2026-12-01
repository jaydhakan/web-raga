type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  /** Use 'h1' when the heading is the page title. */
  as?: 'h1' | 'h2';
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: Tag = 'h2',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : '';

  return (
    <div className={`max-w-3xl ${alignment}`}>
      {eyebrow ? (
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.3em] text-raga-rust">{eyebrow}</p>
      ) : null}
      <Tag className="font-display text-[2.7rem] font-semibold leading-[0.96] text-raga-ink sm:text-5xl lg:text-6xl">
        {title}
      </Tag>
      {description ? <p className="mt-5 text-base leading-8 text-raga-ink/66 sm:text-lg">{description}</p> : null}
    </div>
  );
}
