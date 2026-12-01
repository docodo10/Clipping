import { ChannelType, ThreadAutoArchiveDuration, type Client, type GuildForumThreadMessageCreateOptions } from "discord.js";
import { t } from "../i18n";
import { newId } from "../lib/crypto";
import { parseDuration } from "../lib/time";
import { lookupPlayer } from "../roblox/openCloud";
import { dropDraft, getDraft, guild, putDraft, save, type GuildData } from "../store";
import { emit } from "./hub";
import type { Ban, Report } from "../types";
import { asSend, editRef, post } from "../discord";
import { banDoneView, reportAgainView, reportView } from "../views/moderation";
import { NotConnected, UserError, cloudFor, explainCloudError, isConnected, now } from "./common";

/** Signalement envoyé par le module en jeu, contrôlé champ par champ. */
export type IncomingReport = {
  reporterId: number;
  reporterName: string;
  reportedId: number;
  reportedName: string;
  reason: string;
  comment?: string;
  placeId?: number;
  jobId?: string;
};

const NAME = /^[A-Za-z0-9_]{3,20}$/;
const ID = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : null);
const TEXT = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/@/g, "@​").trim().slice(0, max) : "");

export function parseIncomingReport(body: unknown): IncomingReport | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const reporterId = ID(b.reporterId);
  const reportedId = ID(b.reportedId);
  const reporterName = typeof b.reporterName === "string" && NAME.test(b.reporterName) ? b.reporterName : null;
  const reportedName = typeof b.reportedName === "string" && NAME.test(b.reportedName) ? b.reportedName : null;
  const reason = TEXT(b.reason, 60);
  if (!reporterId || !reportedId || !reporterName || !reportedName || !reason || reporterId === reportedId) return null;
  const jobId = typeof b.jobId === "string" && /^[0-9a-f-]{8,64}$/i.test(b.jobId) ? b.jobId : undefined;
  return { reporterId, reporterName, reportedId, reportedName, reason, comment: TEXT(b.comment, 500) || undefined, placeId: ID(b.placeId) ?? undefined, jobId };
}

/**
 * Nouveau signalement : un message avec les actions, et un fil pour en discuter.
 * Si la même personne est déjà signalée depuis moins de 30 minutes, on ajoute une ligne dans son fil.
 */
export async function receiveReport(client: Client, guildId: string, input: IncomingReport): Promise<number | null> {
  const g = guild(guildId);
  const channelId = g.config.channels.reports;
  if (!channelId) return null;

  const recent = Object.values(g.reports).find(
    (r) => r.status === "open" && r.reportedId === input.reportedId && r.threadId && now() - r.createdAt < 30 * 60_000,
  );
  if (recent?.threadId) {
    const ok = await post(client, recent.threadId, reportAgainView({ ...input, createdAt: now() }));
    if (ok) {
      emit(guildId, "report.repeat", { id: recent.id, ...input });
      return recent.id;
    }
  }

  const r: Report = {
    id: g.nextReportId++,
    ...input,
    server: input.jobId ? input.jobId.replace(/-/g, "").slice(0, 6) : "—",
    createdAt: now(),
    status: "open",
  };
  g.reports[String(r.id)] = r;
  const threadName = `#${r.id} · ${r.reportedName} · ${r.reason}`.slice(0, 100);
  const channel = await client.channels.fetch(channelId).catch(() => null);
  try {
    if (channel?.type === ChannelType.GuildForum) {
      const thread = await channel.threads.create({ name: threadName, message: asSend(reportView(r)) as GuildForumThreadMessageCreateOptions });
      r.message = { channelId: thread.id, messageId: thread.id };
      r.threadId = thread.id;
    } else if (channel?.type === ChannelType.GuildText) {
      const msg = await channel.send(asSend(reportView(r)));
      r.message = { channelId: channel.id, messageId: msg.id };
      const thread = await msg.startThread({ name: threadName, autoArchiveDuration: ThreadAutoArchiveDuration.OneDay }).catch(() => null);
      r.threadId = thread?.id;
    }
  } catch (err) {
    console.warn(`Signalement #${r.id} non publié :`, (err as Error).message);
  }
  // On garde les 500 derniers signalements.
  const ids = Object.keys(g.reports).map(Number).sort((a, b) => a - b);
  for (const id of ids.slice(0, Math.max(0, ids.length - 500))) delete g.reports[String(id)];
  save(guildId);
  if (!r.message) return null;
  emit(guildId, "report.new", { id: r.id, ...input });
  return r.id;
}

