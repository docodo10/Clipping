import type { Metadata, Viewport } from "next";
import type { Dict } from "@/content/types";
import { SITE_NAME, SITE_URL, localePath } from "./site";

export const viewport: Viewport = { themeColor: "#08090a", colorScheme: "dark" };

export function pageMetadata(t: Dict, path: "" | "/terms" | "/privacy" = "", title?: string): Metadata {
  const url = localePath(t.lang, path);
  return {
    metadataBase: new URL(SITE_URL),
    title: title ? `${title} · ${SITE_NAME}` : t.meta.title,
    description: t.meta.description,
    applicationName: SITE_NAME,
    icons: { icon: "/icon.png", apple: "/apple-icon.png" },
    alternates: {
      canonical: url,
      languages: { en: localePath("en", path), fr: localePath("fr", path), "x-default": localePath("en", path) },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: title ? `${title} · ${SITE_NAME}` : t.meta.ogTitle,
      description: t.meta.description,
      url,
      locale: t.lang === "fr" ? "fr_FR" : "en_US",
      alternateLocale: t.lang === "fr" ? "en_US" : "fr_FR",
    },
    twitter: { card: "summary_large_image", title: t.meta.ogTitle, description: t.meta.description },
    robots: path ? { index: false, follow: true } : undefined,
  };
}
