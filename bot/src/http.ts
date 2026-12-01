/**
 * Petit serveur HTTP appelé par le module en jeu (démarrage, battement, signalements, erreurs) et par le plugin Studio.
 * Module : « Authorization: Bearer <id du serveur Discord>.<clé privée> », comparée en temps constant.
 * Studio : « Authorization: Bearer st.<id>.<jeton> » ; seule l'empreinte du jeton est stockée. L'appairage se fait par un code à usage unique.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Client } from "discord.js";
import { safeEqual, unseal } from "./lib/crypto";
import { handleNotification, parseNotification, verifySignature } from "./features/webhooks";
import { post } from "./discord";
import { findGuild, save } from "./store";
import { audit } from "./features/audit";
import { emit } from "./features/hub";
import { pairStudio, parseUpdate, receiveErrors, studioAuth, studioModule, studioState } from "./features/dev";
import { parseIncomingReport, receiveReport } from "./features/moderation";
import { heartbeat } from "./features/ops";
import { recordVersion } from "./features/stats";
import { errorNewView, updateNotesView } from "./views/dev";

const MAX_BODY = 32 * 1024;

/** Seau de jetons : `perMinute` jetons par minute, `burst` d'avance. */
const buckets = new Map<string, { tokens: number; at: number }>();
export function allow(key: string, perMinute: number, burst: number) {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: burst, at: now };
  b.tokens = Math.min(burst, b.tokens + ((now - b.at) / 60_000) * perMinute);
  b.at = now;
  buckets.set(key, b);
  if (b.tokens < 1) return false;
  b.tokens -= 1;
  return true;
}
setInterval(() => {
  const old = Date.now() - 10 * 60_000;
  for (const [k, b] of buckets) if (b.at < old) buckets.delete(k);
}, 60_000).unref();

export function reply(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

/** Corps brut (32 Ko au plus) : la signature des webhooks Roblox porte sur le texte exact. */
export function readRaw(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too large"));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too large"));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(new Error("bad json"));
      }
    });
    req.on("error", reject);
  });
}

function authenticate(req: IncomingMessage): string | null {
  const m = /^Bearer (\d{5,25})\.([A-Za-z0-9_-]{20,100})$/.exec(req.headers.authorization ?? "");
  if (!m) return null;
  const secret = findGuild(m[1])?.config.moduleSecret;
  return secret && safeEqual(m[2], secret) ? m[1] : null;
}

/** Appels du plugin Studio. L'appairage est limité à 10 essais par minute et par adresse : un code a 32^8 valeurs possibles. */
async function studio(client: Client, req: IncomingMessage, res: ServerResponse, path: string, ip: string) {
  const body = await readJson(req).catch(() => undefined);
  if (body === undefined) return reply(res, 400, { error: "bad_body" });

  if (path === "/v1/studio/pair") {
    if (!allow(`pair:${ip}`, 10, 10)) return reply(res, 429, { error: "slow_down" });
    const b = body as { code?: unknown; user?: unknown; place?: unknown };
    const paired = pairStudio(b.code, { user: b.user, place: b.place });
    if (!paired) return reply(res, 401, { error: "bad_code" });
    audit(paired.guildId, paired.by, "studio.pair", typeof b.user === "string" ? b.user.slice(0, 40) : "");
    return reply(res, 200, { ok: true, token: paired.token, game: paired.game ?? null });
  }

  const guildId = studioAuth(req.headers.authorization);
  if (!guildId) return reply(res, 401, { error: "unauthorized" });
  if (!allow(`studio:${guildId}`, 60, 30)) return reply(res, 429, { error: "slow_down" });
  const g = findGuild(guildId)!;

  if (path === "/v1/studio/state") return reply(res, 200, { ok: true, ...studioState(guildId) });

  if (path === "/v1/studio/module") {
    try {
      return reply(res, 200, { ok: true, ...studioModule(guildId, process.env.PUBLIC_URL) });
    } catch {
      return reply(res, 503, { error: "no_public_url" });
    }
  }

  if (path === "/v1/studio/update") {
    if (!allow(`update:${guildId}`, 1, 5)) return reply(res, 429, { error: "slow_down" });
    const update = parseUpdate(body);
    if (!update) return reply(res, 400, { error: "bad_update" });
    const channel = g.config.channels.dev ?? g.config.channels.announcements;
    if (!channel) return reply(res, 503, { error: "no_channel" });
    const sent = await post(client, channel, updateNotesView(update, g.config.studio?.user));
    if (!sent) return reply(res, 503, { error: "no_channel" });
    audit(guildId, "studio", "studio.update", update.version ? `v${update.version}` : "");
    return reply(res, 200, { ok: true });
  }

  return reply(res, 404, { error: "not_found" });
}

