import { ArrowRight, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { Button } from '@/components/common/Button';
import { Section } from '@/components/ui/Section';
import { travelPackages } from '@/data/packages';
import { pageSeo } from '@/data/seo';

// A dashed loop the plane flies once (A-34). Same path for the SVG stroke and the CSS offset-path.
const LOOP = 'M20 90 C 60 10, 160 10, 200 60 S 300 120, 340 40';

export function NotFoundPage() {
  return (
    <Section containerClassName="text-center">
      <Seo {...pageSeo.notFound} />
      <div className="relative mx-auto h-[120px] w-full max-w-[360px]" aria-hidden="true">
        <svg viewBox="0 0 360 120" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={LOOP} fill="none" stroke="var(--raga-gold)" strokeWidth="1.5" strokeDasharray="4 6" />
        </svg>
        <span className="not-found-plane absolute left-0 top-0 text-raga-pine" style={{ offsetPath: `path('${LOOP}')` }}>
          <Plane size={22} />
        </span>
      </div>
      <p className="mt-6 text-eyebrow font-semibold uppercase text-fg-rust">404</p>
      <h1 className="mt-3 font-display text-display-l font-semibold">Route not found</h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-fg-2">
        This link may be old or mistyped. These trips are all still running:
      </p>
      <ul className="mx-auto mt-6 grid max-w-xl gap-x-6 sm:grid-cols-2">
        {travelPackages.map((item) => (
          <li key={item.slug}>
            <Link viewTransition
              to={`/packages/${item.slug}`}
              className="focus-ring flex min-h-11 items-center justify-center rounded-sm font-semibold text-raga-pine underline-offset-4 hover:underline"
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/">Back to home</Button>
        <Button href="/packages" variant="secondary" trailingIcon={<ArrowRight size={18} />}>
          See all trips
        </Button>
      </div>
    </Section>
  );
}
