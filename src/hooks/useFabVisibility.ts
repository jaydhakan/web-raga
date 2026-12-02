import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SELECTOR = '[data-primary-cta], [data-hide-fab]';

/**
 * Floating WhatsApp button / phone booking bar visibility (A-29, A-21): show once the page's own CTA
 * ([data-primary-cta]) has scrolled away above the viewport (or, on pages without one, once the first
 * screen has), and never while an element marked [data-hide-fab] (final CTA, footer) is on screen.
 * Open dialogs hide the FAB via CSS.
 */
export function useFabVisibility() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let primary: Element | null = null;
    const hiders = new Set<Element>();

    // Read the CTA's position directly: an observer can miss a jump from below the fold to above it.
    const update = () => {
      const passed = primary ? primary.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 0.75;
      setVisible(passed && hiders.size === 0);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? hiders.add(entry.target) : hiders.delete(entry.target)));
      update();
    });

    // Pages render after navigation (lazy ones later), so re-observe when the marked elements change.
    let observedCount = -1;
    const observeAll = () => {
      const targets = document.querySelectorAll(SELECTOR);
      if (targets.length === observedCount) return;
      observedCount = targets.length;
      observer.disconnect();
      hiders.clear();
      primary = document.querySelector('[data-primary-cta]');
      document.querySelectorAll('[data-hide-fab]').forEach((el) => observer.observe(el));
      update();
    };
    observeAll();

    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    const mutations = new MutationObserver(observeAll);
    const main = document.getElementById('main');
    if (main) mutations.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return visible;
}
