/**
 * Toutes les interactions arrivent ici : commandes, saisie automatique, boutons, menus, fenêtres.
 * Les identifiants de composants suivent « domaine:action:argument » (ex. « code:end:XMAS »).
 */
import {
  MessageFlags,
  PermissionFlagsBits,
  type AutocompleteInteraction,
  type ButtonInteraction,
  type ChannelSelectMenuInteraction,
  type ChatInputCommandInteraction,
  type Interaction,
  type ModalSubmitInteraction,
  type RepliableInteraction,
  type StringSelectMenuInteraction,
} from "discord.js";
import { t } from "./i18n";
import { GALLERY_PREFIX } from "./gallery";
import { webhookSecret, webhookUrl } from "./features/webhooks";
import { webhooksView } from "./views/webhooks";
import { lookupPlayer } from "./roblox/openCloud";
import { guild, save } from "./store";
import type { MessageRef, TemplateStyle } from "./types";
import type { MessagePayload } from "./ui/kit";
import { asEdit, asReply, editRef, post } from "./discord";
import { audit, recentAudit } from "./features/audit";
import { NotConnected, UserError, explainCloudError, initGuild, isConnected } from "./features/common";
import { clearErrors, healthCheck, pluginFile, removeConfig, setConfig, startPairing, topErrors, unpairStudio } from "./features/dev";
import { announce, kick, profile, restartServers, serverSummary, type RestartScope } from "./features/ops";
import { checkNewCode, createCode, endCode, readUses, staffCodeView, syncCodeMessages } from "./features/codes";
import { announceEvent, cancelEvent, confirmEvent, draftEvent, dropEventDraft, endEventNow, peekEventDraft, startEventNow } from "./features/events";
import {
  activeBans,
  banPlayer,
  closeReport,
  draftBan,
  dropBanDraft,
  getReport,
  parseBanDuration,
  peekBanDraft,
  postBanLog,
  unbanPlayer,
} from "./features/moderation";
import { connectGame, missingPermissions, moduleFile } from "./features/setup";
import { panelView, pollOne, postPanel } from "./features/stats";
import { MissingTemplatePermissions, STYLES, buildTemplate, grantUrl } from "./features/template";
import { codeAnnouncementView, codeCopyView, codeEndedView, codeListView } from "./views/codes";
import { eventConfirmView, eventStatusView } from "./views/events";
import { banConfirmView, banDoneView, banModal, reportView } from "./views/moderation";
import { TIMEZONES, connectModal, doneView, errorView, helpView, moduleView, setupChannelsView, setupView } from "./views/setup";
import { templateDoneView, templatePermsView, templateView } from "./views/template";
import { auditView, configListView, configRemovedView, configSetView, errorsView, pairView, pluginView, statusView, studioView } from "./views/dev";
import { announceView, kickView, playerView, restartAskView, restartDoneView, serversView } from "./views/ops";

type GuildInteraction<T> = T & { guildId: string };

const MANAGE = PermissionFlagsBits.ManageGuild;
const BAN = PermissionFlagsBits.BanMembers;
const KICK = PermissionFlagsBits.KickMembers;

/** Réponses publiques en attente : en cas d'erreur, on les retire et on prévient la personne en privé. */
const publicDefers = new Set<string>();
/** Bouton « Actualiser » des stats : un relevé toutes les 15 secondes au plus par serveur. */
const statsRefreshAt = new Map<string, number>();

export async function handleInteraction(i: Interaction) {
  if (!i.inGuild()) return;
  try {
    // Écrans de la galerie (brickops ui-test) : leurs boutons et menus ne font rien.
    if ((i.isButton() || i.isStringSelectMenu() || i.isChannelSelectMenu()) && i.customId.startsWith(GALLERY_PREFIX)) {
      await i.reply(asReply(doneView(t.galleryInert)));
      return;
    }
    if (i.isChatInputCommand()) await onCommand(i);
    else if (i.isAutocomplete()) await onAutocomplete(i);
    else if (i.isButton()) await onButton(i);
    else if (i.isChannelSelectMenu()) await onChannelSelect(i);
    else if (i.isStringSelectMenu()) await onStringSelect(i);
    else if (i.isModalSubmit()) await onModal(i);
  } catch (err) {
    await fail(i, err);
  } finally {
    publicDefers.delete(i.id);
  }
}

