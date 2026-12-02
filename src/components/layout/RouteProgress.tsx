/**
 * Suspense fallback while a lazy route loads: a 2px pine bar across the top, plus a screen-tall
 * spacer so the footer isn't on screen during a first load and then pushed away (CLS).
 */
export function RouteProgress() {
  return (
    <>
      <div className="min-h-[100svh]" aria-hidden="true" />
      <div
        role="progressbar"
        aria-label="Loading page"
        className="route-progress fixed inset-x-0 top-0 z-[100] h-0.5 origin-left animate-[route-progress_800ms_var(--ease-out)_forwards] bg-raga-pine"
      />
    </>
  );
}
