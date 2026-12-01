/**
 * Galerie de l'interface : chaque écran du bot, rempli de données d'exemple, dans l'ordre où un studio les découvre.
 * Sert à l'aperçu local (scripts/preview.ts) et à « brickops ui-test », qui la poste dans un salon Discord pour la relire :
 * chaque écran est précédé de son numéro, pour pouvoir dire « le 07 » en retour.
 * Les boutons des écrans postés ainsi ne mènent nulle part : les données sont fictives.
 */
import { grantUrl } from "./features/template";
import type { ErrorGroup, GameEvent, GuildConfig, PromoCode, Report, StatsSnapshot } from "./types";
import type { MessagePayload } from "./ui/kit";
import { codeAnnouncementView, codeCopyView, codeCreatedView, codeEndedView, codeListView } from "./views/codes";
import {
  auditView,
  configListView,
  configRemovedView,
  configSetView,
  errorNewView,
  errorsView,
  pairView,
  pluginView,
  statusView,
  studioView,
  unpairedView,
  updateNotesView,
} from "./views/dev";
import { eventAnnouncementView, eventConfirmView, eventStatusView } from "./views/events";
import { banConfirmView, banDoneView, reportAgainView, reportView, statsPanelView } from "./views/moderation";
import { announceView, kickView, playerView, restartAskView, restartDoneView, serversView } from "./views/ops";
import { doneView, errorView, helpView, moduleView, setupChannelsView, setupView, welcomeView } from "./views/setup";
import { templateDoneView, templatePermsView, templateView } from "./views/template";
import { erasedRecordView, erasureView, robloxEventView, webhookTestView, webhooksView } from "./views/webhooks";

export type GalleryItem = {
  /** « 07 » : numéro affiché dans le salon de test */
  id: string;
  /** Nom de fichier de l'aperçu local, ex. « 07-event-scheduled » */
  slug: string;
  /** Ce que c'est et quand on le voit, pour la personne qui relit */
  title: string;
  payload: MessagePayload;
  /** Message affiché à qui lance la commande (/code create…) ou publié dans un salon */
  shown: { command: string; user: 0 | 1 } | { channel: "general" | "announcements" | "game-ops" | "live-stats" | "reports" | "dev" };
};

/** Identifiants réels quand la galerie est postée dans Discord : les mentions s'affichent alors correctement. */
export type GalleryIds = {
  users: [string, string];
  announcements: string;
  stats: string;
  reports: string;
  role: string;
  appId: string;
  guildId: string;
};

export const DEMO_IDS: GalleryIds = { users: ["111", "222"], announcements: "911", stats: "912", reports: "913", role: "777", appId: "1577030864968089620", guildId: "1" };

const H = 3_600_000;
const TZ = "America/New_York";

