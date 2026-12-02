import type { HTMLAttributes, ReactNode } from 'react';
import { Container } from '@/components/common/Container';

type Tone = 'linen' | 'ivory' | 'dark';

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: Tone;
  id?: string;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
};

// --notch-bg tells ticket perforations which colour to punch out (see .ticket-perf).
const tones: Record<Tone, string> = {
  linen: '',
  ivory: 'bg-raga-ivory [--notch-bg:var(--raga-ivory)]',
  dark: 'surface-dark bg-raga-pine',
};

/** Page section with the shared vertical rhythm. Use `dark` once per page at most. */
export function Section({ tone = 'linen', id, className = '', containerClassName = '', children, ...rest }: SectionProps) {
  return (
    <section id={id} className={['section-shell', tones[tone], className].filter(Boolean).join(' ')} {...rest}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
