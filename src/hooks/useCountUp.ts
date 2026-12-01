import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Counts from 0 to `value` once the element is half in view (A-11). The real value is the first
 * render, so prerendered HTML and reduced-motion visitors always see the true number.
 */
export function useCountUp<T extends HTMLElement>(value: number, { duration = 1200, enabled = true } = {}) {
  const ref = useRef<T>(null);
  const [display, setDisplay] = useState(value);

  const animate =
    enabled && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reset to 0 before the first paint so the count never flashes final → 0.
  useLayoutEffect(() => {
    if (animate) setDisplay(0);
    else setDisplay(value);
  }, [animate, value]);

  useEffect(() => {
    const el = ref.current;
    if (!animate || !el) return undefined;
    let frame = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setDisplay(Math.round(easeOutCubic(t) * value));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [animate, duration, value]);

  return { ref, display };
}