/** Les boutons n'ont pas de permissions côté Discord : on vérifie celles de la personne qui clique. */
function need(i: { memberPermissions: Readonly<{ has(p: bigint): boolean }> | null }, perm: bigint) {
  if (!i.memberPermissions?.has(perm)) throw new UserError(perm === BAN ? t.noBanPermission : perm === KICK ? t.noKickPermission : t.noPermission);
}

/** Message public de suivi quand le bot ne peut pas écrire directement dans le salon. */
async function followUpRef(i: RepliableInteraction, payload: MessagePayload): Promise<MessageRef | undefined> {
  const msg = await i.followUp({ ...asReply(payload), flags: (payload.flags & ~MessageFlags.Ephemeral) as never }).catch(() => null);
  return msg ? { channelId: msg.channelId, messageId: msg.id } : undefined;
}

async function fail(i: Interaction, err: unknown) {
  if (i.isAutocomplete()) {
    if (!i.responded) await i.respond([]).catch(() => {});
    return;
  }
  if (!i.isRepliable()) return;
  let view: MessagePayload;
  if (err instanceof NotConnected) view = errorView(t.notConnected);
  else if (err instanceof UserError) view = errorView(err.message, err.hint);
  else {
    const what = i.isCommand() ? `/${i.commandName}` : i.isMessageComponent() || i.isModalSubmit() ? i.customId : "interaction";
    console.error(`Interaction ${what} :`, err);
    view = errorView(t.somethingWrong, t.tryAgain);
  }
  try {
    if (!i.deferred && !i.replied) await i.reply(asReply(view));
    else if (publicDefers.has(i.id)) {
      await i.deleteReply().catch(() => {});
      await i.followUp(asReply(view));
    } else if (i.isMessageComponent() || i.isModalSubmit()) await i.followUp(asReply(view));
    else await i.editReply(asEdit(view));
  } catch (e) {
    console.error("Réponse d'erreur impossible :", e);
  }
}

// ———————————————————————————————————————— Commandes

