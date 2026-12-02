import { ArrowUpRight, Check, ChevronRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Seo } from '@/components/common/Seo';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { Field, TextArea } from '@/components/forms/Field';
import { SegmentedRadio } from '@/components/forms/SegmentedRadio';
import { Select } from '@/components/forms/Select';
import { Stepper } from '@/components/forms/Stepper';
import { Toast } from '@/components/forms/Toast';
import { siteConfig } from '@/constants/site';
import { travelPackages } from '@/data/packages';
import { pageSeo } from '@/data/seo';
import { getMonthOptions } from '@/utils/months';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';

const SOMETHING_ELSE = 'Something else';
const destinationOptions = [...travelPackages.map((item) => item.title), SOMETHING_ELSE, 'Not sure yet'];
const comfortLevels = ['Budget', 'Standard', 'Premium', 'Luxury'] as const;
const budgetOptions = ['Under ₹50k', '₹50k–1L', '₹1–1.5L', '₹1.5L+', 'Not sure'] as const;
const NOTES_MAX = 500;

const initialForm = {
  name: '',
  phone: '',
  email: '',
  destination: '',
  otherDestination: '',
  travelMonth: '',
  adults: 2,
  children: 0,
  comfort: '',
  budget: '',
  notes: '',
};

type ContactForm = typeof initialForm;
type FormErrors = Partial<Record<'name' | 'destination', string>>;

const getDestination = (form: ContactForm) =>
  form.destination === SOMETHING_ELSE ? form.otherDestination.trim() : form.destination;

const validate = (form: ContactForm) => {
  const errors: FormErrors = {};
  if (!form.name.trim()) errors.name = 'Please add your name.';
  if (!getDestination(form) && !form.notes.trim()) {
    errors.destination = 'Pick a destination or tell us about the trip in Notes.';
  }
  return errors;
};

const toEnquiry = (form: ContactForm) => ({
  name: form.name.trim(),
  phone: form.phone.trim(),
  email: form.email.trim(),
  destination: getDestination(form),
  travelMonth: form.travelMonth,
  adults: form.adults,
  children: form.children,
  hotelPreference: form.comfort,
  budget: form.budget && form.budget !== 'Not sure' ? `${form.budget} per person` : form.budget,
  notes: form.notes.trim(),
});

