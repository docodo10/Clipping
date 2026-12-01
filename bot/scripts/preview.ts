/**
 * Aperçu local de l'interface, sans compte Discord ni jeton.
 *   npm run preview  → previews/out/*.html, et des PNG si Playwright est installé
 * Chaque message passe aussi par le contrôle des limites de Discord.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { ROOT } from "../src/env";
import { COMMANDS } from "../src/commands";
import { DEMO_IDS, gallery } from "../src/gallery";
import { setCommandIds } from "../src/ui/commands";
import { SITE_NAME } from "../src/site";
import { usePreviewEmojis } from "../src/ui/emoji";
import type { MessagePayload } from "../src/ui/kit";
import { validateMessage } from "../src/ui/validate";
import { page, type MockMessage } from "./discord-mock";

usePreviewEmojis();
// Identifiants fictifs : les « /commandes » s'affichent en bleu, comme dans Discord.
setCommandIds(COMMANDS.map((c, i) => ({ name: c.name, id: String(1000 + i) })));
process.env.DISCORD_APP_ID ??= DEMO_IDS.appId;
// L'aperçu montre le bot hébergé (bouton du plugin Studio visible).
process.env.PUBLIC_URL = "https://brickops.up.railway.app";

const NOW = Date.UTC(2026, 11, 1, 15, 21); // Tuesday, December 1, 2026, 10:21 AM in New York
const TZ = "America/New_York";
const USERS = { "111": "theo", "222": "maya" };
// Mêmes identifiants que DEMO_IDS (src/gallery.ts).
const CHANNELS = { "900": "general", "901": "announcements", "902": "game-ops", "903": "live-stats", "904": "reports", "905": "mod-log", "911": "📢｜announcements", "912": "📊｜live-stats", "913": "🚩｜reports", "906": "dev" };
const ROLES = { "777": "Staff" };

type Scene = { name: string; messages: MockMessage[] };

/** Les écrans de la galerie (src/gallery.ts), mis en scène : qui a lancé quelle commande, ou dans quel salon c'est publié. */
async function scenes(): Promise<Scene[]> {
  const who = ["theo", "maya"];
  return (await gallery(DEMO_IDS, NOW)).map((item) => ({
    name: `${item.id}-${item.slug}`,
    messages: [
      "command" in item.shown
        ? { command: { user: who[item.shown.user], name: item.shown.command }, payload: item.payload }
        : { channel: item.shown.channel, payload: item.payload },
    ],
  }));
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
