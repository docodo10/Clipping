import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/fr"].map((p) => ({
    url: `${SITE_URL}${p || "/"}`,
    alternates: { languages: { en: `${SITE_URL}/`, fr: `${SITE_URL}/fr` } },
  }));
}
