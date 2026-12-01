import { MessageCircle } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Container';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

/** Error boundary for routes. Renders inside the layout so the navbar and footer stay. */
export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <section className="section-shell">
      <Container className="text-center">
        <h1 className="font-display text-5xl font-semibold leading-none sm:text-6xl">
          {notFound ? 'Page not found' : 'Something went wrong loading this page'}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-raga-ink/80">
          {notFound
            ? 'This link may be old or mistyped.'
            : 'Reloading usually fixes it. If it keeps happening, message us and we will help you plan your trip directly.'}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {notFound ? (
            <Button href="/">Back to home</Button>
          ) : (
            <Button onClick={() => window.location.reload()}>Reload page</Button>
          )}
          <Button
            href={getGeneralTripPlanningWhatsAppUrl()}
            external
            externalLabel="(opens WhatsApp)"
            variant="secondary"
            leadingIcon={<MessageCircle size={18} />}
          >
            Plan on WhatsApp
          </Button>
        </div>
      </Container>
    </section>
  );
}