async function onCommand(i: GuildInteraction<ChatInputCommandInteraction>) {
  const guildId = i.guildId;
  const g = initGuild(guildId, i);
  const cloudErr = (err: unknown): never => {
    throw explainCloudError(err, g.config.universeId);
  };

  switch (i.commandName) {
    case "code": {
      const sub = i.options.getSubcommand();
      if (sub === "create") {
        const input = checkNewCode(guildId, {
          code: i.options.getString("code", true),
          reward: i.options.getString("reward", true),
          duration: i.options.getString("duration"),
        });
        await i.deferReply();
        publicDefers.add(i.id);
        const c = await createCode(guildId, input, i.user.id).catch(cloudErr);
        audit(guildId, i.user.id, "code.create", `${c.code} · ${c.reward}`);
        const channel = g.config.channels.announcements;
        if (channel) c.announcement = (await post(i.client, channel, await codeAnnouncementView(c), { crosspost: true })) ?? undefined;
        const msg = await i.editReply(asEdit(await staffCodeView(guildId, c)));
        c.message = { channelId: msg.channelId, messageId: msg.id };
        save(guildId);
        return;
      }
      if (sub === "list") {
        await i.reply(asReply(codeListView(Object.values(g.codes))));
        return;
      }
      if (sub === "end") {
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const c = await endCode(guildId, i.options.getString("code", true), i.user.id).catch(cloudErr);
        audit(guildId, i.user.id, "code.end", c.code);
        await syncCodeMessages(i.client, guildId, c);
        await i.editReply(asEdit(await codeEndedView(c)));
      }
      return;
    }

    case "event": {
      const draft = draftEvent(
        guildId,
        { name: i.options.getString("name", true), when: i.options.getString("when", true), duration: i.options.getString("duration") },
        i.user.id,
      );
      await i.reply(asReply(eventConfirmView(draft, g.config.timezone)));
      return;
    }

    case "stats": {
      if (!isConnected(g.config)) throw new NotConnected();
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      const channelId = g.config.channels.stats ?? i.channelId;
      const missing = await missingPermissions(i.client, channelId, "post");
      if (missing.length) throw new UserError(t.setupChannelPerms(`<#${channelId}>`, missing.join(", ")));
      if (!g.stats.updatedAt) await pollOne(guildId).catch(() => {});
      g.config.channels.stats = channelId;
      save(guildId);
      if (!(await postPanel(i.client, guildId, channelId))) throw new UserError(t.setupChannelPerms(`<#${channelId}>`, t.perms.send));
      await i.editReply(asEdit(doneView(t.statsPanelPosted(`<#${channelId}>`))));
      return;
    }

    case "ban": {
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      const draft = await draftBan(
        guildId,
        { player: i.options.getString("player", true), duration: i.options.getString("duration", true), reason: i.options.getString("reason", true) },
        i.user.id,
      );
      await i.editReply(asEdit(banConfirmView(draft)));
      return;
    }

    case "unban": {
      if (!isConnected(g.config)) throw new NotConnected();
      await i.deferReply();
      publicDefers.add(i.id);
      const input = i.options.getString("player", true);
      const player = await lookupPlayer(input);
      if (!player) throw new UserError(t.banUnknownPlayer(input.trim().slice(0, 40)));
      const entry = await unbanPlayer(guildId, player, i.user.id);
      audit(guildId, i.user.id, "unban", player.name);
      const view = banDoneView({ ...entry, by: i.user.id, at: Date.now() }, true);
      if (entry.message) await editRef(i.client, entry.message, view);
      await i.editReply(asEdit(view));
      return;
    }

    case "kick": {
      await i.deferReply();
      publicDefers.add(i.id);
      const kicked = await kick(guildId, { player: i.options.getString("player", true), reason: i.options.getString("reason") });
      audit(guildId, i.user.id, "kick", kicked.reason ? `${kicked.name} · ${kicked.reason}` : kicked.name);
      await i.editReply(asEdit(kickView(kicked, i.user.id)));
      return;
    }

    case "player": {
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      await i.editReply(asEdit(playerView(await profile(guildId, i.options.getString("name", true)))));
      return;
    }

    case "announce": {
      if (!isConnected(g.config)) throw new NotConnected();
      await i.deferReply();
      publicDefers.add(i.id);
      const shown = await announce(guildId, i.options.getString("message", true));
      audit(guildId, i.user.id, "announce", shown);
      await i.editReply(asEdit(announceView(shown, i.user.id)));
      return;
    }

    case "servers":
      await i.reply(asReply(serversView(serverSummary(guildId))));
      return;

    case "restart": {
      if (!isConnected(g.config)) throw new NotConnected();
      await i.reply(asReply(restartAskView(i.options.getString("servers", true) === "all" ? "all" : "old")));
      return;
    }

    case "config": {
      const sub = i.options.getSubcommand();
      if (sub === "list") {
        await i.reply(asReply(configListView(g.liveConfig)));
        return;
      }
      if (!isConnected(g.config)) throw new NotConnected();
      await i.deferReply();
      publicDefers.add(i.id);
      if (sub === "set") {
        const { key, value } = await setConfig(guildId, i.options.getString("key", true), i.options.getString("value", true));
        audit(guildId, i.user.id, "config.set", `${key} = ${String(value).slice(0, 60)}`);
        await i.editReply(asEdit(configSetView(key, value, i.user.id)));
      } else {
        const key = await removeConfig(guildId, i.options.getString("key", true));
        audit(guildId, i.user.id, "config.remove", key);
        await i.editReply(asEdit(configRemovedView(key, i.user.id)));
      }
      return;
    }

    case "errors":
      await i.reply(asReply(errorsView(topErrors(guildId))));
      return;

    case "studio":
      await i.reply(asReply(studioView(g.config)));
      return;

    case "status": {
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      await i.editReply(asEdit(statusView(await healthCheck(i.client, guildId, process.env.PUBLIC_URL))));
      return;
    }

    case "webhooks": {
      const url = process.env.PUBLIC_URL ? webhookUrl(process.env.PUBLIC_URL, guildId) : null;
      await i.reply(asReply(webhooksView(g.config, url, url ? webhookSecret(guildId) : null)));
      return;
    }

    case "audit":
      await i.reply(asReply(auditView(recentAudit(guildId))));
      return;

    case "setup":
      await i.reply(asReply(setupView(g.config)));
      return;

    case "template":
      await i.reply(asReply(templateView(g.config.layout?.style ?? "bar", Boolean(g.config.layout))));
      return;

    case "help":
      await i.reply(asReply(helpView()));
      return;
  }
}

