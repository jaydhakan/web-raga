import { Check, Mail, MessageCircle, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/common/Button';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';
import { siteConfig } from '@/constants/site';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

type CtaTicketProps = {
  title: string;
  description?: ReactNode;
  points?: string[];
  ctaLabel?: string;
  /** Pre-filled WhatsApp notes for this ask */
  notes?: string;
  className?: string;
};

/** The closing ask: a pine boarding-pass card with one WhatsApp action and call/email fallbacks. */
export function CtaTicket({ title, description, points, ctaLabel = 'Plan on WhatsApp', notes, className = '' }: CtaTicketProps) {
  return (
    <Ticket className={`surface-dark border-line-inv bg-raga-pine text-fg-inv-1 [--focus:var(--raga-amber)] ${className}`}>
      <div className="p-7 sm:p-10">
        <h2 className="font-display text-display-m font-semibold">{title}</h2>
        {description ? <p className="mt-4 max-w-2xl text-base leading-7 text-fg-inv-2">{description}</p> : null}
        {points?.length ? (
          <ul className="mt-6 grid gap-3 text-base text-fg-inv-2">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <Check size={18} className="shrink-0 text-raga-amber" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <TicketPerf className="border-line-inv" />
      <div className="flex flex-col gap-4 p-7 sm:flex-row sm:flex-wrap sm:items-center sm:p-10">
        <Button
          href={getGeneralTripPlanningWhatsAppUrl(notes ? { notes } : {})}
          external
          externalLabel="(opens WhatsApp)"
          variant="accent"
          size="lg"
          leadingIcon={<MessageCircle size={20} />}
        >
          {ctaLabel}
        </Button>
        <div className="flex flex-wrap gap-x-6 text-sm font-semibold text-fg-inv-2">
          <a className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-fast hover:text-fg-inv-1" href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>
            <Phone size={16} aria-hidden="true" /> {siteConfig.phone}
          </a>
          <a className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-fast hover:text-fg-inv-1" href={`mailto:${siteConfig.email}`}>
            <Mail size={16} aria-hidden="true" /> {siteConfig.email}
          </a>
        </div>
      </div>
    </Ticket>
  );
}
