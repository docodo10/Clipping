import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { APIMessageComponentEmoji } from "discord.js";
import { ROOT } from "../env";
import type { EmojiName } from "./emoji-manifest";

/**
 * Correspondance nom → identifiant des emojis d'application, écrite par `npm run emojis:sync`.
 * Tant qu'elle manque, l'interface s'affiche sans emojis plutôt que de casser.
 */
let ids: Partial<Record<EmojiName, string>> = {};
let previewMode = false;

export function loadEmojiIds(appId: string) {
  const file = join(ROOT, "assets/emoji-ids.json");
  if (!existsSync(file)) return 0;
  const all = JSON.parse(readFileSync(file, "utf8")) as Record<string, Record<string, { id: string }>>;
  ids = Object.fromEntries(Object.entries(all[appId] ?? {}).map(([name, v]) => [name, v.id])) as typeof ids;
  return Object.keys(ids).length;
}

/** Aperçu local : chaque emoji reçoit un faux identifiant, le rendu les remplace par les PNG. */
export function usePreviewEmojis() {
  previewMode = true;
}

function idOf(name: EmojiName) {
  return previewMode ? "0" : ids[name];
}

/** Emoji dans du texte : `<:nom:id>`, ou rien si les emojis ne sont pas encore envoyés. */
export function e(name: EmojiName) {
  const id = idOf(name);
  return id ? `<:${name}:${id}>` : "";
}

/** Emoji pour un bouton ou une option de menu. */
export function emojiRef(name: EmojiName): APIMessageComponentEmoji | undefined {
  const id = idOf(name);
  return id ? { id, name } : undefined;
}
