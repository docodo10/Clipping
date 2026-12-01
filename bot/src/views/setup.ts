import { ChannelType, ComponentType, TextInputStyle, type APIModalInteractionResponseCallbackData } from "discord.js";
import { t } from "../i18n";
import { tzOffsetMinutes } from "../lib/time";
import type { GuildConfig } from "../types";
import { accent } from "../ui/theme";
import { e } from "../ui/emoji";
import { btn, card, channelSelect, divider, file, iconLine, message, row, stringSelect, text, title } from "../ui/kit";

const TEXT_CHANNELS = [ChannelType.GuildText, ChannelType.GuildAnnouncement];
/** Titre d'étape, avec une coche une fois faite. */
const step = (done: boolean, label: string) => `### ${done ? `${e("ic_check")} ` : ""}${label}`;

/** Fuseaux proposés pour lire « samedi 15h » (25 au plus : limite d'un menu Discord). */
export const TIMEZONES: [string, string][] = [
  ["UTC", "UTC"],
  ["America/Los_Angeles", "Los Angeles"],
  ["America/Denver", "Denver"],
  ["America/Chicago", "Chicago"],
  ["America/New_York", "New York"],
  ["America/Toronto", "Toronto, Montréal"],
  ["America/Mexico_City", "Mexico City"],
  ["America/Bogota", "Bogotá, Lima"],
  ["America/Sao_Paulo", "São Paulo"],
  ["Europe/London", "London, Dublin, Lisbon"],
  ["Europe/Paris", "Paris, Brussels"],
  ["Europe/Berlin", "Berlin, Amsterdam"],
  ["Europe/Madrid", "Madrid"],
  ["Europe/Warsaw", "Warsaw"],
  ["Europe/Istanbul", "Istanbul"],
  ["Europe/Moscow", "Moscow"],
  ["Asia/Dubai", "Dubai"],
  ["Asia/Kolkata", "India"],
  ["Asia/Bangkok", "Bangkok, Jakarta"],
  ["Asia/Manila", "Manila, Singapore"],
  ["Asia/Hong_Kong", "Hong Kong, Taipei"],
  ["Asia/Tokyo", "Tokyo, Seoul"],
  ["Australia/Sydney", "Sydney"],
  ["Pacific/Auckland", "Auckland"],
];

function utcLabel(timeZone: string) {
  const m = tzOffsetMinutes(timeZone, new Date());
  if (!m) return "UTC";
  const a = Math.abs(m);
  return `UTC${m < 0 ? "−" : "+"}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, "0")}` : ""}`;
}

/** Installation en trois étapes, chacune avec son bouton dessous ; une étiquette au-dessus de chaque menu. */
export function setupView(cfg: GuildConfig, moduleUrl?: string) {
  const connected = Boolean(cfg.universeId && cfg.apiKey);
  const installed = Boolean(cfg.moduleSeenAt);
  const channels = Boolean(cfg.channels.announcements && cfg.channels.stats && cfg.channels.reports);
  return message(
    [
      card(null, [
        title("tile_setup", t.setupTitle),
        divider(),
        text(step(connected, t.setupStepGame), connected ? t.setupGameOn(cfg.universeId!) : t.setupGameOff),
        row(
          connected
            ? btn.plain({ id: "setup:connect", label: t.setupChangeBtn, emoji: "ic_edit" })
            : btn.go({ id: "setup:connect", label: t.setupConnectBtn, emoji: "ic_login" }),
        ),
        divider(),
        text(step(installed, t.setupStepModule), installed ? t.setupModuleOn : t.setupModuleOff),
        row(moduleUrl ? btn.link(moduleUrl, t.setupModuleBtn, "ic_download") : btn.plain({ id: "setup:module", label: t.setupModuleBtn, emoji: "ic_download" })),
        divider(),
        text(step(channels, t.setupStepChannels), t.setupAnnLabel),
        channelSelect("setup:ch:announcements", t.setupAnnPh, TEXT_CHANNELS, cfg.channels.announcements),
        text(t.setupStatsLabel),
        channelSelect("setup:ch:stats", t.setupStatsPh, TEXT_CHANNELS, cfg.channels.stats),
        text(t.setupReportsLabel),
        channelSelect("setup:ch:reports", t.setupReportsPh, [ChannelType.GuildText, ChannelType.GuildForum], cfg.channels.reports),
        text(t.setupTzLabel),
        stringSelect(
          "setup:tz",
          t.setupTzPh,
          TIMEZONES.map(([tz, label]) => ({ value: tz, label: tz === "UTC" ? "UTC" : `${label} · ${utcLabel(tz)}`, selected: tz === cfg.timezone })),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Fenêtre de connexion du jeu : identifiant de l'expérience et clé Open Cloud. */
export function connectModal(cfg: GuildConfig): APIModalInteractionResponseCallbackData {
  return {
    custom_id: "setup:connect-modal",
    title: t.connectModalTitle,
    components: [
      {
        type: ComponentType.Label,
        label: t.connectUniverse,
        description: t.connectUniverseHint,
        component: {
          type: ComponentType.TextInput,
          custom_id: "universe",
          style: TextInputStyle.Short,
          min_length: 3,
          max_length: 20,
          required: true,
          value: cfg.universeId,
          placeholder: "1234567890",
        },
      },
      {
        type: ComponentType.Label,
        label: t.connectKey,
        description: t.connectKeyHint,
        component: { type: ComponentType.TextInput, custom_id: "apikey", style: TextInputStyle.Paragraph, min_length: 20, max_length: 2000, required: true },
      },
    ],
  };
}

/** Les commandes, une par ligne. */
export function helpView() {
  return message(
    [
      card(null, [
        title("tile_help", t.helpTitle),
        divider(),
        ...t.helpGroups.map(([group, lines]) => text(`### ${group}`, ...lines)),
        row(btn.plain({ id: "help:setup", label: t.helpSetup, emoji: "ic_cog" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Le module en jeu : le fichier à poser, trois étapes, et de quoi changer la clé si elle a fuité. */
export function moduleView(fileName: string, content: Buffer, offline = false) {
  return message(
    [
      card(null, [
        title("tile_module", t.moduleTitle),
        divider(),
        file(fileName),
        text(...t.moduleSteps.map((s, i) => `${i + 1}. ${s}`)),
        offline ? text(iconLine("ic_info", t.moduleOffline)) : null,
        text(t.modulePrivate),
        row(btn.plain({ id: "setup:module-rotate", label: t.moduleRotate, emoji: "ic_refresh" })),
      ]),
    ],
    { ephemeral: true, files: [{ attachment: content, name: fileName }] },
  );
}

/** Confirmation courte, visible par la seule personne qui a agi. */
export function doneView(detail: string) {
  return message([card(accent.success, [text(iconLine("tile_success", detail))])], { ephemeral: true });
}

/** Erreur : ce qui bloque, et quoi faire. */
export function errorView(detail: string, hint?: string) {
  return message([card(accent.danger, [text(iconLine("tile_warning", detail), hint ?? null)])], { ephemeral: true });
}
