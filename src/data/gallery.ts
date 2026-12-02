import cavenaghBridge from '@/assets/images/gallery/singapore-cavenagh-bridge-group.jpg';
import cruiseDeck from '@/assets/images/gallery/singapore-cruise-deck-group.jpg';
import marinaBayWaterfront from '@/assets/images/gallery/singapore-marina-bay-waterfront-group.jpg';
import gardensByTheBay from '@/assets/images/gallery/singapore-gardens-by-the-bay.jpg';
import merlionPark from '@/assets/images/gallery/singapore-merlion-park.jpg';
import universalStudiosFamily from '@/assets/images/gallery/singapore-universal-studios-family.jpg';
import universalStudiosGlobe from '@/assets/images/gallery/singapore-universal-studios-globe.jpg';
import waterfrontWave from '@/assets/images/gallery/singapore-waterfront-wave.jpg';
import { mediaUrl } from '@/utils/media';

const video = (name: string) => ({ src: mediaUrl(`videos/${name}.jpg`), video: mediaUrl(`videos/${name}.mp4`) });

export type GalleryPhoto = {
  id: string;
  /** Photo, or the poster frame when `video` is set. */
  src: string;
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
    src: marinaBayWaterfront,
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
    src: cavenaghBridge,
    width: 1920,
    height: 1440,
    alt: 'Travel group celebrating on the historic Anderson Bridge in Singapore',
    caption: 'A full group celebration on Anderson Bridge, right by the Singapore River.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-02',
    src: universalStudiosFamily,
    width: 1280,
    height: 960,
    alt: 'Family posing together at the Universal Studios Singapore entrance globe',
    caption: 'Three generations together at the Universal Studios Singapore entrance.',
    location: 'Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-03',
    src: gardensByTheBay,
    width: 1280,
    height: 960,
    alt: 'Group photo inside the Cloud Forest at Gardens by the Bay, Singapore',
    caption: 'Winding through the orchids and ferns inside the Cloud Forest dome.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-04',
    src: cruiseDeck,
    width: 1280,
    height: 960,
    alt: 'Large group photo on the deck of a cruise ship departing Singapore',
    caption: 'The whole group on deck as the cruise pulls out to sea.',
    location: 'Singapore cruise',
    place: 'Cruise',
  },
  {
    id: 'gallery-05',
    src: merlionPark,
    width: 1440,
    height: 1920,
    alt: 'Traveller sharing a playful moment with the Merlion statue at Merlion Park',
    caption: 'A playful moment with the Merlion, right on the Marina Bay waterfront.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
  {
    id: 'gallery-06',
    src: universalStudiosGlobe,
    width: 1280,
    height: 720,
    alt: 'Travel group cheering under the rotating globe at Universal Studios Singapore',
    caption: 'Big smiles under the globe after a full day at Universal Studios.',
    location: 'Singapore',
    place: 'Universal Studios',
  },
  {
    id: 'gallery-07',
    src: waterfrontWave,
    width: 720,
    height: 1280,
    alt: 'Traveller waving at the camera on a Singapore waterfront observation deck',
    caption: 'A warm hello from the waterfront deck, cable cars crossing behind.',
    location: 'Singapore',
    place: 'Around Singapore',
  },
];
