import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const HIDE_AFTER_Y = 120;
const DIRECTION_THRESHOLD = 8;

/**
 * Header state for the navbar:
 * - `overHero`: the home hero's `#hero-end` sentinel is still in view (transparent header, A-01).
 * - `hidden`: scrolling down on viewports under 1024px hides the header; scrolling up shows it (A-02).
 */
export function useHeaderState() {
  const { pathname } = useLocation();
  // Start transparent on a fresh load at the top of home, so the header doesn't fade solid → clear.
  // (Reading scrollY doesn't force layout; measuring the sentinel here would start the transition.)
  const [overHero, setOverHero] = useState(() => pathname === '/' && window.scrollY < window.innerHeight - 152);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById('hero-end');
    if (!sentinel) {
      setOverHero(false);
      return;
    }

    // The header covers the top 72px, so the hero only counts as "under" the header while the
    // sentinel is below it.
    const observer = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
      rootMargin: '-72px 0px 0px 0px',
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    let anchorY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;

      if (desktop.matches || y <= HIDE_AFTER_Y) {
        setHidden(false);
        anchorY = y;
        return;
      }

      // Accumulate small per-frame deltas until the direction is clear.
      const dy = y - anchorY;
      if (Math.abs(dy) < DIRECTION_THRESHOLD) return;
      setHidden(dy > 0);
      anchorY = y;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    setHidden(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    desktop.addEventListener('change', update);
    return () => {
      window.removeEventListener('scroll', onScroll);
      desktop.removeEventListener('change', update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return { overHero, hidden };
}
