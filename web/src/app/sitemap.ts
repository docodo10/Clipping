import type { MetadataRoute } from "next";
import { SITE_URL, localePath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return (["", "/pricing"] as const).flatMap((path) =>
    (["en", "fr"] as const).map((lang) => ({
      url: `${SITE_URL}${localePath(lang, path)}`,
      alternates: { languages: { en: `${SITE_URL}${localePath("en", path)}`, fr: `${SITE_URL}${localePath("fr", path)}` } },
    })),
  );
}
