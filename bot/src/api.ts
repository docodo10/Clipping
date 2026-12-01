/**
 * API d'extensions : vos programmes (Python, Rust, ou tout langage qui parle HTTP) lisent l'état du bot,
 * reçoivent ses événements en direct et agissent comme un admin : codes, événements, annonces, bans, config, messages Discord.
 *
 * - N'écoute que sur 127.0.0.1 : elle n'est jamais exposée par le reverse proxy, seuls les programmes de la machine l'atteignent.
 * - Demande la clé : « Authorization: Bearer <BRICKOPS_KEY> », comparée en temps constant.
 * - Chaque action passe par les mêmes contrôles que la commande Discord, est notée dans /audit au nom du script
 *   (« X-Brickops-Client: nom ») et s'affiche dans le salon game-ops, comme si un admin l'avait faite.
 * Référence des routes : bot/sdk/README.md.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { ChannelType, type Client } from "discord.js";
import { post, editRef } from "./discord";
import { allow, readJson, reply } from "./http";
import { t } from "./i18n";
import { safeEqual } from "./lib/crypto";
import { lookupPlayer } from "./roblox/openCloud";
import { allGuilds, findGuild, save, type GuildData } from "./store";
import { audit, recentAudit } from "./features/audit";
import { checkNewCode, createCode, endCode, staffCodeView, syncCodeMessages } from "./features/codes";
import { NotConnected, UserError, isConnected } from "./features/common";
import { removeConfig, setConfig, topErrors } from "./features/dev";
import { announceEvent, cancelEvent, confirmEvent, draftEvent, dropEventDraft, endEventNow, peekEventDraft, startEventNow } from "./features/events";
import { eventsAfter, hub, lastSeq, matches, type HubEvent } from "./features/hub";
import { banPlayer, draftBan, dropBanDraft, peekBanDraft, postBanLog, unbanPlayer } from "./features/moderation";
import { announce, kick, profile, restartServers, serverSummary, type RestartScope } from "./features/ops";
import { snapshot } from "./features/stats";
import { gallery, inert } from "./gallery";
import { codeAnnouncementView } from "./views/codes";
import { configRemovedView, configSetView } from "./views/dev";
import { eventStatusView } from "./views/events";
import { banDoneView } from "./views/moderation";
import { announceView, kickView, restartDoneView } from "./views/ops";
import { card, fields, message, text } from "./ui/kit";

type Ctx = { client: Client; by: string; body: Record<string, unknown>; url: URL };
type Out = { status?: number } & Record<string, unknown>;

class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    msg?: string,
  ) {
    super(msg ?? code);
  }
}

const str = (v: unknown, name: string, max = 400): string => {
  if (typeof v !== "string" || !v.trim()) throw new ApiError(400, "bad_request", `« ${name} » manquant`);
  return v.slice(0, max);
};
const opt = (v: unknown, max = 400) => (typeof v === "string" && v.trim() ? v.slice(0, max) : null);

/** Copie sans les références internes (messages Discord, clés) : ce que voient les scripts. */
function plain<T extends object>(o: T) {
  const { message: _m, announcement: _a, ref: _r, ...rest } = o as T & { message?: unknown; announcement?: unknown; ref?: unknown };
  return rest;
}

/** Salon où l'on montre au staff ce que font les scripts : game-ops du modèle, sinon le salon dev. */
const opsChannel = (g: GuildData) => g.config.layout?.channels.ops ?? g.config.channels.dev;

async function show(ctx: Ctx, g: GuildData, payload: Parameters<typeof post>[2]) {
  const channel = opsChannel(g);
  if (channel && ctx.body.quiet !== true) await post(ctx.client, channel, payload);
}

function guildSummary(client: Client, id: string, g: GuildData) {
  return {
    id,
    name: client.guilds.cache.get(id)?.name ?? null,
    connected: isConnected(g.config),
    game: g.config.universeId ? { universeId: g.config.universeId, name: g.config.gameName ?? null } : null,
  };
}

/** Salon du serveur par identifiant, ou par nom : « ui-test » trouve « 🧪｜ui-test » comme « ui test ». */
async function findChannel(client: Client, guildId: string, input: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (/^\d{15,25}$/.test(input)) {
    const ch = await client.channels.fetch(input).catch(() => null);
    if (ch && "guildId" in ch && ch.guildId === guildId) return ch.id;
    throw new ApiError(400, "no_channel", "Ce salon n'est pas sur ce serveur.");
  }
  const want = norm(input);
  const found = [...(client.guilds.cache.get(guildId)?.channels.cache.values() ?? [])].find(
    (c) => (c.type === ChannelType.GuildText || c.type === ChannelType.GuildAnnouncement) && norm(c.name).includes(want),
  );
  if (!found || !want) throw new ApiError(400, "no_channel", `Pas de salon « ${input.slice(0, 40)} » sur ce serveur.`);
  return found.id;
}

