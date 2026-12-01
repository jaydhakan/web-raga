import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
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
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';
import { Reveal } from '@/components/motion/Reveal';

const SOMETHING_ELSE = 'Something else';
const destinationOptions = [...travelPackages.map((item) => item.title), SOMETHING_ELSE, 'Not sure yet'];
const comfortLevels = ['Budget', 'Standard', 'Premium', 'Luxury'] as const;
const budgetOptions = ['Under ₹50k', '₹50k–1L', '₹1–1.5L', '₹1.5L+', 'Not sure'] as const;
const NOTES_MAX = 500;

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
  const [monthOptions] = useState(getMonthOptions);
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

  return (
    <section className="section-shell">
      <Seo {...pageSeo.contact} />
      <Container className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr]">
        <Reveal>
          <p className="text-eyebrow font-bold uppercase text-raga-rust">Contact RAGA International</p>
          <h1 className="mt-5 font-display text-display-l font-semibold">Get a clear quote path before you book.</h1>
          <p className="mt-6 text-base leading-8 text-fg-2">
            Share your destination, travel month, number of travellers, hotel preference, and approximate
            budget. We will prepare the enquiry for WhatsApp so RAGA International can suggest the right package variant.
          </p>
          <div className="mt-6 grid gap-2 text-sm font-bold text-raga-pine">
            <span>Free consultation</span>
            <span>Transparent inclusions before payment</span>
            <span>Availability checked before final quote</span>
          </div>
          <div className="mt-9 grid gap-4 text-sm font-semibold">
            <a className="focus-ring flex items-center gap-3 rounded-sm text-fg-2 transition-colors duration-fast hover:text-raga-rust" href={`mailto:${siteConfig.email}`}>
              <Mail size={18} aria-hidden="true" /> {siteConfig.email}
            </a>
            <a className="focus-ring flex items-center gap-3 rounded-sm text-fg-2 transition-colors duration-fast hover:text-raga-rust" href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>
              <Phone size={18} aria-hidden="true" /> {siteConfig.phone}
            </a>
            <a className="focus-ring flex items-center gap-3 rounded-sm text-fg-2 transition-colors duration-fast hover:text-raga-rust" href={getGeneralTripPlanningWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden="true" /> Plan on WhatsApp
              <span className="sr-only">(opens WhatsApp)</span>
            </a>
            <p className="flex items-start gap-3 text-fg-2">
              <MapPin size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {siteConfig.address}
            </p>
          </div>
        </Reveal>

        <div className="rounded-premium border border-line bg-raga-ivory p-6 shadow-lifted sm:p-9">
          {sentUrl ? (
            <div className="grid justify-items-start gap-4">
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
              <div className="mt-2 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={editBrief}>Edit brief</Button>
                <Button variant="ghost" onClick={planAnotherTrip}>Plan another trip</Button>
              </div>
            </div>
          ) : (
            <form ref={formRef} noValidate onSubmit={handleSubmit}>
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

              <Button type="submit" size="lg" fullWidth className="mt-7 sm:w-auto" leadingIcon={<MessageCircle size={20} />}>
                Send brief on WhatsApp
              </Button>
            </form>
          )}
        </div>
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
