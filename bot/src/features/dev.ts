/**
 * Outils de développement : configuration en direct, erreurs du jeu, liaison avec Roblox Studio, bilan de santé.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Client } from "discord.js";
import { post } from "../discord";
import { ROOT } from "../env";
import { t } from "../i18n";
import { newPairingCode, newSecret, safeEqual, sha256 } from "../lib/crypto";
import { GAME } from "../roblox/openCloud";
import { findGuild, guild, save } from "../store";
import { emit } from "./hub";
import type { ConfigValue, ErrorGroup } from "../types";
import { UserError, cloudFor, explainCloudError, isConnected, unix } from "./common";
import { serverSummary } from "./ops";
import { missingPermissions, moduleFile } from "./setup";

// ———————————————————————————————————————— Configuration en direct

const MAX_KEYS = 50;
const KEY_RE = /^[a-z][a-z0-9_]{0,31}$/;

/** « true », « 2.5 », « Hello » → booléen, nombre ou texte. */
export function parseConfigValue(raw: string): ConfigValue {
  const v = raw.trim();
  if (/^(true|on|yes)$/i.test(v)) return true;
  if (/^(false|off|no)$/i.test(v)) return false;
  if (/^-?\d+(\.\d+)?$/.test(v) && Number.isFinite(Number(v))) return Number(v);
  return v;
}

async function pushConfig(guildId: string) {
  const g = guild(guildId);
  try {
    const cloud = cloudFor(g.config);
    await cloud.setEntry(GAME.configStore, GAME.configEntry, { values: g.liveConfig, updatedAt: unix(Date.now()) });
    await cloud.publish(GAME.controlTopic, { t: "config" });
  } catch (err) {
    throw explainCloudError(err, g.config.universeId);
  }
}

/** Écrit une clé : le data store fait foi, le message prévient les serveurs en ligne. */
export async function setConfig(guildId: string, keyInput: string, raw: string) {
  const key = keyInput.trim().toLowerCase();
  if (!KEY_RE.test(key)) throw new UserError(t.configBadKey);
  const value = parseConfigValue(raw);
  if (typeof value === "string" && (value.length < 1 || value.length > 200)) throw new UserError(t.configBadValue);
  const g = guild(guildId);
  if (!(key in g.liveConfig) && Object.keys(g.liveConfig).length >= MAX_KEYS) throw new UserError(t.configFull(MAX_KEYS));
  const before = { ...g.liveConfig };
  g.liveConfig[key] = value;
  try {
    await pushConfig(guildId);
  } catch (err) {
    g.liveConfig = before;
    throw err;
  }
  save(guildId);
  return { key, value };
}

export async function removeConfig(guildId: string, keyInput: string) {
  const key = keyInput.trim().toLowerCase();
  const g = guild(guildId);
  if (!(key in g.liveConfig)) throw new UserError(t.configUnknown(key.slice(0, 32)));
  const before = { ...g.liveConfig };
  delete g.liveConfig[key];
  try {
    await pushConfig(guildId);
  } catch (err) {
    g.liveConfig = before;
    throw err;
  }
  save(guildId);
  return key;
}

// ———————————————————————————————————————— Erreurs du jeu

const MAX_GROUPS = 100;
/** Nouvelles erreurs publiées dans le salon de développement : 6 par 10 minutes au plus par serveur. */
const posted = new Map<string, number[]>();

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r/g, "").slice(0, max) : "");

/** Erreurs envoyées par le module : regroupées par message et script, comptées, la première fois publiées dans le salon dev. */
export async function receiveErrors(client: Client, guildId: string, body: unknown, view: (g: ErrorGroup) => Parameters<typeof post>[2]) {
  const b = body as { placeVersion?: unknown; items?: unknown };
  if (!Array.isArray(b?.items)) return false;
  const g = guild(guildId);
  const now = Date.now();
  for (const raw of b.items.slice(0, 10) as { message?: unknown; script?: unknown; trace?: unknown; count?: unknown }[]) {
    const text = clip(raw?.message, 300).trim();
    if (!text) continue;
    const script = clip(raw?.script, 120).trim() || "?";
    const id = sha256(`${script}\n${text}`).slice(0, 10);
    const count = typeof raw.count === "number" && raw.count > 0 ? Math.min(Math.floor(raw.count), 10_000) : 1;
    const known = g.errors[id];
    if (known) {
      known.count += count;
      known.lastAt = now;
      if (typeof b.placeVersion === "number") known.version = b.placeVersion;
      continue;
    }
    const all = Object.values(g.errors);
    if (all.length >= MAX_GROUPS) delete g.errors[all.sort((x, y) => x.lastAt - y.lastAt)[0].id];
    const group: ErrorGroup = {
      id,
      text,
      script,
      trace: clip(raw.trace, 1200).trim(),
      count,
      firstAt: now,
      lastAt: now,
      version: typeof b.placeVersion === "number" ? b.placeVersion : undefined,
    };
    g.errors[id] = group;
    emit(guildId, "error.new", { id, text, script, count, version: group.version ?? null });
    const channel = g.config.channels.dev;
    const recent = (posted.get(guildId) ?? []).filter((at) => now - at < 600_000);
    if (channel && recent.length < 6) {
      recent.push(now);
      posted.set(guildId, recent);
      group.ref = (await post(client, channel, view(group))) ?? undefined;
    }
  }
  save(guildId);
  return true;
}

