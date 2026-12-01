/** Nom provisoire du bot, le même que sur le site (web/src/lib/site.ts). */
export const SITE_NAME = "Brickops";

/** Site public du bot (GitHub Pages), et lien d'invitation avec les permissions dont le bot a besoin. */
export const SITE_URL = "https://docodo10.github.io/Clipping/brickops/";
export const inviteUrl = (appId: string) => `https://discord.com/oauth2/authorize?client_id=${appId}&scope=bot+applications.commands&permissions=309506182160`;
