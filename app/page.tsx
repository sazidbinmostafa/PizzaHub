"use server"
import BenefitsSection from "@/components/Home/sections/BenefitsSection";
import CategoriesSection from "@/components/Home/sections/CategoriesSection";
import CTASection from "@/components/Home/sections/CTASection";
import FeaturedMenu from "@/components/Home/sections/FeaturedMenu";
import HeroSection from "@/components/Home/sections/HeroSection";
import HowItWorks from "@/components/Home/sections/HowItWorks";

 async function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedMenu/>
      <CategoriesSection />
      <BenefitsSection />
      <HowItWorks />
      <CTASection />
    </>
  );
}

export default Home;