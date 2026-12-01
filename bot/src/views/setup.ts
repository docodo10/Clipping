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

const KEY_URL = "https://create.roblox.com/dashboard/credentials?activeTab=ApiKeysTab";

/** Les trois étapes faites ou non, dans l'ordre. */
export function setupProgress(cfg: GuildConfig) {
  return {
    server: Boolean(cfg.channels.announcements && cfg.channels.stats && cfg.channels.reports),
    game: Boolean(cfg.universeId && cfg.apiKey),
    module: Boolean(cfg.moduleSeenAt),
  };
}

/**
 * Assistant d'installation : trois étapes, chacune avec ce qu'il faut savoir et un bouton.
 * Le bouton de la prochaine étape à faire est vert, les autres gris. Les réglages fins (salons, fuseau) sont sur un second écran.
 */
export function setupView(cfg: GuildConfig) {
  const p = setupProgress(cfg);
  const done = [p.server, p.game, p.module].filter(Boolean).length;
  const next = !p.server ? "server" : !p.game ? "game" : !p.module ? "module" : null;
  const main = (step: string) => (next === step ? btn.go : btn.plain);
  const hosted = Boolean(process.env.PUBLIC_URL);
  const ch = cfg.channels;
  return message(
    [
      card(done === 3 ? accent.success : null, [
        title("tile_setup", t.setupTitleProgress(done)),
        divider(),
        text(step(p.server, t.setupStepServer), p.server ? t.setupServerOn(`<#${ch.announcements}>`, `<#${ch.stats}>`, `<#${ch.reports}>`) : t.setupServerOff),
        row(
          p.server
            ? btn.plain({ id: "setup:channels", label: t.setupEditBtn, emoji: "ic_slider" })
            : main("server")({ id: "setup:build", label: t.setupBuildBtn, emoji: "ic_flow" }),
          ...(p.server ? [] : [btn.plain({ id: "setup:channels", label: t.setupPickBtn, emoji: "ic_slider" })]),
        ),
        divider(),
        text(step(p.game, t.setupStepGame), p.game ? t.setupGameOn(cfg.universeId!, cfg.gameName) : t.setupGameHow),
        row(
          p.game ? btn.plain({ id: "setup:connect", label: t.setupChangeBtn, emoji: "ic_edit" }) : main("game")({ id: "setup:connect", label: t.setupConnectBtn, emoji: "ic_login" }),
          ...(p.game ? [] : [btn.link(KEY_URL, t.setupKeyLink)]),
        ),
        divider(),
        text(step(p.module, t.setupStepModule), p.module ? t.setupModuleOn : hosted ? t.setupModuleOff : t.setupModuleOffline),
        row(
          main("module")({ id: "setup:module", label: t.setupModuleBtn, emoji: "ic_download" }),
          ...(hosted ? [btn.plain({ id: "studio:plugin", label: t.setupPluginBtn, emoji: "ic_module" })] : []),
        ),
        divider(),
        done === 3 ? text(iconLine("ic_check", t.setupDone)) : null,
        row(btn.plain({ id: "setup:check", label: t.setupCheckBtn, emoji: "ic_check" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Réglages fins : les trois salons et le fuseau horaire, une étiquette au-dessus de chaque menu. */
export function setupChannelsView(cfg: GuildConfig) {
  return message(
    [
      card(null, [
        title("tile_setup", t.setupStepChannels),
        divider(),
        text(t.setupAnnLabel),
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
        row(btn.plain({ id: "setup:back", label: t.setupBack, emoji: "ic_home" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Message public à l'arrivée du bot : ce qui l'attend, et un bouton pour commencer. */
export function welcomeView() {
  return message([
    card(null, [
      title("tile_success", t.welcomeTitle),
      divider(),
      text(t.welcomeBody, t.welcomeNote),
      row(btn.go({ id: "setup:start", label: t.welcomeBtn, emoji: "ic_cog" })),
    ]),
  ]);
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
