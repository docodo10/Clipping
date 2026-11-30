import RootShell from "@/components/RootShell";
import { fr } from "@/content/fr";
import { pageMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";
export const metadata = pageMetadata(fr);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell t={fr}>{children}</RootShell>;
}
