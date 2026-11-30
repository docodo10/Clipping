import type { Metadata, Viewport } from "next";
import type { Dict } from "@/content/types";
import { type PagePath, SITE_NAME, SITE_URL, asset, pagePath } from "./site";

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export function pageMetadata(t: Dict, path: PagePath = "", title?: string): Metadata {
  const url = `${SITE_URL}${pagePath(t.lang, path)}`;
  const alt = (lang: "en" | "fr") => `${SITE_URL}${pagePath(lang, path)}`;
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title: title ? `${title} · ${SITE_NAME}` : t.meta.title,
    description: t.meta.description,
    applicationName: SITE_NAME,
    icons: { icon: asset("/icon.png"), apple: asset("/apple-icon.png") },
    alternates: {
      canonical: url,
      languages: { en: alt("en"), fr: alt("fr"), "x-default": alt("en") },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: title ? `${title} · ${SITE_NAME}` : t.meta.ogTitle,
      description: t.meta.description,
      url,
      images: [{ url: `${SITE_URL}/og/${t.lang}.png`, width: 1200, height: 630, alt: t.meta.ogTitle }],
      locale: t.lang === "fr" ? "fr_FR" : "en_US",
      alternateLocale: t.lang === "fr" ? "en_US" : "fr_FR",
    },
    twitter: { card: "summary_large_image", title: t.meta.ogTitle, description: t.meta.description, images: [`${SITE_URL}/og/${t.lang}.png`] },
    robots: path === "/terms" || path === "/privacy" ? { index: false, follow: true } : undefined,
  };
}
