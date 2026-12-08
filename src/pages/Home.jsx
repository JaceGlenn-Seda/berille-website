import HomeHero from "@/components/home/HomeHero";
import AudiencePanel from "@/components/home/AudiencePanel";
import HowItWorks from "@/components/home/HowItWorks";
import SplitSections from "@/components/home/SplitSections";
import FeaturedBooks from "@/components/home/FeaturedBooks";
import CalcTeaser from "@/components/home/CalcTeaser";
import ServicesAbout from "@/components/home/ServicesAbout";
import HomeFaq from "@/components/home/HomeFaq";
import ContactBand from "@/components/home/ContactBand";

export default function Home() {
  return (
    <div>
      <HomeHero />
      <AudiencePanel />
      <HowItWorks />
      <SplitSections />
      <FeaturedBooks />
      <CalcTeaser />
      <ServicesAbout />
      {/* Testimonials return once Berille sends real quotes from authors and customers. */}
      <HomeFaq />
      <ContactBand />
    </div>
  );
}
