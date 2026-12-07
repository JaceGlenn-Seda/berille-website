import HomeHero from "@/components/home/HomeHero";
import AudiencePanel from "@/components/home/AudiencePanel";
import HowItWorks from "@/components/home/HowItWorks";
import SplitSections from "@/components/home/SplitSections";
import FeaturedBooks from "@/components/home/FeaturedBooks";
import CalcTeaser from "@/components/home/CalcTeaser";
import ServicesAbout from "@/components/home/ServicesAbout";
import Testimonials from "@/components/home/Testimonials";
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
      <Testimonials />
      <HomeFaq />
      <ContactBand />
    </div>
  );
}