export const topErrors = (guildId: string, limit = 8) =>
  Object.values(guild(guildId).errors)
    .sort((a, b) => b.lastAt - a.lastAt)
    .slice(0, limit);

export function clearErrors(guildId: string) {
  const g = guild(guildId);
  const n = Object.keys(g.errors).length;
  g.errors = {};
  save(guildId);
  return n;
}

// ———————————————————————————————————————— Roblox Studio

/** Codes d'appairage en attente : usage unique, 10 minutes. En mémoire seulement. */
const pairing = new Map<string, { guildId: string; by: string; until: number }>();
const PAIR_MS = 10 * 60_000;

export function startPairing(guildId: string, by: string) {
  const now = Date.now();
  for (const [code, p] of pairing) if (p.until < now || p.guildId === guildId) pairing.delete(code);
  const code = newPairingCode();
  pairing.set(code, { guildId, by, until: now + PAIR_MS });
  return { code, until: now + PAIR_MS };
}

/**
 * Le plugin échange son code contre un jeton. Le jeton n'est renvoyé qu'ici, une fois ; on n'en garde que l'empreinte.
 * Un nouvel appairage remplace l'ancien : l'ancien jeton cesse d'être accepté.
 */
export function pairStudio(codeInput: unknown, info: { user?: unknown; place?: unknown }) {
  const code = typeof codeInput === "string" ? codeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
  const p = pairing.get(code);
  if (!p || p.until < Date.now()) return null;
  pairing.delete(code);
  const token = newSecret();
  const g = guild(p.guildId);
  g.config.studio = {
    tokenHash: sha256(token),
    pairedBy: p.by,
    pairedAt: Date.now(),
    user: clip(info.user, 40) || undefined,
    place: clip(info.place, 60) || undefined,
    seenAt: Date.now(),
  };
  save(p.guildId);
  return { guildId: p.guildId, by: p.by, token: `st.${p.guildId}.${token}`, game: g.config.gameName };
}

/** « Authorization: Bearer st.<serveur>.<jeton> » → identifiant du serveur Discord, ou null. */
export function studioAuth(header: string | undefined): string | null {
  const m = /^Bearer st\.(\d{5,25})\.([A-Za-z0-9_-]{20,100})$/.exec(header ?? "");
  if (!m) return null;
  const link = findGuild(m[1])?.config.studio;
  if (!link || !safeEqual(sha256(m[2]), link.tokenHash)) return null;
  if (Date.now() - (link.seenAt ?? 0) > 60_000) {
    link.seenAt = Date.now();
    save(m[1]);
  }
  return m[1];
}

export function unpairStudio(guildId: string) {
  const g = guild(guildId);
  if (!g.config.studio) return false;
  g.config.studio = undefined;
  save(guildId);
  return true;
}

/** Ce que le plugin affiche : codes actifs, événements à venir, configuration, serveurs. Rien de secret. */
export function studioState(guildId: string) {
  const g = guild(guildId);
  const s = serverSummary(guildId);
  return {
    game: g.config.gameName ?? null,
    connected: isConnected(g.config),
    module: { seenAt: g.config.moduleSeenAt ?? null, version: g.stats.placeVersion ?? null },
    servers: { count: s.list.length, players: s.players, latest: s.latest, outdated: s.outdated },
    codes: Object.values(g.codes)
      .filter((c) => c.status === "active")
      .slice(0, 20)
      .map((c) => ({ code: c.code, reward: c.reward, uses: c.uses, expiresAt: c.expiresAt })),
    events: Object.values(g.events)
      .filter((e) => e.status === "scheduled" || e.status === "live")
      .slice(0, 20)
      .map((e) => ({ name: e.name, kind: e.kind, status: e.status, startsAt: e.startsAt, durationSec: e.durationSec })),
    config: g.liveConfig,
    errors: Object.values(g.errors).length,
  };
}

