import { siteConfig } from '@/constants/site';
import type { PackageVariant, TravelPackage } from '@/types/package';
import { getLowestPriceVariant } from '@/utils/packageUtils';

type GeneralTripEnquiryInput = {
  name?: string;
  phone?: string;
  email?: string;
  /** Departure city */
  from?: string;
  destination?: string;
  travelMonth?: string;
  /** Free-text travellers, used when adults/children aren't given */
  travellers?: string;
  adults?: number;
  children?: number;
  hotelPreference?: string;
  budget?: string;
  notes?: string;
};

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const formatTravellers = ({ adults, children, travellers }: GeneralTripEnquiryInput) => {
  if (!adults && !children) return travellers || null;
  return [adults ? plural(adults, 'adult', 'adults') : null, children ? plural(children, 'child', 'children') : null]
    .filter(Boolean)
    .join(', ');
};

const buildWhatsAppUrl = (message: string) =>
  `${siteConfig.whatsappUrl}?text=${encodeURIComponent(message)}`;

export const getGeneralTripPlanningWhatsAppUrl = (input: GeneralTripEnquiryInput = {}) => {
  const travellers = formatTravellers(input);
  const message = [
    'Hi RAGA International, I want help planning an international trip.',
    input.name ? `Name: ${input.name}` : null,
    input.phone ? `Phone: ${input.phone}` : null,
    input.email ? `Email: ${input.email}` : null,
    input.from ? `From: ${input.from}` : null,
    input.destination ? `Destination: ${input.destination}` : 'Destination: Not finalized yet',
    input.travelMonth ? `Travel month: ${input.travelMonth}` : null,
    travellers ? `Travellers: ${travellers}` : null,
    input.hotelPreference ? `Hotel preference: ${input.hotelPreference}` : null,
    input.budget ? `Budget: ${input.budget}` : null,
    input.notes ? `Notes: ${input.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return buildWhatsAppUrl(message);
};

export const getPackageWhatsAppUrl = (item: TravelPackage) => {
  const variant = getLowestPriceVariant(item);
  const message = [
    'Hi RAGA International, I want to enquire about this package.',
    `Package: ${item.title}`,
    `Destination: ${item.destination}`,
    `Starting variant: ${variant.variantName}`,
    `Duration: ${variant.duration}`,
    `Price: ${variant.priceLabel}`,
  ].join('\n');

  return buildWhatsAppUrl(message);
};

export const getVariantWhatsAppUrl = (item: TravelPackage, variant: PackageVariant) => {
  const message = [
    'Hi RAGA International, I want to enquire about this package variant.',
    `Package: ${item.title}`,
    `Destination: ${item.destination}`,
    `Selected variant: ${variant.variantName}`,
    `Duration: ${variant.duration}`,
    `Price: ${variant.priceLabel}`,
    `Hotel category: ${variant.hotelCategory}`,
  ].join('\n');

  return buildWhatsAppUrl(message);
};
