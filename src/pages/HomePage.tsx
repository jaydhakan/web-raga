import { Seo } from '@/components/common/Seo';
import { FeaturedTrips } from '@/components/sections/FeaturedTrips';
import { FinalCta } from '@/components/sections/FinalCta';
import { HeroSection } from '@/components/sections/HeroSection';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { ProofBar } from '@/components/sections/ProofBar';
import { RealTripsStrip } from '@/components/sections/RealTripsStrip';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { TrustStory } from '@/components/sections/TrustStory';
import { pageSeo } from '@/data/seo';

// §2.5 narrative: hook → proof → browse → (route map, 011b) → how → trust → reviews → real trips → ask.
export function HomePage() {
  return (
    <>
      <Seo {...pageSeo.home} />
      <HeroSection />
      <ProofBar />
      <FeaturedTrips />
      <HowItWorks />
      <TrustStory />
      <TestimonialsSection />
      <RealTripsStrip />
      <FinalCta />
    </>
  );
}
