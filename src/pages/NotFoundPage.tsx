import { ArrowRight } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { pageSeo } from '@/data/seo';

export function NotFoundPage() {
  return (
    <section className="section-shell">
      <Seo {...pageSeo.notFound} />
      <Container className="text-center">
        <p className="text-eyebrow font-bold uppercase text-raga-rust">404</p>
        <h1 className="mt-5 font-display text-display-l font-semibold">This route has wandered off.</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-fg-2">
          The page you are looking for does not exist yet.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/">Back to home</Button>
          <Button href="/packages" variant="secondary" trailingIcon={<ArrowRight size={18} />}>
            See all trips
          </Button>
        </div>
      </Container>
    </section>
  );
}
