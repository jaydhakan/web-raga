import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { Lightbox } from '@/components/gallery/Lightbox';
import { useLightbox } from '@/components/gallery/useLightbox';
import { siteConfig } from '@/constants/site';
import { galleryPhotos, galleryPlaces, type GalleryPhoto, type GalleryPlace } from '@/data/gallery';
import { useSmartVideo } from '@/hooks/useSmartVideo';

type Chapter = { place: GalleryPlace; id: string; label: string; items: { photo: GalleryPhoto; index: number }[] };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// One chapter per place, in galleryPlaces order. `index` is the item's position in the lightbox list.
const chapters: Chapter[] = (() => {
  let n = 0;
  return galleryPlaces
    .map((place) => {
      const list = galleryPhotos.filter((p) => p.place === place);
      const videos = list.filter((p) => p.video).length;
      const photos = list.length - videos;
      return {
        place,
        id: `chapter-${place.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: [photos && plural(photos, 'photo'), videos && plural(videos, 'video')].filter(Boolean).join(' · '),
        items: list.map((photo) => ({ photo, index: n++ })),
      };
    })
    .filter((c) => c.items.length > 0);
})();
const items = chapters.flatMap((c) => c.items.map((i) => i.photo));
const chapterOf = chapters.flatMap((c, ci) => c.items.map(() => ci));
const pad = (n: number) => String(n).padStart(2, '0');

// Horizontal reel on wide screens; a vertical journal on phones, tablets and with reduced motion.
const REEL_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';
const PARALLAX = 0.08; // share of a frame's width the photo drifts inside it (matches .reel-parallax bleed)
const SMOOTHING_MS = 90; // time constant of the track catching up with the scroll position

type ReelApi = { revealIndex: (i: number) => void; revealX: (x: number, smooth: boolean) => void };

/**
 * /gallery (§6.11): every real trip photo and clip, grouped into one chapter per place.
 * Wide screens get a pinned reel: scrolling down travels sideways through the frames, each photo
 * drifting inside its frame. Everything opens in the shared lightbox.
 */
export function GalleryReel() {
  const reel = useMediaQuery(REEL_QUERY);
  const lightbox = useLightbox();
  const [active, setActive] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const api = useRef<ReelApi | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const intro = introRef.current;
    const fill = fillRef.current;
    if (!reel || !section || !stage || !track || !intro || !fill) return;

    const frames = Array.from(track.querySelectorAll<HTMLElement>('[data-frame]'));
    const layers = frames.map((f) => f.querySelector<HTMLElement>('[data-parallax]'));
    let start = 0; // page scrollY where the stage pins
    let max = 0; // horizontal travel in px (= vertical scroll the reel consumes)
    let vw = 0;
    let introW = 1;
    let centers: number[] = [];
    let widths: number[] = [];
    let cur = 0;
    let target = 0;
    let raf = 0;
    let last = 0;
    let shown = -1;

    const clamp = (v: number) => Math.min(max, Math.max(0, v));

    const render = () => {
      track.style.transform = `translate3d(${-cur}px,0,0)`;
      fill.style.transform = `scaleX(${max ? cur / max : 0})`;
      // The title lingers: it travels at 60% speed and fades as the first chapter arrives.
      intro.style.transform = `translate3d(${cur * 0.4}px,0,0)`;
      intro.style.opacity = String(1 - Math.min(cur / (introW * 0.9), 1));
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < frames.length; i++) {
        const d = centers[i] - cur - vw / 2;
        const off = Math.max(-1, Math.min(1, d / vw));
        const layer = layers[i];
        if (layer) layer.style.transform = `translate3d(${-off * widths[i] * PARALLAX}px,0,0)`;
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
      }
      if (best !== shown) {
        shown = best;
        setActive(best);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      cur += (target - cur) * (1 - Math.exp(-dt / SMOOTHING_MS));
      if (Math.abs(target - cur) < 0.25) cur = target;
      render();
      raf = cur === target ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = clamp(window.scrollY - start);
      if (!raf && target !== cur) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      vw = stage.clientWidth;
      introW = intro.offsetWidth || 1;
      const t = track.getBoundingClientRect();
      centers = frames.map((f) => {
        const r = f.getBoundingClientRect();
        return r.left - t.left + r.width / 2;
      });
      widths = frames.map((f) => f.offsetWidth);
      max = Math.max(0, track.offsetWidth - vw);
      section.style.height = `${stage.offsetHeight + max}px`;
      const pinTop = parseFloat(getComputedStyle(stage).top) || 0;
      start = section.getBoundingClientRect().top + window.scrollY - pinTop;
      cancelAnimationFrame(raf);
      raf = 0;
      cur = target = clamp(window.scrollY - start);
      render();
    };

    // Scroll so track position x sits mid-screen. Instant moves (keyboard focus, lightbox sync) skip the easing.
    const revealX = (x: number, smooth: boolean) => {
      const top = start + clamp(x - vw / 2);
      if (smooth) {
        window.scrollTo({ top, behavior: 'smooth' });
        return;
      }
      window.scrollTo({ top, behavior: 'instant' });
      cancelAnimationFrame(raf);
      raf = 0;
      cur = target = clamp(top - start);
      render();
    };

    api.current = {
      revealX,
      revealIndex: (i) => {
        const r = frames[i]?.getBoundingClientRect();
        if (r && (r.left < 0 || r.right > vw)) revealX(centers[i], false);
      },
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(track);
    void document.fonts?.ready.then(measure);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      api.current = null;
      section.style.height = '';
      track.style.transform = '';
      intro.style.transform = '';
      intro.style.opacity = '';
      fill.style.transform = '';
      layers.forEach((l) => l && (l.style.transform = ''));
    };
  }, [reel]);

  // Keep the page behind the lightbox on the item being viewed, so closing morphs back into its frame.
  useEffect(() => {
    if (lightbox.index === null) return;
    if (reel) api.current?.revealIndex(lightbox.index);
    else {
      const el = trackRef.current?.querySelector<HTMLElement>(`[data-index="${lightbox.index}"] [data-morph]`);
      const r = el?.getBoundingClientRect();
      if (el && r && (r.bottom < 0 || r.top > window.innerHeight)) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [lightbox.index, reel]);

  // Keyboard: tabbing to a frame that's off to the side brings it into view.
  const onFocus = (e: { target: EventTarget }) => {
    if (!reel || !(e.target instanceof HTMLElement)) return;
    const frame = e.target.closest<HTMLElement>('[data-frame]');
    if (frame) api.current?.revealIndex(Number(frame.dataset.index));
  };

  const goToChapter = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (reel && api.current && trackRef.current) {
      // Chapter title just inside the left edge.
      const x = el.getBoundingClientRect().left - trackRef.current.getBoundingClientRect().left;
      api.current.revealX(x - 0.08 * window.innerWidth + window.innerWidth / 2, true);
    } else {
      el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const c = cursorRef.current;
    if (!c || e.pointerType !== 'mouse') return;
    c.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    const frame = (e.target as Element).closest<HTMLElement>('[data-frame]');
    if (frame) {
      c.textContent = frame.dataset.kind === 'video' ? 'Play' : 'View';
      c.dataset.show = '';
    } else delete c.dataset.show;
  };

  const activeChapter = chapterOf[active] ?? 0;

  return (
    <section ref={sectionRef} className="reel surface-dark" data-mode={reel ? 'reel' : 'flow'} aria-labelledby="gallery-title">
      <div ref={stageRef} className="reel-stage" onPointerMove={reel ? onPointerMove : undefined} onPointerLeave={() => cursorRef.current && delete cursorRef.current.dataset.show}>
        <div ref={trackRef} className="reel-track" onFocus={onFocus}>
          <div ref={introRef} className="reel-intro">
            <h1 id="gallery-title" className="font-display text-display-l font-semibold">
              Real trips, real travellers
            </h1>
            <p className="mt-5 max-w-xl text-body-l text-fg-inv-2">
              Every photo and clip here is from a RAGA International trip, not stock photography. Open any one for a closer look.
            </p>
            <p className="reel-cue mt-10 items-center gap-3 text-sm font-semibold text-raga-amber">
              Scroll to travel through {items.length} moments <ArrowRight size={18} aria-hidden="true" />
            </p>
            <nav aria-label="Gallery chapters" className="reel-chips mt-8 flex flex-wrap gap-2">
              {chapters.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  onClick={(e) => goToChapter(e, c.id)}
                  className="focus-ring inline-flex h-10 items-center rounded-full border border-line-inv px-4 text-sm font-medium text-fg-inv-2 transition-colors duration-fast hover:border-raga-amber/60 hover:text-fg-inv-1"
                >
                  {c.place}
                </a>
              ))}
            </nav>
          </div>

          {chapters.map((c, ci) => (
            <section key={c.id} id={c.id} className="reel-chapter" aria-labelledby={`${c.id}-title`}>
              <header className="reel-chapter-head">
                <span className="reel-numeral font-display lining-nums" aria-hidden="true">
                  {pad(ci + 1)}
                </span>
                <h2 id={`${c.id}-title`} className="font-display text-display-m font-semibold">
                  {c.place}
                </h2>
                <p className="mt-2 text-sm text-fg-inv-3">{c.label}</p>
              </header>
              <ul className="reel-frames">
                {c.items.map(({ photo, index }) => (
                  <Frame key={photo.id} photo={photo} index={index} eager={reel && index <= active + 3} {...lightbox.thumbProps(index)} />
                ))}
              </ul>
            </section>
          ))}

          <div className="reel-end">
            <p className="font-display text-display-s font-semibold">More from the road</p>
            <p className="mt-3 text-sm leading-6 text-fg-inv-2">New trips go up on our Instagram first.</p>
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring mt-6 inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-raga-amber underline-offset-4 hover:underline"
            >
              {siteConfig.instagramHandle} <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only">(opens Instagram)</span>
            </a>
          </div>
        </div>

        {/* data-hide-fab: the floating WhatsApp button would sit on the chapter links (the header has its own). */}
        <div className="reel-hud" data-hide-fab="">
          <p className="text-sm font-semibold tabular-nums text-fg-inv-1">
            {pad(active + 1)} <span className="text-fg-inv-3">/ {pad(items.length)}</span>
          </p>
          <span className="reel-progress" aria-hidden="true">
            <span ref={fillRef} />
          </span>
          <nav aria-label="Gallery chapters" className="flex gap-1">
            {chapters.map((c, ci) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => goToChapter(e, c.id)}
                aria-current={ci === activeChapter ? 'true' : undefined}
                className="focus-ring inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-fg-inv-3 transition-colors duration-fast hover:text-fg-inv-1 aria-[current]:text-raga-amber"
              >
                {c.place}
              </a>
            ))}
          </nav>
        </div>

        <span ref={cursorRef} className="reel-cursor" aria-hidden="true" />
      </div>

      <Lightbox items={items} label="Trip photos and videos" {...lightbox} />
    </section>
  );
}

type FrameProps = {
  photo: GalleryPhoto;
  index: number;
  eager: boolean;
  ref: (el: HTMLElement | null) => void;
  onClick: () => void;
};

function Frame({ photo, index, eager, ref, onClick }: FrameProps) {
  const ar = photo.width / photo.height;
  return (
    <li
      id={photo.id}
      data-frame=""
      data-index={index}
      data-kind={photo.video ? 'video' : 'photo'}
      data-shape={ar < 1 ? 'tall' : 'wide'}
      className="reel-frame"
      style={{ '--ar': ar } as CSSProperties}
    >
      <button ref={ref} type="button" onClick={onClick} className="focus-ring group block w-full rounded-card text-left">
        <span className="reel-media" data-morph="">
          <span className="reel-parallax" data-parallax="">
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="(min-width:1024px) 50vw, (min-width:640px) 50vw, 100vw"
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
            />
            {photo.video ? <ReelVideo src={photo.video} /> : null}
          </span>
          {photo.video ? (
            <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-raga-ivory/90 px-3 text-chip font-semibold uppercase text-fg-1">
              <Play size={12} className="fill-current" aria-hidden="true" /> Video
            </span>
          ) : null}
        </span>
        <span className="reel-caption">
          <span className="reel-num font-display lining-nums tabular-nums">{pad(index + 1)}</span>
          <span className="reel-place text-sm font-semibold text-fg-inv-1">{photo.location}</span>
          <span className="reel-text text-sm leading-6 text-fg-inv-2">{photo.caption}</span>
        </span>
      </button>
    </li>
  );
}

/** Muted loop over the poster while the frame is on screen (useSmartVideo handles reduced motion and data saver). */
function ReelVideo({ src }: { src: string }) {
  const ref = useSmartVideo<HTMLVideoElement>();
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={(e) => (e.currentTarget.dataset.playing = '')}
    />
  );
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}
