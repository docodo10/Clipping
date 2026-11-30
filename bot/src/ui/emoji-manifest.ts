import { color } from "./theme";

/**
 * Jeu d'emojis du bot.
 * Icônes : Streamline Core Solid (licence CC BY 4.0), copiées dans assets/icons.
 *   - 81 viennent du pack « Interface » fourni, triées pour leur texture : masse pleine, détails en creux,
 *     petit élément détaché par un liseré.
 *   - 11 compléments du même jeu gratuit, de même texture, pour ce que le pack ne couvre pas
 *     (coupon, camembert, coche, joueurs, manette, trophée, marteau, actualiser, calendrier, éclair).
 *   Voir assets/icons/sources.json.
 *
 * Styles :
 *   - tile  : tuile arrondie colorée, glyphe découpé en creux. Identité des fonctions, dans les titres.
 *   - glyph : glyphe plein coloré, lisible en thème sombre et clair. Dans le texte et sur les boutons gris.
 *   - white : glyphe blanc, seulement sur les boutons verts ou rouges.
 */
export type EmojiStyle = "tile" | "glyph" | "white";
export type EmojiSpec = { name: string; icon: string; style: EmojiStyle; fg: string; bg?: string };

const tile = (name: string, icon: string, bg: string): EmojiSpec => ({ name: `tile_${name}`, icon, style: "tile", bg, fg: "transparent" });
const glyph = (name: string, icon: string, fg: string): EmojiSpec => ({ name: `ic_${name}`, icon, style: "glyph", fg });
const white = (name: string, icon: string): EmojiSpec => ({ name: `w_${name}`, icon, style: "white", fg: color.white });

export const EMOJIS = [
  // Tuiles : une par fonction, puis les états
  tile("codes", "discount-percent-coupon", color.yellow),
  tile("events", "calendar-star", color.blue),
  tile("stats", "pie-chart", color.green),
  tile("reports", "chat-bubble-square-warning", color.orange),
  tile("bans", "justice-hammer", color.red),
  tile("setup", "cog", color.slate),
  tile("connect", "cloud-add", color.violet),
  tile("game", "controller-1", color.violet),
  tile("module", "file-code-1", color.violet),
  tile("players", "user-multiple-group", color.teal),
  tile("staff", "information-desk", color.teal),
  tile("records", "trophy", color.amber),
  tile("announce", "announcement-megaphone", color.pink),
  tile("time", "alarm-clock", color.blue),
  tile("flow", "hierarchy-7", color.violet),
  tile("live", "flash-1", color.green),
  tile("help", "help-chat-2", color.slate),
  tile("info", "information-circle", color.blue),
  tile("success", "check-square", color.green),
  tile("warning", "warning-triangle", color.yellow),
  tile("error", "warning-octagon", color.red),

  // Glyphes colorés
  glyph("check", "check-square", color.green),
  glyph("add", "add-circle", color.green),
  glyph("end", "subtract-circle", color.red),
  glyph("trash", "recycle-bin-2", color.red),
  glyph("edit", "pencil", color.gray),
  glyph("write", "chat-bubble-square-write", color.gray),
  glyph("copy", "copy-paste", color.gray),
  glyph("info", "information-circle", color.blue),
  glyph("help", "help-question-1", color.gray),
  glyph("question", "chat-bubble-square-question", color.blue),
  glyph("warning", "warning-triangle", color.amberText),
  glyph("error", "warning-octagon", color.red),
  glyph("danger", "dangerous-zone-sign", color.red),
  glyph("alarm", "alarm-clock", color.blue),
  glyph("calendar", "calendar-star", color.blue),
  glyph("calendar_add", "calendar-add", color.blue),
  glyph("calendar_edit", "calendar-edit", color.gray),
  glyph("coupon", "discount-percent-coupon", color.amberText),
  glyph("pie", "pie-chart", color.green),
  glyph("bell", "ringing-bell-notification", color.teal),
  glyph("bell_add", "add-bell-notification", color.teal),
  glyph("bell_off", "disable-bell-notification", color.gray),
  glyph("megaphone", "announcement-megaphone", color.pink),
  glyph("report", "chat-bubble-square-warning", color.orange),
  glyph("user", "user-circle-single", color.gray),
  glyph("users", "user-multiple-group", color.gray),
  glyph("user_add", "user-add-plus", color.green),
  glyph("user_remove", "user-remove-subtract", color.red),
  glyph("staff", "information-desk", color.teal),
  glyph("hammer", "justice-hammer", color.red),
  glyph("trophy", "trophy", color.amberText),
  glyph("game", "controller-1", color.violet),
  glyph("cloud", "cloud-add", color.violet),
  glyph("cloud_warn", "cloud-warning", color.amberText),
  glyph("refresh", "cloud-refresh", color.gray),
  glyph("live", "flash-1", color.amberText),
  glyph("database", "database-setting", color.gray),
  glyph("db_remove", "database-remove", color.red),
  glyph("archive", "archive-box", color.gray),
  glyph("module", "file-code-1", color.violet),
  glyph("upload", "upload-file", color.blue),
  glyph("download", "download-file", color.gray),
  glyph("flow", "hierarchy-7", color.violet),
  glyph("cog", "cog", color.gray),
  glyph("slider", "vertical-slider-square", color.gray),
  glyph("wrench", "wrench", color.gray),
  glyph("login", "login-1", color.green),
  glyph("logout", "logout-1", color.red),
  glyph("home", "home-3", color.gray),
  glyph("book", "manual-book", color.gray),
  glyph("spark", "ai-settings-spark", color.violet),

  // Glyphes blancs pour les boutons colorés
  white("check", "check-square"),
  white("hammer", "justice-hammer"),
  white("end", "subtract-circle"),
  white("trash", "recycle-bin-2"),
  white("live", "flash-1"),
] as const satisfies readonly EmojiSpec[];

export type EmojiName = (typeof EMOJIS)[number]["name"];
