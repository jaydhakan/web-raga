import { ChevronDown, MessageCircle, X } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/common/Button';
import { VariantControl } from '@/components/packages/VariantControl';
import { useFabVisibility } from '@/hooks/useFabVisibility';
import type { PackageVariant, TravelPackage } from '@/types/package';
import { formatINR } from '@/utils/format';
import { getBestSellingVariant } from '@/utils/packageUtils';
import { getVariantWhatsAppUrl } from '@/utils/whatsapp';

type BookingBarProps = {
  item: TravelPackage;
  variant: PackageVariant;
  onSelect: (name: PackageVariant['variantName']) => void;
};

/**
 * Phone-only bar (A-21): appears once the price card's CTA scrolls away, hides over the closing CTA
 * and the footer (same rule as the floating button, which isn't rendered on this page).
 */
export function BookingBar({ item, variant, onSelect }: BookingBarProps) {
  const visible = useFabVisibility();
  const sheetRef = useRef<HTMLDialogElement>(null);
  const price = variant.discountedPrice ?? variant.actualPrice;

  return (
    <>
      <div
        data-visible={visible}
        aria-hidden={!visible || undefined}
        inert={!visible || undefined}
        className="booking-bar fixed inset-x-0 bottom-0 z-sticky border-t border-line bg-raga-ivory pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-floating lg:hidden"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => sheetRef.current?.showModal()}
            aria-haspopup="dialog"
            aria-label={`${price ? formatINR(price) : variant.priceLabel} per person, ${variant.variantName}. Change comfort level`}
            className="focus-ring -ml-2 flex min-h-11 flex-col items-start rounded-control px-2 text-left"
          >
            <span className="text-lg font-bold tabular-nums text-fg-1">{price ? formatINR(price) : variant.priceLabel}</span>
            <span className="flex items-center gap-1 text-sm text-fg-3">
              {variant.variantName} <ChevronDown size={14} aria-hidden="true" />
            </span>
          </button>
          <Button href={getVariantWhatsAppUrl(item, variant)} external externalLabel="(opens WhatsApp)" variant="accent" leadingIcon={<MessageCircle size={18} />}>
            Get price
          </Button>
        </div>
      </div>

      <dialog
        ref={sheetRef}
        aria-label="Choose a comfort level"
        className="bottom-sheet"
        onClick={(event) => {
          if (event.target === event.currentTarget) sheetRef.current?.close();
        }}
      >
        <div className="px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-2">
          <div className="flex items-center justify-between">
            <p className="font-display text-display-s font-semibold">Comfort level</p>
            <button
              type="button"
              onClick={() => sheetRef.current?.close()}
              aria-label="Close"
              className="focus-ring inline-flex size-11 items-center justify-center rounded-full text-fg-2 hover:bg-raga-ink/5"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3">
            <VariantControl
              variants={item.variants}
              selected={variant.variantName}
              onSelect={onSelect}
              popular={getBestSellingVariant(item).variantName}
            />
          </div>
          <p className="mt-4 text-sm text-fg-2">
            {variant.duration} · {variant.hotelCategory}
          </p>
        </div>
      </dialog>
    </>
  );
}
