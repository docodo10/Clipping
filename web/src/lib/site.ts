/** Nom provisoire : tout le site lit le nom ici. */
export const SITE_NAME = "Brickops";

export const INVITE_URL = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "#add-to-discord";
export const CONTACT_URL = process.env.NEXT_PUBLIC_CONTACT_URL || "mailto:hello@example.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export type Lang = "en" | "fr";
export type PagePath = "" | "/pricing" | "/terms" | "/privacy";

/** Chemin équivalent dans l'autre langue. */
export function localePath(lang: Lang, path: PagePath = "") {
  return lang === "en" ? path || "/" : `/fr${path}`;
}
