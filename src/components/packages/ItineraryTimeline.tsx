import { useEffect, useRef } from 'react';
import type { ItineraryDay } from '@/types/package';

/** Day-by-day timeline: the line fills as you read (A-22); each dot fills as it passes mid-screen. */
export function ItineraryTimeline({ itinerary }: { itinerary: ItineraryDay[] }) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const dots = listRef.current?.querySelectorAll<HTMLElement>('[data-day-dot]');
    if (!dots?.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute('data-passed', entry.boundingClientRect.top < window.innerHeight / 2)),
      { rootMargin: '0px 0px -50% 0px', threshold: [0, 1] },
    );
    dots.forEach((dot) => observer.observe(dot));
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="itinerary-title" className="mt-16">
      <h2 id="itinerary-title" className="font-display text-display-m font-semibold">Day by day</h2>
      <div className="itinerary mt-8">
        <span aria-hidden="true" className="itinerary-progress" />
        <ol ref={listRef} className="grid gap-8">
          {itinerary.map((day) => (
            <li key={day.day} className="relative grid grid-cols-[24px_1fr] gap-5">
              <span
                data-day-dot
                aria-hidden="true"
                className="day-dot relative z-10 flex size-6 items-center justify-center rounded-full border-2 border-line-strong bg-raga-ivory text-xs font-bold tabular-nums text-fg-2"
              >
                {day.day}
              </span>
              <div>
                <h3 className="font-display text-display-s font-semibold">
                  <span className="sr-only">Day {day.day}: </span>
                  {day.title}
                </h3>
                <p className="mt-2 text-base leading-7 text-fg-2">{day.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