export function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [toastUrl, setToastUrl] = useState<string | null>(null);
  const [monthOptions] = useState(() => getMonthOptions());
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const updateField = <K extends keyof ContactForm>(field: K, value: ContactForm[K]) =>
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  const dismissToast = useCallback(() => setToastUrl(null), []);

  useEffect(() => {
    if (sentUrl) successRef.current?.focus();
  }, [sentUrl]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      // Wait for aria-invalid to render before moving focus to the first invalid field.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    const url = getGeneralTripPlanningWhatsAppUrl(toEnquiry(form));
    // A 'noopener' feature string makes window.open return null even when it worked, so the
    // opener is cut by hand instead.
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    setSentUrl(url);
    setToastUrl(url);
  };

  const editBrief = () => {
    setSentUrl(null);
    requestAnimationFrame(() => document.getElementById('contact-name')?.focus());
  };

  const planAnotherTrip = () => {
    setForm(initialForm);
    setErrors({});
    editBrief();
  };

  const contactRows = [
    { href: getGeneralTripPlanningWhatsAppUrl(), external: 'WhatsApp', icon: MessageCircle, label: 'WhatsApp', value: 'Plan on WhatsApp' },
    { href: `tel:${siteConfig.phone.replaceAll(' ', '')}`, icon: Phone, label: 'Call', value: siteConfig.phone },
    { href: `mailto:${siteConfig.email}`, icon: Mail, label: 'Email', value: siteConfig.email },
  ];

  return (
    <section className="section-shell">
      <Seo {...pageSeo.contact} />
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <h1 className="font-display text-display-l font-semibold">Tell us about your trip</h1>
          <p className="mt-5 text-body-l text-fg-2">
            Share where and when you&apos;d like to go. We&apos;ll suggest the right package level on WhatsApp.
          </p>
          <ul className="mt-6 grid gap-2.5">
            {['Free consultation', 'Transparent inclusions before payment', 'Availability checked before the final quote'].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-base text-fg-1">
                <Check size={18} className="shrink-0 text-raga-pine" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>

          <ul className="mt-9 divide-y divide-line border-y border-line">
            {contactRows.map(({ href, external, icon: Icon, label, value }) => (
              <li key={label}>
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="focus-ring group flex min-h-16 items-center gap-4 rounded-sm py-3"
                >
                  <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-raga-pine text-raga-ivory">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-fg-3">{label}</span>
                    <span className="block truncate text-base font-semibold text-fg-1">{value}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-fg-3 transition-transform duration-fast ease-out group-hover:translate-x-0.5" />
                  {external ? <span className="sr-only">(opens {external})</span> : null}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-start gap-3 text-sm text-fg-2">
            <MapPin size={18} className="mt-0.5 shrink-0 text-fg-3" aria-hidden="true" />
            <p>
              {siteConfig.address}
              <br />
              <a
                href={siteConfig.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-1 inline-flex min-h-11 items-center gap-1 rounded-sm font-semibold text-raga-pine underline-offset-4 hover:underline"
              >
                Open in Google Maps <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only">(opens Google Maps)</span>
              </a>
            </p>
          </div>
        </div>

        {sentUrl ? (
          <Ticket className="self-start">
            <div className="grid justify-items-start gap-4 p-6 sm:p-9">
              <svg viewBox="0 0 48 48" className="size-12 text-raga-pine" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
                <path className="check-draw" d="M15 24.5l6 6 12-13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
              </svg>
              <h2 ref={successRef} tabIndex={-1} className="font-display text-display-m font-semibold focus:outline-none">
                Your brief is ready in WhatsApp.
              </h2>
              <p className="text-base leading-7 text-fg-2">
                Press send in WhatsApp and RAGA International will reply there. If WhatsApp didn&apos;t open,{' '}
                <a className="focus-ring rounded-sm font-semibold text-raga-pine underline underline-offset-4" href={sentUrl} target="_blank" rel="noopener noreferrer">
                  tap here
                </a>
                .
              </p>
            </div>
            <TicketPerf />
            {/* The "boarding pass" stub: only what the traveller typed in */}
            <dl className="grid gap-5 p-6 sm:grid-cols-3 sm:p-9">
              {[
                ['Traveller', form.name.trim()],
                ['Destination', getDestination(form) || 'Not sure yet'],
                ['Month', form.travelMonth || 'Flexible'],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-eyebrow font-semibold uppercase text-fg-3">{term}</dt>
                  <dd className="mt-1 break-words font-display text-display-s font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3 px-6 pb-6 sm:px-9 sm:pb-9">
              <Button variant="secondary" onClick={editBrief}>Edit brief</Button>
              <Button variant="ghost" onClick={planAnotherTrip}>Plan another trip</Button>
            </div>
          </Ticket>
        ) : (
          <form ref={formRef} noValidate onSubmit={handleSubmit} className="ticket self-start">
            <div className="p-6 sm:p-9">
              <div className="mb-7">
                <h2 className="font-display text-display-m font-semibold">Your travel brief</h2>
                <p className="mt-2 text-sm text-fg-2">
                  Takes less than a minute. Add your name and where you&apos;d like to go; the rest is optional.
                </p>
              </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="contact-name" label="Name" name="name" autoComplete="name" required value={form.name} error={errors.name} onChange={(e) => updateField('name', e.target.value)} />
                  <Field id="contact-phone" label="Phone / WhatsApp" optional type="tel" inputMode="tel" name="phone" autoComplete="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
                  <Field id="contact-email" label="Email" optional type="email" name="email" autoComplete="email" spellCheck={false} placeholder="you@example.com" value={form.email} onChange={(e) => updateField('email', e.target.value)} className="sm:col-span-2" />
                  <Select id="contact-destination" label="Destination" name="destination" placeholder="Choose a destination" options={destinationOptions} value={form.destination} error={errors.destination} onChange={(e) => updateField('destination', e.target.value)} />
                  <Select id="contact-month" label="Travel month" optional name="travel-month" placeholder="Choose a month" options={monthOptions} value={form.travelMonth} onChange={(e) => updateField('travelMonth', e.target.value)} />
                  {form.destination === SOMETHING_ELSE ? (
                    <Field id="contact-other-destination" label="Where would you like to go?" name="other-destination" autoComplete="off" value={form.otherDestination} onChange={(e) => updateField('otherDestination', e.target.value)} className="sm:col-span-2" />
                  ) : null}
                  <Stepper id="contact-adults" label="Adults" unit="adult" min={1} max={40} value={form.adults} onChange={(value) => updateField('adults', value)} />
                  <Stepper id="contact-children" label="Children" unit="child" min={0} max={20} value={form.children} onChange={(value) => updateField('children', value)} />
                  <div className="sm:col-span-2">
                    <SegmentedRadio name="comfort" legend="Comfort level" optional options={comfortLevels} value={form.comfort} onChange={(value) => updateField('comfort', value)} />
                  </div>
                  <Select id="contact-budget" label="Budget per person" optional name="budget" placeholder="Choose a range" options={budgetOptions} value={form.budget} onChange={(e) => updateField('budget', e.target.value)} className="sm:col-span-2" />
                  <TextArea
                    id="contact-notes"
                    label="Notes"
                    optional
                    name="notes"
                    autoComplete="off"
                    maxLength={NOTES_MAX}
                    placeholder="Honeymoon, family trip, group travel, cruise, fixed dates…"
                    hint={`${form.notes.length}/${NOTES_MAX} characters`}
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    className="sm:col-span-2"
                  />
                </div>
            </div>
            <TicketPerf />
            <div className="p-6 sm:px-9">
              <Button type="submit" size="lg" fullWidth className="sm:w-auto" leadingIcon={<MessageCircle size={20} />}>
                Send brief on WhatsApp
              </Button>
            </div>
          </form>
        )}
      </Container>
      {toastUrl ? (
        <Toast onDismiss={dismissToast}>
          Opening WhatsApp… If nothing happened,{' '}
          <a className="font-semibold underline underline-offset-4" href={toastUrl} target="_blank" rel="noopener noreferrer">
            tap here
          </a>
          .
        </Toast>
      ) : null}
    </section>
  );
}
