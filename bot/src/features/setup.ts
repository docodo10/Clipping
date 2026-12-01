import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ChannelType, PermissionFlagsBits, type Client } from "discord.js";
import { ROOT } from "../env";
import { t } from "../i18n";
import { newSecret, seal } from "../lib/crypto";
import { GAME, openCloud, publicGames } from "../roblox/openCloud";
import { guild, save } from "../store";
import { UserError, explainCloudError, now, unix } from "./common";

/**
 * Connexion du jeu : on essaie la clé pour de vrai (un message sur un sujet que personne n'écoute,
 * une écriture dans un data store à part) avant de l'enregistrer, chiffrée.
 */
export async function connectGame(guildId: string, universeInput: string, keyInput: string) {
  const universeId = universeInput.trim();
  if (!/^\d{3,20}$/.test(universeId)) throw new UserError(t.errBadUniverse);
  const key = keyInput.trim();
  const cloud = openCloud(universeId, key);
  try {
    await cloud.publish(GAME.pingTopic, { t: "ping" });
    await cloud.setEntry(GAME.metaStore, "bot", { connectedAt: unix(now()) });
  } catch (err) {
    throw explainCloudError(err, universeId);
  }
  const game = (await publicGames([universeId]).catch(() => null))?.get(universeId);
  const g = guild(guildId);
  g.config.universeId = universeId;
  g.config.apiKey = seal(key);
  g.config.apiKeyAt = now();
  g.config.gameName = game?.name;
  save(guildId);
}

/** Permissions qui manquent au bot dans un salon, en toutes lettres. Vide : tout va bien. */
export async function missingPermissions(client: Client, channelId: string, use: "post" | "reports") {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel || !("permissionsFor" in channel) || !client.user) return [t.perms.view];
  const perms = channel.permissionsFor(client.user);
  const need: [bigint, string][] = [
    [PermissionFlagsBits.ViewChannel, t.perms.view],
    [PermissionFlagsBits.SendMessages, t.perms.send],
    [PermissionFlagsBits.AttachFiles, t.perms.files],
  ];
  if (use === "reports") {
    need.push([PermissionFlagsBits.SendMessagesInThreads, t.perms.threadSend]);
    if (channel.type === ChannelType.GuildText) need.push([PermissionFlagsBits.CreatePublicThreads, t.perms.threads]);
  }
  return need.filter(([flag]) => !perms?.has(flag)).map(([, name]) => name);
}

const MODULE_FILE = "LiveOps.server.luau";

/**
 * Le module à poser dans le jeu, avec l'adresse du bot et la clé privée de ce serveur Discord.
 * Sans adresse publique, le module est quand même utile : tout ce qui passe par Open Cloud marche (codes, événements,
 * annonces, expulsions, redémarrages, config). `offline` le signale pour qu'on le dise à la personne.
 * `rotate` : nouvelle clé (l'ancien module cesse d'être accepté).
 */
export function moduleFile(guildId: string, publicUrl: string | undefined, rotate = false) {
  const endpoint = publicUrl?.trim().replace(/\/+$/, "") ?? "";
  if (endpoint && !/^https?:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[A-Za-z0-9._~/-]*)?$/.test(endpoint)) throw new UserError(t.moduleNoUrl, t.moduleNoUrlHint);
  const g = guild(guildId);
  if (rotate || !g.config.moduleSecret) {
    g.config.moduleSecret = newSecret();
    g.config.moduleKeyAt = now();
    if (rotate) g.config.moduleSeenAt = undefined;
    save(guildId);
  }
  const source = readFileSync(join(ROOT, "roblox", MODULE_FILE), "utf8")
    .replace("{{ENDPOINT}}", endpoint)
    .replace("{{TOKEN}}", `${guildId}.${g.config.moduleSecret}`);
  return { name: MODULE_FILE, content: Buffer.from(source, "utf8"), offline: !endpoint };
}
