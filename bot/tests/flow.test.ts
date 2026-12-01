/**
 * Parcours complet sans Discord ni Roblox : on simule les deux (salons, interactions, Open Cloud, API publiques)
 * et on fait passer les vraies commandes, boutons, menus et fenêtres par le routeur du bot.
 *   npm test
 */
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHmac } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { promisify } from "node:util";
import { ChannelType, PermissionFlagsBits } from "discord.js";

// L'environnement doit être prêt avant de charger le stockage (son dossier est lu au chargement).
const dataDir = mkdtempSync(join(tmpdir(), "liveops-test-"));
process.env.DATA_DIR = dataDir;
process.env.PUBLIC_URL = "https://bot.example.com";

const { initCrypto } = await import("../src/lib/crypto");
const { loadStore, guild, flushStore } = await import("../src/store");
const { usePreviewEmojis } = await import("../src/ui/emoji");
const { validateMessage } = await import("../src/ui/validate");
const { handleInteraction } = await import("../src/interactions");
const { startHttp } = await import("../src/http");
const { startApi } = await import("../src/api");
const { webhookSecret } = await import("../src/features/webhooks");
const { eventsAfter } = await import("../src/features/hub");
const { expireCodes } = await import("../src/features/codes");
const { tickEvents } = await import("../src/features/events");
const { pollStats } = await import("../src/features/stats");

initCrypto("test-secret-that-is-long-enough-for-aes-256");
loadStore();
usePreviewEmojis();

const GUILD = "123456789012345678";
const API_KEY = "good-open-cloud-key-0123456789";

// ———————————————————————————————————————— Faux Roblox

type Req = { url: string; method: string; body: any; headers: Record<string, string> };
const requests: Req[] = [];
const realFetch = globalThis.fetch;
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json" } });

globalThis.fetch = (async (input: string | URL | Request, init: RequestInit = {}) => {
  const url = String(input);
  if (url.startsWith("http://127.0.0.1")) return realFetch(input, init);
  const method = init.method ?? "GET";
  const body = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
  const headers = (init.headers ?? {}) as Record<string, string>;
  requests.push({ url, method, body, headers });
  if (url.startsWith("https://apis.roblox.com/universes/v1/places/")) {
    return url.includes("/places/1818/") ? json({ universeId: 5813342910 }) : json({ errors: [{ message: "Not found" }] }, 404);
  }
  if (url.startsWith("https://apis.roblox.com/") && headers["x-api-key"] !== API_KEY) return json({ message: "Invalid API Key" }, 401);
  if (url.startsWith("https://games.roblox.com/v1/games")) {
    return json({ data: [{ id: 5813342910, rootPlaceId: 1818, name: "Tower Tycoon", playing: players, updated: "2026-11-29T10:00:00Z" }] });
  }
  if (url === "https://users.roblox.com/v1/usernames/users") {
    return json({ data: String(body.usernames[0]).toLowerCase() === "player_4821" ? [{ id: 4821133, name: "Player_4821" }] : [] });
  }
  if (url.startsWith("https://users.roblox.com/v1/users/")) return json({ id: 4821133, name: "Player_4821" });
  if (url.includes("/data-stores/LiveOps_CodeUses/entries/") && method === "GET") return json({ value: 42 });
  return json({});
}) as typeof fetch;

let players = 1204;
const cloud = (part: string, method?: string) => requests.filter((r) => r.url.includes(part) && (!method || r.method === method));
const lastCloud = (part: string, method?: string) => cloud(part, method).at(-1);

// ———————————————————————————————————————— Faux Discord

const payloads: { where: string; payload: any }[] = [];
const sent: { channelId: string; id: string; payload: any }[] = [];
const edits: { channelId: string; messageId: string; payload: any }[] = [];
const deletes: { channelId: string; messageId: string }[] = [];
const threads: { id: string; parent: string; name: string }[] = [];
let seq = 0;

const CHANNEL_TYPES: Record<string, ChannelType> = { "901": ChannelType.GuildAnnouncement, "904": ChannelType.GuildText };

function fakeChannel(id: string) {
  return {
    id,
    // Le salon 777… appartient à un autre serveur Discord.
    guildId: id.startsWith("777") ? "777000000000000000" : GUILD,
    type: CHANNEL_TYPES[id] ?? ChannelType.GuildText,
    isSendable: () => true,
    permissionsFor: () => ({ has: () => true }),
    async send(payload: any) {
      const msgId = `m${++seq}`;
      sent.push({ channelId: id, id: msgId, payload });
      payloads.push({ where: `send ${id}`, payload });
      return {
        id: msgId,
        channelId: id,
        crosspost: async () => {},
        startThread: async ({ name }: { name: string }) => {
          const thread = { id: `t${++seq}`, parent: id, name };
          threads.push(thread);
          return { id: thread.id };
        },
      };
    },
    messages: {
      edit: async (messageId: string, payload: any) => {
        edits.push({ channelId: id, messageId, payload });
        payloads.push({ where: `edit ${id}/${messageId}`, payload });
      },
      delete: async (messageId: string) => {
        deletes.push({ channelId: id, messageId });
      },
    },
  };
}

const client: any = { user: { id: "999" }, guilds: { cache: new Map([[GUILD, { name: "Tower Tycoon Community", channels: { cache: new Map([["950", { id: "950", name: "🧪｜ui-test", type: ChannelType.GuildText }]]) } }]]) }, channels: { fetch: async (id: string) => fakeChannel(id) } };

// Faux serveur pour /template : salons, rôles et permissions du bot.
const guildChannels = new Map<string, any>();
const guildRoles = new Map<string, any>();
const roleAdds: { user: string; role: string }[] = [];
let botCanManage = false;
let renamesBlocked = false;
const fakeGuild: any = {
  id: GUILD,
  client,
  features: [],
  members: {
    me: {
      id: "999",
      permissions: { has: (flag: bigint) => botCanManage || (flag !== PermissionFlagsBits.ManageChannels && flag !== PermissionFlagsBits.ManageRoles) },
    },
    addRole: async (o: { user: string; role: string }) => {
      roleAdds.push({ user: o.user, role: o.role });
    },
  },
  roles: {
    cache: guildRoles,
    create: async (o: any) => {
      const role = { id: `r${++seq}`, ...o };
      guildRoles.set(role.id, role);
      return role;
    },
  },
  channels: {
    cache: guildChannels,
    create: async (o: any) => {
      const channel: any = {
        id: `c${++seq}`,
        ...o,
        parentId: o.parent,
        setName: async (name: string) => {
          if (renamesBlocked) throw new Error("rate limited");
          channel.name = name;
        },
      };
      guildChannels.set(channel.id, channel);
      return channel;
    },
  },
};

type Kind = "command" | "autocomplete" | "button" | "channelSelect" | "stringSelect" | "modal";
type Opts = {
  command?: string;
  sub?: string;
  options?: Record<string, string>;
  focused?: string;
  customId?: string;
  values?: string[];
  fields?: Record<string, string>;
  messageId?: string;
  staff?: boolean;
};

