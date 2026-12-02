import { Play } from 'lucide-react';
import { forwardRef, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Seo } from '@/components/common/Seo';
import { Lightbox } from '@/components/gallery/Lightbox';
import { useLightbox } from '@/components/gallery/useLightbox';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { filterChipClass } from '@/components/ui/filterChip';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { galleryPhotos, galleryPlaces, type GalleryPhoto } from '@/data/gallery';
import { pageSeo } from '@/data/seo';

const filters = ['All', 'Photos', 'Videos', ...galleryPlaces] as const;
type Filter = (typeof filters)[number];

const matches = (photo: GalleryPhoto, filter: Filter) =>
  filter === 'All' || (filter === 'Photos' ? !photo.video : filter === 'Videos' ? Boolean(photo.video) : photo.place === filter);

export function GalleryPage() {
  const [filter, setFilter] = useState<Filter>('All');
  const items = galleryPhotos.filter((photo) => matches(photo, filter));
  const lightbox = useLightbox();

  return (
    <>
      <Seo {...pageSeo.gallery} />
      <Section>
        <Heading
          as="h1"
          title="Real trips, real travellers"
          lede="Every photo and clip here is from a RAGA International trip, not stock photography. Tap one for a closer look."
        />

        <div role="group" aria-label="Filter photos and videos" className="mt-8 flex flex-wrap gap-2">
          {filters.map((value) => (
            <button key={value} type="button" aria-pressed={filter === value} className={filterChipClass(filter === value)} onClick={() => setFilter(value)}>
              {value}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </p>

        <ul className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-6 [&>li]:break-inside-avoid">
          {items.map((photo, i) => (
            <li key={photo.id} id={photo.id}>
              <GalleryTile photo={photo} {...lightbox.thumbProps(i)} />
            </li>
          ))}
        </ul>
      </Section>

      <Lightbox items={items} label="Trip photos and videos" {...lightbox} />
      <ContactCtaSection />
    </>
  );
}

type TileProps = { photo: GalleryPhoto; onClick: () => void };

const GalleryTile = forwardRef<HTMLButtonElement, TileProps>(function GalleryTile({ photo, onClick }, ref) {
  const preview = useHoverPreview(Boolean(photo.video));

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerEnter={preview.onPointerEnter}
      onPointerLeave={preview.onPointerLeave}
      className="gallery-tile focus-ring group relative block w-full overflow-hidden rounded-card text-left"
    >
      <span className="relative block overflow-hidden rounded-card bg-raga-sand">
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          className="image-zoom block h-auto w-full"
        />
        {preview.playing && photo.video ? (
          <video src={photo.video} muted playsInline loop autoPlay preload="none" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        {photo.video ? (
          <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-raga-ivory/90 px-3 text-chip font-semibold uppercase text-fg-1">
            <Play size={12} className="fill-current" aria-hidden="true" /> Video
          </span>
        ) : null}
      </span>
      <span className="gallery-tile-caption block">
        <span className="gallery-tile-place block text-sm font-semibold text-fg-1">{photo.location}</span>
        <span className="mt-0.5 block text-sm leading-6 text-fg-3">{photo.caption}</span>
      </span>
    </button>
  );
});

/** A-26: a mouse resting on a video tile for 250 ms plays the clip muted in place. */
function useHoverPreview(enabled: boolean) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return {
    playing,
    onPointerEnter: (e: PointerEvent) => {
      if (!enabled || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer.current = window.setTimeout(() => setPlaying(true), 250);
    },
    onPointerLeave: () => {
      window.clearTimeout(timer.current);
      setPlaying(false);
    },
  };
}
