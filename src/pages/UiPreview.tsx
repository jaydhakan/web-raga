import { MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Chip } from '@/components/ui/Chip';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { Stat } from '@/components/ui/Stat';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';
import { formatINR } from '@/utils/format';

// Dev-only preview of the shared primitives (plan 008). Routed only when import.meta.env.DEV.
const tones = ['linen', 'ivory', 'dark'] as const;

export function UiPreview() {
  return (
    <>
      {tones.map((tone) => (
        <Section key={tone} tone={tone}>
          <Heading
            as={tone === 'linen' ? 'h1' : 'h2'}
            eyebrow={`Tone · ${tone}`}
            title="Primitives on this surface"
            lede="Heading with eyebrow, lede and an action; chips; a ticket with perforation; stats with count-up."
            action={<Button href="/packages" variant={tone === 'dark' ? 'onDark' : 'secondary'}>See all trips</Button>}
          />
          <div className="mt-10 flex flex-wrap gap-2">
            <Chip variant="muted">Standard</Chip>
            <Chip variant="outline">Budget</Chip>
            <span className="rounded-card bg-raga-ink/60 p-2"><Chip variant="onImage" icon={<MapPin size={12} />}>Island escape</Chip></span>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,360px)_1fr]">
            <Ticket className="text-fg-1">
              <div className="p-6">
                <p className="text-eyebrow font-semibold uppercase text-fg-rust">Phuket + Krabi</p>
                <p className="mt-2 font-display text-display-s font-semibold">Island escape</p>
              </div>
              <TicketPerf />
              <div className="flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="text-chip font-semibold uppercase text-fg-3">From</p>
                  <p className="text-2xl font-bold tabular-nums text-raga-pine">{formatINR(42999)}</p>
                </div>
                <Button size="sm" leadingIcon={<MessageCircle size={16} />}>Get price</Button>
              </div>
            </Ticket>
            <div className="grid grid-cols-3 gap-4 self-center">
              <Stat value={10000} suffix="+" label="Guests travelled" countUp />
              <Stat value={14} suffix="+" label="Years" countUp />
              <Stat value={24} label="Price plans" />
            </div>
          </div>
        </Section>
      ))}
    </>
  );
}
