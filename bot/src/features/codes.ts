import type { Client } from "discord.js";
import { t } from "../i18n";
import { parseDuration } from "../lib/time";
import { GAME } from "../roblox/openCloud";
import { guild, save } from "../store";
import type { PromoCode } from "../types";
import { editRef } from "../discord";
import { codeAnnouncementView, codeCreatedView, codeEndedView } from "../views/codes";
import { NotConnected, UserError, cloudFor, isConnected, now, unix } from "./common";

const CODE_RE = /^[A-Za-z0-9_-]{3,20}$/;

/** « 500 gems » → 500 et « gems » ; « 1 pet egg » → 1 et « pet egg » ; sans nombre : 1. */
export function parseReward(text: string) {
  const clean = text.trim().replace(/\s+/g, " ");
  // Nombre seul ou par milliers (« 2,500 », « 10 000 ») : « 3 2x boosts » donne bien 3.
  const m = clean.match(/^(\d{1,3}(?:[,.\s]\d{3})+|\d+)\s*(.*)$/);
  if (!m) return { amount: 1, item: clean };
  const amount = Number(m[1].replace(/[\s,.]/g, ""));
  return { amount: Number.isFinite(amount) && amount > 0 ? amount : 1, item: m[2].trim() || clean };
}

/** Ce que lit le module en jeu. `id` change à chaque création : un code recréé l'an prochain redevient utilisable. */
function gameEntry(c: PromoCode) {
  const { amount, item } = parseReward(c.reward);
  return {
    code: c.code,
    id: unix(c.createdAt),
    text: c.reward,
    amount,
    item,
    active: c.status === "active",
    expiresAt: c.expiresAt ? unix(c.expiresAt) : null,
  };
}

/** Contrôles rapides, avant de faire patienter Discord : nom, doublon, durée. */
export function checkNewCode(guildId: string, input: { code: string; reward: string; duration?: string | null }) {
  const g = guild(guildId);
  if (!isConnected(g.config)) throw new NotConnected();
  const code = input.code.trim().toUpperCase();
  if (!CODE_RE.test(code)) throw new UserError(t.codeBadName);
  if (g.codes[code]?.status === "active") throw new UserError(t.codeExists(code));
  const durationSec = input.duration?.trim() ? parseDuration(input.duration) : null;
  if (durationSec === undefined) throw new UserError(t.codeBadDuration);
  const reward = input.reward.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!reward) throw new UserError(t.codeBadName);
  return { code, reward, durationSec };
}

/** Écrit le code dans le data store du jeu, remet son compteur à zéro et prévient les serveurs en ligne. */
export async function createCode(guildId: string, input: { code: string; reward: string; durationSec: number | null }, by: string) {
  const g = guild(guildId);
  const cloud = cloudFor(g.config);
  const at = now();
  const c: PromoCode = {
    code: input.code,
    rewardAmount: parseReward(input.reward).amount,
    reward: input.reward,
    createdBy: by,
    createdAt: at,
    expiresAt: input.durationSec ? at + input.durationSec * 1000 : null,
    uses: 0,
    status: "active",
  };
  await cloud.setEntry(GAME.codeUsesStore, c.code, 0);
  await cloud.setEntry(GAME.codesStore, c.code, gameEntry(c));
  await cloud.publish(GAME.codesTopic, { code: c.code }).catch((err) => console.warn("publish codes :", err.message));
  g.codes[c.code] = c;
  save(guildId);
  return c;
}

/** Désactive le code dans le jeu tout de suite. */
export async function endCode(guildId: string, code: string, by: string) {
  const g = guild(guildId);
  const c = g.codes[code.toUpperCase()];
  if (!c || c.status !== "active") throw new UserError(t.codeNotFound(code.toUpperCase()));
  const cloud = cloudFor(g.config);
  c.status = "ended";
  c.endedBy = by;
  c.endedAt = now();
  await cloud.setEntry(GAME.codesStore, c.code, gameEntry(c));
  await cloud.publish(GAME.codesTopic, { code: c.code }).catch((err) => console.warn("publish codes :", err.message));
  c.uses = await readUses(guildId, c).catch(() => c.uses);
  save(guildId);
  return c;
}

/** Compteur d'utilisations tenu par le module (IncrementAsync), lu par Open Cloud. */
export async function readUses(guildId: string, c: PromoCode) {
  const value = await cloudFor(guild(guildId).config).getEntry<number>(GAME.codeUsesStore, c.code);
  return typeof value === "number" ? value : c.uses;
}

/** Carte du staff : « Code créé » tant qu'il est actif, « Code terminé » ensuite. */
export async function staffCodeView(guildId: string, c: PromoCode) {
  if (c.status === "ended") return codeEndedView(c);
  const channel = c.announcement?.channelId ?? guild(guildId).config.channels.announcements;
  return codeCreatedView(c, channel, Boolean(channel && !c.announcement));
}

/** Remet à jour la carte du staff et l'annonce publique. `skipMain` : la carte du staff est déjà modifiée par l'interaction. */
export async function syncCodeMessages(client: Client, guildId: string, c: PromoCode, opts: { skipMain?: boolean; announcement?: boolean } = {}) {
  const g = guild(guildId);
  if (!opts.skipMain && c.message) {
    if (!(await editRef(client, c.message, await staffCodeView(guildId, c)))) c.message = undefined;
  }
  if (opts.announcement !== false && c.announcement) {
    if (!(await editRef(client, c.announcement, await codeAnnouncementView(c)))) c.announcement = undefined;
  }
  save(guildId);
  return g;
}

/** Codes arrivés à échéance : le module les refuse déjà (il lit expiresAt) ; on met les messages à jour. */
export async function expireCodes(client: Client, guildId: string) {
  const g = guild(guildId);
  for (const c of Object.values(g.codes)) {
    if (c.status !== "active" || !c.expiresAt || c.expiresAt > now()) continue;
    c.status = "ended";
    c.endedAt = c.expiresAt;
    c.uses = await readUses(guildId, c).catch(() => c.uses);
    save(guildId);
    await syncCodeMessages(client, guildId, c);
  }
}

/** Relit les compteurs des codes actifs (et de ceux terminés depuis moins d'un jour) et met à jour la carte si le nombre change. */
export async function refreshUses(client: Client, guildId: string) {
  const g = guild(guildId);
  if (!isConnected(g.config)) return;
  for (const c of Object.values(g.codes)) {
    const recent = c.status === "active" || (c.endedAt && now() - c.endedAt < 86_400_000);
    if (!recent) continue;
    const uses = await readUses(guildId, c).catch(() => c.uses);
    if (uses === c.uses) continue;
    c.uses = uses;
    save(guildId);
    await syncCodeMessages(client, guildId, c, { announcement: false });
  }
}
