import { ogSize, renderOg } from "@/components/OgImage";
import { fr } from "@/content/fr";

export const alt = fr.meta.ogTitle;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return renderOg(fr);
}
