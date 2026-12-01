import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { HomePage } from '@/pages/HomePage';
import { RouteError } from '@/pages/RouteError';

const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const FaqPage = lazy(() =>
  import('@/pages/FaqPage').then((m) => ({ default: m.FaqPage })),
);
const GalleryPage = lazy(() =>
  import('@/pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const PackageDetailPage = lazy(() =>
  import('@/pages/PackageDetailPage').then((m) => ({ default: m.PackageDetailPage })),
);
const PackagesPage = lazy(() =>
  import('@/pages/PackagesPage').then((m) => ({ default: m.PackagesPage })),
);
const ReviewsPage = lazy(() =>
  import('@/pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage })),
);
// Dev-only primitives preview (plan 008); the import is dropped from production builds.
const devRoutes = import.meta.env.DEV
  ? [{ path: '__ui', Component: lazy(() => import('@/pages/UiPreview').then((m) => ({ default: m.UiPreview }))) }]
  : [];

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    // Fallback if the layout itself fails; page errors are caught below, inside the layout.
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'packages', element: <PackagesPage /> },
          { path: 'packages/:slug', element: <PackageDetailPage /> },
          { path: 'gallery', element: <GalleryPage /> },
          { path: 'reviews', element: <ReviewsPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: 'faq', element: <FaqPage /> },
          { path: 'contact', element: <ContactPage /> },
          ...devRoutes,
          { path: '404', element: <NotFoundPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
