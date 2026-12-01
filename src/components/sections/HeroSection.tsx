import { ArrowRight, Headphones, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { useState } from 'react';
import { useSmartVideo } from '@/hooks/useSmartVideo';
import { mediaUrl } from '@/utils/media';
import { pricePlanCount, tripCount } from '@/utils/stats';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

// Previous hero (Anderson Bridge) is still on the media host as videos/hero-anderson-bridge.*
const heroVideo = mediaUrl('videos/hero-universal-studios-group.mp4');
// 1280x720, ~0.8 MB (scripts/media.sh hero-mobile) for phones instead of the 2.4 MB 1080p file
const heroVideoMobile = mediaUrl('videos/hero-universal-studios-group-720.mp4');
const heroPoster = mediaUrl('videos/hero-universal-studios-group.jpg');

export function HeroSection() {
  const videoRef = useSmartVideo<HTMLVideoElement>();
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="surface-dark relative min-h-[calc(100vh-5rem)] overflow-hidden bg-raga-ink text-white">
      {/* The poster is a real image (paints first, LCP); the video fades in over it once it plays (A-06). */}
      <div className="absolute inset-0 opacity-75" aria-hidden="true">
        <img src={heroPoster} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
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
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,23,20,0.94)_0%,rgba(17,23,20,0.72)_45%,rgba(17,23,20,0.30)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(200,154,76,0.20),transparent_24rem)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-raga-linen to-transparent" />
      {/* Navbar watches this: the header stays transparent until it scrolls past (A-01). */}
      <div id="hero-end" aria-hidden="true" className="absolute top-[calc(100svh-80px)] h-px w-px" />
      <Container className="relative flex min-h-[calc(100vh-5rem)] items-center py-24">
        <div className="reveal-section max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-raga-gold">
            International holidays for couples, families, and groups
          </p>
          <h1 className="mt-6 font-display text-6xl font-semibold leading-[0.9] sm:text-7xl lg:text-8xl">
            Get a clear travel plan before you book.
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/78 sm:text-xl sm:leading-9">
            RAGA International curates Dubai, Bali, Thailand, Singapore, Malaysia, and cruise holidays with
            package variants, transparent inclusions, and WhatsApp-first planning support.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/82">
            {/* TODO(owner): §11 Q4. Name the verifier (IATA, TAAI, ...) or replace with "Since 2012". */}
            <span className="inline-flex items-center gap-2 rounded-full bg-white/14 px-3 py-2">
              <ShieldCheck size={14} aria-hidden="true" /> Verified travel partner
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/14 px-3 py-2">
              <Headphones size={14} aria-hidden="true" /> 24/7 support
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/14 px-3 py-2">
              <Sparkles size={14} aria-hidden="true" /> Custom itineraries
            </span>
          </div>
          <div className="mt-9 flex flex-wrap gap-4">
            <Button href="/packages">
              Check Package Prices <ArrowRight className="ml-2" size={18} aria-hidden="true" />
            </Button>
            <a
              href={getGeneralTripPlanningWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 bg-raga-ivory/95 px-6 py-3 text-sm font-bold text-raga-pine shadow-card transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lifted"
            >
              <MessageCircle className="mr-2" size={18} aria-hidden="true" />
              Plan My Trip
            </a>
          </div>
          <p className="mt-4 text-sm font-semibold text-white/68">
            Free consultation. Transparent inclusions before payment. Best time to book: before peak-season rooms fill up.
          </p>
          <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3 border-t border-white/18 pt-6 text-sm font-bold text-white/76 sm:gap-4">
            <span className="rounded-brand bg-white/10 p-3"><strong className="block font-display text-3xl text-white">{tripCount}</strong> curated routes</span>
            <span className="rounded-brand bg-white/10 p-3"><strong className="block font-display text-3xl text-white">{pricePlanCount}</strong> price variants</span>
            <span className="rounded-brand bg-white/10 p-3"><strong className="block font-display text-3xl text-white">24/7</strong> trip support</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
