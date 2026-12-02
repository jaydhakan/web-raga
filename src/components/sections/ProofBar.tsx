import { Section } from '@/components/ui/Section';
import { Stat } from '@/components/ui/Stat';
import { siteConfig } from '@/constants/site';
import { foundedYear, guestCount } from '@/data/founder';
import { reviewCount } from '@/utils/stats';

const itemClass = 'px-4 py-3 sm:px-6';
const valueClass = 'font-display text-display-s font-semibold lining-nums tabular-nums text-raga-pine';
const labelClass = 'mt-1 text-chip font-semibold uppercase text-fg-3';

/** One canonical row of numbers under the hero (§2.5 #2). Every value comes from src/data. */
export function ProofBar() {
  const rating = siteConfig.googleRating;

  return (
    <Section tone="ivory" className="border-b border-line py-6" containerClassName="!px-0 sm:!px-8 lg:!px-10 xl:!px-12">
      <h2 className="sr-only">RAGA International in numbers</h2>
      <div className="grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-line lg:[&>*:nth-child(odd)]:border-r-0 [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-line lg:[&>*:nth-child(-n+2)]:border-b-0">
        <Stat value={guestCount} suffix="+" label="Guests travelled" countUp className={itemClass} />
        <div className={itemClass}>
          <p className={valueClass}>Since {foundedYear}</p>
          <p className={labelClass}>Planning from Rajkot</p>
        </div>
        <div className={itemClass}>
          <p className={valueClass}>24/7</p>
          <p className={labelClass}>On-trip support</p>
        </div>
        <div className={itemClass}>
          <p className={valueClass}>{rating ? `★ ${rating.value.toFixed(1)}` : `${reviewCount} reviews`}</p>
          <p className={labelClass}>{rating ? `${rating.count} Google reviews` : 'Five-star, on Google'}</p>
        </div>
      </div>
    </Section>
  );
}
