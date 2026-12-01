import { faqs } from '@/data/faqs';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';

type FaqSectionProps = {
  preview?: boolean;
};

export function FaqSection({ preview = false }: FaqSectionProps) {
  const visibleFaqs = preview ? faqs.slice(0, 3) : faqs;

  return (
    <section className="section-shell">
      <Container>
        <SectionHeading
          as={preview ? 'h2' : 'h1'}
          eyebrow="Before you book"
          title={preview ? 'Quick answers for new travellers' : 'Frequently asked questions'}
          description="Straight answers on customization, pricing, group travel, and how the enquiry process works."
        />
        <div className="mt-12 grid gap-4">
          {visibleFaqs.map((item) => (
            <details key={item.id} className="group rounded-premium border border-line bg-raga-ivory p-6 shadow-card transition-colors duration-fast open:border-raga-gold/40 open:shadow-lifted">
              <summary className="focus-ring cursor-pointer list-none rounded-brand font-bold">
                <span className="flex items-center justify-between gap-4">
                  {item.question}
                  <span className="text-xl text-raga-rust transition-transform duration-200 ease-out motion-safe:group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-4 grid text-sm leading-7 text-fg-2 transition-opacity duration-base">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
