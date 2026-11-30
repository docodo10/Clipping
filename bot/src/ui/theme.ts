/**
 * Palette du bot. Mêmes familles de couleurs que le site : jaune pour les codes, bleu pour les événements,
 * vert pour les stats, orange pour les signalements, rouge pour les bans.
 */
export const color = {
  yellow: "#f5c518",
  blue: "#2f7cf6",
  green: "#23a55a",
  orange: "#ff7a1a",
  red: "#f23f43",
  violet: "#8b5cf6",
  teal: "#14b8c8",
  amber: "#ffa726",
  /** Gris assez clair pour que la découpe reste visible sur le fond sombre de Discord. */
  slate: "#7d8596",
  gray: "#8b919d",
  cyan: "#1fb5e8",
  pink: "#ec4899",
  /** Ambre plus soutenu pour un glyphe seul : reste lisible sur fond clair. */
  amberText: "#f0a020",
  white: "#ffffff",
  ink: "#0f1115",
} as const;

/** Couleur d'accent des conteneurs (barre à gauche), par fonction. */
export const accent = {
  codes: 0xf5c518,
  events: 0x2f7cf6,
  stats: 0x23a55a,
  reports: 0xff7a1a,
  bans: 0xf23f43,
  setup: 0x6b7280,
  success: 0x23a55a,
  danger: 0xf23f43,
  neutral: 0x4e5058,
} as const;

export type Feature = "codes" | "events" | "stats" | "reports" | "bans" | "setup";
