import { Container } from '@/components/common/Container';
import { founderContent, founderStats } from '@/data/founder';
import { Reveal } from '@/components/motion/Reveal';

export function FounderSection() {
  return (
    <section className="surface-dark section-shell bg-raga-pine text-raga-ivory">
      <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <Reveal className="mx-auto w-full max-w-sm lg:mx-0">
          <div className="overflow-hidden rounded-premium border border-raga-gold/25 shadow-lifted">
            <img
              src={founderContent.portrait}
              alt={`${founderContent.name}, ${founderContent.role}`}
              className="aspect-[4/5] w-full object-cover"
              width="632"
              height="790"
              loading="lazy"
            />
          </div>
        </Reveal>

        <Reveal>
          <p className="text-eyebrow font-bold uppercase text-raga-gold">{founderContent.eyebrow}</p>
          <blockquote className="mt-6 font-display text-3xl font-medium leading-[1.25] sm:text-4xl">
            &ldquo;{founderContent.quote}&rdquo;
          </blockquote>
          <p className="mt-7 text-base font-bold">{founderContent.name}</p>
          <p className="text-sm text-fg-inv-3">
            {founderContent.role} · {founderContent.location}
          </p>
          <p className="mt-6 max-w-xl text-sm leading-7 text-fg-inv-2">{founderContent.bio}</p>

          <div className="mt-9 grid grid-cols-3 gap-3 border-t border-line-inv pt-7">
            {founderStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-semibold text-raga-gold sm:text-4xl">{stat.value}</p>
                <p className="text-chip mt-1 font-semibold uppercase text-fg-inv-3">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm font-semibold text-fg-inv-3">— {founderContent.signature}</p>
        </Reveal>
      </Container>
    </section>
  );
}
