import PricingPage from "@/components/PricingPage";
import { en } from "@/content/en";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(en, "/pricing", en.nav.pricing);

export default function Page() {
  return <PricingPage t={en} />;
}
