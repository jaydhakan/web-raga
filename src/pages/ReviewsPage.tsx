import { ExternalLink, Star } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { siteConfig } from '@/constants/site';
import { pageSeo } from '@/data/seo';
import { testimonials } from '@/data/testimonials';
import { reviewCount } from '@/utils/stats';

export function ReviewsPage() {
  return (
    <>
      <Seo {...pageSeo.reviews} />
      <section className="section-shell">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <SectionHeading
              as="h1"
              eyebrow="Google reviews"
              title="What travellers say, straight from Google."
              description="Every review below is real and publicly visible on our Google Business Profile — nothing written for this page."
            />
            <div className="rounded-premium border border-line bg-raga-linen p-6 shadow-card">
              <div className="flex items-center gap-1 text-raga-gold" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={20} fill="currentColor" />
                ))}
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-raga-ink">
                {siteConfig.googleRating ? (
                  <>
                    ★ {siteConfig.googleRating.value} on Google{' '}
                    <span className="text-base font-sans font-bold text-fg-3">· {siteConfig.googleRating.count} reviews</span>
                  </>
                ) : (
                  <>
                    {reviewCount} five-star reviews shown{' '}
                    <span className="text-base font-sans font-bold text-fg-3">· read them all on Google</span>
                  </>
                )}
              </p>
              <p className="mt-2 text-sm font-bold text-raga-pine">{siteConfig.name}</p>
              <p className="text-sm text-fg-3">{siteConfig.address}</p>
              <a
                href={siteConfig.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-raga-rust transition-colors hover:text-raga-ink"
              >
                View on Google <ExternalLink size={14} aria-hidden="true" />
                <span className="sr-only">(opens Google)</span>
              </a>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {testimonials.map((item) => (
              <figure key={item.id} className="card-lift rounded-card border border-line bg-raga-ivory flex flex-col p-7">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex gap-1 text-raga-gold" aria-label={`${item.rating} star review`}>
                    {Array.from({ length: item.rating }).map((_, index) => (
                      <Star key={index} size={15} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  {item.destination ? (
                    <span className="text-chip rounded-full bg-raga-linen px-3 py-1 font-bold uppercase text-raga-pine">
                      {item.destination}
                    </span>
                  ) : null}
                </div>

                <blockquote className="text-sm leading-7 text-fg-2">&ldquo;{item.quote}&rdquo;</blockquote>
                {item.translatedFrom ? (
                  <p className="mt-2 text-xs italic text-fg-3">Translated from {item.translatedFrom} by Google</p>
                ) : null}

                <figcaption className="mt-5 border-t border-line pt-4">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-fg-3">
                    {item.reviewerMeta} · {item.timeAgo}
                  </p>
                </figcaption>

                {item.ownerReply ? (
                  <div className="mt-5 rounded-brand border border-raga-pine/15 bg-raga-pine/5 p-4">
                    <p className="text-chip font-semibold uppercase text-raga-pine">
                      Response from the owner
                    </p>
                    <p className="mt-2 text-sm leading-6 text-fg-2">{item.ownerReply.text}</p>
                    <p className="mt-2 text-xs font-semibold text-fg-3">— {item.ownerReply.author}</p>
                  </div>
                ) : null}
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <ContactCtaSection
        eyebrow="Ready to be our next review?"
        title="Let's plan a trip worth writing home about."
        description="Share your destination, travel dates, and group size on WhatsApp and our team will help you plan the right package."
      />
    </>
  );
}
