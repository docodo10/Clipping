/**
 * Stockage simple : un fichier JSON par serveur Discord dans data/guilds.
 * Suffisant pour démarrer et tester ; à remplacer par une base de données avant d'ouvrir le bot à de nombreux serveurs.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./env";
import type { AuditEntry, Ban, ConfigValue, ErrorGroup, GameEvent, GuildConfig, PromoCode, Report } from "./types";

export type StatsState = {
  /** Joueurs connectés au dernier relevé (API publique de Roblox) */
  online?: number;
  /** Pic de joueurs par heure (début d'heure en ms), 25 dernières heures */
  hourly: Record<string, number>;
  /** Pic du jour, jour compté dans le fuseau du serveur */
  peakToday: { day: string; value: number };
  /** Record depuis que le bot suit le jeu */
  record: number;
  recordAt?: number;
  /** Version du lieu envoyée par le module, ex. « v214 » */
  version?: string;
  placeVersion?: number;
  /** Dernière mise à jour publiée du jeu */
  gameUpdatedAt?: number;
  updatedAt?: number;
  /** Dernière modification du panneau, et son contenu, pour ne pas le modifier pour rien */
  postedAt?: number;
  lastSig?: string;
};

export type GuildData = {
  config: GuildConfig;
  codes: Record<string, PromoCode>;
  events: Record<string, GameEvent>;
  reports: Record<string, Report>;
  bans: Record<string, Ban & { message?: { channelId: string; messageId: string }; active: boolean }>;
  stats: StatsState;
  nextReportId: number;
  /** Configuration en direct lue par le jeu */
  liveConfig: Record<string, ConfigValue>;
  /** Erreurs du jeu, par identifiant de groupe */
  errors: Record<string, ErrorGroup>;
  /** Journal des actions sensibles, les 200 dernières */
  audit: AuditEntry[];
};

/** DATA_DIR : dossier des données (volume persistant en production). Par défaut bot/data. */
const DIR = join(process.env.DATA_DIR || join(ROOT, "data"), "guilds");
const guilds = new Map<string, GuildData>();
const timers = new Map<string, NodeJS.Timeout>();

const blank = (): GuildData => ({
  config: { timezone: "UTC", channels: {} },
  codes: {},
  events: {},
  reports: {},
  bans: {},
  stats: { hourly: {}, peakToday: { day: "", value: 0 }, record: 0 },
  nextReportId: 1,
  liveConfig: {},
  errors: {},
  audit: [],
});

export function loadStore() {
  mkdirSync(DIR, { recursive: true });
  for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
    const data = JSON.parse(readFileSync(join(DIR, file), "utf8")) as GuildData;
    guilds.set(file.replace(/\.json$/, ""), { ...blank(), ...data });
  }
  return guilds.size;
}

export function guild(id: string) {
  let g = guilds.get(id);
  if (!g) {
    g = blank();
    guilds.set(id, g);
  }
  return g;
}

export const allGuilds = () => [...guilds.entries()];

/** Serveur déjà connu, sans en créer un (pour les appels venus de l'extérieur). */
export const findGuild = (id: string) => guilds.get(id);

function write(id: string) {
  const file = join(DIR, `${id}.json`);
  writeFileSync(`${file}.tmp`, JSON.stringify(guilds.get(id), null, 1));
  renameSync(`${file}.tmp`, file);
}

/** Écriture groupée (une fois par seconde au plus) et atomique (fichier temporaire puis renommage). */
export function save(id: string) {
  if (timers.has(id)) return;
  timers.set(
    id,
    setTimeout(() => {
      timers.delete(id);
      write(id);
    }, 1000),
  );
}

/** À l'arrêt : écrit tout de suite ce qui attendait. */
export function flushStore() {
  for (const [id, timer] of timers) {
    clearTimeout(timer);
    write(id);
  }
  timers.clear();
}

/** Brouillons en mémoire (confirmation d'un événement, d'un ban), oubliés après 15 minutes. */
const drafts = new Map<string, { value: unknown; until: number }>();
export function putDraft<T>(id: string, value: T) {
  drafts.set(id, { value, until: Date.now() + 15 * 60_000 });
}
export function getDraft<T>(id: string): T | undefined {
  const d = drafts.get(id);
  if (!d || d.until < Date.now()) {
    drafts.delete(id);
    return undefined;
  }
  return d.value as T;
}
export const dropDraft = (id: string) => drafts.delete(id);

export const hasStore = () => existsSync(DIR);
