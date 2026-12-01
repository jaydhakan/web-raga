import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Seo } from '@/components/common/Seo';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { Field, TextArea } from '@/components/forms/Field';
import { Select } from '@/components/forms/Select';
import { siteConfig } from '@/constants/site';
import { travelPackages } from '@/data/packages';
import { pageSeo } from '@/data/seo';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

const SOMETHING_ELSE = 'Something else';
const destinationOptions = [...travelPackages.map((item) => item.title), SOMETHING_ELSE, 'Not sure yet'];
const hotelOptions = ['Budget / 3-star', 'Standard / 4-star', 'Premium / 4-star superior', 'Luxury / 5-star'];

const getMonthOptions = () => {
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  );
  return [...months, 'Flexible'];
};

const initialForm = {
  name: '',
  phone: '',
  email: '',
  destination: '',
  otherDestination: '',
  travelMonth: '',
  travelers: '',
  hotelPreference: '',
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
  travelers: form.travelers.trim(),
  hotelPreference: form.hotelPreference,
  budget: form.budget.trim(),
  notes: form.notes.trim(),
});

export function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [monthOptions] = useState(getMonthOptions);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const updateField = (field: keyof ContactForm, value: string) =>
    setForm((currentForm) => ({ ...currentForm, [field]: value }));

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

  return (
    <section className="section-shell">
      <Seo {...pageSeo.contact} />
      <Container className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr]">
        <div className="reveal-section">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-raga-rust">Contact RAGA International</p>
          <h1 className="mt-5 font-display text-6xl font-semibold leading-[0.98]">Get a clear quote path before you book.</h1>
          <p className="mt-6 text-base leading-8 text-raga-ink/68">
            Share your destination, travel month, number of travellers, hotel preference, and approximate
            budget. We will prepare the enquiry for WhatsApp so RAGA International can suggest the right package variant.
          </p>
          <div className="mt-6 grid gap-2 text-sm font-bold text-raga-pine">
            <span>Free consultation</span>
            <span>Transparent inclusions before payment</span>
            <span>Availability checked before final quote</span>
          </div>
          <div className="mt-9 grid gap-4 text-sm font-semibold">
            <a className="focus-ring flex items-center gap-3 rounded-sm text-raga-ink/76 transition hover:text-raga-rust" href={`mailto:${siteConfig.email}`}>
              <Mail size={18} aria-hidden="true" /> {siteConfig.email}
            </a>
            <a className="focus-ring flex items-center gap-3 rounded-sm text-raga-ink/76 transition hover:text-raga-rust" href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>
              <Phone size={18} aria-hidden="true" /> {siteConfig.phone}
            </a>
            <a className="focus-ring flex items-center gap-3 rounded-sm text-raga-ink/76 transition hover:text-raga-rust" href={getGeneralTripPlanningWhatsAppUrl()} target="_blank" rel="noreferrer">
              <MessageCircle size={18} aria-hidden="true" /> Enquire on WhatsApp
            </a>
            <p className="flex items-start gap-3 text-raga-ink/76">
              <MapPin size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {siteConfig.address}
            </p>
          </div>
        </div>

        <div className="rounded-premium border border-raga-ink/10 bg-raga-ivory p-6 shadow-lifted sm:p-9">
          {sentUrl ? (
            <div className="grid justify-items-start gap-4">
              <CheckCircle2 size={40} className="text-raga-pine" aria-hidden="true" />
              <h2 ref={successRef} tabIndex={-1} className="font-display text-4xl font-semibold focus:outline-none">
                Your brief is ready in WhatsApp.
              </h2>
              <p className="text-base leading-7 text-raga-ink/80">
                Press send in WhatsApp and RAGA International will reply there. If WhatsApp didn&apos;t open,{' '}
                <a className="focus-ring rounded-sm font-semibold text-raga-pine underline underline-offset-4" href={sentUrl} target="_blank" rel="noopener noreferrer">
                  tap here
                </a>
                .
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={editBrief}>Edit brief</Button>
                <Button variant="ghost" onClick={planAnotherTrip}>Plan another trip</Button>
              </div>
            </div>
          ) : (
            <form ref={formRef} noValidate onSubmit={handleSubmit}>
              <div className="mb-7">
                <h2 className="font-display text-4xl font-semibold">Your travel brief</h2>
                <p className="mt-2 text-sm text-raga-ink/70">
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
                <Field id="contact-travellers" label="Travellers" optional name="travelers" autoComplete="off" placeholder="2 adults, 1 child" value={form.travelers} onChange={(e) => updateField('travelers', e.target.value)} />
                <Select id="contact-hotel" label="Hotel preference" optional name="hotel-preference" placeholder="Choose a comfort level" options={hotelOptions} value={form.hotelPreference} onChange={(e) => updateField('hotelPreference', e.target.value)} />
                <Field id="contact-budget" label="Budget per person" optional name="budget" autoComplete="off" placeholder="About ₹60,000" value={form.budget} onChange={(e) => updateField('budget', e.target.value)} className="sm:col-span-2" />
                <TextArea id="contact-notes" label="Notes" optional name="notes" autoComplete="off" placeholder="Honeymoon, family trip, group travel, cruise, fixed dates…" value={form.notes} onChange={(e) => updateField('notes', e.target.value)} className="sm:col-span-2" />
              </div>

              <Button type="submit" size="lg" fullWidth className="mt-7 sm:w-auto" leadingIcon={<MessageCircle size={20} />}>
                Send brief on WhatsApp
              </Button>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