/** « default » : le seul serveur Discord configuré, pratique pour un studio qui n'en a qu'un. */
function resolveGuild(id: string): [string, GuildData] {
  if (id === "default") {
    const all = allGuilds();
    if (all.length !== 1) throw new ApiError(400, "several_guilds", "Plusieurs serveurs Discord : indiquez son identifiant au lieu de « default ».");
    return all[0];
  }
  const g = findGuild(id);
  if (!g) throw new ApiError(404, "unknown_guild");
  return [id, g];
}

const need = (g: GuildData) => {
  if (!isConnected(g.config)) throw new NotConnected();
};

/** Routes d'un serveur Discord : /v1/guilds/<id>/… */
async function guildRoute(ctx: Ctx, method: string, id: string, rest: string[]): Promise<Out> {
  const [guildId, g] = resolveGuild(id);
  const [what, arg, action] = rest;
  const { body, by, client } = ctx;

  if (!what && method === "GET") {
    return {
      guild: guildSummary(client, guildId, g),
      stats: snapshot(guildId),
      servers: serverSummary(guildId),
      codes: Object.values(g.codes).filter((c) => c.status === "active").map(plain),
      events: Object.values(g.events).filter((e) => e.status === "scheduled" || e.status === "live").map(plain),
      config: g.liveConfig,
    };
  }
  if (what === "stats" && method === "GET") return { stats: snapshot(guildId) };
  if (what === "servers" && method === "GET") return { servers: serverSummary(guildId) };
  if (what === "audit" && method === "GET") return { audit: recentAudit(guildId, Math.min(200, Number(ctx.url.searchParams.get("limit")) || 50)) };
  if (what === "errors" && method === "GET") return { errors: topErrors(guildId, 50).map(plain) };
  if (what === "bans" && method === "GET") return { bans: Object.values(g.bans).filter((b) => b.active).map(plain) };
  if (what === "player" && arg && method === "GET") {
    const p = await profile(guildId, decodeURIComponent(arg));
    return { player: { ...p, lastReport: p.lastReport ? plain(p.lastReport) : null, ban: p.ban ? plain(p.ban) : null } };
  }

  if (what === "codes") {
    if (method === "GET" && !arg) return { codes: Object.values(g.codes).map(plain) };
    if (method === "POST" && !arg) {
      const input = checkNewCode(guildId, { code: str(body.code, "code", 40), reward: str(body.reward, "reward", 60), duration: opt(body.duration, 20) });
      const c = await createCode(guildId, input, by);
      audit(guildId, by, "code.create", `${c.code} · ${c.reward}`);
      const channel = g.config.channels.announcements;
      if (channel && body.announce !== false) c.announcement = (await post(client, channel, await codeAnnouncementView(c), { crosspost: true })) ?? undefined;
      const ops = opsChannel(g);
      if (ops && body.quiet !== true) c.message = (await post(client, ops, await staffCodeView(guildId, c))) ?? undefined;
      save(guildId);
      return { status: 201, code: plain(c) };
    }
    if (method === "DELETE" && arg) {
      const c = await endCode(guildId, decodeURIComponent(arg), by);
      audit(guildId, by, "code.end", c.code);
      await syncCodeMessages(client, guildId, c);
      return { code: plain(c) };
    }
  }

  if (what === "events") {
    if (method === "GET" && !arg) return { events: Object.values(g.events).map(plain) };
    if (method === "POST" && !arg) {
      const draft = draftEvent(guildId, { name: str(body.name, "name", 60), when: str(body.when, "when", 80), duration: opt(body.duration, 20) }, by);
      const ev = await confirmEvent(guildId, peekEventDraft(draft.draftId).event);
      dropEventDraft(draft.draftId);
      audit(guildId, by, "event.schedule", ev.name);
      const ops = opsChannel(g);
      if (ops && body.quiet !== true) ev.message = (await post(client, ops, await eventStatusView(ev))) ?? undefined;
      save(guildId);
      if (body.announce !== false) await announceEvent(client, guildId, ev);
      return { status: 201, event: plain(ev) };
    }
    const run = { start: startEventNow, end: endEventNow, cancel: cancelEvent }[action as "start" | "end" | "cancel"];
    if (method === "POST" && arg && run) {
      const ev = await run(guildId, arg);
      audit(guildId, by, `event.${action as "start" | "end" | "cancel"}`, ev.name);
      await editRef(client, ev.message, await eventStatusView(ev));
      if (body.announce !== false) await announceEvent(client, guildId, ev, { fresh: action === "start" });
      return { event: plain(ev) };
    }
  }

  if (what === "announce" && method === "POST") {
    need(g);
    const shown = await announce(guildId, str(body.message, "message", 400));
    audit(guildId, by, "announce", shown);
    await show(ctx, g, announceView(shown, by));
    return { message: shown };
  }

  if (what === "kick" && method === "POST") {
    need(g);
    const kicked = await kick(guildId, { player: str(body.player, "player", 40), reason: opt(body.reason, 200) });
    audit(guildId, by, "kick", kicked.reason ? `${kicked.name} · ${kicked.reason}` : kicked.name);
    await show(ctx, g, kickView(kicked, by));
    return { player: { id: kicked.id, name: kicked.name } };
  }

  if (what === "ban" && method === "POST") {
    const draft = await draftBan(guildId, { player: str(body.player, "player", 40), duration: str(body.duration, "duration", 20), reason: str(body.reason, "reason") }, by);
    const entry = await banPlayer(guildId, peekBanDraft(draft.draftId).ban, `Script · ${by.slice(4)}`);
    dropBanDraft(draft.draftId);
    audit(guildId, by, "ban", `${entry.userName} · ${entry.reason}`);
    const ops = opsChannel(g);
    if (ops && body.quiet !== true) await postBanLog(client, guildId, ops, entry);
    return { ban: plain(entry) };
  }

  if (what === "unban" && method === "POST") {
    need(g);
    const input = str(body.player, "player", 40);
    const player = /^\d+$/.test(input) && g.bans[input] ? { id: Number(input), name: g.bans[input].userName } : await lookupPlayer(input);
    if (!player) throw new UserError(t.banUnknownPlayer(input.trim().slice(0, 40)));
    const entry = await unbanPlayer(guildId, player, by);
    audit(guildId, by, "unban", entry.userName);
    if (entry.message) await editRef(client, entry.message, banDoneView({ ...entry, by, at: Date.now() }, true));
    return { ban: plain(entry) };
  }

  if (what === "restart" && method === "POST") {
    need(g);
    const scope: RestartScope = body.scope === "all" ? "all" : "old";
    await restartServers(guildId, scope);
    audit(guildId, by, "restart", scope === "all" ? "every server" : "outdated servers");
    await show(ctx, g, restartDoneView(scope, by));
    return { scope };
  }

  if (what === "config") {
    if (method === "GET" && !arg) return { config: g.liveConfig };
    if (method === "PUT" && arg) {
      need(g);
      const v = body.value;
      if (!["string", "number", "boolean"].includes(typeof v)) throw new ApiError(400, "bad_request", "« value » : texte, nombre ou booléen");
      const { key, value } = await setConfig(guildId, decodeURIComponent(arg), String(v));
      audit(guildId, by, "config.set", `${key} = ${String(value).slice(0, 60)}`);
      await show(ctx, g, configSetView(key, value, by));
      return { key, value };
    }
    if (method === "DELETE" && arg) {
      need(g);
      const key = await removeConfig(guildId, decodeURIComponent(arg));
      audit(guildId, by, "config.remove", key);
      await show(ctx, g, configRemovedView(key, by));
      return { key };
    }
  }

  // Galerie de l'interface (brickops ui-test) : chaque écran, numéroté, dans un salon à relire. Réponse tout de suite, envoi en arrière-plan.
  if (what === "gallery" && method === "POST") {
    const target = await findChannel(client, guildId, typeof body.channel === "string" && body.channel.trim() ? body.channel : "ui-test");
    const only = Array.isArray(body.only) ? body.only.map((v) => String(v).padStart(2, "0")) : null;
    const me = client.user?.id ?? guildId;
    const items = (
      await gallery({
        users: [me, me],
        announcements: g.config.channels.announcements ?? target,
        stats: g.config.channels.stats ?? target,
        reports: g.config.channels.reports ?? target,
        role: g.config.layout?.roleId ?? guildId,
        appId: client.application?.id ?? me,
        guildId,
      })
    ).filter((item) => !only || only.includes(item.id) || only.includes(item.slug));
    if (!items.length) throw new ApiError(400, "bad_request", "Aucun écran ne correspond à « only ».");
    void (async () => {
      for (const item of items) {
        await post(client, target, message([text(`### ${item.id} · ${item.title}`)]));
        if (!(await post(client, target, inert(item.payload)))) await post(client, target, message([text(t.galleryFailed)]));
      }
    })().catch((err) => console.warn("Galerie :", (err as Error).message));
    audit(guildId, by, "message", `UI gallery · ${items.length} screens`);
    return { status: 202, channel: target, count: items.length, screens: items.map((i) => `${i.id} ${i.slug}`) };
  }

  // Message libre dans un salon du serveur : « ops », « announcements », « stats », « reports », « dev », ou l'identifiant d'un salon.
  if (what === "message" && method === "POST") {
    const content = str(body.text, "text", 1800);
    const name = typeof body.channel === "string" ? body.channel : "ops";
    const named: Record<string, string | undefined> = { ops: opsChannel(g), dev: g.config.channels.dev, ...g.config.channels };
    const channelId = /^\d{15,25}$/.test(name) ? name : named[name];
    if (!channelId) throw new ApiError(400, "no_channel", `Pas de salon « ${name.slice(0, 30)} » sur ce serveur.`);
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !("guildId" in channel) || channel.guildId !== guildId) throw new ApiError(400, "no_channel", "Ce salon n'est pas sur ce serveur.");
    const sent = await post(client, channelId, message([card(null, [text(content), fields([[t.fBy, t.who(by)]])])]));
    if (!sent) throw new ApiError(503, "cannot_post", "Le bot ne peut pas écrire dans ce salon.");
    audit(guildId, by, "message", content);
    return { status: 201, message: sent };
  }

  throw new ApiError(404, "not_found");
}

