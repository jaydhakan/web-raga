import { Seo } from '@/components/common/Seo';
import { GalleryReel } from '@/components/gallery/GalleryReel';
import { ContactCtaSection } from '@/components/sections/ContactCtaSection';
import { pageSeo } from '@/data/seo';

export function GalleryPage() {
  return (
    <>
      <Seo {...pageSeo.gallery} />
      <GalleryReel />
      <ContactCtaSection />
    </>
  );
}