async function onAutocomplete(i: GuildInteraction<AutocompleteInteraction>) {
  const query = i.options.getFocused().trim().toLowerCase();
  if (i.commandName === "code") {
    const codes = Object.values(guild(i.guildId).codes)
      .filter((c) => c.status === "active" && c.code.toLowerCase().includes(query))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 25);
    await i.respond(codes.map((c) => ({ name: `${c.code} · ${c.reward}`.slice(0, 100), value: c.code })));
    return;
  }
  if (i.commandName === "config") {
    const keys = Object.keys(guild(i.guildId).liveConfig)
      .filter((k) => k.includes(query))
      .sort()
      .slice(0, 25);
    await i.respond(keys.map((k) => ({ name: k, value: k })));
    return;
  }
  if (i.commandName === "unban") {
    const bans = activeBans(i.guildId)
      .filter((b) => b.userName.toLowerCase().includes(query) || String(b.userId).includes(query))
      .sort((a, b) => b.at - a.at)
      .slice(0, 25);
    await i.respond(bans.map((b) => ({ name: `${b.userName} · ${b.userId}`.slice(0, 100), value: String(b.userId) })));
    return;
  }
  await i.respond([]);
}

// ———————————————————————————————————————— Boutons

async function onButton(i: GuildInteraction<ButtonInteraction>) {
  const [scope, action, arg = ""] = i.customId.split(":");
  const guildId = i.guildId;
  const g = initGuild(guildId, i);
  const cloudErr = (err: unknown): never => {
    throw explainCloudError(err, g.config.universeId);
  };

  if (scope === "code") {
    if (action === "copy") {
      await i.reply(asReply(codeCopyView(arg)));
      return;
    }
    need(i, MANAGE);
    const c = g.codes[arg];
    if (!c) throw new UserError(t.gone);
    await i.deferUpdate();
    if (action === "end") {
      const wasActive = c.status === "active";
      const ended = wasActive ? await endCode(guildId, arg, i.user.id).catch(cloudErr) : c;
      if (wasActive) audit(guildId, i.user.id, "code.end", c.code);
      const onStaffCard = c.message?.messageId === i.message.id;
      await syncCodeMessages(i.client, guildId, ended, { skipMain: onStaffCard });
      await i.editReply(asEdit(onStaffCard ? await staffCodeView(guildId, ended) : codeListView(Object.values(g.codes))));
    } else if (action === "refresh") {
      c.uses = await readUses(guildId, c).catch(cloudErr);
      save(guildId);
      await i.editReply(asEdit(await staffCodeView(guildId, c)));
    }
    return;
  }

  if (scope === "event") {
    need(i, MANAGE);
    await i.deferUpdate();
    if (action === "dismiss") {
      dropEventDraft(arg);
      await i.deleteReply().catch(() => {});
      return;
    }
    if (action === "confirm") {
      const draft = peekEventDraft(arg);
      const ev = await confirmEvent(guildId, draft.event).catch(cloudErr);
      audit(guildId, i.user.id, "event.schedule", ev.name);
      dropEventDraft(arg);
      await i.deleteReply().catch(() => {});
      const view = await eventStatusView(ev);
      ev.message = (await post(i.client, i.channelId, view)) ?? (await followUpRef(i, view));
      save(guildId);
      await announceEvent(i.client, guildId, ev);
      return;
    }
    const run = { start: startEventNow, cancel: cancelEvent, end: endEventNow }[action as "start" | "cancel" | "end"];
    if (!run) return;
    const ev = await run(guildId, arg).catch(cloudErr);
    audit(guildId, i.user.id, `event.${action as "start" | "cancel" | "end"}`, ev.name);
    await i.editReply(asEdit(await eventStatusView(ev)));
    await announceEvent(i.client, guildId, ev, { fresh: action === "start" });
    return;
  }

  if (scope === "stats" && action === "refresh") {
    await i.deferUpdate();
    if (Date.now() - (statsRefreshAt.get(guildId) ?? 0) > 15_000) {
      statsRefreshAt.set(guildId, Date.now());
      await pollOne(guildId).catch((err) => console.warn("stats :", err.message));
    }
    await i.editReply(asEdit(await panelView(guildId)));
    return;
  }

  if (scope === "report") {
    need(i, BAN);
    const r = getReport(guildId, arg);
    if (action === "ban") {
      await i.showModal(banModal(r));
    } else if (action === "dismiss") {
      await closeReport(i.client, guildId, r, "dismissed", i.user.id, { skipMain: true });
      await i.update(asEdit(reportView(r)));
    }
    return;
  }

  if (scope === "ban") {
    need(i, BAN);
    await i.deferUpdate();
    if (action === "dismiss") {
      dropBanDraft(arg);
      await i.deleteReply().catch(() => {});
    } else if (action === "confirm") {
      const draft = peekBanDraft(arg);
      const entry = await banPlayer(guildId, draft.ban, `Discord · ${i.user.username}`);
      audit(guildId, i.user.id, "ban", `${entry.userName} · ${entry.reason}`);
      dropBanDraft(arg);
      await i.deleteReply().catch(() => {});
      if (!(await postBanLog(i.client, guildId, i.channelId, entry))) {
        entry.message = await followUpRef(i, banDoneView(entry));
        save(guildId);
      }
    } else if (action === "unban") {
      const known = g.bans[arg];
      const entry = await unbanPlayer(guildId, { id: Number(arg), name: known?.userName ?? arg }, i.user.id);
      audit(guildId, i.user.id, "unban", entry.userName);
      await i.editReply(asEdit(banDoneView({ ...entry, by: i.user.id, at: Date.now() }, true)));
    }
    return;
  }

  if (scope === "setup") {
    need(i, MANAGE);
    if (action === "start") {
      await i.reply(asReply(setupView(g.config)));
      return;
    }
    if (action === "channels" || action === "back") {
      await i.update(asEdit(action === "channels" ? setupChannelsView(g.config) : setupView(g.config)));
      return;
    }
    if (action === "check") {
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      await i.editReply(asEdit(statusView(await healthCheck(i.client, guildId, process.env.PUBLIC_URL))));
      return;
    }
    if (action === "build") {
      await i.deferUpdate();
      try {
        const server = i.guild ?? (await i.client.guilds.fetch(guildId));
        await buildTemplate(server, g.config.layout?.style ?? "bar", i.user.id);
        await i.editReply(asEdit(setupView(g.config)));
      } catch (err) {
        if (!(err instanceof MissingTemplatePermissions)) throw err;
        await i.followUp(asReply(templatePermsView(grantUrl(i.applicationId, guildId))));
      }
      return;
    }
    if (action === "connect") {
      await i.showModal(connectModal(g.config));
    } else if (action === "module" || action === "module-rotate") {
      const file = moduleFile(guildId, process.env.PUBLIC_URL, action === "module-rotate");
      if (action === "module-rotate") audit(guildId, i.user.id, "module.key");
      const view = moduleView(file.name, file.content, file.offline);
      if (action === "module") await i.reply(asReply(view));
      else await i.update(asEdit(view));
    }
    return;
  }

  if (scope === "template" && action === "create") {
    need(i, MANAGE);
    const style = STYLES.find((s) => s === arg) ?? "bar";
    await i.deferUpdate();
    try {
      const server = i.guild ?? (await i.client.guilds.fetch(guildId));
      await i.editReply(asEdit(templateDoneView(await buildTemplate(server, style, i.user.id))));
    } catch (err) {
      if (!(err instanceof MissingTemplatePermissions)) throw err;
      await i.editReply(asEdit(templatePermsView(grantUrl(i.applicationId, guildId))));
    }
    return;
  }

  if (scope === "ops") {
    need(i, MANAGE);
    if (action === "servers") {
      await i.update(asEdit(serversView(serverSummary(guildId))));
    } else if (action === "ask") {
      await i.update(asEdit(restartAskView(arg === "all" ? "all" : "old")));
    } else if (action === "dismiss") {
      await i.deferUpdate();
      await i.deleteReply().catch(() => {});
    } else if (action === "restart") {
      const scopeArg: RestartScope = arg === "all" ? "all" : "old";
      await i.deferUpdate();
      await restartServers(guildId, scopeArg);
      audit(guildId, i.user.id, "restart", scopeArg === "all" ? "every server" : "outdated servers");
      await i.deleteReply().catch(() => {});
      await i.followUp(asReply(restartDoneView(scopeArg, i.user.id)));
    }
    return;
  }

  if (scope === "errors") {
    need(i, MANAGE);
    if (action === "clear") audit(guildId, i.user.id, "errors.clear", String(clearErrors(guildId)));
    await i.update(asEdit(errorsView(topErrors(guildId))));
    return;
  }

  if (scope === "webhooks" && action === "rotate") {
    need(i, MANAGE);
    const url = process.env.PUBLIC_URL ? webhookUrl(process.env.PUBLIC_URL, guildId) : null;
    if (!url) return;
    const secret = webhookSecret(guildId, true);
    audit(guildId, i.user.id, "webhook.secret");
    await i.update(asEdit(webhooksView(g.config, url, secret)));
    await i.followUp(asReply(doneView(t.webhooksRotated)));
    return;
  }

  if (scope === "studio") {
    need(i, MANAGE);
    if (action === "pair") {
      const p = startPairing(guildId, i.user.id);
      await i.reply(asReply(pairView(p.code, p.until)));
    } else if (action === "plugin") {
      const file = pluginFile(process.env.PUBLIC_URL);
      await i.reply(asReply(pluginView(file.name, file.content)));
    } else if (action === "unpair") {
      if (unpairStudio(guildId)) audit(guildId, i.user.id, "studio.unpair");
      await i.update(asEdit(studioView(g.config)));
    }
    return;
  }

  if (scope === "status" && action === "refresh") {
    need(i, MANAGE);
    await i.deferUpdate();
    await i.editReply(asEdit(statusView(await healthCheck(i.client, guildId, process.env.PUBLIC_URL))));
    return;
  }

  if (scope === "help" && action === "setup") {
    need(i, MANAGE);
    await i.reply(asReply(setupView(g.config)));
  }
}

