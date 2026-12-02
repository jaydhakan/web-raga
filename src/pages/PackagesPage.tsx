import { MessageCircle, Search, X } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { Button } from '@/components/common/Button';
import { PackageCard } from '@/components/packages/PackageCard';
import { Section } from '@/components/ui/Section';
import { travelPackages } from '@/data/packages';
import { pageSeo } from '@/data/seo';
import { getPackageCategories, getTravelKinds } from '@/utils/packageUtils';
import { pricePlanCount, tripCount } from '@/utils/stats';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

const ALL = 'All';
// Only offer chips that return at least one trip (no Domestic packages today).
const categories = getPackageCategories();
// A style that's also a category ("Honeymoon") would show twice, so the category chip covers it.
const styles = (['Domestic', 'International', 'Group', 'Honeymoon'] as const).filter(
  (type) => travelPackages.some((item) => getTravelKinds(item).includes(type)) && !(categories as string[]).includes(type),
);
const levelsPerTrip = new Set(travelPackages.map((item) => item.variants.length));
const subline = [
  `${tripCount} trips`,
  `${pricePlanCount} price plans`,
  levelsPerTrip.size === 1 ? `${[...levelsPerTrip][0]} comfort levels each` : null,
]
  .filter(Boolean)
  .join(' · ');

const searchText = (item: (typeof travelPackages)[number]) =>
  [item.title, item.destination, item.country, item.category, item.packageType, item.shortDescription, item.highlights.join(' '), item.suitableFor.join(' ')]
    .join(' ')
    .toLowerCase();

const countLabel = (n: number) => (n === 0 ? 'No trips' : n === 1 ? '1 trip' : `${n} trips`);

const chipClass = (active: boolean) =>
  `focus-ring inline-flex h-10 shrink-0 snap-start items-center rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color] duration-[150ms] ease-[ease] ${
    active ? 'border-raga-pine bg-raga-pine text-raga-ivory' : 'border-line-strong text-fg-2 hover:border-raga-pine/50 hover:text-fg-1'
  }`;

export function PackagesPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? ALL;
  const style = params.get('style') ?? ALL;
  const [query, setQuery] = useState(q);
  const [stuck, setStuck] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pushedQuery = useRef(q);

  // Keep the field in sync when Back/Forward (not our own debounce) changes the URL.
  useEffect(() => {
    if (q !== pushedQuery.current) {
      pushedQuery.current = q;
      setQuery(q);
    }
  }, [q]);

  // Typing: debounced, replaces history, never animates (keyboard, high frequency).
  useEffect(() => {
    if (query === q) return undefined;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params);
      if (query.trim()) next.set('q', query);
      else next.delete('q');
      pushedQuery.current = next.get('q') ?? '';
      setParams(next, { replace: true });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, q, params, setParams]);

  // Border on the filter bar only once it's stuck under the header.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { rootMargin: '-73px 0px 0px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Chips: new history entry (Back undoes a filter) and a FLIP of the cards (A-16).
  const applyFilter = (key: 'category' | 'style', value: string) => {
    const next = new URLSearchParams(params);
    if (value === ALL) next.delete(key);
    else next.set(key, value);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) {
      setParams(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => setParams(next)));
  };

  const clearAll = () => {
    setQuery('');
    setParams(new URLSearchParams());
  };

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return travelPackages.filter(
      (item) =>
        (!needle || searchText(item).includes(needle)) &&
        (category === ALL || item.category === category) &&
        (style === ALL || getTravelKinds(item).includes(style)),
    );
  }, [q, category, style]);

  const active = [
    q.trim() ? { label: `“${q.trim()}”`, clear: () => { setQuery(''); const n = new URLSearchParams(params); n.delete('q'); setParams(n); } } : null,
    category !== ALL ? { label: category, clear: () => applyFilter('category', ALL) } : null,
    style !== ALL ? { label: style, clear: () => applyFilter('style', ALL) } : null,
  ].filter((x): x is { label: string; clear: () => void } => x !== null);

  return (
    <Section className="!pt-10 sm:!pt-14">
      <Seo {...pageSeo.packages} />
      <h1 className="font-display text-display-l font-semibold">All trips</h1>
      <p className="mt-3 text-base tabular-nums text-fg-2">{subline}</p>

      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      <div
        data-stuck={stuck}
        className="sticky top-[var(--header-h)] z-sticky -mx-5 mt-6 border-b border-transparent bg-raga-linen/95 px-5 py-3 backdrop-blur-md transition-colors duration-fast data-[stuck=true]:border-line sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 xl:-mx-12 xl:px-12"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block lg:w-80 lg:shrink-0">
            <span className="sr-only">Search trips</span>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg-3" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Dubai, Bali, cruise…"
              autoComplete="off"
              className="focus-ring h-12 w-full rounded-full border border-line-strong bg-raga-ivory pl-11 pr-11 text-base text-fg-1 placeholder:text-fg-placeholder [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="focus-ring absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-fg-3 hover:text-fg-1"
              >
                <X size={18} aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <div
            role="group"
            aria-label="Filter trips"
            className="-mx-5 flex snap-x snap-proximity gap-2 overflow-x-auto px-5 [scroll-padding-inline:20px] sm:[scroll-padding-inline:32px] [mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-16px),transparent)] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-1 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none]"
          >
            {[ALL, ...categories].map((value) => (
              <button key={value} type="button" aria-pressed={category === value} className={chipClass(category === value)} onClick={() => applyFilter('category', value)}>
                {value === ALL ? 'All trips' : value}
              </button>
            ))}
            <span aria-hidden="true" className="mx-1 w-px shrink-0 self-stretch bg-line-strong" />
            {styles.map((value) => (
              <button key={value} type="button" aria-pressed={style === value} className={chipClass(style === value)} onClick={() => applyFilter('style', style === value ? ALL : value)}>
                {value}
              </button>
            ))}
          </div>

          <p aria-live="polite" className="text-sm font-semibold tabular-nums text-fg-3 lg:ml-auto lg:shrink-0">
            {countLabel(results.length)}
          </p>
        </div>
      </div>

      {results.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <div key={item.id} style={{ viewTransitionName: `card-${item.id}` } as CSSProperties}>
              <PackageCard item={item} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-card border border-dashed border-line-strong bg-raga-ivory p-8 text-center sm:p-12">
          <h2 className="font-display text-display-s font-semibold">
            No trips match {q.trim() ? `“${q.trim()}”` : 'these filters'}
            {category !== ALL ? ` in ${category}` : ''}.
          </h2>
          {active.length ? (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {active.map((filter) => (
                <button key={filter.label} type="button" onClick={filter.clear} className={`${chipClass(false)} gap-2`} aria-label={`Remove filter ${filter.label}`}>
                  {filter.label} <X size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : null}
          <Button variant="ghost" onClick={clearAll} leadingIcon={<X size={18} />} className="mt-6">
            Clear filters
          </Button>
          <p className="mt-6 text-base text-fg-2">
            Can&apos;t find it? We plan custom trips too.{' '}
            <a
              href={getGeneralTripPlanningWhatsAppUrl(q.trim() ? { destination: q.trim() } : {})}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-raga-pine underline underline-offset-4"
            >
              <MessageCircle size={16} aria-hidden="true" /> Plan on WhatsApp
              <span className="sr-only">(opens WhatsApp)</span>
            </a>
          </p>
        </div>
      )}
    </Section>
  );
}
