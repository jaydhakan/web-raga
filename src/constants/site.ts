export const siteConfig = {
  name: 'Raga International',
  tagline: 'International holidays curated with clarity, care, and on-ground travel expertise.',
  // §11 Q3 fallback: the apex domain the live site answers on. Change here and in index.html if www becomes canonical.
  siteUrl: 'https://ragainternational.com',
  /** 1200×630 share image: a real RAGA group at Marina Bay with the logo (public/og/default.jpg). */
  defaultOgImage: '/og/default.jpg',
  phone: '+91 94097 22614',
  email: 'info@ragainternational.com',
  whatsappUrl: 'https://wa.me/919409722614',
  instagramUrl: 'https://www.instagram.com/raga_international_/',
  instagramHandle: '@raga_international_',
  address: '20-25, 102, New Jagnath Rd, Jagnath Plot, Rajkot, Gujarat 360001, India',
  // Search-by-name-and-address link — swap for the direct Google Business Profile URL if you have it.
  // TODO(owner): §11 Q5. Fill in the real Google Business Profile rating, e.g. { value: 4.9, count: 120 },
  // and the reviews box shows it instead of the count of reviews quoted on this site.
  googleRating: undefined as { value: number; count: number } | undefined,
  googleReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=RAGA+INTERNATIONAL+20-25+102+New+Jagnath+Rd+Jagnath+Plot+Rajkot+Gujarat+360001',
};
