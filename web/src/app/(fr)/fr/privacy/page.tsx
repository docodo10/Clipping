import LegalPage from "@/components/LegalPage";
import { fr } from "@/content/fr";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(fr, "/privacy", fr.legal.privacy.title);

export default function Page() {
  return <LegalPage t={fr} path="/privacy" title={fr.legal.privacy.title} sections={fr.legal.privacy.sections} />;
}
