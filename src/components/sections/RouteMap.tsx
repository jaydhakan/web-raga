import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/motion/Reveal';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { travelPackages } from '@/data/packages';
import { formatINR } from '@/utils/format';
import { getLowestPriceVariant } from '@/utils/packageUtils';

// Equirectangular projection into a 700×400 box: x = (lon − 50) × 10, y = (30 − lat) × 10 (§6.7).
const W = 700;
const H = 400;
const ORIGIN = { x: 208, y: 77, label: 'Rajkot' };
const STOPS = [
  { slug: 'dubai', label: 'Dubai', x: 53, y: 48, side: 'right' },
  { slug: 'bangkok-pattaya', label: 'Bangkok · Pattaya', x: 505, y: 162, side: 'right' },
  { slug: 'phuket-krabi', label: 'Phuket · Krabi', x: 484, y: 221, side: 'left' },
  { slug: 'singapore-malaysia', label: 'Kuala Lumpur', x: 517, y: 269, side: 'left' },
  { slug: 'singapore-cruise', label: 'Singapore · Cruise', x: 538, y: 287, side: 'right' },
  { slug: 'bali', label: 'Bali', x: 652, y: 384, side: 'left' },
] as const;

const arc = (x2: number, y2: number) => {
  const mx = (ORIGIN.x + x2) / 2;
  const my = Math.min(ORIGIN.y, y2) - 60;
  return `M${ORIGIN.x} ${ORIGIN.y} Q${mx} ${my} ${x2} ${y2}`;
};

const stops = STOPS.map((stop) => {
  const item = travelPackages.find((pkg) => pkg.slug === stop.slug);
  const lowest = item ? getLowestPriceVariant(item) : undefined;
  const price = lowest ? (lowest.discountedPrice ?? lowest.actualPrice) : undefined;
  return { ...stop, price: price ? formatINR(price) : undefined };
});

const at = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/** "Where we fly you": arcs draw from Rajkot to each destination as the section scrolls in (A-12, A-13). */
export function RouteMap() {
  return (
    <Section containerClassName="!max-w-[88rem]">
      <Heading title="Where we fly you" lede="Six routes we know street by street, from Rajkot to Bali." />
      <Reveal className="route-map relative mt-10 rounded-card border border-line bg-[radial-gradient(circle,rgb(17_23_20/.12)_1px,transparent_1.5px)] bg-[length:14px_14px] p-4 sm:p-8">
        <div className="relative aspect-[7/4]">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-labelledby="route-map-title">
            <title id="route-map-title">Flight routes from Rajkot to Dubai, Thailand, Malaysia, Singapore and Bali</title>
            {stops.map((stop, i) => (
              <g key={stop.slug}>
                <path d={arc(stop.x, stop.y)} fill="none" stroke="var(--raga-gold)" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
                <path d={arc(stop.x, stop.y)} pathLength={1} className="route-line" style={{ '--i': i } as CSSProperties} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>

          {/* Origin */}
          <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={at(ORIGIN.x, ORIGIN.y)} aria-hidden="true">
            <span className="block size-3.5 rounded-full bg-raga-pine ring-4 ring-raga-ivory" />
            <span className="absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap text-sm font-semibold text-fg-1">{ORIGIN.label}</span>
          </span>

          {stops.map((stop, i) => (
            <div key={stop.slug} className="route-pin absolute -translate-x-1/2 -translate-y-1/2" style={{ ...at(stop.x, stop.y), '--i': i } as CSSProperties}>
              {/* Phones: a dot only; the list below the map holds the links */}
              <span aria-hidden="true" className="block size-2.5 rounded-full bg-raga-gold ring-4 ring-raga-ivory md:hidden" />
              <Link viewTransition
                to={`/packages/${stop.slug}`}
                className="focus-ring group hidden size-11 items-center justify-center rounded-full md:flex"
                aria-label={`${stop.label}${stop.price ? `, from ${stop.price}` : ''}`}
              >
                <span className="block size-2.5 rounded-full bg-raga-gold ring-4 ring-raga-ivory transition-transform duration-fast ease-out group-hover:scale-125" />
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-line bg-raga-ivory px-3 py-1 text-sm shadow-raised ${
                    stop.side === 'right' ? 'left-10' : 'right-10'
                  }`}
                >
                  <span className="font-semibold text-fg-1">{stop.label}</span>
                  {stop.price ? <span className="tabular-nums text-fg-3"> · from {stop.price}</span> : null}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </Reveal>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 md:hidden">
        {stops.map((stop) => (
          <li key={stop.slug}>
            <Link viewTransition
              to={`/packages/${stop.slug}`}
              aria-label={`${stop.label}${stop.price ? `, from ${stop.price}` : ''}`}
              className="focus-ring flex min-h-14 flex-col justify-center rounded-sm border-b border-line py-2"
            >
              <span className="text-sm font-semibold text-fg-1">{stop.label}</span>
              {stop.price ? <span className="text-sm tabular-nums text-fg-3">from {stop.price}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
