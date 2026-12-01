/**
 * Webhooks Roblox (Creator Dashboard › Webhooks) : demandes d'effacement des données d'un joueur, abonnements, remboursements…
 *
 * - Adresse par serveur Discord : <PUBLIC_URL>/v1/roblox/<id du serveur>, avec un secret donné par /webhooks.
 * - Roblox signe chaque notification : « roblox-signature: t=<horodatage>,v1=<HMAC-SHA256 en base64 de "t.corps"> ».
 *   Sans signature valide, ou plus vieille que 10 minutes, la notification est refusée : personne ne peut en forger.
 * - Roblox attend une réponse en moins de 5 s et renvoie jusqu'à 5 fois : on vérifie, on répond, puis on traite,
 *   en ignorant les doublons (même NotificationId).
 * - Le format n'est documenté que pour RightToErasureRequest et SampleNotification : les autres types sont montrés
 *   tels que Roblox les envoie, sans interprétation, et transmis aux scripts (événement « roblox.<type> »).
 */
import { createHmac } from "node:crypto";
import type { Client } from "discord.js";
import { deleteRef, editRef, post } from "../discord";
import { newSecret, safeEqual, seal, unseal } from "../lib/crypto";
import { guild, save, type GuildData } from "../store";
import { erasedRecordView, erasureView, robloxEventView, webhookTestView } from "../views/webhooks";
import { emit } from "./hub";

/** Tolérance sur l'horodatage de la signature (contre le rejeu d'une notification interceptée). */
const MAX_AGE_SEC = 600;

export const webhookUrl = (publicUrl: string, guildId: string) => `${publicUrl.replace(/\/+$/, "")}/v1/roblox/${guildId}`;

/** Secret du serveur, créé au premier affichage. `rotate` en donne un nouveau : l'ancien cesse aussitôt d'être accepté. */
export function webhookSecret(guildId: string, rotate = false) {
  const g = guild(guildId);
  if (!g.config.webhookSecret || rotate) {
    g.config.webhookSecret = seal(newSecret());
    save(guildId);
  }
  return unseal(g.config.webhookSecret);
}

/** Vérifie « t=…,v1=… ». Le corps est essayé tel quel, puis re-sérialisé comme dans l'exemple de Roblox. */
export function verifySignature(secret: string, header: string | undefined, raw: string, now = Date.now()) {
  const parts: Record<string, string> = {};
  for (const piece of String(header ?? "").split(",")) {
    const at = piece.indexOf("=");
    if (at > 0) parts[piece.slice(0, at).trim()] = piece.slice(at + 1).trim();
  }
  const t = Number(parts.t);
  if (!Number.isFinite(t) || t <= 0 || !parts.v1) return false;
  const seconds = t > 1e12 ? t / 1000 : t;
  if (Math.abs(now / 1000 - seconds) > MAX_AGE_SEC) return false;
  const bodies = [raw];
  try {
    bodies.push(JSON.stringify(JSON.parse(raw)));
  } catch {
    return false;
  }
  return bodies.some((body) => safeEqual(createHmac("sha256", secret).update(`${parts.t}.${body}`).digest("base64"), parts.v1));
}

export type RobloxNotification = { NotificationId: string; EventType: string; EventTime?: string; EventPayload: Record<string, unknown> };

export function parseNotification(raw: string): RobloxNotification | null {
  try {
    const n = JSON.parse(raw) as Partial<RobloxNotification>;
    if (typeof n.NotificationId !== "string" || typeof n.EventType !== "string" || !/^[A-Za-z0-9_.-]{1,64}$/.test(n.EventType)) return null;
    const payload = n.EventPayload && typeof n.EventPayload === "object" && !Array.isArray(n.EventPayload) ? n.EventPayload : {};
    return { NotificationId: n.NotificationId.slice(0, 100), EventType: n.EventType, EventTime: typeof n.EventTime === "string" ? n.EventTime.slice(0, 40) : undefined, EventPayload: payload };
  } catch {
    return null;
  }
}

/** Notifications déjà traitées (Roblox renvoie en cas de doute) : gardées un jour. */
const seen = new Map<string, number>();

/** Salon du staff : game-ops du modèle, sinon dev. Ces notifications ne sont jamais publiques. */
const staffChannel = (g: GuildData) => g.config.layout?.channels.ops ?? g.config.channels.dev;

export async function handleNotification(client: Client, guildId: string, n: RobloxNotification) {
  const now = Date.now();
  for (const [id, at] of seen) if (now - at > 86_400_000) seen.delete(id);
  const key = `${guildId}:${n.NotificationId}`;
  if (seen.has(key)) return;
  seen.set(key, now);

  const g = guild(guildId);
  g.config.webhookSeenAt = now;
  save(guildId);
  emit(guildId, `roblox.${n.EventType}`, { notificationId: n.NotificationId, time: n.EventTime ?? null, payload: n.EventPayload });

  const channel = staffChannel(g);
  if (n.EventType === "RightToErasureRequest") {
    const userId = Number(n.EventPayload.UserId);
    const erased = Number.isSafeInteger(userId) && userId > 0 ? await eraseFromRecords(client, guildId, userId) : { reports: 0, bans: 0, audit: 0 };
    const games = Array.isArray(n.EventPayload.GameIds) ? n.EventPayload.GameIds.map(String).slice(0, 20) : [];
    if (channel) await post(client, channel, erasureView(userId, games, erased));
    return;
  }
  if (!channel) return;
  if (n.EventType === "SampleNotification") await post(client, channel, webhookTestView());
  else await post(client, channel, robloxEventView(n));
}

/**
 * Effacement demandé par un joueur (droit à l'effacement) : le bot retire ce joueur de ses propres données.
 * Signalements où il apparaît et son ban : retirés, et leurs messages Discord remplacés par une carte sans données personnelles.
 * Journal /audit : son nom est remplacé. Les données du jeu, elles, restent à effacer par le studio (voir la carte).
 */
export async function eraseFromRecords(client: Client, guildId: string, userId: number) {
  const g = guild(guildId);
  const names = new Set<string>();
  let reports = 0;
  let bans = 0;
  for (const [id, r] of Object.entries(g.reports)) {
    if (r.reportedId !== userId && r.reporterId !== userId) continue;
    names.add(r.reportedId === userId ? r.reportedName : r.reporterName);
    if (r.message) await editRef(client, r.message, erasedRecordView(r.id));
    if (r.threadId) {
      const thread = await client.channels.fetch(r.threadId).catch(() => null);
      if (thread && "setName" in thread) await thread.setName(`#${r.id} · erased`).catch(() => {});
    }
    delete g.reports[id];
    reports++;
  }
  const ban = g.bans[String(userId)];
  if (ban) {
    names.add(ban.userName);
    if (ban.message) await deleteRef(client, ban.message);
    delete g.bans[String(userId)];
    bans++;
  }
  let audit = 0;
  for (const entry of g.audit) {
    let detail = entry.detail;
    for (const name of names) if (name) detail = detail.split(name).join("erased player");
    if (detail !== entry.detail) {
      entry.detail = detail;
      audit++;
    }
  }
  save(guildId);
  return { reports, bans, audit };
}
