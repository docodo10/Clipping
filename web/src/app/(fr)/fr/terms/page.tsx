import LegalPage from "@/components/LegalPage";
import { fr } from "@/content/fr";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(fr, "/terms", fr.legal.terms.title);

export default function Page() {
  return <LegalPage t={fr} path="/terms" title={fr.legal.terms.title} sections={fr.legal.terms.sections} />;
}
