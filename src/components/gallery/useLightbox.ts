import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export const MORPH = 'media-active';
export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canMorph = () => typeof document.startViewTransition === 'function' && !reduceMotion();
/** The element the lightbox morphs from and back into: a `[data-morph]` frame if the thumbnail has one, else its <img>. */
export const thumbImage = (el: HTMLElement | undefined) => el?.querySelector<HTMLElement>('[data-morph]') ?? el?.querySelector('img') ?? undefined;
export const inViewport = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};

/**
 * State for one Lightbox and the thumbnails that open it. Spread `thumbProps(i)` on each
 * thumbnail button: it registers the element (for the open morph and focus restore) and opens on click.
 */
export function useLightbox() {
  const [index, setIndex] = useState<number | null>(null);
  const thumbs = useRef(new Map<number, HTMLElement>());

  const open = useCallback((i: number) => {
    const img = thumbImage(thumbs.current.get(i));
    if (!img || !canMorph()) {
      setIndex(i);
      return;
    }
    // A-24: the thumbnail and then the dialog's media carry the same name, so the browser morphs one into the other.
    img.style.viewTransitionName = MORPH;
    const vt = document.startViewTransition(() => {
      img.style.viewTransitionName = '';
      flushSync(() => setIndex(i));
    });
    vt.finished.finally(() => (img.style.viewTransitionName = ''));
  }, []);

  const thumbProps = useCallback(
    (i: number) => ({
      ref: (el: HTMLElement | null) => {
        if (el) thumbs.current.set(i, el);
        else thumbs.current.delete(i);
      },
      onClick: () => open(i),
    }),
    [open],
  );

  return { index, setIndex, open, thumbs, thumbProps };
}