async function run(kind: Kind, o: Opts) {
  const calls: { method: string; payload?: any }[] = [];
  const record = (method: string, payload?: any) => {
    calls.push({ method, payload });
    if (payload && ["reply", "editReply", "update", "followUp"].includes(method)) payloads.push({ where: `${method} ${o.customId ?? o.command}`, payload });
  };
  const i: any = {
    id: `i${++seq}`,
    guildId: GUILD,
    guild: fakeGuild,
    applicationId: "999",
    channelId: "902",
    locale: "fr",
    guildLocale: "en-US",
    user: { id: "111", username: "theo" },
    memberPermissions: { has: () => o.staff !== false },
    client,
    deferred: false,
    replied: false,
    responded: false,
    commandName: o.command,
    customId: o.customId,
    values: o.values,
    message: { id: o.messageId ?? "some-message" },
    inGuild: () => true,
    isChatInputCommand: () => kind === "command",
    isCommand: () => kind === "command",
    isAutocomplete: () => kind === "autocomplete",
    isButton: () => kind === "button",
    isChannelSelectMenu: () => kind === "channelSelect",
    isStringSelectMenu: () => kind === "stringSelect",
    isModalSubmit: () => kind === "modal",
    isMessageComponent: () => kind === "button" || kind === "channelSelect" || kind === "stringSelect",
    isRepliable: () => kind !== "autocomplete",
    isFromMessage: () => true,
    options: {
      getSubcommand: () => o.sub,
      getString: (name: string, required?: boolean) => {
        const v = o.options?.[name];
        if (v === undefined && required) throw new Error(`option manquante : ${name}`);
        return v ?? null;
      },
      getFocused: () => o.focused ?? "",
    },
    fields: { getTextInputValue: (id: string) => o.fields?.[id] ?? "" },
    reply: async (p: any) => {
      record("reply", p);
      i.replied = true;
    },
    deferReply: async (p?: any) => {
      record("deferReply", p);
      i.deferred = true;
    },
    editReply: async (p: any) => {
      record("editReply", p);
      return { id: "reply-1", channelId: "902" };
    },
    deferUpdate: async () => {
      record("deferUpdate");
      i.deferred = true;
    },
    update: async (p: any) => {
      record("update", p);
      i.replied = true;
    },
    followUp: async (p: any) => {
      record("followUp", p);
      return { id: `fu${++seq}`, channelId: "902" };
    },
    deleteReply: async () => record("deleteReply"),
    showModal: async (m: any) => {
      record("showModal", m);
      i.replied = true;
    },
    respond: async (choices: any) => {
      record("respond", choices);
      i.responded = true;
    },
  };
  await handleInteraction(i);
  return calls;
}

const text = (p: any) => JSON.stringify(p?.components ?? p ?? "");
const find = (calls: { method: string; payload?: any }[], method: string) => calls.find((c) => c.method === method);
const isEphemeral = (p: any) => (p.flags & 64) === 64;
const draftFrom = (p: any, prefix: string) => text(p).match(new RegExp(`${prefix}:([A-Za-z0-9_-]+)`))?.[1] ?? "";

after(() => {
  flushStore();
  rmSync(dataDir, { recursive: true, force: true });
});

// ———————————————————————————————————————— Parcours

