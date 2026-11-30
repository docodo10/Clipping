import { ChannelType, ComponentType, TextInputStyle, type APIModalInteractionResponseCallbackData } from "discord.js";
import { t } from "../i18n";
import { tzOffsetMinutes } from "../lib/time";
import type { GuildConfig } from "../types";
import { e } from "../ui/emoji";
import { accent } from "../ui/theme";
import { btn, card, channelSelect, divider, facts, file, gap, header, message, row, section, stringSelect, text } from "../ui/kit";

const TEXT_CHANNELS = [ChannelType.GuildText, ChannelType.GuildAnnouncement];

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

/** Installation en quatre étapes, avec l'état de chacune et l'action à côté. */
export function setupView(cfg: GuildConfig, moduleUrl?: string) {
  const connected = Boolean(cfg.universeId && cfg.apiKey);
  const channels = Boolean(cfg.channels.announcements && cfg.channels.stats && cfg.channels.reports);
  const done = 1 + (connected ? 1 : 0) + (cfg.moduleSeenAt ? 1 : 0) + (channels ? 1 : 0);
  return message(
    [
      card(accent.setup, [
        header("tile_setup", t.setupTitle, t.setupSub(done)),
        divider(),
        text(`${e("ic_check")} ${t.setupBot}`),
        connected
          ? section(`${e("ic_check")} ${t.setupConnected(cfg.universeId!)}`, btn.plain({ id: "setup:connect", label: t.setupChangeBtn, emoji: "ic_edit" }))
          : section(`${e("ic_cloud")} ${t.setupConnect}\n-# ${t.setupConnectHint}`, btn.plain({ id: "setup:connect", label: t.setupConnectBtn, emoji: "ic_login" })),
        section(
          `${e(cfg.moduleSeenAt ? "ic_check" : "ic_module")} ${t.setupModule}\n-# ${t.setupModuleHint}`,
          moduleUrl ? btn.link(moduleUrl, t.setupModuleBtn, "ic_download") : btn.plain({ id: "setup:module", label: t.setupModuleBtn, emoji: "ic_download" }),
        ),
        text(`${e(channels ? "ic_check" : "ic_megaphone")} ${t.setupChannels}`),
        channelSelect("setup:ch:announcements", t.setupAnnPh, TEXT_CHANNELS, cfg.channels.announcements),
        channelSelect("setup:ch:stats", t.setupStatsPh, TEXT_CHANNELS, cfg.channels.stats),
        channelSelect("setup:ch:reports", t.setupReportsPh, [ChannelType.GuildText, ChannelType.GuildForum], cfg.channels.reports),
        stringSelect(
          "setup:tz",
          t.setupTzPh,
          TIMEZONES.map(([tz, label]) => ({ value: tz, label: tz === "UTC" ? "UTC" : `${label} · ${utcLabel(tz)}`, selected: tz === cfg.timezone })),
        ),
        gap(),
        text(`-# ${e("ic_database")} ${t.setupKeyNote}`),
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

/** Mode d'emploi : une ligne par fonction et la commande d'exemple. */
export function helpView() {
  return message(
    [
      card(accent.setup, [
        header("tile_help", t.helpTitle, t.helpSub),
        divider(),
        text(`${e("tile_codes")} ${t.helpCodes}`, "`/code create code:XMAS reward:500 gems duration:48h`"),
        text(`${e("tile_events")} ${t.helpEvents}`, "`/event create name:Double XP when:saturday 3pm duration:2h`"),
        text(`${e("tile_stats")} ${t.helpStats}`, "`/stats panel`"),
        text(`${e("tile_reports")} ${t.helpReports}`, `-# ${t.helpReportsHint}`),
        text(`${e("tile_bans")} ${t.helpBans}`, "`/ban player:Player_4821 duration:7d reason:Exploiting`"),
        divider(),
        row(btn.plain({ id: "help:setup", label: t.helpSetup, emoji: "ic_cog" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Le module en jeu : le fichier à poser, trois étapes, et de quoi changer la clé si elle a fuité. */
export function moduleView(fileName: string, content: Buffer) {
  return message(
    [
      card(accent.setup, [
        header("tile_module", t.moduleTitle, t.moduleSub),
        file(fileName),
        facts([
          ["ic_module", t.moduleStep1],
          ["ic_cog", t.moduleStep2],
          ["ic_upload", t.moduleStep3],
        ]),
        text(`-# ${e("ic_database")} ${t.moduleSecretNote}`),
        divider(),
        row(btn.plain({ id: "setup:module-rotate", label: t.moduleRotate, emoji: "ic_refresh" })),
      ]),
    ],
    { ephemeral: true, files: [{ attachment: content, name: fileName }] },
  );
}

/** Confirmation courte, visible par la seule personne qui a agi. */
export function doneView(line: string) {
  return message([card(accent.success, [header("tile_success", t.done), text(line)])], { ephemeral: true });
}

/** Erreur lisible : ce qui bloque et quoi faire. */
export function errorView(detail: string, hint?: string) {
  return message([card(accent.danger, [header("tile_error", t.errorTitle), text(detail, hint ? `-# ${hint}` : null)])], { ephemeral: true });
}
