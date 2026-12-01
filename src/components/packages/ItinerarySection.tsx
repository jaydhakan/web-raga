import type { ItineraryDay } from '@/types/package';
import { SectionHeading } from '@/components/common/SectionHeading';

type ItinerarySectionProps = {
  itinerary: ItineraryDay[];
};

export function ItinerarySection({ itinerary }: ItinerarySectionProps) {
  return (
    <section className="section-shell">
      <SectionHeading eyebrow="Journey rhythm" title="Itinerary" />
      <div className="mt-12 grid gap-5">
        {itinerary.map((day) => (
          <article key={day.day} className="card-lift rounded-card border border-line bg-raga-ivory grid gap-5 border-l-4 border-l-raga-gold p-6 sm:grid-cols-[104px_1fr]">
            <p className="text-eyebrow font-bold uppercase text-raga-rust">Day {day.day}</p>
            <div>
              <h3 className="font-display text-display-s font-semibold">{day.title}</h3>
              <p className="mt-3 text-sm leading-7 text-fg-2">{day.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
