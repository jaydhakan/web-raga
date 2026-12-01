import { type ElementType, type ReactNode, useEffect, useRef, useState } from 'react';

type Props = { as?: ElementType; children: ReactNode; className?: string; stagger?: boolean };

/**
 * Section reveal (A-10): fades content up once 15% of it is in view. With `stagger`, direct
 * children animate in sequence; give each `style={{ '--i': index }}` (capped at 6).
 * Don't wrap the hero; it has its own entrance (A-05).
 */
export function Reveal({ as: Tag = 'div', children, className = '', stagger = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // 15% of the element, or 15% of the viewport for elements too tall to ever be 15% visible
    // (a whole section of stacked cards on a phone). Steps of 5% keep the callbacks coming.
    const io = new IntersectionObserver(
      ([e]) => {
        const visible = e.intersectionRatio >= 0.15 || e.intersectionRect.height >= window.innerHeight * 0.15;
        if (e.isIntersecting && visible) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20), rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} data-reveal={shown ? 'in' : 'out'} data-stagger={stagger || undefined} className={className}>
      {children}
    </Tag>
  );
}
