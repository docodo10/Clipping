import type { Dict } from "@/content/types";
import Closing from "./Closing";
import Faq from "./Faq";
import FeatureSection from "./FeatureSection";
import Footer from "./Footer";
import Header from "./Header";
import Hero from "./Hero";
import HowItWorks from "./HowItWorks";
import Pricing from "./Pricing";
import SocialProof from "./SocialProof";
import Statement from "./Statement";

export default function HomePage({ t }: { t: Dict }) {
  return (
    <>
      <Header t={t} />
      <main id="content" className="overflow-x-clip pt-16 md:pt-[72px]">
        <Hero t={t} />
        <SocialProof lang={t.lang} />
        <Statement t={t} />
        {t.features.map((f, i) => (
          <FeatureSection key={f.id} t={t} feature={f} first={i === 0} />
        ))}
        <HowItWorks t={t} />
        <Pricing t={t} />
        <Faq t={t} />
        <Closing t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
