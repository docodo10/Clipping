/**
 * Jeu d'emojis du bot.
 * Icônes : Streamline Core Solid (licence CC BY 4.0), copiées dans assets/icons.
 *   - 81 viennent du pack « Interface » fourni, triées pour leur texture : masse pleine, détails en creux,
 *     petit élément détaché par un liseré.
 *   - 11 compléments du même jeu gratuit, de même texture, pour ce que le pack ne couvre pas
 *     (coupon, camembert, coche, joueurs, manette, trophée, marteau, actualiser, calendrier, éclair).
 *   Voir assets/icons/sources.json.
 *
 * Un seul style : le picto noir d'origine sur une tuile blanche arrondie.
 * Noir sur transparent, il disparaîtrait sur le fond sombre de Discord ; la tuile le garde lisible partout.
 * Les préfixes ne changent pas le dessin : « tile_ » pour les titres, « ic_ » pour les boutons et le texte.
 */
export type EmojiSpec = { name: string; icon: string };

const tile = (name: string, icon: string): EmojiSpec => ({ name: `tile_${name}`, icon });
const glyph = (name: string, icon: string): EmojiSpec => ({ name: `ic_${name}`, icon });

export const EMOJIS = [
  // Titres : une icône par fonction, puis les états
  tile("codes", "discount-percent-coupon"),
  tile("events", "calendar-star"),
  tile("stats", "pie-chart"),
  tile("reports", "chat-bubble-square-warning"),
  tile("bans", "justice-hammer"),
  tile("setup", "cog"),
  tile("connect", "cloud-add"),
  tile("game", "controller-1"),
  tile("module", "file-code-1"),
  tile("players", "user-multiple-group"),
  tile("staff", "information-desk"),
  tile("records", "trophy"),
  tile("announce", "announcement-megaphone"),
  tile("time", "alarm-clock"),
  tile("flow", "hierarchy-7"),
  tile("live", "flash-1"),
  tile("help", "help-chat-2"),
  tile("info", "information-circle"),
  tile("success", "check-square"),
  tile("warning", "warning-triangle"),
  tile("error", "warning-octagon"),

  // Boutons et lignes de texte
  glyph("check", "check-square"),
  glyph("add", "add-circle"),
  glyph("end", "subtract-circle"),
  glyph("trash", "recycle-bin-2"),
  glyph("edit", "pencil"),
  glyph("write", "chat-bubble-square-write"),
  glyph("copy", "copy-paste"),
  glyph("info", "information-circle"),
  glyph("help", "help-question-1"),
  glyph("question", "chat-bubble-square-question"),
  glyph("warning", "warning-triangle"),
  glyph("error", "warning-octagon"),
  glyph("danger", "dangerous-zone-sign"),
  glyph("alarm", "alarm-clock"),
  glyph("calendar", "calendar-star"),
  glyph("calendar_add", "calendar-add"),
  glyph("calendar_edit", "calendar-edit"),
  glyph("coupon", "discount-percent-coupon"),
  glyph("pie", "pie-chart"),
  glyph("bell", "ringing-bell-notification"),
  glyph("bell_add", "add-bell-notification"),
  glyph("bell_off", "disable-bell-notification"),
  glyph("megaphone", "announcement-megaphone"),
  glyph("report", "chat-bubble-square-warning"),
  glyph("user", "user-circle-single"),
  glyph("users", "user-multiple-group"),
  glyph("user_add", "user-add-plus"),
  glyph("user_remove", "user-remove-subtract"),
  glyph("staff", "information-desk"),
  glyph("hammer", "justice-hammer"),
  glyph("trophy", "trophy"),
  glyph("game", "controller-1"),
  glyph("cloud", "cloud-add"),
  glyph("cloud_warn", "cloud-warning"),
  glyph("refresh", "cloud-refresh"),
  glyph("live", "flash-1"),
  glyph("database", "database-setting"),
  glyph("db_remove", "database-remove"),
  glyph("archive", "archive-box"),
  glyph("module", "file-code-1"),
  glyph("upload", "upload-file"),
  glyph("download", "download-file"),
  glyph("flow", "hierarchy-7"),
  glyph("cog", "cog"),
  glyph("slider", "vertical-slider-square"),
  glyph("wrench", "wrench"),
  glyph("login", "login-1"),
  glyph("logout", "logout-1"),
  glyph("home", "home-3"),
  glyph("book", "manual-book"),
  glyph("spark", "ai-settings-spark"),
] as const satisfies readonly EmojiSpec[];

export type EmojiName = (typeof EMOJIS)[number]["name"];
