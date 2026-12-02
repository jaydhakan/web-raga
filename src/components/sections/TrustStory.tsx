import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/Section';
import { Stat } from '@/components/ui/Stat';
import { foundedYear, founderContent, guestCount } from '@/data/founder';
import { useSmartVideo } from '@/hooks/useSmartVideo';
import { mediaUrl } from '@/utils/media';

const trustVideo = mediaUrl('videos/trust-boarding-pass.mp4');
const trustPoster = mediaUrl('videos/trust-boarding-pass.jpg');
const yearsRunning = new Date().getFullYear() - foundedYear;

/** The one dark section on Home: the boarding-pass clip, the founder's words and the numbers (§6.3). */
export function TrustStory() {
  const videoRef = useSmartVideo<HTMLVideoElement>({ threshold: 0.5 });

  return (
    <Section tone="dark" containerClassName="grid gap-12 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-center lg:gap-20">
      <Reveal className="mx-auto w-full max-w-[260px] lg:max-w-[320px]">
        <video
          ref={videoRef}
          className="aspect-[9/16] w-full rounded-card border border-line-inv object-cover"
          poster={trustPoster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source src={trustVideo} type="video/mp4" />
        </video>
      </Reveal>

      <Reveal>
        <p className="text-eyebrow font-semibold uppercase text-raga-amber">Since {foundedYear} · Rajkot</p>
        <h2 className="mt-4 font-display text-display-m font-semibold">Your family&apos;s time and money, handled like our own.</h2>
        <figure className="mt-8">
          <blockquote className="quote-hang font-display text-display-s font-medium italic text-fg-inv-2">
            &ldquo;{founderContent.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-4">
            <img src={founderContent.portrait} alt="" className="size-16 rounded-full object-cover" width="64" height="64" loading="lazy" />
            <span>
              <span className="block font-semibold">{founderContent.name}</span>
              <span className="block text-sm text-fg-inv-3">{founderContent.role}</span>
            </span>
          </figcaption>
        </figure>
        <div className="mt-10 grid grid-cols-3 gap-4 border-t border-line-inv pt-8">
          <Stat value={guestCount} suffix="+" label="Guests" countUp />
          <Stat value={yearsRunning} suffix="+" label="Years" countUp />
          <div>
            <p className="font-display text-display-s font-semibold lining-nums text-raga-amber">24/7</p>
            <p className="mt-1 text-chip font-semibold uppercase text-fg-inv-3">On-trip support</p>
          </div>
        </div>
        <Button href="/about" variant="ghost" trailingIcon={<ArrowRight size={18} />} className="mt-8">
          Read our story
        </Button>
      </Reveal>
    </Section>
  );
}