export function getReport(guildId: string, id: string) {
  const r = guild(guildId).reports[id];
  if (!r) throw new UserError(t.gone);
  return r;
}

export async function closeReport(client: Client, guildId: string, r: Report, status: "banned" | "dismissed", by: string, opts: { skipMain?: boolean } = {}) {
  r.status = status;
  r.handledBy = by;
  r.handledAt = now();
  save(guildId);
  if (!opts.skipMain) await editRef(client, r.message, reportView(r));
}

export function parseBanDuration(input: string) {
  const sec = parseDuration(input);
  if (sec === undefined || (sec !== null && sec < 60)) throw new UserError(t.banBadDuration);
  return sec;
}

type BanDraft = { guildId: string; ban: Ban };

/** /ban : on retrouve le joueur, puis on garde un brouillon à confirmer. */
export async function draftBan(guildId: string, input: { player: string; duration: string; reason: string }, by: string) {
  if (!isConnected(guild(guildId).config)) throw new NotConnected();
  const durationSec = parseBanDuration(input.duration);
  const player = await lookupPlayer(input.player);
  if (!player) throw new UserError(t.banUnknownPlayer(input.player.trim().slice(0, 40)));
  const ban: Ban = { userId: player.id, userName: player.name, durationSec, reason: input.reason.trim().slice(0, 400), by, at: now() };
  const draftId = newId();
  putDraft<BanDraft>(`ban:${draftId}`, { guildId, ban });
  return { ...ban, draftId };
}

/** Brouillon à confirmer. On ne le retire qu'une fois le ban appliqué, pour pouvoir réessayer. */
export function peekBanDraft(draftId: string) {
  const d = getDraft<BanDraft>(`ban:${draftId}`);
  if (!d) throw new UserError(t.expired);
  return d;
}

export const dropBanDraft = (draftId: string) => dropDraft(`ban:${draftId}`);

/** Ban dans toute l'expérience (Open Cloud, User Restrictions). La note privée reste visible dans le Creator Dashboard. */
export async function banPlayer(guildId: string, ban: Ban, note: string) {
  const g = guild(guildId);
  ban.at = now();
  try {
    await cloudFor(g.config).restrict(ban.userId, { active: true, durationSec: ban.durationSec, displayReason: ban.reason, privateReason: note });
  } catch (err) {
    throw explainCloudError(err, g.config.universeId);
  }
  const entry: GuildData["bans"][string] = { ...ban, active: true };
  g.bans[String(ban.userId)] = entry;
  save(guildId);
  return entry;
}

export async function unbanPlayer(guildId: string, player: { id: number; name: string }, by: string) {
  const g = guild(guildId);
  try {
    await cloudFor(g.config).restrict(player.id, { active: false });
  } catch (err) {
    throw explainCloudError(err, g.config.universeId);
  }
  const entry = g.bans[String(player.id)] ?? { userId: player.id, userName: player.name, durationSec: null, reason: "", by, at: now(), active: false };
  entry.active = false;
  g.bans[String(player.id)] = entry;
  save(guildId);
  return entry;
}

/** Après un ban : le journal, avec le bouton pour débannir. Dans le fil du signalement s'il y en a un. */
export async function postBanLog(client: Client, guildId: string, channelId: string, ban: Ban) {
  const g = guild(guildId);
  const ref = await post(client, channelId, banDoneView(ban));
  const entry = g.bans[String(ban.userId)];
  if (ref && entry) {
    entry.message = ref;
    save(guildId);
  }
  return ref;
}

/** Bans encore actifs, pour la saisie automatique de /unban. */
export function activeBans(guildId: string) {
  return Object.values(guild(guildId).bans).filter((b) => b.active && (b.durationSec === null || b.at + b.durationSec * 1000 > now()));
}
