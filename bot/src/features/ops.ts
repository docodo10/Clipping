/**
 * Opérations en direct : serveurs en ligne, annonce en jeu, expulsion, redémarrage des serveurs, fiche d'un joueur.
 * Les ordres partent par MessagingService (sujet « liveops.control ») : le module en jeu les applique tout de suite.
 */
import { t } from "../i18n";
import { GAME, lookupPlayer, playerProfile } from "../roblox/openCloud";
import { guild } from "../store";
import { UserError, cloudFor, explainCloudError } from "./common";

export type LiveServer = { jobId: string; placeVersion: number; players: number; maxPlayers: number; startedAt: number; seenAt: number };

/** Serveurs en ligne par serveur Discord, d'après les battements envoyés par le module chaque minute. En mémoire : ça se reconstruit seul. */
const servers = new Map<string, Map<string, LiveServer>>();
const STALE_MS = 150_000;
const MAX_SERVERS = 2000;

const int = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : 0);

/** Battement d'un serveur de jeu. `closing` : le serveur s'arrête. false si le corps est illisible. */
export function heartbeat(guildId: string, body: unknown): boolean {
  const b = body as { jobId?: unknown; placeVersion?: unknown; players?: unknown; maxPlayers?: unknown; uptime?: unknown; closing?: unknown };
  if (typeof b?.jobId !== "string" || !/^[A-Za-z0-9-]{1,64}$/.test(b.jobId)) return false;
  let list = servers.get(guildId);
  if (!list) servers.set(guildId, (list = new Map()));
  if (b.closing === true) {
    list.delete(b.jobId);
    return true;
  }
  if (!list.has(b.jobId) && list.size >= MAX_SERVERS) return true;
  const now = Date.now();
  list.set(b.jobId, {
    jobId: b.jobId,
    placeVersion: int(b.placeVersion, 1e9),
    players: int(b.players, 1000),
    maxPlayers: int(b.maxPlayers, 1000),
    startedAt: list.get(b.jobId)?.startedAt ?? now - int(b.uptime, 1e8) * 1000,
    seenAt: now,
  });
  return true;
}

/** Serveurs vus récemment, les plus remplis d'abord. */
export function liveServers(guildId: string, now = Date.now()): LiveServer[] {
  const list = servers.get(guildId);
  if (!list) return [];
  for (const [id, s] of list) if (now - s.seenAt > STALE_MS) list.delete(id);
  return [...list.values()].sort((a, b) => b.players - a.players || a.startedAt - b.startedAt);
}

export function serverSummary(guildId: string) {
  const list = liveServers(guildId);
  const latest = list.reduce((v, s) => Math.max(v, s.placeVersion), 0);
  return {
    list,
    players: list.reduce((n, s) => n + s.players, 0),
    latest,
    outdated: list.filter((s) => s.placeVersion < latest).length,
  };
}

const publish = async (guildId: string, message: Record<string, unknown>) => {
  const cfg = guild(guildId).config;
  try {
    await cloudFor(cfg).publish(GAME.controlTopic, message);
  } catch (err) {
    throw explainCloudError(err, cfg.universeId);
  }
};

/** Message affiché à tous les joueurs, dans tous les serveurs. Le jeu le fait filtrer par Roblox avant de l'afficher. */
export async function announce(guildId: string, input: string) {
  const text = input.replace(/\s+/g, " ").trim();
  if (text.length < 2 || text.length > 200) throw new UserError(t.announceBadLength);
  await publish(guildId, { t: "announce", text });
  return text;
}

/** Expulse un joueur du serveur où il se trouve. Il peut revenir : pour l'en empêcher, c'est /ban. */
export async function kick(guildId: string, input: { player: string; reason?: string | null }) {
  cloudFor(guild(guildId).config);
  const player = await lookupPlayer(input.player);
  if (!player) throw new UserError(t.banUnknownPlayer(input.player.trim().slice(0, 40)));
  const reason = (input.reason ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  await publish(guildId, { t: "kick", userId: player.id, reason });
  return { ...player, reason };
}

export type RestartScope = "old" | "all";

/**
 * Redémarrage en douceur : les joueurs sont envoyés dans des serveurs neufs, qui tournent sur la dernière version publiée.
 * « old » : seulement les serveurs en retard d'une version.
 */
export async function restartServers(guildId: string, scope: RestartScope) {
  const { latest } = serverSummary(guildId);
  await publish(guildId, { t: "restart", scope, version: latest });
}

/** Fiche d'un joueur : compte Roblox, ban en cours ici, signalements reçus. */
export async function profile(guildId: string, input: string) {
  const found = await lookupPlayer(input);
  if (!found) throw new UserError(t.banUnknownPlayer(input.trim().slice(0, 40)));
  const g = guild(guildId);
  const ban = g.bans[String(found.id)];
  const reports = Object.values(g.reports).filter((r) => r.reportedId === found.id);
  return {
    ...(await playerProfile(found)),
    ban: ban?.active ? ban : undefined,
    reports: reports.length,
    lastReport: reports.sort((a, b) => b.createdAt - a.createdAt)[0],
  };
}
