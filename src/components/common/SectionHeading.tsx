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
        <p className="text-eyebrow mb-4 font-semibold uppercase text-raga-rust">{eyebrow}</p>
      ) : null}
      <Tag className={`font-display font-semibold text-raga-ink ${Tag === 'h1' ? 'text-display-l' : 'text-display-m'}`}>
        {title}
      </Tag>
      {description ? <p className="mt-5 text-base leading-8 text-fg-2 sm:text-lg">{description}</p> : null}
    </div>
  );
}
