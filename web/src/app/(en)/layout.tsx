import RootShell from "@/components/RootShell";
import { en } from "@/content/en";
import { pageMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";
export const metadata = pageMetadata(en);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell t={en}>{children}</RootShell>;
}
