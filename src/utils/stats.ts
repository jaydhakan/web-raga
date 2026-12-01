import { travelPackages } from '@/data/packages';
import { testimonials } from '@/data/testimonials';

// Every count shown on the site comes from the data files, so nothing goes stale or overstates.
export const tripCount = travelPackages.length;
export const pricePlanCount = travelPackages.reduce((n, p) => n + p.variants.length, 0);
export const destinationCount = new Set(travelPackages.map((p) => p.country)).size;
export const reviewCount = testimonials.length;
export const lowestPrice = Math.min(
  ...travelPackages.flatMap((p) => p.variants.map((v) => v.discountedPrice ?? v.actualPrice ?? Infinity)),
);
