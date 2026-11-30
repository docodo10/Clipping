/** Nom provisoire : tout le site lit le nom ici. */
export const SITE_NAME = "Brickops";

/** Lien d'invitation du bot (application 1577030864968089620, permissions décrites dans bot/README.md). */
export const INVITE_URL =
  process.env.NEXT_PUBLIC_DISCORD_INVITE_URL ||
  "https://discord.com/oauth2/authorize?client_id=1577030864968089620&scope=bot+applications.commands&permissions=309506182160";
/** Lien « Contact us » : vide tant qu'aucune adresse n'est fournie, et les liens de contact sont alors masqués. */
export const CONTACT_URL = process.env.NEXT_PUBLIC_CONTACT_URL || "";
/** Adresse publique du site, sous-dossier compris (ex. https://docodo10.github.io/Clipping/brickops). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Sous-dossier où le site est servi (GitHub Pages : /Clipping/brickops), vide à la racine d'un domaine. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

export type Lang = "en" | "fr";
export type PagePath = "" | "/pricing" | "/terms" | "/privacy";

/** Chemin d'une page, sans le sous-dossier (pour les URL complètes : SITE_URL + pagePath). */
export function pagePath(lang: Lang, path: PagePath = "") {
  return lang === "en" ? `${path}/` : `/fr${path}/`;
}

/** Lien vers une page, sous-dossier compris. */
export function localePath(lang: Lang, path: PagePath = "") {
  return `${BASE_PATH}${pagePath(lang, path)}`;
}

/** Fichier de public/, sous-dossier compris. */
export function asset(path: string) {
  return `${BASE_PATH}${path}`;
}
