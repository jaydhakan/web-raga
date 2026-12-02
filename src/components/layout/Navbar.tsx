import { Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import ragaLogoOnDark from '@/assets/images/logo/raga-logo-on-dark.webp';
import ragaLogo from '@/assets/images/logo/raga-logo-on-light.webp';
import { navigationLinks } from '@/data/navigation';
import { siteConfig } from '@/constants/site';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { useHeaderState } from '@/hooks/useHeaderState';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

// The Plan on WhatsApp button replaces the Contact link on desktop; the menu keeps it.
const desktopLinks = navigationLinks.filter((link) => link.href !== '/contact');

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="menu-icon" data-open={open} aria-hidden="true">
      <span className="menu-bar" />
      <span className="menu-bar" />
    </span>
  );
}

const stagger = (index: number) => ({ '--i': index }) as CSSProperties;

export function Navbar() {
  const { pathname } = useLocation();
  const { overHero, hidden } = useHeaderState();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const whatsappUrl = getGeneralTripPlanningWhatsAppUrl();

  const openMenu = () => {
    menuRef.current?.showModal();
    setIsOpen(true);
  };
  const closeMenu = useCallback(() => menuRef.current?.close(), []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // The sheet is a phone/tablet pattern: close it if the viewport grows to the desktop layout.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => desktop.matches && closeMenu();
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, [closeMenu]);

  const onDark = overHero && !isOpen;

  return (
    <header
      data-hidden={hidden && !isOpen}
      className={`site-header ${pathname === '/' ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50 h-[var(--header-h)] border-b ${
        onDark ? 'surface-dark border-transparent bg-transparent text-raga-ivory' : 'border-line bg-raga-ivory/95 text-raga-ink backdrop-blur-md'
      }`}
    >
      <Container className="flex h-full items-center justify-between gap-6">
        <NavLink viewTransition to="/" className="focus-ring shrink-0 rounded-sm">
          <img src={onDark ? ragaLogoOnDark : ragaLogo} alt={siteConfig.name} className="h-9 w-auto sm:h-11" width="344" height="176" />
        </NavLink>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {desktopLinks.map((link) => (
            <NavLink viewTransition
              key={link.href}
              to={link.href}
              className={({ isActive }) =>
                `focus-ring relative rounded-sm px-3 py-2 text-[15px] font-medium transition-colors duration-fast ${
                  onDark
                    ? isActive ? 'text-raga-ivory' : 'text-fg-inv-2 hover:text-raga-ivory'
                    : isActive ? 'text-raga-ink' : 'text-fg-2 hover:text-raga-ink'
                } ${
                  isActive
                    ? 'after:absolute after:bottom-0.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-raga-gold'
                    : ''
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button
            href={whatsappUrl}
            external
            externalLabel="(opens WhatsApp)"
            size="sm"
            variant={onDark ? 'accent' : 'primary'}
            leadingIcon={<MessageCircle size={16} />}
          >
            Plan on WhatsApp
          </Button>
        </div>

        <button
          className="focus-ring -mr-2.5 inline-flex size-11 items-center justify-center rounded-full lg:hidden"
          type="button"
          aria-controls="mobile-menu"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={openMenu}
        >
          <MenuIcon open={isOpen} />
        </button>
      </Container>

      <dialog
        ref={menuRef}
        id="mobile-menu"
        aria-label="Menu"
        className="menu-sheet text-raga-ink"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          // Clicks on the ::backdrop land on the dialog element itself.
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div className="max-h-[100svh] overflow-y-auto pb-[calc(24px+env(safe-area-inset-bottom))]">
          <Container className="flex h-[var(--header-h)] items-center justify-between gap-6">
            <NavLink viewTransition to="/" className="focus-ring shrink-0 rounded-sm" onClick={closeMenu}>
              <img src={ragaLogo} alt={siteConfig.name} className="h-9 w-auto sm:h-11" width="344" height="176" />
            </NavLink>
            <button
              className="focus-ring -mr-2.5 inline-flex size-11 items-center justify-center rounded-full"
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
            >
              <MenuIcon open />
            </button>
          </Container>

          <Container>
            <nav aria-label="Menu links">
              <ul className="divide-y divide-line border-y border-line">
                {navigationLinks.map((link, index) => (
                  <li key={link.href} data-stagger style={stagger(index)}>
                    <NavLink viewTransition
                      to={link.href}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `focus-ring flex min-h-14 items-center justify-between rounded-sm font-display text-2xl font-semibold ${
                          isActive ? 'text-raga-pine' : 'text-raga-ink'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {link.label}
                          {isActive ? <span aria-hidden="true" className="size-1.5 rounded-full bg-raga-gold" /> : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div data-stagger style={stagger(navigationLinks.length)} className="mt-6">
              <Button
                href={whatsappUrl}
                external
                externalLabel="(opens WhatsApp)"
                size="lg"
                fullWidth
                leadingIcon={<MessageCircle size={20} />}
              >
                Plan on WhatsApp
              </Button>
            </div>

            <div data-stagger style={stagger(navigationLinks.length)} className="mt-4 grid text-sm font-semibold text-fg-2">
              <a className="focus-ring flex min-h-11 items-center gap-3 rounded-sm" href={`tel:${siteConfig.phone.replaceAll(' ', '')}`}>
                <Phone size={18} aria-hidden="true" /> {siteConfig.phone}
              </a>
              <a className="focus-ring flex min-h-11 items-center gap-3 rounded-sm" href={`mailto:${siteConfig.email}`}>
                <Mail size={18} aria-hidden="true" /> {siteConfig.email}
              </a>
              <a
                className="focus-ring flex min-h-11 items-center gap-3 rounded-sm"
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram size={18} aria-hidden="true" /> {siteConfig.instagramHandle}
                <span className="sr-only">(opens Instagram)</span>
              </a>
            </div>
          </Container>
        </div>
      </dialog>
    </header>
  );
}
