import { Instagram, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import ragaLogo from '@/assets/images/logo/raga-logo-on-dark.png';
import { siteConfig } from '@/constants/site';
import { navigationLinks } from '@/data/navigation';
import { Container } from '@/components/common/Container';

export function Footer() {
  return (
    <footer className="surface-dark border-t border-raga-gold/20 bg-raga-ink py-16 text-raga-linen">
      <Container className="grid gap-12 md:grid-cols-[1.35fr_1fr_1fr]">
        <div>
          <img src={ragaLogo} alt={siteConfig.name} className="h-14 w-auto sm:h-16" />
          <p className="mt-5 max-w-md text-sm leading-7 text-fg-inv-3">{siteConfig.tagline}</p>
          <p className="mt-4 flex items-start gap-2 max-w-md text-sm leading-6 text-fg-inv-3">
            <MapPin size={16} className="mt-0.5 shrink-0 text-raga-gold" aria-hidden="true" />
            {siteConfig.address}
          </p>
          <div className="text-chip mt-6 flex flex-wrap gap-2 font-bold uppercase text-fg-inv-3">
            <span className="rounded-full border border-line-inv px-3 py-1.5">International holidays</span>
            <span className="rounded-full border border-line-inv px-3 py-1.5">Custom groups</span>
          </div>
        </div>
        <div>
          <p className="text-eyebrow mb-5 font-bold uppercase text-raga-gold">Explore</p>
          <div className="grid text-sm text-fg-inv-2">
            {navigationLinks.map((link) => (
              <Link key={link.href} to={link.href} className="focus-ring inline-flex min-h-11 items-center rounded-sm underline-offset-4 transition-colors duration-fast hover:text-white hover:underline">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-eyebrow mb-5 font-bold uppercase text-raga-gold">Contact</p>
          <div className="grid text-sm text-fg-inv-2">
            <a className="focus-ring inline-flex min-h-11 items-center rounded-sm transition-colors duration-fast hover:text-white" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <a className="focus-ring inline-flex min-h-11 items-center rounded-sm transition-colors duration-fast hover:text-white" href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>{siteConfig.phone}</a>
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-fast hover:text-white"
            >
              <Instagram size={16} aria-hidden="true" />
              {siteConfig.instagramHandle}
              <span className="sr-only">(opens Instagram)</span>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
