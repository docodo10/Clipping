import PricingPage from "@/components/PricingPage";
import { fr } from "@/content/fr";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(fr, "/pricing", fr.nav.pricing);

export default function Page() {
  return <PricingPage t={fr} />;
}
