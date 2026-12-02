import { ArrowRight } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Reveal } from '@/components/motion/Reveal';
import { PackageCard } from '@/components/packages/PackageCard';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { getFeaturedPackages } from '@/utils/packageUtils';

/** Featured trips: a 12-column bento on desktop, 2 columns on tablet, a snap rail on phones. */
export function FeaturedTrips() {
  const trips = getFeaturedPackages();
  const railRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);

  // Rail position for the "1 / 5" counter (phones only; the grid ignores it).
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.index) + 1);
        });
      },
      { root: rail, threshold: 0.6 },
    );
    rail.querySelectorAll('[data-index]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <Section>
      <Heading
        title="Trips our travellers book most"
        action={
          <Button href="/packages" variant="ghost" trailingIcon={<ArrowRight size={18} />}>
            See all trips
          </Button>
        }
      />
      <Reveal stagger>
        <div
          ref={railRef}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scroll-padding-inline:20px] sm:-mx-8 sm:px-8 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-12"
        >
          {trips.map((item, index) => (
            <div
              key={item.id}
              data-index={index}
              style={{ '--i': index } as CSSProperties}
              className={`w-[85vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none ${
                index === 0 ? 'md:col-span-2 lg:col-span-6 lg:row-span-2' : 'lg:col-span-3'
              }`}
            >
              <PackageCard item={item} size={index === 0 ? 'feature' : 'default'} />
            </div>
          ))}
        </div>
      </Reveal>
      <p className="mt-4 text-center text-sm tabular-nums text-fg-3 md:hidden" aria-live="polite">
        {current} / {trips.length}
      </p>
    </Section>
  );
}
