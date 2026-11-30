/**
 * Envoie les emojis de assets/emojis vers les « emojis d'application » du bot (2 000 au maximum par bot).
 *   npm run emojis:sync            ajoute les nouveaux, remplace ceux dont l'image a changé
 *   npm run emojis:sync -- --prune supprime aussi ceux qui ne sont plus dans la liste
 * Lit DISCORD_TOKEN et DISCORD_APP_ID dans l'environnement (fichier .env).
 * Écrit assets/emoji-ids.json : { [idApplication]: { [nom]: { id, sha } } }, lu par le bot au démarrage.
 * Ce fichier est versionné (des identifiants publics, rien de secret) : le bot hébergé a ses emojis sans refaire l'envoi.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EMOJIS } from "../src/ui/emoji-manifest";
import { loadEnv } from "../src/env";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STORE = join(ROOT, "assets/emoji-ids.json");
const API = "https://discord.com/api/v10";

type Remote = { id: string; name: string };
type Local = Record<string, Record<string, { id: string; sha: string }>>;

const env = loadEnv();
if (!env.DISCORD_TOKEN || !env.DISCORD_APP_ID) {
  console.error("DISCORD_TOKEN et DISCORD_APP_ID sont requis (voir .env.example).");
  process.exit(1);
}
const token: string = env.DISCORD_TOKEN;
const appId: string = env.DISCORD_APP_ID;

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.status === 429) {
      const info = (await res.json().catch(() => ({}))) as { retry_after?: number };
      const wait = Number(info.retry_after ?? 1);
      await new Promise((r) => setTimeout(r, Math.ceil(wait * 1000) + 100));
      continue;
    }
    if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${await res.text()}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }
  throw new Error(`${method} ${path} : trop de limitations de débit`);
}

async function main() {
  const prune = process.argv.includes("--prune");
  const local: Local = existsSync(STORE) ? JSON.parse(readFileSync(STORE, "utf8")) : {};
  const mine = (local[appId] ??= {});
  const remote = (await call<{ items: Remote[] }>("GET", `/applications/${appId}/emojis`)).items;
  const byName = new Map(remote.map((e) => [e.name, e]));
  let created = 0;
  let replaced = 0;
  let kept = 0;

  for (const spec of EMOJIS) {
    const file = readFileSync(join(ROOT, "assets/emojis", `${spec.name}.png`));
    const sha = createHash("sha256").update(file).digest("hex").slice(0, 16);
    const existing = byName.get(spec.name);
    if (existing && mine[spec.name]?.id === existing.id && mine[spec.name]?.sha === sha) {
      kept++;
      continue;
    }
    if (existing) {
      await call("DELETE", `/applications/${appId}/emojis/${existing.id}`);
      replaced++;
    } else {
      created++;
    }
    const emoji = await call<Remote>("POST", `/applications/${appId}/emojis`, {
      name: spec.name,
      image: `data:image/png;base64,${file.toString("base64")}`,
    });
    mine[spec.name] = { id: emoji.id, sha };
    writeFileSync(STORE, JSON.stringify(local, null, 1));
  }

  if (prune) {
    const wanted = new Set<string>(EMOJIS.map((e) => e.name));
    for (const e of remote) {
      if (!wanted.has(e.name)) {
        await call("DELETE", `/applications/${appId}/emojis/${e.id}`);
        delete mine[e.name];
        console.log(`supprimé : ${e.name}`);
      }
    }
  }

  writeFileSync(STORE, JSON.stringify(local, null, 1));
  console.log(`Emojis : ${created} ajoutés, ${replaced} remplacés, ${kept} inchangés.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