// ———————————————————————————————————————— Menus

async function onChannelSelect(i: GuildInteraction<ChannelSelectMenuInteraction>) {
  const [scope, action, which] = i.customId.split(":");
  if (scope === "studio" && action === "ch") {
    need(i, MANAGE);
    const g = guild(i.guildId);
    const channelId = i.values[0];
    const missing = await missingPermissions(i.client, channelId, "post");
    if (missing.length) {
      await i.update(asEdit(studioView(g.config)));
      await i.followUp(asReply(errorView(t.setupChannelPerms(`<#${channelId}>`, missing.join(", ")))));
      return;
    }
    g.config.channels.dev = channelId;
    save(i.guildId);
    await i.update(asEdit(studioView(g.config)));
    return;
  }
  if (scope !== "setup" || action !== "ch" || !["announcements", "stats", "reports"].includes(which)) return;
  need(i, MANAGE);
  const g = guild(i.guildId);
  const kind = which as "announcements" | "stats" | "reports";
  const channelId = i.values[0];
  const missing = await missingPermissions(i.client, channelId, kind === "reports" ? "reports" : "post");
  if (missing.length) {
    await i.update(asEdit(setupChannelsView(g.config)));
    await i.followUp(asReply(errorView(t.setupChannelPerms(`<#${channelId}>`, missing.join(", ")))));
    return;
  }
  g.config.channels[kind] = channelId;
  save(i.guildId);
  await i.update(asEdit(setupChannelsView(g.config)));
  if (kind === "stats" && isConnected(g.config)) {
    if (!g.stats.updatedAt) await pollOne(i.guildId).catch(() => {});
    await postPanel(i.client, i.guildId, channelId);
  }
}

