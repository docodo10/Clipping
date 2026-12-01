import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export type Env = {
  DISCORD_TOKEN?: string;
  DISCORD_APP_ID?: string;
  /** Serveur de test : les commandes y sont enregistrées tout de suite au lieu d'une heure en global. */
  DEV_GUILD_ID?: string;
  /** Secret de 32 octets ou plus, en base64 ou en hexadécimal, pour chiffrer les clés Open Cloud stockées. */
  BOT_SECRET?: string;
  /** Port du petit serveur HTTP qui reçoit les signalements et les stats du module en jeu. */
  HTTP_PORT?: string;
  /** Adresse d'écoute du serveur HTTP : 127.0.0.1 derrière un reverse proxy (par défaut, toutes les interfaces). */
  HTTP_HOST?: string;
  /** Adresse publique HTTPS de ce serveur HTTP, écrite dans le module en jeu (ex. https://bot.example.com). */
  PUBLIC_URL?: string;
  /** Dossier des données des serveurs (par défaut bot/data). */
  DATA_DIR?: string;
  /** Clé de l'API d'extensions (scripts Python, Rust…). Sinon créée au premier démarrage (fichier ext-key). */
  BRICKOPS_KEY?: string;
  /** Port de l'API d'extensions, toujours sur 127.0.0.1 (8081 par défaut, « off » pour la couper). */
  API_PORT?: string;
};

/** Adresse publique fournie par l'hébergeur, quand il en donne une : Railway, Render, Fly.io. */
function platformUrl() {
  const e = process.env;
  if (e.RAILWAY_PUBLIC_DOMAIN) return `https://${e.RAILWAY_PUBLIC_DOMAIN}`;
  if (e.RENDER_EXTERNAL_URL) return e.RENDER_EXTERNAL_URL;
  if (e.FLY_APP_NAME) return `https://${e.FLY_APP_NAME}.fly.dev`;
  return undefined;
}

/** L'identifiant de l'application est écrit dans le token du bot (première partie, en base64). */
function appIdFromToken(token: string) {
  const id = Buffer.from(token.split(".")[0] ?? "", "base64").toString("utf8");
  return /^\d{15,25}$/.test(id) ? id : undefined;
}

/**
 * Lit .env (clé=valeur) sans dépendance ; les variables déjà présentes dans l'environnement gagnent.
 * Seul DISCORD_TOKEN est indispensable : l'identifiant de l'application se lit dans le token,
 * l'adresse publique vient de l'hébergeur, et BOT_SECRET est créé au premier démarrage (voir botSecret).
 */
export function loadEnv(): Env {
  const file = join(ROOT, ".env");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!m || line.trimStart().startsWith("#")) continue;
      const value = m[2].replace(/^(['"])(.*)\1$/, "$2");
      if (process.env[m[1]] === undefined) process.env[m[1]] = value;
    }
  }
  for (const key of ["DISCORD_TOKEN", "DISCORD_APP_ID", "BOT_SECRET", "PUBLIC_URL", "DEV_GUILD_ID", "HTTP_PORT", "HTTP_HOST", "DATA_DIR", "BRICKOPS_KEY", "API_PORT"]) {
    if (process.env[key] === "") delete process.env[key];
  }
  // process.env convertit tout en texte : on n'y écrit qu'une vraie valeur, jamais undefined (qui deviendrait "undefined").
  const appId = !process.env.DISCORD_APP_ID && process.env.DISCORD_TOKEN ? appIdFromToken(process.env.DISCORD_TOKEN) : undefined;
  if (appId) process.env.DISCORD_APP_ID = appId;
  const url = process.env.PUBLIC_URL ? undefined : platformUrl();
  if (url) process.env.PUBLIC_URL = url;
  return process.env as Env;
}

export const dataDir = () => process.env.DATA_DIR || join(ROOT, "data");

/**
 * Clé de chiffrement des clés Open Cloud. Si BOT_SECRET n'est pas fourni, elle est créée une fois et gardée dans le dossier
 * des données (fichier bot-secret, lisible par le seul propriétaire). Elle suit donc les données : même volume, même clé.
 */
export function botSecret(env: Env): { secret: string; created: boolean } {
  if (env.BOT_SECRET) return { secret: env.BOT_SECRET, created: false };
  const file = join(dataDir(), "bot-secret");
  if (existsSync(file)) return { secret: readFileSync(file, "utf8").trim(), created: false };
  mkdirSync(dataDir(), { recursive: true });
  const secret = randomBytes(48).toString("base64url");
  writeFileSync(file, secret, { mode: 0o600 });
  return { secret, created: true };
}

/**
 * Clé de l'API d'extensions : BRICKOPS_KEY (le script d'installation la met dans /etc/brickops-ext.env, lisible par vos scripts),
 * sinon créée une fois dans le dossier des données (fichier ext-key, lisible par le seul propriétaire).
 */
export function extKey(env: Env): string {
  if (env.BRICKOPS_KEY && env.BRICKOPS_KEY.length >= 24) return env.BRICKOPS_KEY;
  const file = join(dataDir(), "ext-key");
  if (existsSync(file)) return readFileSync(file, "utf8").trim();
  mkdirSync(dataDir(), { recursive: true });
  const key = randomBytes(32).toString("base64url");
  writeFileSync(file, key, { mode: 0o600 });
  return key;
}
