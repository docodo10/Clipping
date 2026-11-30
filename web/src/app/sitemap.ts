import type { MetadataRoute } from "next";
import { SITE_URL, pagePath } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return (["", "/pricing"] as const).flatMap((path) =>
    (["en", "fr"] as const).map((lang) => ({
      url: `${SITE_URL}${pagePath(lang, path)}`,
      alternates: { languages: { en: `${SITE_URL}${pagePath("en", path)}`, fr: `${SITE_URL}${pagePath("fr", path)}` } },
    })),
  );
}
