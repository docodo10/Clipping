import type { Client } from "discord.js";
import { publicGames, type PublicGame } from "../roblox/openCloud";
import { allGuilds, guild, save } from "../store";
import { emit } from "./hub";
import type { MessageRef, StatsSnapshot } from "../types";
import { deleteRef, editRef, post } from "../discord";
import { statsPanelView } from "../views/moderation";
import { now } from "./common";

const H = 3_600_000;

const dayKey = (ms: number, timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);

/** Un relevé de l'API publique de Roblox : joueurs connectés, pic de l'heure et du jour, record, date de mise à jour. */
export function recordSample(guildId: string, game: PublicGame) {
  const g = guild(guildId);
  const s = g.stats;
  const t = now();
  s.online = game.playing;
  s.updatedAt = t;
  const hour = String(Math.floor(t / H) * H);
  s.hourly[hour] = Math.max(s.hourly[hour] ?? 0, game.playing);
  for (const k of Object.keys(s.hourly)) if (Number(k) < t - 25 * H) delete s.hourly[k];
  const day = dayKey(t, g.config.timezone);
  if (s.peakToday.day !== day) s.peakToday = { day, value: 0 };
  s.peakToday.value = Math.max(s.peakToday.value, game.playing);
  if (game.playing > s.record) {
    s.record = game.playing;
    s.recordAt = t;
  }
  const updated = Date.parse(game.updated);
  if (Number.isFinite(updated)) s.gameUpdatedAt = updated;
  if (game.name) g.config.gameName = game.name;
  save(guildId);
  emit(guildId, "players", { online: game.playing, peakToday: s.peakToday.value, record: s.record });
}

/** Version du lieu signalée par le module au démarrage d'un serveur (la plus récente l'emporte). */
export function recordVersion(guildId: string, placeVersion: number) {
  const s = guild(guildId).stats;
  if (!s.placeVersion || placeVersion > s.placeVersion) {
    s.placeVersion = placeVersion;
    s.version = `v${placeVersion}`;
    save(guildId);
  }
}

export function snapshot(guildId: string): StatsSnapshot | null {
  const s = guild(guildId).stats;
  if (!s.updatedAt) return null;
  const current = Math.floor(now() / H) * H;
  return {
    online: s.online ?? 0,
    peakToday: s.peakToday.value,
    record: s.record,
    recordAt: s.recordAt,
    history: Array.from({ length: 24 }, (_, i) => s.hourly[String(current - (23 - i) * H)] ?? null),
    version: s.version,
    versionAt: s.gameUpdatedAt,
    updatedAt: s.updatedAt,
  };
}

export async function panelView(guildId: string) {
  const g = guild(guildId);
  return statsPanelView(snapshot(guildId), g.config.gameName, g.config.timezone);
}

/** Publie le panneau (et retire l'ancien s'il était ailleurs). */
export async function postPanel(client: Client, guildId: string, channelId: string): Promise<MessageRef | null> {
  const g = guild(guildId);
  const old = g.config.statsMessage;
  const ref = await post(client, channelId, await panelView(guildId));
  if (!ref) return null;
  if (old && old.messageId !== ref.messageId) await deleteRef(client, old);
  g.config.statsMessage = ref;
  g.stats.postedAt = now();
  g.stats.lastSig = signature(guildId);
  save(guildId);
  return ref;
}

const signature = (guildId: string) => {
  const s = snapshot(guildId);
  return s ? JSON.stringify([s.online, s.peakToday, s.record, s.history, s.version, s.versionAt]) : "";
};

/** Relevé immédiat pour un serveur (bouton Actualiser, première connexion). */
export async function pollOne(guildId: string) {
  const id = guild(guildId).config.universeId;
  if (!id) return;
  const game = (await publicGames([id])).get(id);
  if (game) recordSample(guildId, game);
}

/**
 * Toutes les minutes : un relevé par jeu connecté (une requête pour 50 jeux), puis le panneau est modifié
 * si un chiffre a changé, et au moins toutes les 10 minutes pour que « mis à jour il y a » reste juste.
 */
export async function pollStats(client: Client) {
  const connected = allGuilds().filter(([, g]) => g.config.universeId);
  if (!connected.length) return;
  const games = await publicGames([...new Set(connected.map(([, g]) => g.config.universeId!))]);
  for (const [guildId, g] of connected) {
    const game = games.get(g.config.universeId!);
    if (!game) continue;
    recordSample(guildId, game);
    if (!g.config.statsMessage) continue;
    const sig = signature(guildId);
    if (sig === g.stats.lastSig && now() - (g.stats.postedAt ?? 0) < 10 * 60_000) continue;
    if (await editRef(client, g.config.statsMessage, await panelView(guildId))) {
      g.stats.lastSig = sig;
      g.stats.postedAt = now();
    } else {
      g.config.statsMessage = undefined;
    }
    save(guildId);
  }
}
