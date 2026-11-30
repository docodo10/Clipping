import { existsSync, readFileSync } from "node:fs";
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
  /** Adresse publique HTTPS de ce serveur HTTP, écrite dans le module en jeu (ex. https://bot.example.com). */
  PUBLIC_URL?: string;
  /** Dossier des données des serveurs (par défaut bot/data). */
  DATA_DIR?: string;
};

/** Lit .env (clé=valeur) sans dépendance ; les variables déjà présentes dans l'environnement gagnent. */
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
  return process.env as Env;
}
