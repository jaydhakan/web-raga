import { MessageCircle } from 'lucide-react';
import { matchPath, useLocation } from 'react-router-dom';
import { useFabVisibility } from '@/hooks/useFabVisibility';
import { getGeneralTripPlanningWhatsAppUrl } from '@/utils/whatsapp';

// Pages with their own always-visible WhatsApp action don't need the floating one.
const HIDDEN_ON = ['/packages/:slug', '/contact'];

export function FloatingWhatsAppButton() {
  const { pathname } = useLocation();
  const visible = useFabVisibility();
  if (HIDDEN_ON.some((pattern) => matchPath(pattern, pathname))) return null;

  return (
    <a
      href={getGeneralTripPlanningWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      data-visible={visible}
      aria-hidden={!visible || undefined}
      tabIndex={visible ? undefined : -1}
      className="fab focus-ring inline-flex size-14 items-center justify-center gap-2 rounded-full bg-raga-pine text-sm font-semibold text-raga-ivory shadow-floating transition-colors hover:bg-raga-forest sm:h-14 sm:w-auto sm:px-5"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Plan on WhatsApp</span>
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