export function startHttp(client: Client, port: number) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/health") return reply(res, 200, { ok: true });
      if (req.method !== "POST" || !url.pathname.startsWith("/v1/")) return reply(res, 404, { error: "not_found" });
      const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "?").split(",")[0].trim();
      if (!allow(`ip:${ip}`, 120, 60)) return reply(res, 429, { error: "slow_down" });

      if (url.pathname.startsWith("/v1/studio/")) return await studio(client, req, res, url.pathname, ip);

      // Webhooks Roblox : signature vérifiée, réponse tout de suite (Roblox attend moins de 5 s), traitement ensuite.
      const hook = /^\/v1\/roblox\/(\d{5,25})$/.exec(url.pathname);
      if (hook) {
        const sealed = findGuild(hook[1])?.config.webhookSecret;
        const raw = await readRaw(req).catch(() => null);
        if (raw === null) return reply(res, 400, { error: "bad_body" });
        const header = req.headers["roblox-signature"];
        if (!sealed || !verifySignature(unseal(sealed), Array.isArray(header) ? header[0] : header, raw)) return reply(res, 401, { error: "bad_signature" });
        const notification = parseNotification(raw);
        if (!notification) return reply(res, 400, { error: "bad_notification" });
        reply(res, 200, { ok: true });
        void handleNotification(client, hook[1], notification).catch((err) => console.warn("Webhook Roblox :", (err as Error).message));
        return;
      }

      const guildId = authenticate(req);
      if (!guildId) return reply(res, 401, { error: "unauthorized" });
      const body = await readJson(req).catch(() => undefined);
      if (body === undefined) return reply(res, 400, { error: "bad_body" });

      if (url.pathname === "/v1/hello") {
        const g = findGuild(guildId)!;
        const v = (body as { placeVersion?: unknown }).placeVersion;
        g.config.moduleSeenAt = Date.now();
        if (typeof v === "number" && Number.isSafeInteger(v) && v > 0) recordVersion(guildId, v);
        save(guildId);
        const job = (body as { jobId?: unknown }).jobId;
        emit(guildId, "server.start", { placeVersion: typeof v === "number" ? v : null, jobId: typeof job === "string" ? job.slice(0, 64) : null });
        return reply(res, 200, { ok: true });
      }

      if (url.pathname === "/v1/heartbeat") {
        if (!allow(`beat:${guildId}`, 3000, 3000)) return reply(res, 429, { error: "slow_down" });
        return heartbeat(guildId, body) ? reply(res, 200, { ok: true }) : reply(res, 400, { error: "bad_heartbeat" });
      }

      if (url.pathname === "/v1/errors") {
        if (!allow(`errors:${guildId}`, 30, 30)) return reply(res, 429, { error: "slow_down" });
        return (await receiveErrors(client, guildId, body, errorNewView)) ? reply(res, 200, { ok: true }) : reply(res, 400, { error: "bad_errors" });
      }

      if (url.pathname === "/v1/report") {
        if (!allow(`report:${guildId}`, 3, 30)) return reply(res, 429, { error: "slow_down" });
        const report = parseIncomingReport(body);
        if (!report) return reply(res, 400, { error: "bad_report" });
        const id = await receiveReport(client, guildId, report);
        return id ? reply(res, 200, { ok: true, id }) : reply(res, 503, { error: "no_reports_channel" });
      }

      return reply(res, 404, { error: "not_found" });
    } catch (err) {
      console.error("HTTP :", err);
      if (!res.headersSent) reply(res, 500, { error: "internal" });
    }
  });
  server.requestTimeout = 10_000;
  server.headersTimeout = 10_000;
  const host = process.env.HTTP_HOST || undefined;
  server.listen(port, host, () => console.log(`HTTP : ${host ? `${host}:` : "port "}${port}, prêt pour le module en jeu`));
  return server;
}
