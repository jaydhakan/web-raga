import { ArrowRight, MessageCircle, Ticket as TicketIcon, X } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { TripBrief } from '@/components/sections/TripBrief';
import { useSmartVideo } from '@/hooks/useSmartVideo';
import { mediaUrl } from '@/utils/media';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

// Previous hero (Anderson Bridge) is still on the media host as videos/hero-anderson-bridge.*
const heroVideo = mediaUrl('videos/hero-universal-studios-group.mp4');
// 1280x720, ~0.8 MB (scripts/media.sh hero-mobile) for phones instead of the 2.4 MB 1080p file
const heroVideoMobile = mediaUrl('videos/hero-universal-studios-group-720.mp4');
const heroPoster = mediaUrl('videos/hero-universal-studios-group.jpg');

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;
// Headline from plan 025, approved by the owner (§11 Q9, 2026-12-02).
// TODO(owner): §11 Q9. Proposed headline from plan 025, pending approval.
const headline = [
  'Holidays planned',
  <>
    <em className="font-medium">before</em> you pack.
  </>,
];

export function HeroSection() {
  const videoRef = useSmartVideo<HTMLVideoElement>();
  const [isPlaying, setIsPlaying] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);

  const closeSheet = () => sheetRef.current?.close();

  // The sheet is the phone/tablet version of the desktop widget: close it at desktop widths.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => desktop.matches && sheetRef.current?.close();
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  return (
    <section className="surface-dark relative isolate min-h-[100svh] overflow-clip bg-raga-forest">
      {/* The poster is a real image (paints first, LCP); the video fades in over it once it plays (A-06). */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <img src={heroPoster} alt="" className="absolute inset-0 h-full w-full object-cover" width="1920" height="1080" fetchPriority="high" />
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[600ms] ease-[ease] ${
            isPlaying ? 'opacity-100' : 'opacity-0'
          }`}
          poster={heroPoster}
          muted
          loop
          playsInline
          preload="metadata"
          onPlaying={() => setIsPlaying(true)}
        >
          <source media="(max-width: 767px)" src={heroVideoMobile} type="video/mp4" />
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="hero-overlay absolute inset-0" />
      </div>
      {/* Navbar watches this: the header stays transparent until it scrolls past (A-01). */}
      <div id="hero-end" aria-hidden="true" className="absolute top-[calc(100svh-80px)] h-px w-px" />

      <Container className="hero-content grid min-h-[100svh] items-end gap-12 pb-12 pt-[calc(var(--header-h)+48px)] lg:grid-cols-[1fr_420px] lg:items-center">
        <div className="max-w-3xl">
          <h1 className="font-display text-display-xl font-semibold text-fg-inv-1">
            {headline.map((line, i) => (
              <span key={i} className="block overflow-clip pb-[0.08em]">
                <span className="hero-line block" style={{ '--i': i } as CSSProperties}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-fade mt-5 max-w-xl text-base leading-7 text-fg-inv-1 sm:text-body-l" style={delay(280)}>
            Dubai, Bali, Thailand, Singapore and cruises: compare four comfort levels, then confirm on WhatsApp.
          </p>
          <div data-primary-cta className="hero-fade mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={delay(360)}>
            <Button
              href={getGeneralTripPlanningWhatsAppUrl()}
              external
              externalLabel="(opens WhatsApp)"
              variant="accent"
              size="lg"
              leadingIcon={<MessageCircle size={20} />}
            >
              Plan on WhatsApp
            </Button>
            <Button href="/packages" variant="onDark" size="lg" trailingIcon={<ArrowRight size={20} />}>
              See all trips
            </Button>
            <Button
              variant="onDark"
              size="lg"
              className="lg:hidden"
              aria-haspopup="dialog"
              aria-controls="trip-bottom-sheet"
              leadingIcon={<TicketIcon size={20} />}
              onClick={() => sheetRef.current?.showModal()}
            >
              Start your trip brief
            </Button>
          </div>
        </div>

        <div className="hero-fade hidden lg:block" style={delay(420)}>
          {/* Over moving video: the one place a translucent card is justified (§2). */}
          <TripBrief idPrefix="hero-brief" className="bg-raga-ivory/95 shadow-floating backdrop-blur-md [--notch-bg:transparent]" />
        </div>
      </Container>

      <dialog
        ref={sheetRef}
        id="trip-bottom-sheet"
        aria-label="Trip brief"
        className="bottom-sheet"
        onClick={(event) => {
          // Clicks on the ::backdrop land on the dialog element itself.
          if (event.target === event.currentTarget) closeSheet();
        }}
      >
        <div className="max-h-[90svh] overflow-y-auto px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2">
          <div className="flex items-center justify-between pl-2">
            <p className="font-display text-display-s font-semibold">Start your trip brief</p>
            <button
              type="button"
              onClick={closeSheet}
              aria-label="Close trip brief"
              className="focus-ring inline-flex size-11 items-center justify-center rounded-full text-fg-2 transition-colors duration-fast hover:bg-raga-ink/5"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <TripBrief idPrefix="sheet-brief" className="mt-2" onSent={closeSheet} />
        </div>
      </dialog>
    </section>
  );
}
