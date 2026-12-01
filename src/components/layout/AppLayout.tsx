import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { FloatingWhatsAppButton } from '@/components/common/FloatingWhatsAppButton';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { RouteFocus } from '@/components/layout/RouteFocus';
import { RouteProgress } from '@/components/layout/RouteProgress';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-raga-linen text-raga-ink">
      <a
        href="#main"
        className="focus-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-raga-pine focus:px-5 focus:py-3 focus:text-raga-ivory"
      >
        Skip to content
      </a>
      <ScrollRestoration />
      <Navbar />
      {/* overflow-x-clip (not hidden) so position: sticky keeps working inside <main> */}
      <main id="main" tabIndex={-1} className="min-h-[60svh] overflow-x-clip focus:outline-none">
        <Suspense fallback={<RouteProgress />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <FloatingWhatsAppButton />
      <RouteFocus />
    </div>
  );
}
