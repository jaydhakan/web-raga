import { Check, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { Container } from '@/components/common/Container';
import { Lightbox } from '@/components/gallery/Lightbox';
import { useLightbox } from '@/components/gallery/useLightbox';
import { BookingBar } from '@/components/packages/BookingBar';
import { InclusionsCompare } from '@/components/packages/InclusionsCompare';
import { ItineraryTimeline } from '@/components/packages/ItineraryTimeline';
import { PackageCard } from '@/components/packages/PackageCard';
import { PriceRail } from '@/components/packages/PriceRail';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { Chip } from '@/components/ui/Chip';
import { travelPackages } from '@/data/packages';
import type { PackageVariant, TravelPackage } from '@/types/package';
import { formatINR } from '@/utils/format';
import { getFeaturedPackages, getLowestPriceVariant, getNightsRange, getPackageBySlug, getStartingVariant } from '@/utils/packageUtils';
import { packageImage, shareImage } from '@/utils/img';

const toParam = (name: string) => name.toLowerCase();

const getRelated = (item: TravelPackage) => {
  const close = travelPackages.filter((p) => p.id !== item.id && (p.country === item.country || p.category === item.category));
  const fill = getFeaturedPackages().filter((p) => p.id !== item.id && !close.includes(p));
  return [...close, ...fill].slice(0, 3);
};

export function PackageDetailPage() {
  const { slug } = useParams();
  const item = getPackageBySlug(slug);
  const [params, setParams] = useSearchParams();
  const lightbox = useLightbox();
  const related = useMemo(() => (item ? getRelated(item) : []), [item]);

  if (!item) {
    return <Navigate to="/404" replace />;
  }

  const fromUrl = params.get('variant');
  const variant = item.variants.find((v) => toParam(v.variantName) === fromUrl) ?? getStartingVariant(item);
  const selectVariant = (name: PackageVariant['variantName']) => {
    const next = new URLSearchParams(params);
    next.set('variant', toParam(name));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // The hero already shows the cover photo, so the gallery skips it (F-34).
  const gallery = item.gallery.filter((src) => src !== item.heroImage).slice(0, 3);
  const galleryItems = gallery.map((src, i) => ({ id: src, ...packageImage(src, '100vw', 1440), alt: `${item.destination}, photo ${i + 1}` }));
  const lowest = getLowestPriceVariant(item);
  const lowestPrice = lowest.discountedPrice ?? lowest.actualPrice;
  const facts = [
    ['Country', item.country],
    ['Best time', item.bestTimeToVisit],
    ['Nights', getNightsRange(item).replace(' nights', '').replace(' night', '')],
    ['From', lowestPrice ? formatINR(lowestPrice) : lowest.priceLabel],
  ];

  return (
    <>
      <Seo
        title={`${item.title} Package`}
        description={`${item.shortDescription} Compare ${item.variants.map((v) => v.variantName).join(', ')} variants with RAGA International.`}
        path={`/packages/${item.slug}`}
        image={item.heroImage.startsWith('https://images.unsplash.com/') ? shareImage(item.heroImage) : item.heroImage}
      />

      <section className="surface-dark relative isolate flex min-h-[60svh] items-end overflow-clip bg-raga-forest">
        {/* The image and its scrim morph together from the card (A-15); the text gets its own layer so it stays above */}
        <div className="absolute inset-0 -z-10" style={{ viewTransitionName: 'trip-image' }}>
          <img {...packageImage(item.heroImage, '100vw', 1440)} alt="" className="h-full w-full object-cover" width="2200" height="1467" fetchPriority="high" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(15_42_36/.1)_0%,rgb(15_42_36/.68)_35%,rgb(15_42_36/.88)_60%,rgb(15_42_36/.92)_100%)]" />
        </div>
        <div className="w-full" style={{ viewTransitionName: 'trip-hero-text' }}>
          <Container className="pb-10 pt-24">
            <nav aria-label="Breadcrumb" className="text-sm text-fg-inv-1">
              <ol className="flex items-center gap-1">
                <li>
                  <Link viewTransition to="/packages" className="focus-ring inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline">
                    Trips
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight size={14} />
                </li>
                <li aria-current="page">{item.country}</li>
              </ol>
            </nav>
            <h1 className="mt-2 font-display text-display-l font-semibold text-fg-inv-1">{item.title}</h1>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-chip font-semibold uppercase text-fg-inv-2">{label}</dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-fg-inv-1">{value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </div>
      </section>

      <Container className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16 lg:py-16">
        {/* Price first on phones; the sticky right rail on desktop */}
        <aside className="self-start lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:col-start-2 lg:row-start-1">
          <PriceRail item={item} variant={variant} onSelect={selectVariant} />
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="overview-title">
            <h2 id="overview-title" className="font-display text-display-m font-semibold">Overview</h2>
            <p className="mt-4 text-body-l text-fg-2">{item.overview}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {item.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-3 text-base text-fg-1">
                  <Check size={20} className="mt-0.5 shrink-0 text-fg-gold" aria-hidden="true" />
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <InclusionsCompare item={item} variant={variant} />

          <ItineraryTimeline itinerary={item.itinerary} />

          {gallery.length ? (
            <section aria-labelledby="gallery-title" className="mt-16">
              <h2 id="gallery-title" className="font-display text-display-m font-semibold">Trip moments</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    {...lightbox.thumbProps(i)}
                    className={`focus-ring group overflow-hidden rounded-card bg-raga-sand ${i === 0 && gallery.length > 2 ? 'sm:row-span-2' : ''}`}
                  >
                    <img
                      {...packageImage(src, '(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw', 800)}
                      alt={`${item.destination}, photo ${i + 1}`}
                      decoding="async"
                      className="image-zoom h-full min-h-56 w-full object-cover"
                      loading="lazy"
                      width="900"
                      height="700"
                    />
                  </button>
                ))}
              </div>
              <Lightbox items={galleryItems} label={`${item.destination} photos`} {...lightbox} />
            </section>
          ) : null}

          <section aria-labelledby="good-to-know-title" className="mt-16 rounded-card border border-line bg-raga-ivory p-6 sm:p-8">
            <h2 id="good-to-know-title" className="font-display text-display-s font-semibold">Good to know</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.suitableFor.map((who) => (
                <Chip key={who} variant="outline">
                  {who}
                </Chip>
              ))}
            </div>
            <p className="mt-4 text-base leading-7 text-fg-2">
              Prices are indicative and depend on season, availability, flight timings, room category and final inclusions.
              Enquire early for peak travel months and cruise departures.
            </p>
          </section>
        </div>
      </Container>

      {related.length ? (
        <section aria-labelledby="related-title" className="pb-8">
          <Container>
            <h2 id="related-title" className="font-display text-display-m font-semibold">More trips like this</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((trip) => (
                <PackageCard key={trip.id} item={trip} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
      <ContactCtaSection />
      <BookingBar item={item} variant={variant} onSelect={selectVariant} />
    </>
  );
}
