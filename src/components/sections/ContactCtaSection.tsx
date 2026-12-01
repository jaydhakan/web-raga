import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';
import { Reveal } from '@/components/motion/Reveal';

type ContactCtaSectionProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
};

export function ContactCtaSection({
  eyebrow = 'Free trip consultation',
  title = 'Get the best package option for your dates.',
  description = 'Tell us your destination, travel month, group size, and budget. RAGA International will suggest the right package variant and help check availability before peak-season rooms fill up.',
  ctaLabel = 'Plan on WhatsApp',
}: ContactCtaSectionProps = {}) {
  return (
    <section className="section-shell bg-raga-sand/70">
      <Container>
        <Reveal className="surface-dark grid gap-7 rounded-premium bg-raga-pine p-7 text-raga-ivory shadow-glow sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-eyebrow font-bold uppercase text-raga-gold">{eyebrow}</p>
            <h2 className="mt-4 font-display text-display-m font-semibold">{title}</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-fg-inv-2">{description}</p>
          </div>
          <Button href={getGeneralTripPlanningWhatsAppUrl()} external externalLabel="(opens WhatsApp)" variant="accent" size="lg" leadingIcon={<MessageCircle size={20} />}>
            {ctaLabel}
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
