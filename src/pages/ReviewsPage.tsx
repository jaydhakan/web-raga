import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { filterChipClass } from '@/components/ui/filterChip';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { pageSeo } from '@/data/seo';
import { testimonials } from '@/data/testimonials';

const ALL = 'All';
const destinations = [ALL, ...new Set(testimonials.flatMap((item) => (item.destination ? [item.destination] : [])))];

export function ReviewsPage() {
  const [destination, setDestination] = useState(ALL);
  const { hash } = useLocation();
  const items = destination === ALL ? testimonials : testimonials.filter((item) => item.destination === destination);

  // "Read more" on the home rail links to /reviews#<id>; the page is lazy, so scroll once it has rendered.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [hash]);

  return (
    <>
      <Seo {...pageSeo.reviews} />
      <Section>
        <Heading
          as="h1"
          title="What travellers say on Google"
          lede="Every review here is public on our Google Business Profile. Nothing was written for this page."
        />
        <ReviewSummary className="mt-4" />

        <div role="group" aria-label="Filter reviews by destination" className="mt-8 flex flex-wrap gap-2">
          {destinations.map((value) => (
            <button key={value} type="button" aria-pressed={destination === value} className={filterChipClass(destination === value)} onClick={() => setDestination(value)}>
              {value}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {items.length} {items.length === 1 ? 'review' : 'reviews'}
        </p>

        <ul className="mt-8 columns-1 gap-4 md:columns-2 xl:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid">
          {items.map((item) => (
            <li key={item.id} id={item.id} className="scroll-mt-[calc(var(--header-h)+16px)]">
              <ReviewCard item={item} />
            </li>
          ))}
        </ul>
      </Section>

      <ContactCtaSection
        title="Let's plan a trip worth writing home about."
        description="Share your destination, travel dates, and group size on WhatsApp and our team will help you plan the right package."
      />
    </>
  );
}
