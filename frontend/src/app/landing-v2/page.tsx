import { AboutSection } from "@/components/landing-v2/AboutSection";
import { ContactSection } from "@/components/landing-v2/ContactSection";
import { EcosystemSection } from "@/components/landing-v2/EcosystemSection";
import { FaqSection } from "@/components/landing-v2/FaqSection";
import { Footer } from "@/components/landing-v2/Footer";
import { HeroSection } from "@/components/landing-v2/HeroSection";
import { HowItWorksSection } from "@/components/landing-v2/HowItWorksSection";
import { MarqueeBanner } from "@/components/landing-v2/MarqueeBanner";
import { WhyNusantaraSection } from "@/components/landing-v2/WhyNusantaraSection";

export default function LandingV2Page() {
  return (
    <main className="min-h-screen w-full bg-white text-black">
      <HeroSection />
      <MarqueeBanner />
      <AboutSection />
      <EcosystemSection />
      <HowItWorksSection />
      <FaqSection />
      <WhyNusantaraSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
