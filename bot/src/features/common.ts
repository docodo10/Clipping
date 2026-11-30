import { t } from "../i18n";
import { unseal } from "../lib/crypto";
import { OpenCloudError, openCloud } from "../roblox/openCloud";
import { guild, save } from "../store";
import type { GuildConfig } from "../types";

/** Erreur à montrer telle quelle à la personne qui a agi. */
export class UserError extends Error {
  constructor(
    message: string,
    readonly hint?: string,
  ) {
    super(message);
  }
}

/** Le jeu n'est pas encore connecté : on renvoie vers /setup. */
export class NotConnected extends Error {}

/** Fuseau proposé à la première commande, d'après la langue de Discord de la personne. Modifiable dans /setup. */
const TZ_BY_LOCALE: Record<string, string> = {
  fr: "Europe/Paris",
  "en-GB": "Europe/London",
  "en-US": "America/New_York",
  de: "Europe/Berlin",
  "es-ES": "Europe/Madrid",
  "es-419": "America/Mexico_City",
  "pt-BR": "America/Sao_Paulo",
  pl: "Europe/Warsaw",
  tr: "Europe/Istanbul",
  ru: "Europe/Moscow",
  ja: "Asia/Tokyo",
  ko: "Asia/Tokyo",
  id: "Asia/Bangkok",
  th: "Asia/Bangkok",
  vi: "Asia/Bangkok",
  hi: "Asia/Kolkata",
};

/** Première commande sur un serveur : on note la date et on propose un fuseau. */
export function initGuild(guildId: string, from: { locale: string }) {
  const g = guild(guildId);
  if (g.config.firstSeenAt) return g;
  g.config.firstSeenAt = Date.now();
  if (g.config.timezone === "UTC") g.config.timezone = TZ_BY_LOCALE[from.locale] ?? TZ_BY_LOCALE[from.locale.split("-")[0]] ?? "UTC";
  save(guildId);
  return g;
}

export const isConnected = (cfg: GuildConfig) => Boolean(cfg.universeId && cfg.apiKey);

/** Client Open Cloud du serveur, clé déchiffrée à la volée. */
export function cloudFor(cfg: GuildConfig) {
  if (!cfg.universeId || !cfg.apiKey) throw new NotConnected();
  return openCloud(cfg.universeId, unseal(cfg.apiKey));
}

/** Erreur Open Cloud → message clair : clé refusée, permission manquante, expérience introuvable. */
export function explainCloudError(err: unknown, universeId?: string): Error {
  if (!(err instanceof OpenCloudError)) return err instanceof Error ? err : new Error(String(err));
  if (err.status === 401) return new UserError(t.errKeyInvalid, t.errKeyInvalidHint);
  if (err.status === 403) return new UserError(t.errKeyScope, t.errKeyScopeHint);
  if ((err.status === 404 || err.status === 400) && universeId) return new UserError(t.errUniverse(universeId), t.errUniverseHint);
  return err;
}

export const now = () => Date.now();
export const unix = (ms: number) => Math.floor(ms / 1000);