/** Flux d'événements en direct (Server-Sent Events). Une ligne de vie toutes les 25 s garde la connexion ouverte. */
function stream(req: IncomingMessage, res: ServerResponse, url: URL) {
  const filter = filterOf(url);
  const from = Number(req.headers["last-event-id"] ?? url.searchParams.get("after") ?? lastSeq());
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
  const send = (e: HubEvent) => res.write(`id: ${e.seq}\nevent: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
  res.write(": brickops\n\n");
  for (const e of eventsAfter(Number.isFinite(from) ? from : lastSeq(), filter)) send(e);
  const listener = (e: HubEvent) => {
    if (matches(e, filter)) send(e);
  };
  hub.on("event", listener);
  const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
  req.on("close", () => {
    hub.off("event", listener);
    clearInterval(ping);
  });
}

function filterOf(url: URL) {
  const guild = url.searchParams.get("guild");
  const types = url.searchParams.get("types");
  return {
    guildId: guild ? (guild === "default" ? resolveGuild("default")[0] : guild) : undefined,
    types: types ? types.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
  };
}

/** Nom du script dans le journal : lettres, chiffres, - et _ (sinon « script »). */
const clientName = (req: IncomingMessage) => {
  const raw = String(req.headers["x-brickops-client"] ?? "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(raw) ? raw : "script";
};

export function startApi(client: Client, port: number, key: string) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const method = req.method ?? "GET";
    try {
      if (method === "GET" && url.pathname === "/health") return reply(res, 200, { ok: true });
      const token = /^Bearer (.{24,200})$/.exec(req.headers.authorization ?? "")?.[1];
      if (!token || !safeEqual(token, key)) return reply(res, 401, { ok: false, error: "unauthorized" });
      if (!allow("api", 600, 120)) return reply(res, 429, { ok: false, error: "slow_down" });

      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] !== "v1") throw new ApiError(404, "not_found");
      if (parts[1] === "events" && method === "GET") {
        if (parts[2] === "stream") return stream(req, res, url);
        const after = Number(url.searchParams.get("after") ?? 0);
        return reply(res, 200, { ok: true, last: lastSeq(), events: eventsAfter(Number.isFinite(after) ? after : 0, filterOf(url)) });
      }
      if (parts[1] === "guilds" && !parts[2] && method === "GET") {
        return reply(res, 200, { ok: true, guilds: allGuilds().map(([id, g]) => guildSummary(client, id, g)) });
      }
      if (parts[1] === "guilds" && parts[2]) {
        const body = method === "GET" || method === "DELETE" ? {} : await readJson(req).catch(() => undefined);
        if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError(400, "bad_body", "Corps JSON attendu.");
        const by = `api:${clientName(req)}`;
        const { status = 200, ...out } = await guildRoute({ client, by, body: body as Record<string, unknown>, url }, method, parts[2], parts.slice(3));
        return reply(res, status, { ok: true, ...out });
      }
      throw new ApiError(404, "not_found");
    } catch (err) {
      if (res.headersSent) return;
      if (err instanceof ApiError) return reply(res, err.status, { ok: false, error: err.code, message: err.message });
      if (err instanceof NotConnected) return reply(res, 409, { ok: false, error: "not_connected", message: t.notConnected });
      if (err instanceof UserError) return reply(res, 400, { ok: false, error: "refused", message: err.message, hint: err.hint ?? null });
      console.error("API :", err);
      return reply(res, 500, { ok: false, error: "internal", message: (err as Error).message?.slice(0, 200) ?? null });
    }
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 15_000;
  // Toujours en local : l'API agit comme un admin, elle ne doit jamais être joignable de l'extérieur.
  server.listen(port, "127.0.0.1", () => console.log(`API d'extensions : 127.0.0.1:${port}`));
  return server;
}
