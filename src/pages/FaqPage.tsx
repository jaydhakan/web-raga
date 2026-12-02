import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Seo } from '@/components/common/Seo';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { FaqList } from '@/components/ui/FaqList';
import { Section } from '@/components/ui/Section';
import { faqs } from '@/data/faqs';
import { pageSeo } from '@/data/seo';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

export function FaqPage() {
  return (
    <>
      <Seo
        {...pageSeo.faq}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
        }}
      />
      <Section containerClassName="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <h1 className="font-display text-display-l font-semibold">Frequently asked questions</h1>
          <p className="mt-5 text-body-l text-fg-2">Straight answers on customisation, pricing, group travel and how an enquiry works.</p>
          <div className="mt-8 border-t border-line pt-6">
            <p className="font-semibold text-fg-1">Still unsure?</p>
            <Button
              href={getGeneralTripPlanningWhatsAppUrl()}
              external
              externalLabel="(opens WhatsApp)"
              leadingIcon={<MessageCircle size={18} />}
              className="mt-4"
              data-primary-cta
            >
              Plan on WhatsApp
            </Button>
          </div>
        </div>
        <FaqList items={faqs} />
      </Section>
      <ContactCtaSection
        title="Talk to a real travel expert, not a chatbot."
        description="Share your destination, travel dates, and group size on WhatsApp and our team will help you plan the right package."
      />
    </>
  );
}
