import { ArrowUp, Instagram, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ragaLogo from '@/assets/images/logo/raga-logo-on-dark.webp';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { siteConfig } from '@/constants/site';
import { travelPackages } from '@/data/packages';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

const company = [
  { label: 'About', href: '/about' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

const linkClass =
  'focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm underline-offset-4 transition-colors duration-fast hover:text-fg-inv-1 hover:underline';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-eyebrow font-semibold uppercase text-raga-amber">{title}</h2>
      <ul className="grid text-sm text-fg-inv-2">{children}</ul>
    </div>
  );
}

function External({ href, label, icon, children }: { href: string; label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <li>
      <a className={linkClass} href={href} target="_blank" rel="noopener noreferrer">
        {icon}
        {children}
        <span className="sr-only">(opens {label})</span>
      </a>
    </li>
  );
}

export function Footer() {
  const backToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <footer data-hide-fab className="surface-dark overflow-hidden bg-raga-ink text-fg-inv-2">
      {/* Top band: faded wordmark behind one last, quiet ask */}
      <div className="relative border-b border-line-inv">
        <img
          src={ragaLogo}
          alt=""
          aria-hidden="true"
          width="344"
          height="176"
          loading="lazy"
          className="pointer-events-none absolute left-4 top-1/2 h-[80%] w-auto max-w-[30vw] -translate-y-1/2 object-contain object-left opacity-[0.08] sm:left-8 lg:left-10"
        />
        <Container className="relative flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-end">
          <p className="font-display text-display-s font-semibold text-fg-inv-1">Ready when you are</p>
          <Button
            href={getGeneralTripPlanningWhatsAppUrl()}
            external
            externalLabel="(opens WhatsApp)"
            variant="accent"
            leadingIcon={<MessageCircle size={18} />}
          >
            Plan on WhatsApp
          </Button>
        </Container>
      </div>

      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <img src={ragaLogo} alt={siteConfig.name} className="h-14 w-auto" width="344" height="176" loading="lazy" />
          <p className="mt-5 max-w-sm text-sm leading-7 text-fg-inv-3">{siteConfig.tagline}</p>
          <p className="mt-4 flex max-w-sm items-start gap-2 text-sm leading-6 text-fg-inv-3">
            <MapPin size={16} className="mt-0.5 shrink-0 text-raga-amber" aria-hidden="true" />
            {siteConfig.address}
          </p>
        </div>
        <Column title="Trips">
          {travelPackages.map((item) => (
            <li key={item.slug}>
              <Link viewTransition className={linkClass} to={`/packages/${item.slug}`}>
                {item.title}
              </Link>
            </li>
          ))}
        </Column>
        <Column title="Company">
          {company.map((link) => (
            <li key={link.href}>
              <Link viewTransition className={linkClass} to={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
        </Column>
        <Column title="Contact">
          <External href={getGeneralTripPlanningWhatsAppUrl()} label="WhatsApp" icon={<MessageCircle size={16} aria-hidden="true" />}>
            WhatsApp
          </External>
          <li>
            <a className={linkClass} href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>
              <Phone size={16} aria-hidden="true" />
              {siteConfig.phone}
            </a>
          </li>
          <li>
            <a className={linkClass} href={`mailto:${siteConfig.email}`}>
              <Mail size={16} aria-hidden="true" />
              {siteConfig.email}
            </a>
          </li>
          <External href={siteConfig.instagramUrl} label="Instagram" icon={<Instagram size={16} aria-hidden="true" />}>
            {siteConfig.instagramHandle}
          </External>
          <External href={siteConfig.googleReviewsUrl} label="Google" icon={<Star size={16} aria-hidden="true" />}>
            Google reviews
          </External>
        </Column>
      </Container>

      <div className="border-t border-line-inv">
        <Container className="flex flex-col gap-2 py-5 text-sm text-fg-inv-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name} · Rajkot, Gujarat
          </p>
          <button type="button" onClick={backToTop} className={`${linkClass} self-start sm:self-auto`}>
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </button>
        </Container>
      </div>
    </footer>
  );
}