async function onStringSelect(i: GuildInteraction<StringSelectMenuInteraction>) {
  if (i.customId === "template:style") {
    need(i, MANAGE);
    const style: TemplateStyle = STYLES.find((s) => s === i.values[0]) ?? "bar";
    await i.update(asEdit(templateView(style, Boolean(guild(i.guildId).config.layout))));
    return;
  }
  if (i.customId !== "setup:tz") return;
  need(i, MANAGE);
  const tz = i.values[0];
  const g = guild(i.guildId);
  if (TIMEZONES.some(([zone]) => zone === tz)) {
    g.config.timezone = tz;
    save(i.guildId);
  }
  await i.update(asEdit(setupChannelsView(g.config)));
}

// ———————————————————————————————————————— Fenêtres

async function onModal(i: GuildInteraction<ModalSubmitInteraction>) {
  const [scope, action, arg = ""] = i.customId.split(":");
  const guildId = i.guildId;
  const g = guild(guildId);
  if (!i.isFromMessage()) return;

  if (scope === "setup" && action === "connect-modal") {
    need(i, MANAGE);
    await i.deferUpdate();
    await connectGame(guildId, i.fields.getTextInputValue("universe"), i.fields.getTextInputValue("apikey"));
    audit(guildId, i.user.id, "game.connect", g.config.gameName ?? g.config.universeId ?? "");
    await i.editReply(asEdit(setupView(g.config)));
    const statsChannel = g.config.channels.stats;
    if (statsChannel && !g.config.statsMessage) {
      await pollOne(guildId).catch(() => {});
      await postPanel(i.client, guildId, statsChannel);
    }
    return;
  }

  if (scope === "report" && action === "ban-modal") {
    need(i, BAN);
    const r = getReport(guildId, arg);
    const durationSec = parseBanDuration(i.fields.getTextInputValue("duration"));
    const reason = i.fields.getTextInputValue("reason").trim().slice(0, 400) || r.reason;
    await i.deferUpdate();
    const entry = await banPlayer(
      guildId,
      { userId: r.reportedId, userName: r.reportedName, durationSec, reason, by: i.user.id, at: Date.now() },
      `Discord · ${i.user.username} · report #${r.id}`,
    );
    audit(guildId, i.user.id, "ban", `${entry.userName} · report #${r.id}`);
    await closeReport(i.client, guildId, r, "banned", i.user.id, { skipMain: true });
    await i.editReply(asEdit(reportView(r)));
    await postBanLog(i.client, guildId, r.threadId ?? i.channelId ?? r.message?.channelId ?? "", entry);
  }
}
