import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Lightbox } from '@/components/gallery/Lightbox';
import { useLightbox } from '@/components/gallery/useLightbox';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { siteConfig } from '@/constants/site';
import { galleryPhotos } from '@/data/gallery';

const items = galleryPhotos.slice(0, 8);

/** A rail of real RAGA trip photos and clips (§6.11). Each one opens in the shared lightbox. */
export function RealTripsStrip() {
  const lightbox = useLightbox();

  return (
    <Section>
      <Heading
        title="Moments from real RAGA trips"
        action={
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-raga-pine underline-offset-4 hover:underline"
          >
            {siteConfig.instagramHandle} on Instagram <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(opens Instagram)</span>
          </a>
        }
      />
      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scroll-padding-inline:20px] sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 xl:-mx-12 xl:px-12">
        {items.map((photo, i) => (
          <li key={photo.id} className="w-[280px] shrink-0 snap-start sm:w-[340px]">
            <button type="button" {...lightbox.thumbProps(i)} className="focus-ring card-lift group block w-full overflow-hidden rounded-card text-left">
              <span className="relative block aspect-[4/5] overflow-hidden bg-raga-sand">
                <img src={photo.src} srcSet={photo.srcSet} sizes="(min-width:640px) 340px, 280px" alt={photo.alt} className="image-zoom h-full w-full object-cover" loading="lazy" decoding="async" width="340" height="425" />
                {photo.video ? (
                  <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-raga-ivory/90 px-3 text-chip font-semibold uppercase text-fg-1">
                    <Play size={12} className="fill-current" aria-hidden="true" /> Video
                  </span>
                ) : null}
              </span>
              <span className="block pt-3 text-sm font-semibold text-fg-1">{photo.location}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link viewTransition to="/gallery" className="focus-ring mt-6 inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-raga-pine underline-offset-4 hover:underline">
        See the full gallery
      </Link>
      <Lightbox items={items} label="Moments from real RAGA trips" {...lightbox} />
    </Section>
  );
}
