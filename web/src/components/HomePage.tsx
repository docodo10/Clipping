import type { Dict } from "@/content/types";
import { INVITE_URL } from "@/lib/site";
import AnnouncementBar from "./AnnouncementBar";
import Closing from "./Closing";
import Effects from "./Effects";
import Faq from "./Faq";
import FeatureSection from "./FeatureSection";
import Footer from "./Footer";
import Header from "./Header";
import Hero from "./Hero";
import HowItWorks from "./HowItWorks";
import Pricing from "./Pricing";
import SocialProof from "./SocialProof";
import Strip from "./Strip";

export default function HomePage({ t }: { t: Dict }) {
  return (
    <>
      <AnnouncementBar text={t.announce} cta={t.cta.primary} href={INVITE_URL} closeLabel={t.nav.closeAnnouncement} />
      <Header t={t} />
      <main id="content" className="relative isolate -mt-16 overflow-x-clip pt-16 md:-mt-[72px] md:pt-[72px]">
        <div aria-hidden="true" className="page-glow" />
        <Hero t={t} />
        <SocialProof lang={t.lang} />
        <Strip t={t} />
        <div id="features" className="scroll-mt-24 pt-8 md:pt-12">
          {t.features.map((f, i) => (
            <FeatureSection key={f.id} t={t} feature={f} index={i} />
          ))}
        </div>
        <HowItWorks t={t} />
        <Pricing t={t} />
        <Faq t={t} />
        <Closing t={t} />
      </main>
      <Footer t={t} />
      <Effects />
    </>
  );
}
