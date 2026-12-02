import { CtaTicket } from '@/components/sections/CtaTicket';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/Section';

type ContactCtaSectionProps = {
  title?: string;
  description?: string;
  ctaLabel?: string;
};

/** Closing ask on inner pages: the same pine ticket as Home's final CTA, single column. */
export function ContactCtaSection({
  title = 'Get the best package option for your dates.',
  description = 'Tell us your destination, travel month, group size, and budget. RAGA International will suggest the right package variant and help check availability before peak-season rooms fill up.',
  ctaLabel,
}: ContactCtaSectionProps = {}) {
  return (
    <Section data-hide-fab>
      <Reveal>
        <CtaTicket title={title} description={description} ctaLabel={ctaLabel} />
      </Reveal>
    </Section>
  );
}
