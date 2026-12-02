import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { canMorph, inViewport, MORPH, reduceMotion, thumbImage, type useLightbox } from './useLightbox';

export type LightboxItem = {
  id: string;
  src: string;
  srcSet?: string;
  video?: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
  location?: string;
};

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

type LightboxProps = {
  items: LightboxItem[];
  label: string;
} & ReturnType<typeof useLightbox>;

/** Full-screen viewer on a native modal <dialog> (§6.16): focus trap, inert page and Esc come from the platform. */
export function Lightbox({ items, label, index, setIndex, thumbs }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLElement | null>(null);
  const enter = useRef<'fade' | 'from-left' | 'from-right' | 'none'>('none');
  const [muted, setMuted] = useState(true);
  const isOpen = index !== null;
  const count = items.length;
  const item = index === null ? null : items[index];

  // Open/close the dialog in the same commit as the index, so a view transition sees the final DOM.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const go = useCallback(
    (step: 1 | -1, how: typeof enter.current = 'fade') => {
      if (count < 2) return;
      enter.current = reduceMotion() && how !== 'none' ? 'fade' : how;
      setMuted(true);
      setIndex((i) => (i === null ? i : (i + step + count) % count));
    },
    [count, setIndex],
  );

  // Arrival of the next item: 120 ms crossfade for buttons/keys, a short slide after a swipe.
  useLayoutEffect(() => {
    const el = stageRef.current;
    const how = enter.current;
    enter.current = 'none';
    if (!el || how === 'none') return;
    if (how === 'fade') el.animate({ opacity: [0, 1] }, { duration: 120, easing: 'ease' });
    else el.animate({ transform: [`translateX(${how === 'from-right' ? 48 : -48}px)`, 'none'], opacity: [0, 1] }, { duration: 220, easing: EASE_OUT });
  }, [index]);

  // Preload the neighbours so the next swipe has a decoded image.
  useEffect(() => {
    if (index === null || count < 2) return;
    [index - 1, index + 1].forEach((i) => {
      const im = new Image();
      im.src = items[(i + count) % count].src;
    });
  }, [index, count, items]);

  const restoreFocus = useCallback(() => {
    if (index !== null) thumbs.current.get(index)?.focus();
  }, [index, thumbs]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    const thumb = index === null ? undefined : thumbs.current.get(index);
    const img = thumbImage(thumb);
    const media = mediaRef.current;
    if (!dialog || !img || !media || !canMorph() || !inViewport(img)) {
      dialog?.close();
      return;
    }
    // Morph back into the thumbnail when it is on screen; otherwise the plain fade above.
    const vt = document.startViewTransition(() => {
      media.style.viewTransitionName = 'none';
      img.style.viewTransitionName = MORPH;
      dialog.close();
    });
    vt.finished.finally(() => (img.style.viewTransitionName = ''));
  }, [index, thumbs]);

  // --- Swipe (touch and pen): 10 px hysteresis, 1:1 drag, velocity or distance decides.
  const drag = useRef<{ id: number; x: number; y: number; axis: 'x' | 'y' | null; samples: { t: number; x: number; y: number }[] } | null>(null);

  const dragged = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' || count === 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null, samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = stageRef.current;
    if (!d || d.id !== e.pointerId || !el) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 ? 'y' : null;
      if (!d.axis) {
        drag.current = null;
        return;
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
      dragged.current = true;
    }
    d.samples = [...d.samples.slice(-4), { t: e.timeStamp, x: e.clientX, y: e.clientY }];
    if (d.axis === 'x') {
      // Only one item: rubber-band instead of moving freely.
      const w = el.offsetWidth;
      const x = count > 1 ? dx : (dx * w * 0.55) / (w + 0.55 * Math.abs(dx));
      el.style.transform = `translateX(${x}px)`;
    } else {
      const y = Math.max(0, dy);
      el.style.transform = `translateY(${y}px)`;
      el.style.opacity = String(1 - Math.min(y / 400, 0.6));
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = stageRef.current;
    drag.current = null;
    if (!d || !d.axis || !el) return;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const from = el.style.transform;
    const fromOpacity = el.style.opacity || '1';
    el.style.transform = '';
    el.style.opacity = '';
    const settle = (to: string, opacity: number, done?: () => void) => {
      const a = el.animate({ transform: [from, to], opacity: [fromOpacity, String(opacity)] }, { duration: 220, easing: EASE_OUT, fill: done ? 'forwards' : 'none' });
      if (done)
        a.onfinish = () => {
          done();
          a.cancel();
        };
    };
    if (d.axis === 'x') {
      const v = (last.x - first.x) / dt;
      const w = el.offsetWidth;
      if (count > 1 && (Math.abs(v) > 0.11 || Math.abs(dx) > 0.25 * w)) {
        const step = dx < 0 ? 1 : -1;
        settle(`translateX(${step === 1 ? -w : w}px)`, 0, () => flushSync(() => go(step, step === 1 ? 'from-right' : 'from-left')));
      } else settle('translateX(0)', 1);
    } else {
      const v = (last.y - first.y) / dt;
      if (v > 0.11 || dy > 160) settle(`translateY(${window.innerHeight * 0.4}px)`, 0, () => dialogRef.current?.close());
      else settle('translateY(0)', 1);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLVideoElement) return; // arrows seek the clip there
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  const navButton = 'focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/[0.12] text-fg-inv-1 transition-colors duration-fast hover:bg-white/[0.22]';

  return (
    <dialog
      ref={dialogRef}
      className="lightbox surface-dark"
      aria-label={label}
      onClose={() => {
        restoreFocus();
        setIndex(null);
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (dragged.current) {
          dragged.current = false; // the click that ends a swipe
          return;
        }
        const t = e.target;
        if (t === e.currentTarget || t === stageRef.current || t === stageRef.current?.parentElement) close();
      }}
    >
      {item ? (
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
          <div className="flex items-center justify-between gap-4 px-4 pt-[max(12px,env(safe-area-inset-top))] sm:px-6">
            <p className="text-sm font-semibold tabular-nums text-fg-inv-2">
              {index! + 1} / {count}
            </p>
            {item.video ? (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={!muted}
                className="focus-ring ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[0.12] px-4 text-sm font-semibold text-fg-inv-1 transition-colors duration-fast hover:bg-white/[0.22]"
              >
                {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
                {muted ? 'Unmute' : 'Mute'}
              </button>
            ) : null}
            <button ref={closeRef} type="button" onClick={close} aria-label="Close" className={navButton}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 items-center justify-center px-4 py-4 lg:px-20">
            <div
              ref={stageRef}
              className="flex h-full w-full max-w-[1100px] touch-pinch-zoom items-center justify-center"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
            >
              {item.video ? (
                <video
                  key={item.id}
                  ref={(el) => {
                    mediaRef.current = el;
                  }}
                  src={item.video}
                  poster={item.src}
                  aria-label={item.alt}
                  width={item.width}
                  height={item.height}
                  className="h-auto max-h-full w-auto max-w-full rounded-control bg-black object-contain"
                  style={{ viewTransitionName: MORPH }}
                  muted={muted}
                  autoPlay
                  playsInline
                  controls
                />
              ) : (
                <img
                  key={item.id}
                  ref={(el) => {
                    mediaRef.current = el;
                  }}
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(min-width:1024px) 1100px, 100vw"
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  draggable={false}
                  className="h-auto max-h-full w-auto max-w-full select-none rounded-control object-contain"
                  style={{ viewTransitionName: MORPH }}
                />
              )}
            </div>
            {count > 1 ? (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous" className={`${navButton} absolute left-4 top-1/2 hidden -translate-y-1/2 lg:inline-flex`}>
                  <ChevronLeft size={22} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next" className={`${navButton} absolute right-4 top-1/2 hidden -translate-y-1/2 lg:inline-flex`}>
                  <ChevronRight size={22} aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-6">
            {count > 1 ? (
              <button type="button" onClick={() => go(-1)} aria-label="Previous" className={`${navButton} lg:hidden`}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
            ) : null}
            <p className="mx-auto min-w-0 max-w-2xl flex-1 text-center text-sm leading-6 text-fg-inv-2" aria-live="polite">
              {item.location ? <span className="font-semibold text-raga-amber">{item.location}</span> : null}
              {item.location && item.caption ? ' · ' : null}
              {item.caption ?? (item.location ? null : item.alt)}
            </p>
            {count > 1 ? (
              <button type="button" onClick={() => go(1)} aria-label="Next" className={`${navButton} lg:hidden`}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