test("parcours complet d'un studio", async (t) => {
  await t.test("sans jeu connecté, /code create renvoie vers /setup", async () => {
    const calls = await run("command", { command: "code", sub: "create", options: { code: "XMAS", reward: "500 gems" } });
    const reply = find(calls, "reply");
    assert.ok(reply && isEphemeral(reply.payload));
    assert.match(text(reply.payload), /Connect your game first/);
  });

  await t.test("/setup s'affiche en privé, en anglais même pour un Discord en français", async () => {
    const calls = await run("command", { command: "setup" });
    const reply = find(calls, "reply")!;
    assert.ok(isEphemeral(reply.payload));
    assert.match(text(reply.payload), /Setup · 0\/3/);
    for (const label of ["1 · Server", "2 · Game", "3 · Game module", "Build my server", "Create a key", "User Restrictions"]) assert.ok(text(reply.payload).includes(label), label);
    assert.match(text(reply.payload), /"style":3,"custom_id":"setup:build"/, "la prochaine étape est en vert");
    const channels = find(await run("button", { customId: "setup:channels" }), "update")!.payload;
    assert.match(text(channels), /Announcements/, "étiquette au-dessus du menu");
    assert.match(text(find(await run("button", { customId: "setup:back" }), "update")!.payload), /1 · Server/);
    assert.equal(guild(GUILD).config.timezone, "Europe/Paris", "fuseau proposé d'après la langue de Discord");
  });

  await t.test("Connecter ouvre la fenêtre, une clé refusée donne un message clair", async () => {
    const open = await run("button", { customId: "setup:connect" });
    assert.equal(find(open, "showModal")?.payload.custom_id, "setup:connect-modal");
    const bad = await run("modal", { customId: "setup:connect-modal", fields: { universe: "5813342910", apikey: "wrong-key-0123456789abcdef" } });
    assert.match(text(find(bad, "followUp")?.payload), /Roblox refused this API key/);
    assert.equal(guild(GUILD).config.apiKey, undefined);
  });

  await t.test("une bonne clé est essayée, chiffrée, et le nom du jeu lu ; le lien du jeu suffit", async () => {
    const nonsense = await run("modal", { customId: "setup:connect-modal", fields: { universe: "my game", apikey: API_KEY } });
    assert.match(text(find(nonsense, "followUp")?.payload), /Paste your game's link/);
    const calls = await run("modal", { customId: "setup:connect-modal", fields: { universe: "https://www.roblox.com/games/1818/Tower-Tycoon", apikey: API_KEY } });
    assert.match(text(find(calls, "editReply")?.payload), /Connected · `5813342910` · Tower Tycoon/);
    assert.equal(guild(GUILD).config.universeId, "5813342910", "identifiant de lieu converti en identifiant d'expérience");
    assert.ok(lastCloud(":publishMessage", "POST"), "message de test publié");
    assert.equal(lastCloud(":publishMessage")!.body.topic, "liveops.ping");
    assert.ok(lastCloud("/data-stores/LiveOps_Meta/entries/bot", "PATCH"));
    const cfg = guild(GUILD).config;
    assert.ok(cfg.apiKey?.startsWith("v1.") && !cfg.apiKey.includes(API_KEY), "clé chiffrée");
    assert.equal(cfg.gameName, "Tower Tycoon");
  });

  await t.test("choisir les salons ; le panneau de stats se publie tout seul", async () => {
    await run("channelSelect", { customId: "setup:ch:announcements", values: ["901"] });
    await run("channelSelect", { customId: "setup:ch:stats", values: ["903"] });
    await run("channelSelect", { customId: "setup:ch:reports", values: ["904"] });
    const tz = await run("stringSelect", { customId: "setup:tz", values: ["America/New_York"] });
    assert.ok(find(tz, "update"));
    const cfg = guild(GUILD).config;
    assert.deepEqual(cfg.channels, { announcements: "901", stats: "903", reports: "904" });
    assert.equal(cfg.timezone, "America/New_York");
    const panel = sent.find((s) => s.channelId === "903");
    assert.ok(panel, "panneau publié");
    assert.equal(panel.payload.files?.[0]?.name, "stats.png");
    assert.match(text(panel.payload), /stats:refresh/);
    assert.deepEqual(cfg.statsMessage, { channelId: "903", messageId: panel.id });
  });

  await t.test("/code create : data store, compteur, message aux serveurs, annonce, carte du staff", async () => {
    const before = Date.now();
    const calls = await run("command", { command: "code", sub: "create", options: { code: "xmas", reward: "500 gems", duration: "48h" } });
    assert.ok(find(calls, "deferReply") && !find(calls, "deferReply")!.payload, "réponse publique");
    const entry = lastCloud("/data-stores/LiveOps_Codes/entries/XMAS", "PATCH")!;
    assert.equal(entry.body.value.code, "XMAS");
    assert.equal(entry.body.value.amount, 500);
    assert.equal(entry.body.value.item, "gems");
    assert.equal(entry.body.value.active, true);
    assert.ok(Math.abs(entry.body.value.expiresAt - Math.floor(before / 1000) - 48 * 3600) < 5);
    assert.equal(lastCloud("/data-stores/LiveOps_CodeUses/entries/XMAS", "PATCH")!.body.value, 0);
    assert.equal(JSON.parse(lastCloud(":publishMessage")!.body.message).code, "XMAS");
    const ann = sent.find((s) => s.channelId === "901");
    assert.ok(ann && /Redeem in game/.test(text(ann.payload)), "annonce publiée");
    assert.equal(ann.payload.files?.[0]?.name, "code-xmas.png");
    const card = find(calls, "editReply")!.payload;
    assert.match(text(card), /`XMAS` is live/);
    assert.match(text(card), /Posted in/);
    assert.doesNotMatch(text(card), /"-# /, "pas de sous-titre");
    assert.deepEqual(guild(GUILD).codes.XMAS.message, { channelId: "902", messageId: "reply-1" });
  });

  await t.test("doublon et nom invalide refusés avant d'appeler Roblox", async () => {
    const count = requests.length;
    const dup = await run("command", { command: "code", sub: "create", options: { code: "XMAS", reward: "1 gem" } });
    assert.match(text(find(dup, "reply")?.payload), /already exists/);
    const bad = await run("command", { command: "code", sub: "create", options: { code: "X!", reward: "1 gem" } });
    assert.match(text(find(bad, "reply")?.payload), /3 to 20 letters/);
    const dur = await run("command", { command: "code", sub: "create", options: { code: "SNOW", reward: "1 gem", duration: "soon" } });
    assert.match(text(find(dur, "reply")?.payload), /Write the duration/);
    assert.equal(requests.length, count);
  });

  await t.test("saisie automatique, compteur, copie pour les joueurs, permission sur les boutons", async () => {
    const ac = await run("autocomplete", { command: "code", focused: "xm" });
    assert.deepEqual(find(ac, "respond")!.payload.map((c: any) => c.value), ["XMAS"]);
    const refresh = await run("button", { customId: "code:refresh:XMAS", messageId: "reply-1" });
    assert.match(text(find(refresh, "editReply")?.payload), /42/);
    assert.equal(guild(GUILD).codes.XMAS.uses, 42);
    const copy = await run("button", { customId: "code:copy:XMAS", staff: false });
    assert.ok(isEphemeral(find(copy, "reply")!.payload));
    assert.match(text(find(copy, "reply")!.payload), /XMAS/);
    const denied = await run("button", { customId: "code:end:XMAS", staff: false });
    assert.match(text(find(denied, "reply")?.payload), /Manage Server permission/);
    assert.equal(guild(GUILD).codes.XMAS.status, "active");
  });

  await t.test("/event create puis Schedule : programme écrit, carte du staff et annonce", async () => {
    const draft = await run("command", { command: "event", sub: "create", options: { name: "double-xp", when: "saturday 3pm", duration: "2h" } });
    const confirm = find(draft, "reply")!.payload;
    assert.ok(isEphemeral(confirm));
    assert.match(text(confirm), /Double XP/);
    const draftId = draftFrom(confirm, "event:confirm");
    const calls = await run("button", { customId: `event:confirm:${draftId}` });
    assert.ok(find(calls, "deleteReply"), "confirmation retirée");
    const schedule = lastCloud("/data-stores/LiveOps_Events/entries/schedule", "PATCH")!.body.value;
    assert.equal(schedule.events.length, 1);
    assert.equal(schedule.events[0].kind, "double-xp");
    assert.equal(schedule.events[0].name, "Double XP");
    assert.equal(schedule.events[0].endsAt - schedule.events[0].startsAt, 7200);
    assert.equal(JSON.parse(lastCloud(":publishMessage")!.body.message).t, "schedule");
    const ev = Object.values(guild(GUILD).events)[0];
    assert.equal(ev.status, "scheduled");
    assert.ok(ev.message && ev.announcement);
    assert.equal(new Date(ev.startsAt).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", hour: "numeric" }), "Saturday 3 PM");
  });

  await t.test("Start now puis End now : le jeu suit, l'annonce est republiée au démarrage", async () => {
    const ev = Object.values(guild(GUILD).events)[0];
    const firstAnnouncement = ev.announcement!.messageId;
    const start = await run("button", { customId: `event:start:${ev.id}`, messageId: ev.message!.messageId });
    assert.match(text(find(start, "editReply")?.payload), /Live now/);
    assert.ok(deletes.some((d) => d.messageId === firstAnnouncement), "ancienne annonce retirée");
    assert.notEqual(ev.announcement!.messageId, firstAnnouncement);
    const live = lastCloud("/data-stores/LiveOps_Events/entries/schedule", "PATCH")!.body.value.events[0];
    assert.ok(Math.abs(live.startsAt - Date.now() / 1000) < 5);
    const end = await run("button", { customId: `event:end:${ev.id}`, messageId: ev.message!.messageId });
    assert.match(text(find(end, "editReply")?.payload), /Ended/);
    assert.equal(lastCloud("/data-stores/LiveOps_Events/entries/schedule", "PATCH")!.body.value.events.length, 0);
    assert.match(text(edits.at(-1)?.payload), /Ended/);
  });

  await t.test("/ban : joueur retrouvé, confirmation, ban Open Cloud, journal avec Unban", async () => {
    const unknown = await run("command", { command: "ban", options: { player: "Nobody_123", duration: "7d", reason: "x" } });
    assert.match(text(find(unknown, "editReply")?.payload), /No Roblox player named/);
    const badDuration = await run("command", { command: "ban", options: { player: "Player_4821", duration: "forever-ish", reason: "x" } });
    assert.match(text(find(badDuration, "editReply")?.payload), /Write the duration like `1d`/);
    const draft = await run("command", { command: "ban", options: { player: "player_4821", duration: "7d", reason: "Exploiting" } });
    const confirm = find(draft, "editReply")!.payload;
    assert.match(text(confirm), /Ban Player.*4821\?/);
    const calls = await run("button", { customId: `ban:confirm:${draftFrom(confirm, "ban:confirm")}` });
    const ban = lastCloud("/user-restrictions/4821133", "PATCH")!;
    assert.match(ban.url, /updateMask=gameJoinRestriction/);
    assert.equal(ban.body.gameJoinRestriction.active, true);
    assert.equal(ban.body.gameJoinRestriction.duration, "604800s");
    assert.equal(ban.body.gameJoinRestriction.displayReason, "Exploiting");
    assert.ok(find(calls, "deleteReply"));
    const log = sent.at(-1)!;
    assert.match(text(log.payload), /4821 banned/);
    assert.match(text(log.payload), /ban:unban:4821133/);
    assert.equal(guild(GUILD).bans["4821133"].message?.messageId, log.id);
  });

  await t.test("/unban : saisie automatique, levée du ban, journal mis à jour", async () => {
    const ac = await run("autocomplete", { command: "unban", focused: "play" });
    assert.deepEqual(find(ac, "respond")!.payload.map((c: any) => c.value), ["4821133"]);
    const banLog = guild(GUILD).bans["4821133"].message!;
    const calls = await run("command", { command: "unban", options: { player: "4821133" } });
    assert.equal(lastCloud("/user-restrictions/4821133", "PATCH")!.body.gameJoinRestriction.active, false);
    assert.match(text(find(calls, "editReply")?.payload), /4821 unbanned/);
    assert.ok(edits.some((e) => e.messageId === banLog.messageId && /4821 unbanned/.test(text(e.payload))));
    assert.equal(guild(GUILD).bans["4821133"].active, false);
  });

  await t.test("Get module : fichier prêt à coller, avec l'adresse et la clé de ce serveur", async () => {
    const calls = await run("button", { customId: "setup:module" });
    const reply = find(calls, "reply")!.payload;
    assert.ok(isEphemeral(reply));
    const file = reply.files[0];
    assert.equal(file.name, "LiveOps.server.luau");
    const source = file.attachment.toString("utf8");
    const secret = guild(GUILD).config.moduleSecret!;
    assert.ok(source.includes('endpoint = "https://bot.example.com"'));
    assert.ok(source.includes(`token = "${GUILD}.${secret}"`));
    assert.ok(!source.includes("{{"), "plus de marqueur à remplacer");
  });

  await t.test("Get module sans adresse publique : le module est donné quand même, avec ce qui marche et ce qui attend", async () => {
    const saved = process.env.PUBLIC_URL;
    delete process.env.PUBLIC_URL;
    try {
      const reply = find(await run("button", { customId: "setup:module" }), "reply")!.payload;
      const source = reply.files[0].attachment.toString("utf8");
      assert.ok(source.includes('endpoint = ""'));
      assert.ok(source.includes(`token = "${GUILD}.${guild(GUILD).config.moduleSecret}"`));
      assert.match(text(reply), /isn't hosted yet/);
      const plugin = await run("button", { customId: "studio:plugin" });
      assert.match(text(find(plugin, "reply")!.payload), /no public address/, "le plugin, lui, a besoin de l'adresse");
    } finally {
      process.env.PUBLIC_URL = saved;
    }
  });

  await t.test("module en jeu : authentification, démarrage d'un serveur, signalements", async () => {
    const server = startHttp(client, 0);
    await once(server, "listening");
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const auth = `Bearer ${GUILD}.${guild(GUILD).config.moduleSecret}`;
    const call = (path: string, body: unknown, token = auth) =>
      realFetch(`${base}${path}`, { method: "POST", headers: { "content-type": "application/json", authorization: token }, body: JSON.stringify(body) });
    try {
      assert.equal((await realFetch(`${base}/health`)).status, 200);
      assert.equal((await call("/v1/hello", {}, `Bearer ${GUILD}.not-the-right-secret-at-all`)).status, 401);
      assert.equal((await call("/v1/hello", { placeId: 1818, placeVersion: 214, jobId: "07c3e1a2-5b6d" })).status, 200);
      assert.ok(guild(GUILD).config.moduleSeenAt);
      assert.equal(guild(GUILD).stats.version, "v214");

      const report = {
        reporterId: 1290554,
        reporterName: "Player_1290",
        reportedId: 4821133,
        reportedName: "Player_4821",
        reason: "Exploiting",
        comment: "Flying around [click](https://evil.example) @everyone",
        placeId: 1818,
        jobId: "07c3e1a2-5b6d-4e8f-9a0b-1c2d3e4f5a6b",
      };
      const first = await call("/v1/report", report);
      assert.equal(first.status, 200);
      const { id } = (await first.json()) as { id: number };
      const posted = sent.find((s) => s.channelId === "904")!;
      assert.match(text(posted.payload), new RegExp(`#${id} · `));
      assert.match(text(posted.payload), /Join server/);
      assert.ok(text(posted.payload).includes(String.raw`\\[click](https`), "lien déguisé neutralisé : l'adresse reste visible");
      const thread = threads.find((th) => th.parent === "904")!;
      assert.match(thread.name, /Player_4821/);
      assert.equal(guild(GUILD).reports[String(id)].threadId, thread.id);

      const again = await call("/v1/report", { ...report, reporterId: 777, reporterName: "Player_777", reason: "Speed" });
      assert.equal(((await again.json()) as { id: number }).id, id, "même fil pour le même joueur");
      assert.match(text(sent.at(-1)!.payload), /By\*\*.*Player.*777/);
      assert.equal(sent.at(-1)!.channelId, thread.id);

      assert.equal((await call("/v1/report", { ...report, reportedName: "bad name!" })).status, 400);
      assert.equal((await call("/v1/report", { ...report, reportedId: report.reporterId })).status, 400);

      const modal = await run("button", { customId: `report:ban:${id}` });
      assert.equal(find(modal, "showModal")!.payload.custom_id, `report:ban-modal:${id}`);
      const banned = await run("modal", { customId: `report:ban-modal:${id}`, fields: { duration: "1d", reason: "Flying" } });
      assert.equal(lastCloud("/user-restrictions/4821133", "PATCH")!.body.gameJoinRestriction.duration, "86400s");
      assert.match(text(find(banned, "editReply")?.payload), /Banned/);
      assert.equal(sent.at(-1)!.channelId, thread.id, "journal du ban dans le fil");
      assert.equal(guild(GUILD).reports[String(id)].status, "banned");
    } finally {
      server.close();
    }
  });

  await t.test("End code depuis la carte du staff : jeu prévenu, annonce mise à jour", async () => {
    const xmas = guild(GUILD).codes.XMAS;
    const calls = await run("button", { customId: "code:end:XMAS", messageId: xmas.message!.messageId });
    assert.equal(lastCloud("/data-stores/LiveOps_Codes/entries/XMAS", "PATCH")!.body.value.active, false);
    assert.match(text(find(calls, "editReply")?.payload), /`XMAS` ended/);
    assert.ok(edits.some((e) => e.messageId === xmas.announcement!.messageId && /Ended/.test(text(e.payload))));
  });

  await t.test("tâches de fond : code expiré, événement qui démarre puis finit, stats", async () => {
    await run("command", { command: "code", sub: "create", options: { code: "SNOW", reward: "1 pet egg", duration: "1h" } });
    const snow = guild(GUILD).codes.SNOW;
    snow.expiresAt = Date.now() - 1000;
    await expireCodes(client, GUILD);
    assert.equal(snow.status, "ended");
    assert.ok(edits.some((e) => e.messageId === snow.message!.messageId && /`SNOW` expired/.test(text(e.payload))));

    const g = guild(GUILD);
    g.events.soon = { id: "soon", kind: "x2-coins", name: "X2 Coins", startsAt: Date.now() - 1000, durationSec: 3600, status: "scheduled", createdBy: "111" };
    await tickEvents(client, GUILD);
    assert.equal(g.events.soon.status, "live");
    assert.ok(g.events.soon.announcement, "annonce « is live » publiée");
    g.events.soon.durationSec = 1;
    await tickEvents(client, GUILD);
    assert.equal(g.events.soon.status, "ended");

    players = 2600;
    await pollStats(client);
    assert.equal(g.stats.online, 2600);
    assert.equal(g.stats.record, 2600);
    assert.ok(edits.some((e) => e.messageId === g.config.statsMessage!.messageId), "panneau modifié");
  });

  await t.test("/stats panel republie le panneau et retire l'ancien", async () => {
    const old = guild(GUILD).config.statsMessage!;
    const calls = await run("command", { command: "stats", sub: "panel" });
    assert.match(text(find(calls, "editReply")?.payload), /Live stats posted in/);
    assert.ok(deletes.some((d) => d.messageId === old.messageId));
    assert.notEqual(guild(GUILD).config.statsMessage!.messageId, old.messageId);
  });

  await t.test("/template : aperçu, choix du style, permissions manquantes", async () => {
    const open = await run("command", { command: "template" });
    const view = find(open, "reply")!.payload;
    assert.ok(isEphemeral(view));
    assert.match(text(view), /INFORMATION/);
    assert.match(text(view), /📢｜announcements/);
    assert.match(text(view), /template:create:bar/);
    const plain = await run("stringSelect", { customId: "template:style", values: ["plain"] });
    assert.match(text(find(plain, "update")?.payload), /template:create:plain/);
    assert.doesNotMatch(text(find(plain, "update")?.payload).split("template:style")[0], /📢｜/);

    const refused = await run("button", { customId: "template:create:bar" });
    const perms = find(refused, "editReply")!.payload;
    assert.match(text(perms), /Manage Channels and Manage Roles/);
    assert.match(text(perms), new RegExp(`permissions=\\d+&guild_id=${GUILD}`));
    assert.equal(guildChannels.size, 0, "rien n'est créé sans les permissions");
  });

  await t.test("/template : le bot crée le serveur, le rôle Staff, et se branche sur ses salons", async () => {
    botCanManage = true;
    const before = sent.length;
    const calls = await run("button", { customId: "template:create:bar" });
    const all = [...guildChannels.values()];
    const byName = (name: string) => all.find((c) => c.name === name);
    assert.equal(all.filter((c) => c.type === ChannelType.GuildCategory).length, 4);
    assert.equal(all.filter((c) => c.type !== ChannelType.GuildCategory).length, 11);
    for (const name of ["INFORMATION", "COMMUNITY", "STAFF", "VOICE", "📜｜rules", "📢｜announcements", "📊｜live-stats", "💬｜general", "🔧｜game-ops", "🚩｜reports", "🔊｜Lounge"]) {
      assert.ok(byName(name), `salon « ${name} »`);
    }
    assert.equal(byName("🔊｜Lounge").type, ChannelType.GuildVoice);
    assert.equal(byName("📢｜announcements").parent, byName("INFORMATION").id);

    const role = [...guildRoles.values()][0];
    assert.equal(role.name, "Staff");
    assert.deepEqual(roleAdds, [{ user: "111", role: role.id }]);
    const denied = (channel: any, id: string) => channel.permissionOverwrites.find((o: any) => o.id === id)?.deny ?? [];
    const allowed = (channel: any, id: string) => channel.permissionOverwrites.find((o: any) => o.id === id)?.allow ?? [];
    assert.ok(denied(byName("🚩｜reports"), GUILD).includes(PermissionFlagsBits.ViewChannel), "staff : caché à @everyone");
    assert.ok(allowed(byName("🚩｜reports"), role.id).includes(PermissionFlagsBits.ViewChannel), "staff : visible par le rôle");
    assert.ok(allowed(byName("🚩｜reports"), "999").includes(PermissionFlagsBits.SendMessages), "le bot peut y écrire");
    assert.ok(denied(byName("📢｜announcements"), GUILD).includes(PermissionFlagsBits.SendMessages), "annonces en lecture seule");
    assert.equal(byName("💬｜general").permissionOverwrites, undefined, "salons ouverts sans réglage particulier");

    const cfg = guild(GUILD).config;
    assert.deepEqual(
      { announcements: cfg.channels.announcements, stats: cfg.channels.stats, reports: cfg.channels.reports },
      { announcements: byName("📢｜announcements").id, stats: byName("📊｜live-stats").id, reports: byName("🚩｜reports").id },
    );
    const posted = sent.slice(before);
    assert.ok(posted.some((m) => m.channelId === byName("🔧｜game-ops").id && /\/code create/.test(text(m.payload))), "commandes affichées dans game-ops");
    assert.ok(posted.some((m) => m.channelId === byName("📊｜live-stats").id && m.payload.files?.[0]?.name === "stats.png"), "panneau de stats déplacé");
    const done = find(calls, "editReply")!.payload;
    assert.match(text(done), /Server ready/);
    assert.match(text(done), /11 channels created/);

    await run("command", { command: "code", sub: "create", options: { code: "WINTER", reward: "100 coins" } });
    assert.equal(sent.at(-1)!.channelId, byName("📢｜announcements").id, "les codes s'annoncent dans le nouveau salon");
  });

  await t.test("/template relancé : renomme ses salons dans le nouveau style, sans doublon", async () => {
    const count = guildChannels.size;
    const dot = await run("button", { customId: "template:create:dot" });
    assert.equal(guildChannels.size, count, "aucun salon en double");
    assert.ok([...guildChannels.values()].some((c) => c.name === "📢・announcements"));
    assert.match(text(find(dot, "editReply")?.payload), /11 renamed/);
    assert.equal(guild(GUILD).config.layout?.style, "dot");
    const same = await run("button", { customId: "template:create:dot" });
    assert.match(text(find(same, "editReply")?.payload), /already in place/);
    renamesBlocked = true;
    const blocked = await run("button", { customId: "template:create:plain" });
    assert.match(text(find(blocked, "editReply")?.payload), /11 channels couldn't be renamed yet/);
    renamesBlocked = false;
  });

  await t.test("/template après une perte de données : reprend ses salons et son rôle d'après leur nom", async () => {
    const channels = guildChannels.size;
    const roles = guildRoles.size;
    const announcements = guild(GUILD).config.layout!.channels.announcements;
    delete guild(GUILD).config.layout;
    guild(GUILD).config.channels = {};
    const again = await run("button", { customId: "template:create:dot" });
    assert.equal(guildChannels.size, channels, "aucun salon en double");
    assert.equal(guildRoles.size, roles, "aucun rôle Staff en double");
    assert.equal(guild(GUILD).config.layout!.channels.announcements, announcements);
    assert.equal(guild(GUILD).config.channels.announcements, announcements, "le bot se rebranche sur ses salons");
    assert.doesNotMatch(text(find(again, "editReply")?.payload), /created/);
  });

  await t.test("/help liste toutes les commandes, par groupe", async () => {
    const body = text(find(await run("command", { command: "help" }), "reply")!.payload);
    for (const cmd of ["/announce", "/config set", "/servers", "/restart", "/kick", "/player", "/errors", "/studio", "/status", "/audit"]) assert.ok(body.includes(cmd), cmd);
  });

  await t.test("/announce : message envoyé à tous les serveurs", async () => {
    const calls = await run("command", { command: "announce", options: { message: "  Double XP   starts now! " } });
    assert.equal(lastCloud(":publishMessage")!.body.topic, "liveops.control");
    assert.deepEqual(JSON.parse(lastCloud(":publishMessage")!.body.message), { t: "announce", text: "Double XP starts now!" });
    assert.match(text(find(calls, "editReply")!.payload), /Announcement sent/);
    const short = await run("command", { command: "announce", options: { message: "x" } });
    assert.match(text(find(short, "followUp")!.payload), /2 to 200/);
  });

  await t.test("/config : data store, serveurs prévenus, types, liste, saisie automatique, suppression", async () => {
    const set = await run("command", { command: "config", sub: "set", options: { key: "XP_Multiplier", value: "2" } });
    assert.equal(lastCloud("/data-stores/LiveOps_Config/entries/values", "PATCH")!.body.value.values.xp_multiplier, 2);
    assert.equal(JSON.parse(lastCloud(":publishMessage")!.body.message).t, "config");
    assert.match(text(find(set, "editReply")!.payload), /xp_multiplier/);
    await run("command", { command: "config", sub: "set", options: { key: "motd", value: "Hello builders" } });
    await run("command", { command: "config", sub: "set", options: { key: "pvp", value: "off" } });
    assert.deepEqual(guild(GUILD).liveConfig, { xp_multiplier: 2, motd: "Hello builders", pvp: false });
    const bad = await run("command", { command: "config", sub: "set", options: { key: "2fast", value: "1" } });
    assert.match(text(find(bad, "followUp")!.payload), /start with a letter/);
    const list = find(await run("command", { command: "config", sub: "list" }), "reply")!.payload;
    assert.ok(isEphemeral(list));
    assert.match(text(list), /motd/);
    const auto = await run("autocomplete", { command: "config", focused: "xp" });
    assert.deepEqual(find(auto, "respond")!.payload, [{ name: "xp_multiplier", value: "xp_multiplier" }]);
    await run("command", { command: "config", sub: "remove", options: { key: "pvp" } });
    assert.equal("pvp" in guild(GUILD).liveConfig, false);
    assert.equal("pvp" in lastCloud("/data-stores/LiveOps_Config/entries/values", "PATCH")!.body.value.values, false);
  });

  await t.test("/kick et /player", async () => {
    const calls = await run("command", { command: "kick", options: { player: "Player_4821", reason: "AFK farming" } });
    assert.deepEqual(JSON.parse(lastCloud(":publishMessage")!.body.message), { t: "kick", userId: 4821133, reason: "AFK farming" });
    assert.match(text(find(calls, "editReply")!.payload), /kicked/);
    const unknown = await run("command", { command: "kick", options: { player: "nobody" } });
    assert.match(text(find(unknown, "followUp")!.payload), /No Roblox player/);
    const profile = find(await run("command", { command: "player", options: { name: "Player_4821" } }), "editReply")!.payload;
    assert.match(text(profile), /4821133/);
    assert.match(text(profile), /Reports here/);
  });

  await t.test("module : battements, /servers, versions en retard, /restart, erreurs du jeu", async () => {
    const server = startHttp(client, 0);
    await once(server, "listening");
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const call = (path: string, body: unknown) =>
      realFetch(`${base}${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${GUILD}.${guild(GUILD).config.moduleSecret}` },
        body: JSON.stringify(body),
      });
    try {
      assert.match(text(find(await run("command", { command: "servers" }), "reply")!.payload), /No server is reporting yet/);
      assert.equal((await call("/v1/heartbeat", { jobId: "bad id!" })).status, 400);
      await call("/v1/heartbeat", { jobId: "aaaa1111-0000", placeVersion: 214, players: 18, maxPlayers: 30, uptime: 7200 });
      await call("/v1/heartbeat", { jobId: "bbbb2222-0000", placeVersion: 215, players: 24, maxPlayers: 30, uptime: 600 });
      await call("/v1/heartbeat", { jobId: "cccc3333-0000", placeVersion: 215, players: 3, maxPlayers: 30, uptime: 60 });
      const list = text(find(await run("command", { command: "servers" }), "reply")!.payload);
      assert.match(list, /3 servers · 45 players/);
      assert.match(list, /1 still on an older version than v215/);
      assert.match(list, /ops:ask:old/);
      const ask = await run("command", { command: "restart", options: { servers: "old" } });
      assert.match(text(find(ask, "reply")!.payload), /Restart outdated servers\?/);
      const denied = await run("button", { customId: "ops:restart:old", staff: false });
      assert.match(text(find(denied, "reply")!.payload), /Manage Server/);
      const done = await run("button", { customId: "ops:restart:old" });
      assert.deepEqual(JSON.parse(lastCloud(":publishMessage")!.body.message), { t: "restart", scope: "old", version: 215 });
      assert.match(text(find(done, "followUp")!.payload), /Restart sent/);
      await call("/v1/heartbeat", { jobId: "aaaa1111-0000", closing: true });
      assert.match(text(find(await run("button", { customId: "ops:servers" }), "update")!.payload), /All on v215/);

      await run("channelSelect", { customId: "studio:ch", values: ["905"] });
      assert.equal(guild(GUILD).config.channels.dev, "905");
      const errors = { placeVersion: 215, items: [{ message: "attempt to index nil with 'Gems'", script: "ServerScriptService.Shop", trace: "ServerScriptService.Shop:42", count: 3 }] };
      assert.equal((await call("/v1/errors", errors)).status, 200);
      assert.match(text(sent.filter((m) => m.channelId === "905").at(-1)!.payload), /New game error/);
      await call("/v1/errors", errors);
      assert.equal(sent.filter((m) => m.channelId === "905").length, 1, "même erreur : comptée, pas republiée");
      assert.match(text(find(await run("command", { command: "errors" }), "reply")!.payload), /6×/);
      assert.equal((await call("/v1/errors", { items: "nope" })).status, 400);
      const cleared = await run("button", { customId: "errors:clear" });
      assert.match(text(find(cleared, "update")!.payload), /No errors reported/);
    } finally {
      server.close();
    }
  });

  await t.test("Studio : plugin, code à usage unique, jeton haché, état, module, notes, désappairage", async () => {
    const server = startHttp(client, 0);
    await once(server, "listening");
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const call = (path: string, body: unknown, token?: string) =>
      realFetch(`${base}${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body),
      });
    try {
      assert.match(text(find(await run("command", { command: "studio" }), "reply")!.payload), /Not paired yet/);
      const file = find(await run("button", { customId: "studio:plugin" }), "reply")!.payload.files[0];
      assert.equal(file.name, "BrickopsStudio.lua");
      const source = file.attachment.toString("utf8");
      assert.ok(source.includes('local ENDPOINT = "https://bot.example.com"'));
      assert.ok(!source.includes("{{"), "plus de marqueur à remplacer");

      const pair = find(await run("button", { customId: "studio:pair" }), "reply")!.payload;
      assert.ok(isEphemeral(pair));
      const code = text(pair).match(/# `([A-Z2-9]{4}) ([A-Z2-9]{4})`/)!;
      assert.equal((await call("/v1/studio/pair", { code: "WRONGCOD" })).status, 401);
      const paired = await call("/v1/studio/pair", { code: `${code[1]} ${code[2]}`.toLowerCase(), user: "theo_dev", place: "Tower Tycoon" });
      assert.equal(paired.status, 200);
      const { token } = (await paired.json()) as { token: string };
      assert.ok(token.startsWith(`st.${GUILD}.`));
      assert.equal((await call("/v1/studio/pair", { code: code[1] + code[2] })).status, 401, "un code ne sert qu'une fois");
      const link = guild(GUILD).config.studio!;
      assert.equal(link.user, "theo_dev");
      assert.ok(!JSON.stringify(guild(GUILD)).includes(token.split(".")[2]), "le jeton n'est stocké nulle part, seulement son empreinte");

      assert.equal((await call("/v1/studio/state", {})).status, 401);
      assert.equal((await call("/v1/studio/state", {}, `st.${GUILD}.wrong-token-wrong-token-wrong`)).status, 401);
      const state = (await (await call("/v1/studio/state", {}, token)).json()) as any;
      assert.equal(state.game, "Tower Tycoon");
      assert.equal(state.config.xp_multiplier, 2);
      assert.equal(state.servers.count, 2);
      assert.ok(!JSON.stringify(state).includes(guild(GUILD).config.moduleSecret!), "l'état ne contient aucun secret");
      const module = (await (await call("/v1/studio/module", {}, token)).json()) as any;
      assert.ok(module.source.includes(`token = "${GUILD}.${guild(GUILD).config.moduleSecret}"`));

      assert.equal((await call("/v1/studio/update", { version: 216, notes: "x" }, token)).status, 400);
      assert.equal((await call("/v1/studio/update", { version: 216, notes: "New map: Volcano. @everyone" }, token)).status, 200);
      const note = sent.filter((m) => m.channelId === "905").at(-1)!;
      assert.match(text(note.payload), /Update v216/);
      assert.match(text(note.payload), /theo/);
      assert.deepEqual(note.payload.allowedMentions, { parse: [] }, "@everyone ne notifie personne");
      assert.match(text(find(await run("command", { command: "studio" }), "reply")!.payload), /Paired with theo/);

      const unpair = await run("button", { customId: "studio:unpair" });
      assert.match(text(find(unpair, "update")!.payload), /Not paired yet/);
      assert.equal((await call("/v1/studio/state", {}, token)).status, 401, "jeton révoqué");
    } finally {
      server.close();
    }
  });

  await t.test("/status : essais réels de la clé, salons, adresse publique, Studio", async () => {
    const body = text(find(await run("command", { command: "status" }), "editReply")!.payload);
    assert.match(body, /Open Cloud key works/);
    assert.match(body, /The key can ban players/);
    assert.match(body, /can reach the bot/);
    assert.match(body, /Studio not paired/);
    assert.ok(cloud("/user-restrictions/1", "GET").length >= 1);
  });

  await t.test("/audit : qui a fait quoi", async () => {
    const reply = find(await run("command", { command: "audit" }), "reply")!.payload;
    assert.ok(isEphemeral(reply));
    for (const label of ["Studio unpaired", "Update notes posted", "Studio paired", "Errors cleared", "Servers restarted", "Kick", "Config removed", "Config set", "Announcement"]) {
      assert.ok(text(reply).includes(label), label);
    }
  });

  await t.test("API d'extensions : clé, lecture, actions au nom du script, messages, événements en direct", async () => {
    const KEY = "extension-key-for-tests-0123456789";
    const server = startApi(client, 0, KEY);
    await once(server, "listening");
    const addr = server.address() as AddressInfo;
    assert.equal(addr.address, "127.0.0.1", "jamais joignable hors de la machine");
    const base = `http://127.0.0.1:${addr.port}`;
    const headers = (key = KEY) => ({ authorization: `Bearer ${key}`, "content-type": "application/json", "x-brickops-client": "milestones" });
    const api = async (path: string, o: { method?: string; body?: unknown; key?: string } = {}) => {
      const res = await realFetch(`${base}${path}`, { method: o.method ?? "GET", headers: headers(o.key), body: o.body === undefined ? undefined : JSON.stringify(o.body) });
      return { status: res.status, body: (await res.json()) as any };
    };
    const ctrl = new AbortController();
    try {
      assert.equal((await api("/v1/guilds", { key: "not-the-key-not-the-key-not-the-key" })).status, 401);
      const list = await api("/v1/guilds");
      assert.deepEqual(list.body.guilds, [{ id: GUILD, name: "Tower Tycoon Community", connected: true, game: { universeId: "5813342910", name: "Tower Tycoon" } }]);
      assert.equal((await api("/v1/guilds/42/stats")).status, 404);
      const overview = await api("/v1/guilds/default");
      assert.equal(overview.status, 200);
      assert.ok(overview.body.stats && overview.body.servers);
      assert.equal(JSON.stringify(overview.body).includes("moduleSecret"), false, "aucun secret dans les réponses");

      // Flux en direct : on s'abonne aux codes, puis un script en crée un.
      const stream = await realFetch(`${base}/v1/events/stream?guild=default&types=code.*`, { headers: headers(), signal: ctrl.signal });
      assert.equal(stream.headers.get("content-type"), "text/event-stream");
      const reader = stream.body!.getReader();
      let received = "";
      const waitFor = async (pattern: RegExp) => {
        const until = Date.now() + 3000;
        while (!pattern.test(received) && Date.now() < until) received += new TextDecoder().decode((await reader.read()).value ?? new Uint8Array());
        return pattern.test(received);
      };

      const before = sent.length;
      const created = await api("/v1/guilds/default/codes", { method: "POST", body: { code: "party1k", reward: "500 coins", duration: "1d" } });
      assert.equal(created.status, 201);
      assert.equal(created.body.code.code, "PARTY1K");
      assert.equal(created.body.code.message, undefined, "pas de références internes");
      assert.equal(lastCloud("/data-stores/LiveOps_Codes/entries/PARTY1K", "PATCH")!.body.value.active, true);
      const ops = guild(GUILD).config.layout!.channels.ops;
      assert.ok(sent.slice(before).some((m) => m.channelId === guild(GUILD).config.channels.announcements && /PARTY1K/.test(text(m.payload))), "annoncé aux joueurs");
      assert.ok(sent.slice(before).some((m) => m.channelId === ops && /PARTY1K/.test(text(m.payload))), "montré au staff dans game-ops");
      assert.ok(await waitFor(/event: code\.create\ndata: .*PARTY1K/), "événement reçu en direct");
      assert.deepEqual(guild(GUILD).audit.at(-1)!.by, "api:milestones");

      const again = await api("/v1/guilds/default/codes", { method: "POST", body: { code: "PARTY1K", reward: "500 coins" } });
      assert.equal(again.status, 400);
      assert.equal(again.body.error, "refused", "mêmes contrôles que la commande Discord");
      assert.equal((await api("/v1/guilds/default/codes", { method: "POST", body: { reward: "x" } })).status, 400);

      const cfg = await api("/v1/guilds/default/config/event_boost", { method: "PUT", body: { value: 3 } });
      assert.equal(cfg.status, 200);
      assert.equal(lastCloud("/data-stores/LiveOps_Config/entries/values", "PATCH")!.body.value.values.event_boost, 3);

      const msg = await api("/v1/guilds/default/message", { method: "POST", body: { text: "Daily report: 1,204 players @everyone" } });
      assert.equal(msg.status, 201);
      const posted = sent.at(-1)!;
      assert.equal(posted.channelId, ops);
      assert.match(text(posted.payload), /Daily report/);
      assert.match(text(posted.payload), /Script `milestones`/);
      assert.deepEqual(posted.payload.allowedMentions, { parse: [] }, "aucune mention ne sonne");
      const foreign = await api("/v1/guilds/default/message", { method: "POST", body: { text: "hi", channel: "777123456789012345" } });
      assert.equal(foreign.status, 400, "pas de message dans le salon d'un autre serveur");

      // Le SDK Python (bibliothèque standard seulement) contre la vraie API.
      const sdk = join(import.meta.dirname, "..", "sdk", "python");
      const script = [
        `import sys; sys.path.insert(0, ${JSON.stringify(sdk)})`,
        "from brickops import Brickops, BrickopsError",
        'bot = Brickops(name="pytest")',
        'print(bot.guilds()[0]["name"])',
        'print(bot.create_code("PYCODE", "10 gems", duration="2h", announce=False)["code"])',
        "try:",
        '    bot.create_code("PYCODE", "10 gems")',
        "except BrickopsError as e:",
        '    print("refused", e.code)',
        'print(bot.set_config("py_flag", True)["value"])',
        'ev = next(e for e in bot.events(types=["code.create"], after=0) if "PYCODE" in e["data"]["detail"])',
        'print(ev["type"], ev["data"]["by"])',
      ].join("\n");
      const py = await promisify(execFile)("python3", ["-I", "-c", script], { env: { ...process.env, BRICKOPS_URL: base, BRICKOPS_KEY: KEY }, timeout: 15_000 }).catch(
        (err) => ({ stdout: "", stderr: String(err) }),
      );
      assert.equal(py.stdout.trim(), ["Tower Tycoon Community", "PYCODE", "refused refused", "True", "code.create api:pytest"].join("\n"), py.stderr);

      // Galerie de l'interface dans le salon de test, trouvé par son nom.
      const before2 = sent.length;
      const publishes = cloud(":publishMessage").length;
      const posted2 = await api("/v1/guilds/default/gallery", { method: "POST", body: { channel: "ui test" } });
      assert.equal(posted2.status, 202);
      assert.equal(posted2.body.channel, "950");
      const count = posted2.body.count as number;
      assert.ok(count >= 45, `${count} écrans`);
      for (let n = 0; n < 100 && sent.length - before2 < count * 2; n++) await new Promise((r) => setTimeout(r, 20));
      const gallerySent = sent.slice(before2).filter((m) => m.channelId === "950");
      assert.equal(gallerySent.length, count * 2, "un numéro, puis l'écran");
      assert.match(text(gallerySent[0].payload), /### 01 · /);
      const ids = gallerySent.flatMap((m) => [...JSON.stringify(m.payload.components).matchAll(/"custom_id":"([^"]+)"/g)].map((x) => x[1]));
      assert.ok(ids.length > 40);
      assert.deepEqual(ids.filter((id) => !id.startsWith("gallery:")), [], "aucun bouton actif dans la galerie");
      const click = await run("button", { customId: "gallery:ops:restart:old" });
      assert.match(text(find(click, "reply")!.payload), /Preview only/);
      assert.equal(cloud(":publishMessage").length, publishes, "un clic dans la galerie ne touche pas au jeu");
      const some = await api("/v1/guilds/default/gallery", { method: "POST", body: { channel: "ui-test", only: ["7", "help"] } });
      assert.deepEqual(some.body.screens, ["07 template-perms", "09 help"]);
      assert.equal((await api("/v1/guilds/default/gallery", { method: "POST", body: { channel: "nowhere" } })).status, 400);
      for (let n = 0; n < 50 && sent.length - before2 < count * 2 + 4; n++) await new Promise((r) => setTimeout(r, 20));

      const polled = await api("/v1/events?after=0&guild=default&types=code.create,config.set");
      assert.deepEqual(
        polled.body.events.slice(-2).map((e: any) => [e.type, e.data.by]),
        [
          ["code.create", "api:pytest"],
          ["config.set", "api:pytest"],
        ],
      );
    } finally {
      ctrl.abort();
      server.closeAllConnections();
      server.close();
    }
  });

  await t.test("Build my server depuis /setup : construit le serveur et coche l'étape", async () => {
    const calls = await run("button", { customId: "setup:build" });
    const view = text(find(calls, "editReply")!.payload);
    assert.match(view, /Codes and events in <#/);
    assert.match(view, /Setup · all set/, "serveur, jeu et module : les trois étapes sont faites à ce stade du parcours");
    assert.match(view, /All set\. Try `\/code create`/);
    const check = await run("button", { customId: "setup:check" });
    assert.match(text(find(check, "editReply")!.payload), /Status/);
  });

  await t.test("bienvenue à l'arrivée du bot, une seule fois, avec Start setup", async () => {
    const { welcome } = await import("../src/features/setup");
    const posted: any[] = [];
    const channel = { type: ChannelType.GuildText, permissionsFor: () => ({ has: () => true }), isSendable: () => true, send: async (p: any) => posted.push(p) };
    const server: any = { id: "777000000000000001", members: { me: {} }, systemChannel: channel, channels: { cache: new Map() } };
    await welcome(server);
    await welcome(server);
    assert.equal(posted.length, 1);
    assert.match(JSON.stringify(posted[0].components), /setup:start/);
    payloads.push({ where: "welcome", payload: posted[0] });
    const start = find(await run("button", { customId: "setup:start" }), "reply")!.payload;
    assert.ok(isEphemeral(start));
    assert.match(text(start), /Setup · /);
  });

  await t.test("hébergement : seul le token est indispensable", async () => {
    const { loadEnv, botSecret } = await import("../src/env");
    const saved = { ...process.env };
    try {
      for (const k of ["PUBLIC_URL", "DISCORD_APP_ID", "BOT_SECRET", "RAILWAY_PUBLIC_DOMAIN", "RENDER_EXTERNAL_URL", "FLY_APP_NAME"]) delete process.env[k];
      process.env.DISCORD_TOKEN = `${Buffer.from("1577030864968089620").toString("base64")}.abc.def`;
      let env = loadEnv();
      assert.equal(env.DISCORD_APP_ID, "1577030864968089620", "identifiant lu dans le token");
      assert.equal(env.PUBLIC_URL, undefined, "pas d'adresse inventée (ni le texte « undefined »)");
      delete process.env.DISCORD_APP_ID;
      process.env.RAILWAY_PUBLIC_DOMAIN = "brickops-production.up.railway.app";
      env = loadEnv();
      assert.equal(env.PUBLIC_URL, "https://brickops-production.up.railway.app", "adresse donnée par Railway");
      const first = botSecret(env);
      const again = botSecret(env);
      assert.ok(first.secret.length >= 32);
      assert.equal(again.secret, first.secret, "créé une fois, puis relu");
      assert.equal(again.created, false);
    } finally {
      for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
      Object.assign(process.env, saved);
    }
  });

  await t.test("webhooks Roblox : /webhooks, signature, test, doublon, effacement des données d'un joueur", async () => {
    const view = text(find(await run("command", { command: "webhooks" }), "reply")!.payload);
    const secret = webhookSecret(GUILD);
    assert.ok(view.includes(`https://bot.example.com/v1/roblox/${GUILD}`), "adresse à coller dans le Creator Dashboard");
    assert.ok(view.includes(secret), "secret à coller");
    assert.ok(guild(GUILD).config.webhookSecret && !JSON.stringify(guild(GUILD).config).includes(secret), "secret chiffré dans les données");

    const server = startHttp(client, 0);
    await once(server, "listening");
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const sign = (raw: string, at = Math.floor(Date.now() / 1000), key = secret) => `t=${at},v1=${createHmac("sha256", key).update(`${at}.${raw}`).digest("base64")}`;
    const hook = (body: unknown, signature?: string) => {
      const raw = JSON.stringify(body);
      return realFetch(`${base}/v1/roblox/${GUILD}`, { method: "POST", headers: { "content-type": "application/json", "roblox-signature": signature ?? sign(raw) }, body: raw });
    };
    const settle = () => new Promise((r) => setTimeout(r, 50));
    try {
      const ops = guild(GUILD).config.layout!.channels.ops;
      const sample = { NotificationId: "n-1", EventType: "SampleNotification", EventTime: new Date().toISOString(), EventPayload: { UserId: 1 } };
      assert.equal((await hook(sample, sign(JSON.stringify(sample), undefined, "not-the-secret"))).status, 401, "signature fausse");
      assert.equal((await hook(sample, sign(JSON.stringify(sample), Math.floor(Date.now() / 1000) - 3600))).status, 401, "signature trop vieille");
      assert.equal((await hook(sample, `t=${Math.floor(Date.now() / 1000)}`)).status, 401, "sans secret configuré chez Roblox");
      const before = sent.length;
      assert.equal((await hook(sample)).status, 200);
      await settle();
      assert.equal((await hook(sample)).status, 200, "Roblox renvoie : on répond oui");
      await settle();
      const posted = sent.slice(before);
      assert.equal(posted.length, 1, "un seul message pour une notification renvoyée");
      assert.equal(posted[0].channelId, ops);
      assert.match(text(posted[0].payload), /Roblox webhook connected/);
      assert.ok(guild(GUILD).config.webhookSeenAt);

      // Effacement : le joueur signalé et banni plus tôt disparaît des données du bot.
      const g = guild(GUILD);
      const reports = Object.values(g.reports).filter((r) => r.reportedId === 4821133 || r.reporterId === 4821133);
      assert.ok(reports.length > 0 && g.bans["4821133"], "il y a de quoi effacer");
      const reportMessage = reports.find((r) => r.message)!.message!;
      const erase = { NotificationId: "n-2", EventType: "RightToErasureRequest", EventTime: new Date().toISOString(), EventPayload: { UserId: 4821133, GameIds: [5813342910] } };
      const before2 = sent.length;
      assert.equal((await hook(erase)).status, 200);
      for (let n = 0; n < 50 && sent.length === before2; n++) await settle();
      assert.equal(Object.values(g.reports).filter((r) => r.reportedId === 4821133 || r.reporterId === 4821133).length, 0, "signalements retirés");
      assert.equal(g.bans["4821133"], undefined, "ban retiré");
      assert.equal(g.audit.some((a) => a.detail.includes("Player_4821")), false, "nom retiré du journal");
      assert.ok(edits.some((e) => e.messageId === reportMessage.messageId && /erased/.test(text(e.payload))), "message du signalement remplacé");
      const card = text(sent.at(-1)!.payload);
      assert.match(card, /Data deletion request/);
      assert.match(card, /4821133/);
      assert.match(card, new RegExp(`${reports.length} report`));
      assert.ok(eventsAfter(0, { types: ["roblox.*"] }).some((e) => e.type === "roblox.RightToErasureRequest"), "transmis aux scripts");

      // Autre type : montré tel quel.
      await hook({ NotificationId: "n-3", EventType: "SomethingNew", EventPayload: { UserId: 7, Note: "`x`" } });
      for (let n = 0; n < 50 && !/SomethingNew/.test(text(sent.at(-1)!.payload)); n++) await settle();
      assert.match(text(sent.at(-1)!.payload), /Roblox: SomethingNew/);
      assert.equal((await hook({ EventType: "x" })).status, 400, "notification mal formée");
    } finally {
      server.close();
    }

    const rotated = await run("button", { customId: "webhooks:rotate" });
    assert.notEqual(webhookSecret(GUILD), secret, "nouveau secret");
    assert.match(text(find(rotated, "followUp")!.payload), /old one no longer works/);
  });

  await t.test("aucun message n'a de sous-titre", () => {
    const withSubtitle = payloads.filter(({ payload }) => /"-# |\\n-# /.test(JSON.stringify(payload.components ?? [])));
    assert.deepEqual(withSubtitle.map((p) => p.where), []);
  });

  await t.test("tous les messages envoyés respectent les limites de Discord", () => {
    const problems = payloads.flatMap(({ where, payload }) => validateMessage(payload).map((p) => `${where} : ${p}`));
    assert.deepEqual(problems, []);
    assert.ok(payloads.length > 40, `${payloads.length} messages contrôlés`);
  });
});
