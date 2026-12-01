/**
 * /template : le bot construit le serveur tout seul (catégories, salons, rôle Staff, permissions)
 * et se branche sur les bons salons. Il ne touche qu'à ce qu'il a créé lui-même :
 * relancer la commande recrée ce qui manque et renomme ses salons dans le style choisi.
 * Si le bot a perdu ses données (nouvel hébergement, par exemple), il reprend ses salons d'après leur nom au lieu de les refaire.
 */
import { ChannelType, GuildFeature, OverwriteType, PermissionFlagsBits as P, type Guild, type OverwriteData } from "discord.js";
import { guild as stored, save } from "../store";
import type { ServerLayout, TemplateStyle } from "../types";
import { post } from "../discord";
import { helpView } from "../views/setup";
import { UserError, isConnected } from "./common";
import { pollOne, postPanel } from "./stats";

type Access = "read" | "open" | "staff";
type Item = { key: string; name: string; emoji: string; voice?: boolean; topic?: string };
type Group = { key: string; name: string; access: Access; items: Item[] };

/** Le modèle : un serveur de communauté pour un jeu Roblox. Noms en anglais. */
export const TEMPLATE: Group[] = [
  {
    key: "info",
    name: "Information",
    access: "read",
    items: [
      { key: "rules", name: "rules", emoji: "📜", topic: "Read these before you post." },
      { key: "announcements", name: "announcements", emoji: "📢", topic: "News, codes and events from the game." },
      { key: "stats", name: "live-stats", emoji: "📊", topic: "Players online, updated every minute." },
    ],
  },
  {
    key: "community",
    name: "Community",
    access: "open",
    items: [
      { key: "general", name: "general", emoji: "💬", topic: "Talk about the game." },
      { key: "media", name: "media", emoji: "📸", topic: "Screenshots, clips and fan art." },
      { key: "suggestions", name: "suggestions", emoji: "💡", topic: "Ideas for the game." },
      { key: "bugs", name: "bug-reports", emoji: "🐞", topic: "Found a bug? Say what happened and where." },
    ],
  },
  {
    key: "staff",
    name: "Staff",
    access: "staff",
    items: [
      { key: "staff-chat", name: "staff-chat", emoji: "🔒" },
      { key: "ops", name: "game-ops", emoji: "🔧", topic: "Run /code, /event, /ban and /stats here." },
      { key: "reports", name: "reports", emoji: "🚩", topic: "Reports sent from the game. Each one opens a thread." },
    ],
  },
  { key: "voice", name: "Voice", access: "open", items: [{ key: "lounge", name: "Lounge", emoji: "🔊", voice: true }] },
];

export const STYLES: TemplateStyle[] = ["bar", "dot", "line", "plain"];

/** Les salons textuels refusent le « | » du clavier : on utilise ses équivalents larges, comme la plupart des serveurs. */
export function channelName(item: Pick<Item, "name" | "emoji">, style: TemplateStyle) {
  if (style === "bar") return `${item.emoji}｜${item.name}`;
  if (style === "dot") return `${item.emoji}・${item.name}`;
  if (style === "line") return `┃${item.name}`;
  return item.name;
}

export const categoryName = (group: Pick<Group, "name">) => group.name.toUpperCase();

/** Lien qui redonne au bot les permissions nécessaires, directement sur ce serveur. */
export const TEMPLATE_PERMISSIONS =
  P.ViewChannel | P.SendMessages | P.SendMessagesInThreads | P.CreatePublicThreads | P.AttachFiles | P.ReadMessageHistory | P.ManageChannels | P.ManageRoles;

export const grantUrl = (appId: string, guildId: string) =>
  `https://discord.com/oauth2/authorize?client_id=${appId}&scope=bot+applications.commands&permissions=${TEMPLATE_PERMISSIONS}&guild_id=${guildId}&disable_guild_select=true`;

/** Le bot n'a pas (encore) le droit de créer salons et rôles. */
export class MissingTemplatePermissions extends UserError {}

export type TemplateResult = {
  created: number;
  renamed: number;
  /** Renommages refusés pour l'instant par la limite de Discord */
  pending: number;
  roleId?: string;
  roleCreated: boolean;
  channels: { announcements: string; stats: string; reports: string };
};

