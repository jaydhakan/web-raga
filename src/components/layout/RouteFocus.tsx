import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * After an in-app navigation, move focus to <main> and announce the new page title, so keyboard
 * and screen-reader users land at the start of the new page instead of on the old link.
 */
export function RouteFocus() {
  const { pathname } = useLocation();
  const [message, setMessage] = useState('');
  const lastPathname = useRef(pathname);
  const previousTitle = useRef(document.title);

  useEffect(() => {
    // Skips the first load (and StrictMode's repeated effect), so the skip link stays first.
    if (lastPathname.current === pathname) return undefined;
    lastPathname.current = pathname;

    document.getElementById('main')?.focus({ preventScroll: true });

    // Pages set their title in an effect; lazy pages do it only after their chunk loads.
    const announce = () => {
      if (document.title === previousTitle.current) return false;
      previousTitle.current = document.title;
      setMessage(document.title);
      return true;
    };
    if (announce()) return undefined;

    const titleElement = document.querySelector('title');
    if (!titleElement) return undefined;
    const observer = new MutationObserver(() => {
      if (announce()) observer.disconnect();
    });
    observer.observe(titleElement, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </p>
  );
}
