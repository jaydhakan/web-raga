import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewSummary } from '@/components/reviews/ReviewSummary';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { testimonials } from '@/data/testimonials';

// A spread of trips and detail for the home rail; /reviews shows every review.
const FEATURED = [
  'review-pruthvi-ratan',
  'review-dhaval-rajvir',
  'review-bhavika-kenia',
  'review-tailor-kirit',
  'review-aryan-padalia',
  'review-ronit-vangani',
  'review-harsh-parikh',
  'review-rajat-bohara',
];
const featured = testimonials.filter((item) => FEATURED.includes(item.id));

/** Home reviews (§6.9, A-32): a swipeable rail of real Google reviews with prev/next from 768px. */
export function ReviewsRail() {
  const railRef = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setEnds({ start: rail.scrollLeft <= 1, end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1 }),
      );
    };
    update();
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      rail.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const rail = railRef.current;
    const card = rail?.querySelector('li');
    if (!rail || !card) return;
    if ((dir === -1 && ends.start) || (dir === 1 && ends.end)) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <Section tone="ivory" className="border-y border-line">
      <Heading
        title="Travellers in their own words"
        lede={<ReviewSummary className="text-base" />}
        action={
          <div className="hidden gap-2 md:flex">
            <Button size="sm" variant="secondary" aria-label="Previous reviews" aria-disabled={ends.start || undefined} onClick={() => step(-1)} className="!px-0 w-11">
              <ChevronLeft size={18} aria-hidden="true" />
            </Button>
            <Button size="sm" variant="secondary" aria-label="Next reviews" aria-disabled={ends.end || undefined} onClick={() => step(1)} className="!px-0 w-11">
              <ChevronRight size={18} aria-hidden="true" />
            </Button>
          </div>
        }
      />

      <ul
        ref={railRef}
        className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scroll-padding-inline:20px] sm:-mx-8 sm:px-8 sm:[scroll-padding-inline:32px] lg:-mx-10 lg:px-10 lg:[scroll-padding-inline:40px] xl:-mx-12 xl:px-12 xl:[scroll-padding-inline:48px]"
      >
        {featured.map((item) => (
          <li key={item.id} className="flex w-[min(85vw,380px)] shrink-0 snap-start">
            <ReviewCard item={item} compact className="w-full" />
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <Button href="/reviews" variant="ghost" trailingIcon={<ArrowRight size={18} />}>
          Read all reviews
        </Button>
      </div>
    </Section>
  );
}
