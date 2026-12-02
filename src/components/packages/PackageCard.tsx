import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link, useViewTransitionState } from 'react-router-dom';
import type { TravelPackage } from '@/types/package';
import { Button } from '@/components/common/Button';
import { Chip } from '@/components/ui/Chip';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';
import { formatINR } from '@/utils/format';
import { getLowestPriceVariant, getNightsRange } from '@/utils/packageUtils';
import { getPackageWhatsAppUrl } from '@/utils/whatsapp';
import { packageImage } from '@/utils/img';

// Load the detail page's code before the click, so the morph has a hero to land on (pages are lazy).
const preloadDetail = () => void import('@/pages/PackageDetailPage');

type PackageCardProps = {
  item: TravelPackage;
  /** `feature`: the large first card in the home bento (bigger title, adds the summary). */
  size?: 'default' | 'feature';
  className?: string;
};

/** Ticket card (§6.5): image, perforation, country, title, meta, price, two actions. */
export function PackageCard({ item, size = 'default', className = '' }: PackageCardProps) {
  const lowest = getLowestPriceVariant(item);
  const price = lowest.discountedPrice ?? lowest.actualPrice;
  const wasPrice = lowest.discountedPrice && lowest.actualPrice ? lowest.actualPrice : undefined;
  const isFeature = size === 'feature';
  // A-15: only the card being opened carries the shared name, so names never repeat on a page.
  const morphing = useViewTransitionState(`/packages/${item.slug}`);

  return (
    // The title link stretches over the whole card; the two actions sit above it with z-10.
    <Ticket as="article" className={`card-lift group flex h-full flex-col overflow-hidden ${className}`}>
      <div className={`relative aspect-[16/10] overflow-hidden bg-raga-sand ${isFeature ? 'lg:aspect-auto lg:min-h-72 lg:flex-1' : ''}`}>
        <img
          {...packageImage(item.heroImage, isFeature ? '(min-width:1024px) 58vw, (min-width:768px) 50vw, 85vw' : '(min-width:1024px) 33vw, (min-width:768px) 50vw, 85vw')}
          alt=""
          decoding="async"
          className="image-zoom h-full w-full object-cover"
          style={{ viewTransitionName: morphing ? 'trip-image' : undefined }}
          loading="lazy"
          width="900"
          height="563"
        />
        <Chip variant="onImage" className="absolute left-4 top-4">
          {item.packageType}
        </Chip>
      </div>
      <TicketPerf />
      <div className={`flex flex-col p-5 sm:p-6 ${isFeature ? 'flex-1 lg:flex-none' : 'flex-1'}`}>
        <p className="truncate text-eyebrow font-semibold uppercase text-fg-rust">{item.country}</p>
        <h3 className={`mt-2 font-display text-display-s font-semibold ${isFeature ? 'lg:text-display-m' : ''}`}>
          <Link viewTransition
            to={`/packages/${item.slug}`}
            onPointerEnter={preloadDetail}
            onFocus={preloadDetail}
            className="focus-ring rounded-sm after:absolute after:inset-0 after:z-0 after:content-['']"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm tabular-nums text-fg-3">
          {getNightsRange(item)} · {item.variants.length} comfort levels
        </p>
        {isFeature ? <p className="mt-4 hidden max-w-prose text-base text-fg-2 lg:block">{item.shortDescription}</p> : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-6">
          <div>
            <p className="text-chip font-semibold uppercase text-fg-3">From</p>
            <p className="text-chip font-semibold uppercase text-fg-3">per person</p>
          </div>
          <div className="text-right tabular-nums">
            {price ? <p className="text-2xl font-bold text-fg-1">{formatINR(price)}</p> : <p className="text-base font-semibold">{lowest.priceLabel}</p>}
            {wasPrice ? (
              <s className="text-sm text-fg-3">
                <span className="sr-only">was </span>
                {formatINR(wasPrice)}
              </s>
            ) : null}
          </div>
        </div>
      </div>
      <div className="relative z-10 flex items-center gap-3 border-t border-line px-5 py-4 sm:px-6">
        <Button href={`/packages/${item.slug}`} variant="secondary" size="sm" trailingIcon={<ArrowRight size={16} />} className="flex-1">
          View trip
        </Button>
        <a
          href={getPackageWhatsAppUrl(item)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Get price for ${item.title} on WhatsApp (opens WhatsApp)`}
          className="focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-raga-pine text-raga-ivory transition-[background-color,transform] duration-fast ease-out hover:bg-raga-forest active:scale-[0.97]"
        >
          <MessageCircle size={18} aria-hidden="true" />
        </a>
      </div>
    </Ticket>
  );
}
