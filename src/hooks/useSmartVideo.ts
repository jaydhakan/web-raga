import { useEffect, useRef } from 'react';

/**
 * Plays a muted background video only while it's on screen, the tab is visible, and the visitor
 * hasn't asked for reduced motion or data saving. Otherwise it stays paused on its poster.
 * Render the <video> without `autoPlay`; this hook starts it.
 */
export function useSmartVideo<T extends HTMLVideoElement>({ threshold = 0.35 } = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let inView = false;
    const sync = () => {
      const ok = inView && !rm.matches && !saveData && document.visibilityState === 'visible';
      if (ok) {
        void v.play().catch(() => {});
      } else {
        v.pause();
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        sync();
      },
      { threshold },
    );
    io.observe(v);
    rm.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      rm.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [threshold]);

  return ref;
}
