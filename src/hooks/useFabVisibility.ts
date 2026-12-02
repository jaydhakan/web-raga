import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SELECTOR = '[data-primary-cta], [data-hide-fab]';

/**
 * The floating WhatsApp button shows only once the page's own CTA ([data-primary-cta]) has scrolled
 * away (or, on pages without one, once the first screen has), and never while an element marked
 * [data-hide-fab] (final CTA, footer, booking bar) is on screen (A-29). Open dialogs hide it via CSS.
 */
export function useFabVisibility() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hasPrimary = false;
    let primaryInView = false;
    const hiders = new Set<Element>();
    const update = () => {
      const pastIntro = hasPrimary ? !primaryInView : window.scrollY > window.innerHeight * 0.75;
      setVisible(pastIntro && hiders.size === 0);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target.hasAttribute('data-primary-cta')) primaryInView = entry.isIntersecting;
        else if (entry.isIntersecting) hiders.add(entry.target);
        else hiders.delete(entry.target);
      });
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
      primaryInView = false;
      hasPrimary = !!document.querySelector('[data-primary-cta]');
      targets.forEach((el) => observer.observe(el));
      update();
    };
    observeAll();

    const mutations = new MutationObserver(observeAll);
    const main = document.getElementById('main');
    if (main) mutations.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [pathname]);

  return visible;
}
