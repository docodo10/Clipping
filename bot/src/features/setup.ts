import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ChannelType, PermissionFlagsBits, type Client, type Guild, type GuildBasedChannel } from "discord.js";
import { asSend } from "../discord";
import { welcomeView } from "../views/setup";
import { ROOT } from "../env";
import { t } from "../i18n";
import { newSecret, seal } from "../lib/crypto";
import { GAME, openCloud, placeToUniverse, publicGames } from "../roblox/openCloud";
import { guild, save } from "../store";
import { UserError, explainCloudError, now, unix } from "./common";

/**
 * Connexion du jeu : on essaie la clé pour de vrai (un message sur un sujet que personne n'écoute,
 * une écriture dans un data store à part) avant de l'enregistrer, chiffrée.
 */
/**
 * Ce que la personne a collé → identifiants d'expérience à essayer, dans l'ordre.
 * Lien du Creator Dashboard : l'identifiant d'expérience. Lien du jeu (roblox.com/games/…) : un identifiant de lieu, converti.
 * Nombre seul : souvent copié depuis le lien du jeu, donc on essaie d'abord la conversion, puis le nombre tel quel.
 */
export async function universeCandidates(input: string): Promise<string[]> {
  const s = input.trim();
  const dashboard = /creations\/experiences\/(\d{3,20})/.exec(s);
  if (dashboard) return [dashboard[1]];
  const game = /roblox\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?games\/(\d{3,20})/i.exec(s);
  const digits = /^\d{3,20}$/.test(s) ? s : null;
  const place = game?.[1] ?? digits;
  if (!place) return [];
  const fromPlace = await placeToUniverse(place).catch(() => null);
  return [...new Set([fromPlace, digits].filter((v): v is string => Boolean(v)))];
}

export async function connectGame(guildId: string, universeInput: string, keyInput: string) {
  const candidates = await universeCandidates(universeInput);
  if (!candidates.length) throw new UserError(t.errBadUniverse);
  const key = keyInput.trim();
  let universeId: string | undefined;
  let lastErr: unknown;
  for (const id of candidates) {
    const cloud = openCloud(id, key);
    try {
      await cloud.publish(GAME.pingTopic, { t: "ping" });
      await cloud.setEntry(GAME.metaStore, "bot", { connectedAt: unix(now()) });
      universeId = id;
      break;
    } catch (err) {
      lastErr = err;
    }
  }
  if (!universeId) throw explainCloudError(lastErr, candidates.at(-1));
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

/**
 * À l'arrivée du bot sur un serveur : un message de bienvenue avec le bouton « Start setup », une seule fois.
 * Dans le salon système s'il peut y écrire, sinon dans le premier salon textuel où il peut écrire.
 */
export async function welcome(server: Guild) {
  const g = guild(server.id);
  if (g.config.welcomedAt) return;
  g.config.welcomedAt = now();
  save(server.id);
  const me = server.members.me ?? (await server.members.fetchMe());
  const writable = (c: GuildBasedChannel | null | undefined): c is GuildBasedChannel =>
    Boolean(c && c.type === ChannelType.GuildText && c.permissionsFor(me)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]));
  const target = writable(server.systemChannel)
    ? server.systemChannel
    : [...server.channels.cache.values()].filter(writable).sort((a, b) => ("rawPosition" in a ? a.rawPosition : 0) - ("rawPosition" in b ? b.rawPosition : 0))[0];
  if (target?.isSendable()) await target.send(asSend(welcomeView()));
}