export async function buildTemplate(guild: Guild, style: TemplateStyle, runnerId: string): Promise<TemplateResult> {
  const me = guild.members.me ?? (await guild.members.fetchMe());
  if (!me.permissions.has(P.ManageChannels) || !me.permissions.has(P.ManageRoles)) throw new MissingTemplatePermissions("permissions");
  const g = stored(guild.id);
  const layout: ServerLayout = g.config.layout ?? { style, categories: {}, channels: {} };
  // Discord n'accepte dans les permissions d'un salon que celles que le bot possède lui-même.
  const mine = (flags: bigint[]) => flags.filter((f) => me.permissions.has(f));
  const reason = "Server template";

  // Rôle Staff : il voit la catégorie privée et écrit dans les salons en lecture seule.
  let roleId = layout.roleId && guild.roles.cache.has(layout.roleId) ? layout.roleId : undefined;
  roleId ??= [...guild.roles.cache.values()].find((r) => r.name === "Staff" && !r.managed)?.id;
  let roleCreated = false;
  if (!roleId) {
    const role = await guild.roles.create({ name: "Staff", colors: { primaryColor: 0x2f7cf6 }, hoist: true, permissions: [], reason });
    roleId = role.id;
    roleCreated = true;
    await guild.members.addRole({ user: runnerId, role: role.id, reason }).catch(() => {});
  }
  layout.roleId = roleId;

  const botAccess: OverwriteData = {
    id: me.id,
    type: OverwriteType.Member,
    allow: mine([P.ViewChannel, P.SendMessages, P.AttachFiles, P.CreatePublicThreads, P.SendMessagesInThreads, P.ReadMessageHistory]),
  };
  const overwrites = (access: Access): OverwriteData[] | undefined => {
    if (access === "read") {
      return [
        { id: guild.id, type: OverwriteType.Role, deny: mine([P.SendMessages, P.CreatePublicThreads, P.SendMessagesInThreads]) },
        { id: roleId!, type: OverwriteType.Role, allow: mine([P.SendMessages]) },
        botAccess,
      ];
    }
    if (access === "staff") {
      return [
        { id: guild.id, type: OverwriteType.Role, deny: mine([P.ViewChannel]) },
        { id: roleId!, type: OverwriteType.Role, allow: mine([P.ViewChannel]) },
        { id: runnerId, type: OverwriteType.Member, allow: mine([P.ViewChannel]) },
        botAccess,
      ];
    }
    return undefined;
  };

  let created = 0;
  let renamed = 0;
  let pending = 0;
  const fresh = new Set<string>();
  const community = guild.features.includes(GuildFeature.Community);

  for (const group of TEMPLATE) {
    const permissionOverwrites = overwrites(group.access);
    let categoryId = layout.categories[group.key];
    if (!categoryId || !guild.channels.cache.has(categoryId)) {
      const found = [...guild.channels.cache.values()].find((c) => c.type === ChannelType.GuildCategory && c.name === categoryName(group));
      categoryId = found?.id ?? (await guild.channels.create({ name: categoryName(group), type: ChannelType.GuildCategory, permissionOverwrites, reason })).id;
      layout.categories[group.key] = categoryId;
    }
    for (const item of group.items) {
      const name = channelName(item, style);
      // Salon déjà connu, ou à défaut un salon de la catégorie qui porte son nom (dans l'un des styles).
      const names = new Set(STYLES.map((s) => channelName(item, s)));
      const existing = layout.channels[item.key]
        ? guild.channels.cache.get(layout.channels[item.key])
        : [...guild.channels.cache.values()].find((c) => c.parentId === categoryId && names.has(c.name));
      if (existing) layout.channels[item.key] = existing.id;
      if (existing) {
        if (existing.name === name) continue;
        // Deux renommages par salon toutes les 10 minutes : au-delà, on le signale au lieu d'attendre.
        await existing.setName(name, reason).then(
          () => renamed++,
          () => pending++,
        );
        continue;
      }
      const type = item.voice ? ChannelType.GuildVoice : item.key === "announcements" && community ? ChannelType.GuildAnnouncement : ChannelType.GuildText;
      const channel = await guild.channels.create({ name, type, parent: categoryId, topic: item.voice ? undefined : item.topic, permissionOverwrites, reason });
      layout.channels[item.key] = channel.id;
      fresh.add(item.key);
      created++;
    }
    // On enregistre au fur et à mesure : si Discord coupe en route, relancer reprend où on en était.
    layout.style = style;
    g.config.layout = layout;
    save(guild.id);
  }

  // Le bot se branche sur ses salons.
  const channels = { announcements: layout.channels.announcements, stats: layout.channels.stats, reports: layout.channels.reports };
  g.config.channels = { ...g.config.channels, ...channels };
  save(guild.id);
  if (fresh.has("ops")) await post(guild.client, layout.channels.ops, helpView());
  if (isConnected(g.config) && g.config.statsMessage?.channelId !== channels.stats) {
    if (!g.stats.updatedAt) await pollOne(guild.id).catch(() => {});
    await postPanel(guild.client, guild.id, channels.stats);
  }
  return { created, renamed, pending, roleId, roleCreated, channels };
}
