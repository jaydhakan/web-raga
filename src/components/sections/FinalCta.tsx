import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { CtaTicket } from '@/components/sections/CtaTicket';
import { FaqList } from '@/components/ui/FaqList';
import { Section } from '@/components/ui/Section';
import { faqs } from '@/data/faqs';
import { customTripPoints } from '@/data/homeContent';

/** Home's single closing ask: three quick answers beside the WhatsApp ticket (§6.8). */
export function FinalCta() {
  return (
    <Section data-hide-fab containerClassName="grid gap-12 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5">
        <h2 className="font-display text-display-m font-semibold">Quick answers</h2>
        <FaqList items={faqs.slice(0, 3)} className="mt-6" />
        <Button href="/faq" variant="ghost" trailingIcon={<ArrowRight size={18} />} className="mt-6">
          All FAQs
        </Button>
      </div>
      <CtaTicket
        className="lg:col-span-7"
        title="Travelling as a family, group or couple?"
        points={customTripPoints.map((point) => point.label)}
        notes="I am interested in a custom group, family, honeymoon, or private international holiday."
      />
    </Section>
  );
}
