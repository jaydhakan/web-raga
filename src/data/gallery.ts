import { mediaUrl } from '@/utils/media';

// Each photo is <name>.jpg plus responsive WebP copies <name>-<width>.webp made by `scripts/media.sh photo`.
const files = import.meta.glob<string>('/src/assets/images/gallery/*.{jpg,webp}', { eager: true, query: '?url', import: 'default' });

const photo = (name: string) => {
  const src = files[`/src/assets/images/gallery/${name}.jpg`];
  const widths = Object.entries(files)
    .flatMap(([path, url]) => {
      const m = path.match(/\/([^/]+)-(\d+)\.webp$/);
      return m && m[1] === name ? [[Number(m[2]), url] as const] : [];
    })
    .sort((a, b) => a[0] - b[0]);
  return { src, srcSet: widths.map(([w, url]) => `${url} ${w}w`).join(', ') || undefined };
};

const video = (name: string) => ({ src: mediaUrl(`videos/${name}.jpg`), video: mediaUrl(`videos/${name}.mp4`) });

export type GalleryPhoto = {
  id: string;
  /** Photo, or the poster frame when `video` is set. */
  src: string;
  /** Responsive WebP copies of `src` (photos only). */
  srcSet?: string;
  /** Clip on the media host (made with scripts/media.sh). */
  video?: string;
  /** Intrinsic size of `src`, so tiles reserve space before the image loads (no layout shift). */
  width: number;
  height: number;
  alt: string;
  caption: string;
  location: string;
  /** Filter group on /gallery. */
  place: GalleryPlace;
};

export const galleryPlaces = ['Around Singapore', 'Universal Studios', 'Cruise'] as const;
export type GalleryPlace = (typeof galleryPlaces)[number];

// Real traveller photos and clips from RAGA International trips. Photos are imported files;
// videos come from the media host via video('<name>') — see README > Media.
export const galleryPhotos: GalleryPhoto[] = [
  {
    id: 'gallery-video-01',
    ...video('universal-studios-group-reveal'),
    width: 1280,
    height: 720,
    alt: 'Video of a RAGA International group cheering with a RAGA sign at the Universal Studios Singapore globe',
    caption: 'The whole group cheering at the Universal Studios globe, RĀGĀ flag front and centre.',
    location: 'Universal Studios Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-video-02',
    ...video('merlion-park-marina-bay-group'),
    width: 720,
    height: 1280,
    alt: 'Video of a RAGA International group waving at Merlion Park with Marina Bay Sands behind',
    caption: 'Waves from Merlion Park, with Marina Bay Sands across the water.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-video-03',
    ...video('universal-studios-night-group'),
    width: 1280,
    height: 720,
    alt: 'Video of a RAGA International group celebrating at night under the lit-up Universal Studios sign',
    caption: 'An evening celebration under the lights at Universal Studios.',
    location: 'Universal Studios Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-08',
    ...photo('singapore-marina-bay-waterfront-group'),
    width: 1200,
    height: 1600,
    alt: 'RAGA International group photo on the Marina Bay waterfront with Marina Bay Sands and the ArtScience Museum behind',
    caption: 'Group photo on the Marina Bay promenade, Marina Bay Sands on the skyline.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-video-04',
    ...video('universal-studios-globe-group'),
    width: 1280,
    height: 720,
    alt: 'Video of a large RAGA International family group posing by the misty Universal Studios globe',
    caption: 'One big group photo by the misty Universal globe.',
    location: 'Universal Studios Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-01',
    ...photo('singapore-cavenagh-bridge-group'),
    width: 1920,
    height: 1440,
    alt: 'Travel group celebrating on the historic Anderson Bridge in Singapore',
    caption: 'A full group celebration on Anderson Bridge, right by the Singapore River.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-02',
    ...photo('singapore-universal-studios-family'),
    width: 1280,
    height: 960,
    alt: 'Family posing together at the Universal Studios Singapore entrance globe',
    caption: 'Three generations together at the Universal Studios Singapore entrance.',
    location: 'Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-03',
    ...photo('singapore-gardens-by-the-bay'),
    width: 1280,
    height: 960,
    alt: 'Group photo inside the Cloud Forest at Gardens by the Bay, Singapore',
    caption: 'Winding through the orchids and ferns inside the Cloud Forest dome.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-04',
    ...photo('singapore-cruise-deck-group'),
    width: 1280,
    height: 960,
    alt: 'Large group photo on the deck of a cruise ship departing Singapore',
    caption: 'The whole group on deck as the cruise pulls out to sea.',
    location: 'Singapore cruise',
    place: 'Cruise',
  },
  {
    id: 'gallery-05',
    ...photo('singapore-merlion-park'),
    width: 1440,
    height: 1920,
    alt: 'Traveller sharing a playful moment with the Merlion statue at Merlion Park',
    caption: 'A playful moment with the Merlion, right on the Marina Bay waterfront.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-06',
    ...photo('singapore-universal-studios-globe'),
    width: 1280,
    height: 720,
    alt: 'Travel group cheering under the rotating globe at Universal Studios Singapore',
    caption: 'Big smiles under the globe after a full day at Universal Studios.',
    location: 'Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-07',
    ...photo('singapore-waterfront-wave'),
    width: 720,
    height: 1280,
    alt: 'Traveller waving at the camera on a Singapore waterfront observation deck',
    caption: 'A warm hello from the waterfront deck, cable cars crossing behind.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
];
