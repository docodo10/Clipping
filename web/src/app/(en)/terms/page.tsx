import LegalPage from "@/components/LegalPage";
import { en } from "@/content/en";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(en, "/terms", en.legal.terms.title);

export default function Page() {
  return <LegalPage t={en} path="/terms" title={en.legal.terms.title} sections={en.legal.terms.sections} />;
}