export async function gallery(ids: GalleryIds = DEMO_IDS, now = Date.now()): Promise<GalleryItem[]> {
  const [u1, u2] = ids.users;
  const channels = { announcements: ids.announcements, stats: ids.stats, reports: ids.reports };
  const cfg: GuildConfig = { timezone: TZ, universeId: "5813342910", apiKey: "sealed", gameName: "Tower Tycoon", channels: { announcements: ids.announcements, stats: ids.stats } };

  const xmas: PromoCode = { code: "XMAS", rewardAmount: 500, reward: "500 gems", createdBy: u1, createdAt: now, expiresAt: now + 48 * H, uses: 128, status: "active" };
  const codes: PromoCode[] = [
    xmas,
    { code: "SNOW", rewardAmount: 1, reward: "1 pet egg", createdBy: u2, createdAt: now - 30 * H, expiresAt: now + 5 * 24 * H, uses: 40, status: "active" },
    { code: "HALLOWEEN", rewardAmount: 250, reward: "250 candy", createdBy: u1, createdAt: now - 40 * 24 * H, expiresAt: now - 30 * 24 * H, uses: 2310, status: "ended", endedAt: now - 30 * 24 * H },
  ];
  const saturday = now + 4 * 24 * H;
  const event: GameEvent = { id: "e1", kind: "double-xp", name: "Double XP", startsAt: saturday, durationSec: 2 * 3600, status: "scheduled", createdBy: u1 };
  const live: GameEvent = { ...event, startsAt: now - 20 * 60_000, status: "live" };
  const report: Report = {
    id: 214,
    reportedId: 4821133,
    reportedName: "Player_4821",
    reporterId: 1290554,
    reporterName: "Player_1290",
    reason: "Exploiting",
    comment: "Flying around the map and taking everyone's coins.",
    server: "07c3e1",
    placeId: 1818,
    jobId: "07c3e1a2-5b6d-4e8f-9a0b-1c2d3e4f5a6b",
    createdAt: now - 4 * 60_000,
    status: "open",
  };
  const ban = { userId: 4821133, userName: "Player_4821", durationSec: 7 * 24 * 3600, reason: "Exploiting", by: u2, at: now - 60_000 };
  const history = Array.from({ length: 24 }, (_, i) =>
    i < 3 ? null : Math.round(420 + 720 * Math.max(0, Math.sin(((i - 7) / 24) * Math.PI * 2 - 0.3)) + (i > 18 ? 260 : 0)),
  );
  const stats: StatsSnapshot = { online: 1204, peakToday: 2310, record: 8512, recordAt: now - 29 * 24 * H, history, version: "v214", versionAt: now - 26 * H, updatedAt: now - 40_000 };
  const error: ErrorGroup = {
    id: "a1b2c3d4e5",
    text: "attempt to index nil with 'Humanoid'",
    script: "ServerScriptService.Combat.Damage",
    trace: "ServerScriptService.Combat.Damage, line 42 - function applyHit\nServerScriptService.Combat, line 118",
    count: 37,
    firstAt: now - 50 * 60_000,
    lastAt: now - 2 * 60_000,
    version: 214,
  };
  const errors: ErrorGroup[] = [
    error,
    { id: "f6e5d4c3b2", text: "DataStore request was added to queue", script: "ServerScriptService.Saving", trace: "", count: 512, firstAt: now - 6 * H, lastAt: now - 9 * 60_000, version: 214 },
  ];
  const servers = {
    list: [
      { jobId: "07c3e1a2-5b6d", placeVersion: 215, players: 28, maxPlayers: 30, startedAt: now - 40 * 60_000, seenAt: now },
      { jobId: "b81f0c33-2a90", placeVersion: 215, players: 24, maxPlayers: 30, startedAt: now - 95 * 60_000, seenAt: now },
      { jobId: "4d2e9a10-77c1", placeVersion: 214, players: 19, maxPlayers: 30, startedAt: now - 26 * H, seenAt: now },
    ],
    players: 71,
    latest: 215,
    outdated: 1,
  };
  const file = (text: string) => Buffer.from(text.repeat(400));

  const items: Omit<GalleryItem, "id">[] = [
    // Arrivée et configuration
    { slug: "welcome", title: "Bienvenue — posté à l'arrivée du bot sur le serveur", shown: { channel: "general" }, payload: welcomeView() },
    { slug: "setup", title: "/setup — rien de configuré", shown: { command: "setup", user: 0 }, payload: setupView({ timezone: TZ, channels: {} }) },
    { slug: "setup-progress", title: "/setup — serveur et jeu prêts, module pas encore vu", shown: { command: "setup", user: 0 }, payload: setupView({ ...cfg, channels }) },
    { slug: "setup-channels", title: "/setup › Channels and time zone", shown: { command: "setup", user: 0 }, payload: setupChannelsView(cfg) },
    { slug: "module", title: "/setup › Get module", shown: { command: "setup", user: 0 }, payload: moduleView("LiveOps.server.luau", file("-- LiveOps game module (preview)\n")) },
    { slug: "template", title: "/template — choix du style", shown: { command: "template", user: 0 }, payload: templateView("bar", false) },
    { slug: "template-perms", title: "/template — il manque des permissions au bot", shown: { command: "template", user: 0 }, payload: templatePermsView(grantUrl(ids.appId, ids.guildId)) },
    {
      slug: "template-done",
      title: "/template — serveur construit",
      shown: { command: "template", user: 0 },
      payload: templateDoneView({ created: 11, renamed: 0, pending: 0, roleId: ids.role, roleCreated: true, channels }),
    },
    { slug: "help", title: "/help", shown: { command: "help", user: 0 }, payload: helpView() },
    // Codes promo
    { slug: "code-create", title: "/code create — confirmation pour le staff", shown: { command: "code create", user: 0 }, payload: await codeCreatedView(xmas, ids.announcements) },
    { slug: "code-announcement", title: "Code annoncé aux joueurs", shown: { channel: "announcements" }, payload: await codeAnnouncementView(xmas) },
    { slug: "code-list", title: "/code list", shown: { command: "code list", user: 0 }, payload: codeListView(codes) },
    { slug: "code-copy", title: "Bouton Copy — vu par un joueur", shown: { command: "code", user: 1 }, payload: codeCopyView("XMAS") },
    { slug: "code-ended", title: "/code end", shown: { command: "code end", user: 0 }, payload: await codeEndedView({ ...codes[2] }) },
    // Événements
    { slug: "event-confirm", title: "/event create — à confirmer", shown: { command: "event create", user: 0 }, payload: eventConfirmView({ ...event, draftId: "d1" }, TZ) },
    { slug: "event-scheduled", title: "Événement programmé", shown: { channel: "game-ops" }, payload: await eventStatusView(event) },
    { slug: "event-live", title: "Événement en cours", shown: { channel: "game-ops" }, payload: await eventStatusView(live) },
    { slug: "event-ended", title: "Événement terminé", shown: { channel: "game-ops" }, payload: await eventStatusView({ ...live, status: "ended" }) },
    { slug: "event-announcement", title: "Événement annoncé aux joueurs", shown: { channel: "announcements" }, payload: await eventAnnouncementView(event) },
    // Jeu en direct
    { slug: "stats", title: "Panneau des stats, mis à jour chaque minute", shown: { channel: "live-stats" }, payload: await statsPanelView(stats, "Tower Tycoon", TZ) },
    { slug: "servers", title: "/servers", shown: { command: "servers", user: 0 }, payload: serversView(servers) },
    { slug: "restart-ask", title: "/restart — à confirmer", shown: { command: "restart", user: 0 }, payload: restartAskView("old") },
    { slug: "restart-done", title: "/restart — fait", shown: { command: "restart", user: 0 }, payload: restartDoneView("old", u1) },
    { slug: "announce", title: "/announce", shown: { command: "announce", user: 0 }, payload: announceView("Double XP starts in 10 minutes!", u1) },
    { slug: "config-list", title: "/config list", shown: { command: "config list", user: 0 }, payload: configListView({ xp_multiplier: 2, motd: "Winter update is live", pvp: false }) },
    { slug: "config-set", title: "/config set", shown: { command: "config set", user: 0 }, payload: configSetView("xp_multiplier", 2, u1) },
    { slug: "config-removed", title: "/config remove", shown: { command: "config remove", user: 0 }, payload: configRemovedView("pvp", u1) },
    // Modération
    { slug: "report", title: "Signalement venu du jeu (un fil s'ouvre en dessous)", shown: { channel: "reports" }, payload: reportView(report) },
    { slug: "report-again", title: "Même joueur signalé à nouveau — dans le fil", shown: { channel: "reports" }, payload: reportAgainView({ ...report, reporterName: "Nova_K", createdAt: now }) },
    { slug: "report-banned", title: "Signalement traité (banni)", shown: { channel: "reports" }, payload: reportView({ ...report, status: "banned", handledBy: u2, handledAt: now }) },
    { slug: "ban-confirm", title: "/ban — à confirmer", shown: { command: "ban", user: 1 }, payload: banConfirmView({ ...ban, draftId: "b1" }) },
    { slug: "ban-done", title: "Ban appliqué — journal avec Unban", shown: { channel: "game-ops" }, payload: banDoneView(ban) },
    { slug: "unban-done", title: "/unban", shown: { channel: "game-ops" }, payload: banDoneView({ ...ban, by: u1 }, true) },
    { slug: "kick", title: "/kick", shown: { command: "kick", user: 1 }, payload: kickView({ id: 4821133, name: "Player_4821", reason: "Spamming the chat" }, u2) },
    {
      slug: "player",
      title: "/player",
      shown: { command: "player", user: 1 },
      payload: playerView({ id: 4821133, name: "Player_4821", displayName: "Lumi", created: "2021-03-04T10:00:00Z", isBanned: false, ban: { ...ban }, reports: 3, lastReport: report }),
    },
    // Développement
    { slug: "error-new", title: "Nouvelle erreur du jeu — salon dev", shown: { channel: "dev" }, payload: errorNewView(error) },
    { slug: "errors", title: "/errors", shown: { command: "errors", user: 0 }, payload: errorsView(errors) },
    { slug: "studio", title: "/studio — pas encore relié", shown: { command: "studio", user: 0 }, payload: studioView(cfg) },
    {
      slug: "studio-paired",
      title: "/studio — relié",
      shown: { command: "studio", user: 0 },
      payload: studioView({ ...cfg, studio: { tokenHash: "x", pairedBy: u1, pairedAt: now - 3 * H, user: "theo_dev", place: "Tower Tycoon", seenAt: now - 5 * 60_000 } }),
    },
    { slug: "studio-pair", title: "/studio › Pair — code à taper dans le plugin", shown: { command: "studio", user: 0 }, payload: pairView("K7Q2-M9XD", now + 10 * 60_000) },
    { slug: "studio-plugin", title: "/studio › Get plugin", shown: { command: "studio", user: 0 }, payload: pluginView("BrickopsStudio.lua", file("-- Brickops Studio plugin (preview)\n")) },
    { slug: "studio-unpaired", title: "/studio › Unpair", shown: { command: "studio", user: 0 }, payload: unpairedView() },
    { slug: "update-notes", title: "Notes de mise à jour publiées depuis Studio", shown: { channel: "announcements" }, payload: updateNotesView({ version: 215, notes: "- New winter map\n- Fixed the shop not opening on mobile\n- Double XP weekend" }, "theo_dev") },
    {
      slug: "status",
      title: "/status — tout vérifier",
      shown: { command: "status", user: 0 },
      payload: statusView([
        { state: "ok", label: "Open Cloud key works: messaging and data stores" },
        { state: "ok", label: "The key can ban players" },
        { state: "ok", label: "3 servers online · 71 players" },
        { state: "ok", label: `Announcements in <#${ids.announcements}>` },
        { state: "ok", label: `Live stats in <#${ids.stats}>` },
        { state: "ok", label: `Reports in <#${ids.reports}>` },
        { state: "ok", label: "The game and Studio can reach the bot" },
        { state: "warn", label: "Studio not paired. Run `/studio`." },
      ]),
    },
    {
      slug: "audit",
      title: "/audit",
      shown: { command: "audit", user: 0 },
      payload: auditView([
        { at: now - 2 * 60_000, by: "api:milestones", action: "code.create", detail: "PLAYERS1000 · 250 coins" },
        { at: now - 5 * 60_000, by: u1, action: "config.set", detail: "xp_multiplier = 2" },
        { at: now - 30 * 60_000, by: u2, action: "ban", detail: "Player_4821 · Exploiting" },
        { at: now - 2 * H, by: "studio", action: "studio.update", detail: "v215" },
        { at: now - 3 * H, by: u1, action: "game.connect", detail: "Tower Tycoon" },
      ]),
    },
    // Webhooks Roblox
    {
      slug: "webhooks",
      title: "/webhooks — adresse et secret pour le Creator Dashboard",
      shown: { command: "webhooks", user: 0 },
      payload: webhooksView({ ...cfg, webhookSeenAt: now - 3 * H }, `https://136-113-8-228.sslip.io/v1/roblox/${ids.guildId}`, "q3Vx8mZ1rT5yK0bN7cW2aE4dF6gH9jL"),
    },
    { slug: "webhook-test", title: "Test Response reçu depuis Roblox", shown: { channel: "game-ops" }, payload: webhookTestView() },
    { slug: "erasure", title: "Demande d'effacement des données d'un joueur", shown: { channel: "game-ops" }, payload: erasureView(4821133, ["5813342910"], { reports: 2, bans: 1, audit: 1 }) },
    {
      slug: "roblox-event",
      title: "Autre notification Roblox, montrée telle quelle",
      shown: { channel: "game-ops" },
      payload: robloxEventView({ NotificationId: "n1", EventType: "SubscriptionPurchased", EventTime: new Date(now - 60_000).toISOString(), EventPayload: { UserId: 1290554 } }),
    },
    { slug: "erased-report", title: "Signalement effacé à la demande du joueur", shown: { channel: "reports" }, payload: erasedRecordView(214) },
    // Réponses courtes
    { slug: "done", title: "Réponse courte : fait", shown: { command: "setup", user: 0 }, payload: doneView("Channels saved.") },
    { slug: "error", title: "Réponse courte : erreur, avec une piste", shown: { command: "code create", user: 0 }, payload: errorView("Roblox refused this API key.", "Copy the whole key again from the Creator Dashboard.") },
  ];
  return items.map((item, i) => ({ ...item, id: String(i + 1).padStart(2, "0") }));
}

/** Préfixe des boutons et menus de la galerie postée : le routeur des interactions répond « aperçu seulement ». */
export const GALLERY_PREFIX = "gallery:";

/**
 * Copie d'un écran dont les boutons et menus ne font rien : sans cela, « Restart » ou « New key » cliqués dans le salon
 * de test agiraient sur le vrai jeu. Les liens restent cliquables.
 */
export function inert(payload: MessagePayload): MessagePayload {
  const walk = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(walk);
    if (!node || typeof node !== "object") return node;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) out[k] = k === "custom_id" && typeof v === "string" ? `${GALLERY_PREFIX}${v}`.slice(0, 100) : walk(v);
    return out;
  };
  return { ...payload, components: walk(payload.components) as MessagePayload["components"] };
}
