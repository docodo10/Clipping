import { ogSize, renderOg } from "@/components/OgImage";
import { en } from "@/content/en";

export const alt = en.meta.ogTitle;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return renderOg(en);
}
