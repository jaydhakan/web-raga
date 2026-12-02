import { Star } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Testimonial } from '@/types/shared';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5 text-raga-gold">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} aria-hidden="true" className={i < rating ? 'fill-current' : 'text-line-strong'} />
      ))}
    </span>
  );
}

type ReviewCardProps = {
  item: Testimonial;
  /** Home rail: quote clamped to six lines with a "Read more" link to the full review. */
  compact?: boolean;
  className?: string;
};

/** One Google review (§6.9): initials avatar, name, destination, time, stars, quote, owner reply. */
export function ReviewCard({ item, compact = false, className = '' }: ReviewCardProps) {
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const [clamped, setClamped] = useState(false);

  useLayoutEffect(() => {
    if (!compact) return undefined;
    const el = quoteRef.current;
    if (!el) return undefined;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact]);

  return (
    <figure className={`relative flex flex-col rounded-card border border-line bg-raga-ivory p-6 ${className}`}>
      <figcaption className="flex items-center gap-3">
        <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-raga-pine text-sm font-semibold text-raga-ivory">
          {initials(item.name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-fg-1">{item.name}</span>
          <span className="block text-sm text-fg-3">
            {item.timeAgo}
            {item.destination ? ` · ${item.destination}` : ''}
          </span>
        </span>
      </figcaption>

      <div className="mt-4">
        <Stars rating={item.rating} />
      </div>

      <blockquote ref={quoteRef} className={`quote-hang mt-3 whitespace-pre-line text-base leading-7 text-fg-2 ${compact ? 'line-clamp-6' : ''}`}>
        &ldquo;{item.quote}&rdquo;
      </blockquote>
      {item.translatedFrom ? <p className="mt-2 text-sm italic text-fg-3">Translated from {item.translatedFrom} by Google</p> : null}

      {compact && clamped ? (
        <Link viewTransition to={`/reviews#${item.id}`} className="focus-ring mt-3 inline-flex min-h-11 items-center self-start rounded-sm text-sm font-semibold text-raga-pine underline-offset-4 hover:underline">
          Read more<span className="sr-only">: {item.name}&rsquo;s review</span>
        </Link>
      ) : null}

      {!compact && item.ownerReply ? (
        <div className="mt-5 border-l-2 border-raga-gold pl-4">
          <p className="text-sm font-semibold text-fg-1">Response from the owner</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-fg-2">{item.ownerReply.text}</p>
        </div>
      ) : null}
    </figure>
  );
}
