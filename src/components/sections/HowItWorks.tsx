import type { CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { Heading } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';

// Copy uses only claims already on the site (§6.6).
const steps = [
  { title: 'Send your brief', body: 'Destination, month, travellers, comfort level. Two minutes on WhatsApp.' },
  { title: 'Compare four comfort levels', body: 'Budget to luxury, with hotel category and inclusions spelled out.' },
  { title: 'Travel with us on call', body: 'Transfers, timings and on-trip coordination, 24/7.' },
];

export function HowItWorks() {
  return (
    <Section tone="ivory">
      <Heading title="How a RAGA trip comes together" />
      <Reveal stagger>
        <ol className="relative mt-12 grid gap-10 lg:grid-cols-3 lg:gap-12">
          {/* Dashed route line joining the three steps (desktop) */}
          <svg aria-hidden="true" className="absolute left-0 right-0 top-8 hidden h-px w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 1">
            <line x1="8" y1="0.5" x2="92" y2="0.5" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
          </svg>
          {steps.map((step, index) => (
            <li key={step.title} className="relative" style={{ '--i': index } as CSSProperties}>
              <p aria-hidden="true" className="relative inline-block bg-raga-ivory pr-4 font-display text-display-l font-semibold lining-nums tabular-nums text-fg-gold">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-4 font-display text-display-s font-semibold">{step.title}</h3>
              <p className="mt-3 max-w-sm text-base leading-7 text-fg-2">{step.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
