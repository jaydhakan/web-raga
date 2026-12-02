import { Clock, Hotel, MessageCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { VariantControl } from '@/components/packages/VariantControl';
import { Ticket, TicketPerf } from '@/components/ui/Ticket';
import type { PackageVariant, TravelPackage } from '@/types/package';
import { formatINR } from '@/utils/format';
import { getBestSellingVariant } from '@/utils/packageUtils';
import { getVariantWhatsAppUrl } from '@/utils/whatsapp';

type PriceRailProps = {
  item: TravelPackage;
  variant: PackageVariant;
  onSelect: (name: PackageVariant['variantName']) => void;
};

/** The "boarding pass" price card: variant control, price, duration, hotel and the WhatsApp ask. */
export function PriceRail({ item, variant, onSelect }: PriceRailProps) {
  const popular = getBestSellingVariant(item).variantName;
  const price = variant.discountedPrice ?? variant.actualPrice;
  const was = variant.discountedPrice && variant.actualPrice ? variant.actualPrice : undefined;

  return (
    <Ticket className="shadow-raised">
      <div className="p-6">
        <p className="text-eyebrow font-semibold uppercase text-fg-rust">Boarding pass · {item.title}</p>
        <div className="mt-4">
          <VariantControl variants={item.variants} selected={variant.variantName} onSelect={onSelect} popular={popular} />
          <p className="mt-2 flex items-center gap-1.5 text-sm text-fg-3">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-raga-gold" /> {popular} is our popular choice
          </p>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4" aria-live="polite">
          <div>
            <p className="text-chip font-semibold uppercase text-fg-3">From</p>
            <p className="text-chip font-semibold uppercase text-fg-3">per person</p>
          </div>
          <p className="text-right tabular-nums">
            <span key={variant.variantName} className="price-swap block font-display text-display-m font-semibold lining-nums text-fg-1">
              {price ? formatINR(price) : variant.priceLabel}
            </span>
            {was ? (
              <s className="text-sm text-fg-3">
                <span className="sr-only">was </span>
                {formatINR(was)}
              </s>
            ) : null}
          </p>
        </div>
        <dl className="mt-5 grid gap-2 border-t border-line pt-5 text-sm text-fg-2">
          <div className="flex items-center gap-3">
            <dt className="sr-only">Duration</dt>
            <Clock size={18} className="text-fg-3" aria-hidden="true" />
            <dd>{variant.duration}</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt className="sr-only">Hotels</dt>
            <Hotel size={18} className="text-fg-3" aria-hidden="true" />
            <dd>{variant.hotelCategory}</dd>
          </div>
        </dl>
      </div>
      <TicketPerf />
      <div className="p-6">
        <div data-primary-cta>
          <Button
            href={getVariantWhatsAppUrl(item, variant)}
            external
            externalLabel="(opens WhatsApp)"
            size="lg"
            fullWidth
            leadingIcon={<MessageCircle size={20} />}
          >
            Get price on WhatsApp
          </Button>
        </div>
        <p className="mt-3 text-center text-sm text-fg-3">No payment to enquire. Availability confirmed before you book.</p>
      </div>
    </Ticket>
  );
}
