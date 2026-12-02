/** Unsplash serves any width on request; ask for what the slot needs instead of one 1800px file (F-56). */
export const unsplash = (url: string, w: number) => {
  const u = new URL(url);
  u.searchParams.set('w', String(w));
  u.searchParams.set('q', '70');
  u.searchParams.set('auto', 'format');
  return u.toString();
};

export const unsplashSrcSet = (url: string, widths = [480, 768, 1080, 1440, 1920]) =>
  widths.map((w) => `${unsplash(url, w)} ${w}w`).join(', ');

/** Responsive attributes for a package photo (Unsplash today; local imports later, §11 Q2). */
export const packageImage = (url: string, sizes: string, fallbackWidth = 768) =>
  url.startsWith('https://images.unsplash.com/') ? { src: unsplash(url, fallbackWidth), srcSet: unsplashSrcSet(url), sizes } : { src: url };

/** 1200×630 crop for link previews (og:image). */
export const shareImage = (url: string) => {
  const u = new URL(url);
  u.searchParams.set('w', '1200');
  u.searchParams.set('h', '630');
  u.searchParams.set('fit', 'crop');
  u.searchParams.set('q', '75');
  return u.toString();
};
