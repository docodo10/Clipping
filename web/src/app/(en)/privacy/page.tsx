import LegalPage from "@/components/LegalPage";
import { en } from "@/content/en";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(en, "/privacy", en.legal.privacy.title);

export default function Page() {
  return <LegalPage t={en} path="/privacy" title={en.legal.privacy.title} sections={en.legal.privacy.sections} />;
}
