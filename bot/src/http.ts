/**
 * Petit serveur HTTP appelé par le module en jeu : démarrage d'un serveur (/v1/hello) et signalements (/v1/report).
 * Authentification : « Authorization: Bearer <id du serveur Discord>.<clé privée> », comparée en temps constant.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Client } from "discord.js";
import { safeEqual } from "./lib/crypto";
import { findGuild, save } from "./store";
import { parseIncomingReport, receiveReport } from "./features/moderation";
import { recordVersion } from "./features/stats";

const MAX_BODY = 8 * 1024;

/** Seau de jetons : `perMinute` jetons par minute, `burst` d'avance. */
const buckets = new Map<string, { tokens: number; at: number }>();
function allow(key: string, perMinute: number, burst: number) {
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

function reply(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

function readJson(req: IncomingMessage): Promise<unknown> {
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

export function startHttp(client: Client, port: number) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/health") return reply(res, 200, { ok: true });
      if (req.method !== "POST" || !url.pathname.startsWith("/v1/")) return reply(res, 404, { error: "not_found" });
      const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "?").split(",")[0].trim();
      if (!allow(`ip:${ip}`, 120, 60)) return reply(res, 429, { error: "slow_down" });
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
        return reply(res, 200, { ok: true });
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
  server.listen(port, () => console.log(`HTTP : port ${port}, prêt pour le module en jeu`));
  return server;
}
