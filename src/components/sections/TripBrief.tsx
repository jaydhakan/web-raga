import { MessageCircle } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Select';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';
import { travelPackages } from '@/data/packages';
import { getMonthOptions } from '@/utils/months';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

const destinationOptions = [...travelPackages.map((item) => item.title), 'Not sure yet'];
const adultOptions = [...Array.from({ length: 19 }, (_, i) => String(i + 1)), '20+'];
const childOptions = Array.from({ length: 11 }, (_, i) => String(i));

type TripBriefProps = {
  /** Prefix for field ids; the hero renders the brief twice (desktop column + phone sheet). */
  idPrefix: string;
  className?: string;
  /** Called after WhatsApp opens, e.g. to close the phone sheet. */
  onSent?: () => void;
};

/** The hero's boarding-pass quick enquiry: four fields that pre-fill a WhatsApp brief. */
export function TripBrief({ idPrefix, className = '', onSent }: TripBriefProps) {
  const [from, setFrom] = useState('');
  const [destination, setDestination] = useState('');
  const [travelMonth, setTravelMonth] = useState('');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [monthOptions] = useState(() => getMonthOptions());

  const onSubmit = (event: FormEvent<HTMLElement>) => {
    event.preventDefault();
    const url = getGeneralTripPlanningWhatsAppUrl({
      from: from.trim(),
      destination,
      travelMonth,
      // "20+" can't be a number, so it goes in as text
      ...(adults === '20+' ? { travellers: `20+ adults${children !== '0' ? `, ${children} children` : ''}` } : {}),
      adults: adults === '20+' ? undefined : Number(adults),
      children: adults === '20+' ? undefined : Number(children),
    });
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    onSent?.();
  };

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <Ticket as="form" className={className} onSubmit={onSubmit} aria-label="Quick trip brief">
      <div className="grid gap-4 p-6">
        <p className="text-eyebrow font-semibold uppercase text-fg-rust">Boarding pass · RAGA International</p>
        <div className="grid grid-cols-2 gap-4">
          <Field id={id('from')} label="From" name="from" autoComplete="address-level2" placeholder="Your city" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Select id={id('to')} label="To" name="destination" placeholder="Choose" options={destinationOptions} value={destination} onChange={(e) => setDestination(e.target.value)} />
          <Select id={id('month')} label="Month" name="travel-month" placeholder="Choose" options={monthOptions} value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)} className="col-span-2" />
          <Select id={id('adults')} label="Adults" name="adults" placeholder="Adults" options={adultOptions} value={adults} onChange={(e) => setAdults(e.target.value)} />
          <Select id={id('children')} label="Children" name="children" placeholder="Children" options={childOptions} value={children} onChange={(e) => setChildren(e.target.value)} />
        </div>
      </div>
      <TicketPerf />
      <div className="grid gap-3 p-6">
        <Button type="submit" variant="accent" size="lg" fullWidth leadingIcon={<MessageCircle size={20} />}>
          Plan on WhatsApp
        </Button>
        {/* TODO(owner): §11 Q6. Swap in a reply-time promise only if it's true and kept. */}
        <p className="text-center text-sm text-fg-3">Free consultation · no payment to enquire</p>
      </div>
    </Ticket>
  );
}
