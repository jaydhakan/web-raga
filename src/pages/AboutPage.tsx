import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Seo } from '@/components/common/Seo';
import { Lightbox } from '@/components/gallery/Lightbox';
import { useLightbox } from '@/components/gallery/useLightbox';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { foundedYear, founderContent } from '@/data/founder';
import { galleryPhotos } from '@/data/gallery';
import { pageSeo } from '@/data/seo';

const mosaic = galleryPhotos.filter((photo) => !photo.video).slice(0, 4);

// TODO(owner) §11 Q7: a milestone timeline goes between the story and "How a RAGA trip comes together"
// once the owner supplies real years and facts. Never invent milestones.
export function AboutPage() {
  const lightbox = useLightbox();

  return (
    <>
      <Seo {...pageSeo.about} />
      <Section>
        <Heading as="h1" title={`Planning holidays from Rajkot since ${foundedYear}`} lede={founderContent.bio} />

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
          <figure className="mx-auto w-full max-w-sm lg:mx-0 lg:max-w-none">
            <img
              src={founderContent.portrait}
              alt={`${founderContent.name}, ${founderContent.role}`}
              className="aspect-[4/5] w-full rounded-card object-cover"
              width="632"
              height="790"
            />
            <figcaption className="mt-3 text-sm text-fg-3">
              <span className="font-semibold text-fg-1">{founderContent.name}</span> · {founderContent.role}, {founderContent.location}
            </figcaption>
          </figure>

          <div className="max-w-[62ch] space-y-5 text-body-l text-fg-2 lg:pt-4">
            <p>
              RAGA International helps travellers choose the right destination, hotel tier, sightseeing pace and package level
              without feeling overwhelmed.
            </p>
            <p>
              Our approach is simple: start with proven international routes, explain the real differences between budget and
              premium options, then customise the journey around your dates, group size, comfort level and travel style.
            </p>
            <p>
              Whether it is a Bali honeymoon, a Dubai family break, a Singapore cruise or a Thailand group trip, the goal is to
              make every step clear before you book and supported while you travel.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="dark">
        <figure className="mx-auto max-w-4xl text-center">
          <blockquote className="font-display text-display-m font-medium italic text-fg-inv-1">&ldquo;{founderContent.quote}&rdquo;</blockquote>
          <figcaption className="mt-6 text-sm text-fg-inv-2">
            <span className="font-semibold text-fg-inv-1">{founderContent.name}</span> · Founder &amp; Director
          </figcaption>
        </figure>
      </Section>

      <HowItWorks />

      <Section>
        <Heading
          title="From our travellers' trips"
          action={
            <Button href="/gallery" variant="ghost" trailingIcon={<ArrowRight size={18} />}>
              See the full gallery
            </Button>
          }
        />
        <ul className="mt-10 grid grid-cols-2 items-start gap-4 lg:grid-cols-4">
          {mosaic.map((photo, i) => (
            <li key={photo.id}>
              <button type="button" {...lightbox.thumbProps(i)} className="focus-ring group block w-full overflow-hidden rounded-card bg-raga-sand">
                <img
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(min-width:1024px) 25vw, 50vw"
                  alt={photo.alt}
                  className={`image-zoom h-auto w-full object-cover ${i % 2 ? 'aspect-square' : 'aspect-[4/5]'}`}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </li>
          ))}
        </ul>
        <Lightbox items={mosaic} label="Photos from RAGA trips" {...lightbox} />
      </Section>

      <ContactCtaSection />
    </>
  );
}