const PLUGIN_FILE = "BrickopsStudio.lua";

/** Le plugin Studio, avec l'adresse du bot. Il ne contient aucun secret : le jeton vient de l'appairage. */
export function pluginFile(publicUrl: string | undefined) {
  const endpoint = publicUrl?.trim().replace(/\/+$/, "");
  if (!endpoint || !/^https?:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[A-Za-z0-9._~/-]*)?$/.test(endpoint)) throw new UserError(t.moduleNoUrl, t.moduleNoUrlHint);
  const source = readFileSync(join(ROOT, "roblox", PLUGIN_FILE), "utf8").replace("{{ENDPOINT}}", endpoint);
  return { name: PLUGIN_FILE, content: Buffer.from(source, "utf8") };
}

/** Module prêt à poser, pour le bouton « Install module » du plugin. */
export function studioModule(guildId: string, publicUrl: string | undefined) {
  const file = moduleFile(guildId, publicUrl);
  return { name: "LiveOps", source: file.content.toString("utf8") };
}

/** Notes de mise à jour écrites dans Studio. Texte limité ; les mentions ne notifient personne (voir ui/kit). */
export function parseUpdate(body: unknown) {
  const b = body as { version?: unknown; notes?: unknown };
  const notes = clip(b?.notes, 1000).trim();
  if (notes.length < 2) return null;
  return { version: typeof b.version === "number" && b.version > 0 ? Math.floor(b.version) : undefined, notes };
}

// ———————————————————————————————————————— Bilan de santé

export type Check = { state: "ok" | "warn" | "bad"; label: string; hint?: string };

const DAY = 86_400_000;

/** Ce qui marche, ce qui manque, ce qu'il faudrait renouveler. Les essais sur la clé sont réels (un message, une écriture, une lecture). */
export async function healthCheck(client: Client, guildId: string, publicUrl: string | undefined): Promise<Check[]> {
  const g = guild(guildId);
  const cfg = g.config;
  const checks: Check[] = [];
  if (!isConnected(cfg)) {
    checks.push({ state: "bad", label: t.statusGameOff, hint: t.statusGameOffHint });
  } else {
    const cloud = cloudFor(cfg);
    const [msg, store, bans] = await Promise.all([
      cloud.publish(GAME.pingTopic, { t: "ping" }).then(() => true, () => false),
      cloud.setEntry(GAME.metaStore, "bot", { checkedAt: unix(Date.now()) }).then(() => true, () => false),
      cloud.canRestrict().catch(() => false),
    ]);
    checks.push({ state: msg && store ? "ok" : "bad", label: msg && store ? t.statusKeyOk : t.statusKeyBad, hint: msg && store ? undefined : t.errKeyScopeHint });
    checks.push({ state: bans ? "ok" : "warn", label: bans ? t.statusBansOk : t.statusBansOff, hint: bans ? undefined : t.statusBansOffHint });
    const age = cfg.apiKeyAt ? Math.floor((Date.now() - cfg.apiKeyAt) / DAY) : 0;
    if (age >= 90) checks.push({ state: "warn", label: t.statusKeyOld(age), hint: t.statusKeyOldHint });
  }
  const s = serverSummary(guildId);
  if (s.list.length) checks.push({ state: s.outdated ? "warn" : "ok", label: t.statusServers(s.list.length, s.players), hint: s.outdated ? t.statusOutdated(s.outdated) : undefined });
  else if (cfg.moduleSeenAt) checks.push({ state: "ok", label: t.statusModuleSeen(Math.floor(cfg.moduleSeenAt / 1000)) });
  else checks.push({ state: "bad", label: t.statusModuleOff, hint: t.setupModuleOff });

  for (const [kind, label] of [
    ["announcements", t.setupAnnLabel],
    ["stats", t.setupStatsLabel],
    ["reports", t.setupReportsLabel],
  ] as const) {
    const id = cfg.channels[kind];
    if (!id) {
      checks.push({ state: "warn", label: t.statusChannelOff(label) });
      continue;
    }
    const missing = await missingPermissions(client, id, kind === "reports" ? "reports" : "post");
    checks.push(missing.length ? { state: "bad", label: t.statusChannelPerms(label, `<#${id}>`), hint: missing.join(", ") } : { state: "ok", label: t.statusChannelOk(label, `<#${id}>`) });
  }
  checks.push(publicUrl ? { state: "ok", label: t.statusUrlOk } : { state: "warn", label: t.statusUrlOff, hint: t.moduleNoUrlHint });
  checks.push(cfg.studio ? { state: "ok", label: t.statusStudioOn(cfg.studio.user) } : { state: "warn", label: t.statusStudioOff });
  return checks;
}
