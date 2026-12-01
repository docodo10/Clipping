/**
 * Aperçu local de l'interface, sans compte Discord ni jeton.
 *   npm run preview  → previews/out/*.html, et des PNG si Playwright est installé
 * Chaque message passe aussi par le contrôle des limites de Discord.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { ROOT } from "../src/env";
import { SITE_NAME } from "../src/site";
import type { GameEvent, GuildConfig, PromoCode, Report, StatsSnapshot } from "../src/types";
import { usePreviewEmojis } from "../src/ui/emoji";
import type { MessagePayload } from "../src/ui/kit";
import { validateMessage } from "../src/ui/validate";
import { codeAnnouncementView, codeCopyView, codeCreatedView, codeEndedView, codeListView } from "../src/views/codes";
import { eventAnnouncementView, eventConfirmView, eventStatusView } from "../src/views/events";
import { banConfirmView, banDoneView, reportView, statsPanelView } from "../src/views/moderation";
import { auditView, configSetView, statusView, studioView } from "../src/views/dev";
import { serversView } from "../src/views/ops";
import { helpView, moduleView, setupChannelsView, setupView, welcomeView } from "../src/views/setup";
import { templateDoneView, templateView } from "../src/views/template";
import { page, type MockMessage } from "./discord-mock";

usePreviewEmojis();
// L'aperçu montre le bot hébergé (bouton du plugin Studio visible).
process.env.PUBLIC_URL = "https://brickops.up.railway.app";

const NOW = Date.UTC(2026, 11, 1, 15, 21); // Tuesday, December 1, 2026, 10:21 AM in New York
const H = 3600_000;
const TZ = "America/New_York";
const USERS = { "111": "theo", "222": "maya" };
const CHANNELS = { "900": "general", "901": "announcements", "902": "game-ops", "903": "live-stats", "904": "reports", "905": "mod-log", "911": "📢｜announcements", "912": "📊｜live-stats", "913": "🚩｜reports" };
const ROLES = { "777": "Staff" };

const xmas: PromoCode = { code: "XMAS", rewardAmount: 500, reward: "500 gems", createdBy: "111", createdAt: NOW, expiresAt: NOW + 48 * H, uses: 128, status: "active" };
const codes: PromoCode[] = [
  xmas,
  { code: "SNOW", rewardAmount: 1, reward: "1 pet egg", createdBy: "222", createdAt: NOW - 30 * H, expiresAt: NOW + 5 * 24 * H, uses: 40, status: "active" },
  { code: "HALLOWEEN", rewardAmount: 250, reward: "250 candy", createdBy: "111", createdAt: NOW - 40 * 24 * H, expiresAt: NOW - 30 * 24 * H, uses: 2310, status: "ended", endedAt: NOW - 30 * 24 * H },
];
const ended: PromoCode = { ...codes[2] };
const saturday = Date.UTC(2026, 11, 5, 20, 0); // Saturday 3 PM in New York
const event: GameEvent = { id: "e1", kind: "double-xp", name: "Double XP", startsAt: saturday, durationSec: 2 * 3600, status: "scheduled", createdBy: "111" };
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
  createdAt: NOW - 4 * 60_000,
  status: "open",
};
const history = Array.from({ length: 24 }, (_, i) =>
  i < 3 ? null : Math.round(420 + 720 * Math.max(0, Math.sin(((i - 7) / 24) * Math.PI * 2 - 0.3)) + (i > 18 ? 260 : 0)),
);
const stats: StatsSnapshot = { online: 1204, peakToday: 2310, record: 8512, recordAt: Date.UTC(2026, 10, 2), history, version: "v214", versionAt: NOW - 26 * H, updatedAt: NOW - 40_000 };
const cfg: GuildConfig = { timezone: TZ, universeId: "5813342910", apiKey: "sealed", channels: { announcements: "901", stats: "903" } };
const moduleSource = Buffer.from("-- LiveOps game module (preview)\n".repeat(400));

type Scene = { name: string; messages: MockMessage[] };

async function scenes(): Promise<Scene[]> {
  const ban = { userId: 4821133, userName: "Player_4821", durationSec: 7 * 24 * 3600, reason: "Exploiting", by: "222", at: NOW - 60_000 };
  return [
    { name: "01-code-create", messages: [{ command: { user: "theo", name: "code create" }, payload: await codeCreatedView(xmas, "901") }] },
    { name: "02-code-announcement", messages: [{ channel: "announcements", payload: await codeAnnouncementView(xmas) }] },
    { name: "03-code-list", messages: [{ command: { user: "theo", name: "code list" }, payload: codeListView(codes) }] },
    { name: "04-code-copy", messages: [{ command: { user: "Lumi", name: "code" }, payload: codeCopyView("XMAS") }] },
    { name: "05-code-ended", messages: [{ command: { user: "theo", name: "code end" }, payload: await codeEndedView(ended) }] },
    { name: "06-event-confirm", messages: [{ command: { user: "theo", name: "event create" }, payload: eventConfirmView({ ...event, draftId: "d1" }, TZ) }] },
    { name: "07-event-scheduled", messages: [{ channel: "game-ops", payload: await eventStatusView(event) }] },
    { name: "08-event-announcement", messages: [{ channel: "announcements", payload: await eventAnnouncementView(event) }] },
    { name: "09-stats", messages: [{ channel: "live-stats", payload: await statsPanelView(stats, "Tower Tycoon", TZ) }] },
    { name: "10-report", messages: [{ channel: "reports", payload: reportView(report) }] },
    { name: "11-ban-confirm", messages: [{ command: { user: "maya", name: "ban" }, payload: banConfirmView({ ...ban, draftId: "b1" }) }] },
    { name: "12-ban-done", messages: [{ channel: "mod-log", payload: banDoneView(ban) }] },
    { name: "00-welcome", messages: [{ channel: "general", payload: welcomeView() }] },
    { name: "13-setup", messages: [{ command: { user: "theo", name: "setup" }, payload: setupView({ timezone: TZ, channels: {} }) }] },
    {
      name: "13b-setup-progress",
      messages: [{ command: { user: "theo", name: "setup" }, payload: setupView({ ...cfg, gameName: "Tower Tycoon", channels: { announcements: "911", stats: "912", reports: "913" } }) }],
    },
    { name: "13c-setup-channels", messages: [{ command: { user: "theo", name: "setup" }, payload: setupChannelsView(cfg) }] },
    { name: "14-module", messages: [{ command: { user: "theo", name: "setup" }, payload: moduleView("LiveOps.server.luau", moduleSource) }] },
    { name: "15-help", messages: [{ command: { user: "theo", name: "help" }, payload: helpView() }] },
    { name: "16-template", messages: [{ command: { user: "theo", name: "template" }, payload: templateView("bar", false) }] },
    {
      name: "18-servers",
      messages: [
        {
          command: { user: "theo", name: "servers" },
          payload: serversView({
            list: [
              { jobId: "07c3e1a2-5b6d", placeVersion: 215, players: 28, maxPlayers: 30, startedAt: NOW - 40 * 60_000, seenAt: NOW },
              { jobId: "b81f0c33-2a90", placeVersion: 215, players: 24, maxPlayers: 30, startedAt: NOW - 95 * 60_000, seenAt: NOW },
              { jobId: "4d2e9a10-77c1", placeVersion: 214, players: 19, maxPlayers: 30, startedAt: NOW - 26 * H, seenAt: NOW },
            ],
            players: 71,
            latest: 215,
            outdated: 1,
          }),
        },
      ],
    },
    {
      name: "19-status",
      messages: [
        {
          command: { user: "theo", name: "status" },
          payload: statusView([
            { state: "ok", label: "Open Cloud key works: messaging and data stores" },
            { state: "ok", label: "The key can ban players" },
            { state: "ok", label: "3 servers online · 71 players" },
            { state: "ok", label: "Announcements in <#911>" },
            { state: "ok", label: "Live stats in <#912>" },
            { state: "ok", label: "Reports in <#913>" },
            { state: "ok", label: "The game and Studio can reach the bot" },
            { state: "warn", label: "Studio not paired. Run `/studio`." },
          ]),
        },
      ],
    },
    { name: "20-studio", messages: [{ command: { user: "theo", name: "studio" }, payload: studioView(cfg) }] },
    { name: "21-config", messages: [{ command: { user: "theo", name: "config set" }, payload: configSetView("xp_multiplier", 2, "111") }] },
    {
      name: "22-audit",
      messages: [
        {
          command: { user: "theo", name: "audit" },
          payload: auditView([
            { at: NOW - 2 * 60_000, by: "111", action: "config.set", detail: "xp_multiplier = 2" },
            { at: NOW - 30 * 60_000, by: "222", action: "ban", detail: "Player_4821 · Exploiting" },
            { at: NOW - 2 * H, by: "111", action: "code.create", detail: "XMAS · 500 gems" },
            { at: NOW - 3 * H, by: "111", action: "game.connect", detail: "Tower Tycoon" },
          ]),
        },
      ],
    },
    {
      name: "17-template-done",
      messages: [
        {
          command: { user: "theo", name: "template" },
          payload: templateDoneView({ created: 11, renamed: 0, pending: 0, roleId: "777", roleCreated: true, channels: { announcements: "911", stats: "912", reports: "913" } }),
        },
      ],
    },
  ];
}

async function main() {
  const out = join(ROOT, "previews/out");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "img"), { recursive: true });
  cpSync(join(ROOT, "assets/emojis"), join(out, "emojis"), { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium: { launch: () => Promise<any> } | null = null;
  try {
    chromium = require("playwright").chromium;
  } catch {
    console.log("Playwright absent : pages HTML seulement (npm i -D playwright && npx playwright install chromium pour les PNG).");
  }
  const browser = chromium ? await chromium.launch() : null;
  let problems = 0;

  for (const scene of await scenes()) {
    const images: Record<string, string> = {};
    const files: Record<string, number> = {};
    for (const m of scene.messages) {
      for (const issue of validateMessage(m.payload as MessagePayload)) {
        problems++;
        console.log(`⚠ ${scene.name} : ${issue}`);
      }
      for (const f of m.payload.files ?? []) {
        if (!f.name.endsWith(".png")) {
          files[f.name] = f.attachment.length;
          continue;
        }
        const file = `${scene.name}-${f.name}`;
        writeFileSync(join(out, "img", file), f.attachment);
        images[f.name] = `img/${file}`;
      }
    }
    const ctx = { locale: "en" as const, now: NOW, timeZone: TZ, users: USERS, channels: CHANNELS, emojiDir: "emojis", images, files, roles: ROLES };
    // Deux largeurs : ordinateur (720 px) et téléphone (390 px), pour voir les retours à la ligne.
    for (const [suffix, width] of [["", 720], [".mobile", 390]] as const) {
      const htmlPath = join(out, `${scene.name}${suffix}.html`);
      writeFileSync(htmlPath, page(scene.messages, ctx, SITE_NAME, width));
      if (!browser) continue;
      const p = await browser.newPage({ viewport: { width, height: 400 }, deviceScaleFactor: 2 });
      await p.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
      await p.evaluate("document.fonts.ready");
      await p.locator(".chat").screenshot({ path: join(out, `${scene.name}${suffix}.png`) });
      await p.close();
    }
  }
  await browser?.close();
  console.log(problems ? `${problems} problème(s) de limites Discord.` : "Tous les messages respectent les limites de Discord.");
  console.log(`Aperçus : ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
