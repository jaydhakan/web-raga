import { ExternalLink } from 'lucide-react';
import { siteConfig } from '@/constants/site';
import { testimonials } from '@/data/testimonials';
import { reviewCount } from '@/utils/stats';

const allFive = testimonials.every((item) => item.rating === 5);

/**
 * Honest summary (F-11): the real Google rating when the owner supplies it (§11 Q5), otherwise only
 * what is true of the reviews shown here. Never an average of a hand-picked subset.
 */
export function ReviewSummary({ className = '' }: { className?: string }) {
  const rating = siteConfig.googleRating;
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-2 ${className}`}>
      <span className="font-semibold text-fg-1">
        {rating ? `★ ${rating.value.toFixed(1)} on Google · ${rating.count} reviews` : `${reviewCount} reviews${allFive ? ' · all 5★' : ''}`}
      </span>
      <a
        href={siteConfig.googleReviewsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-raga-pine underline-offset-4 hover:underline"
      >
        {rating ? 'Read them on Google' : 'All reviews on Google'} <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only">(opens Google)</span>
      </a>
    </div>
  );
}
