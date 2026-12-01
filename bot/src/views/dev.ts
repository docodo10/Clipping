/** Cartes des outils de développement : configuration en direct, erreurs du jeu, Roblox Studio, bilan, journal. */
import { ChannelType, escapeMarkdown } from "discord.js";
import type { Check } from "../features/dev";
import { num, t } from "../i18n";
import { ts } from "../lib/time";
import type { AuditEntry, ConfigValue, ErrorGroup, GuildConfig } from "../types";
import { btn, card, channelSelect, divider, fields, file, iconLine, message, row, text, title } from "../ui/kit";
import { accent } from "../ui/theme";

const md = (s: string) => escapeMarkdown(s, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });
/** Texte venu du jeu dans un bloc de code : on neutralise les accents graves pour qu'il n'en sorte pas. */
const code = (s: string) => `\`\`\`\n${s.replace(/`/g, "'")}\n\`\`\``;
const shown = (v: ConfigValue) => (typeof v === "string" ? `"${v.replace(/`/g, "'")}"` : String(v));
const kind = (v: ConfigValue) => (typeof v === "string" ? "text" : typeof v === "number" ? "number" : "on/off");

export function configListView(values: Record<string, ConfigValue>) {
  const keys = Object.keys(values).sort();
  return message(
    [
      card(null, [
        title("tile_setup", t.configTitle),
        divider(),
        keys.length ? text(...keys.map((k) => `\`${k}\` ${md(shown(values[k]))}`)) : text(t.configEmpty),
        keys.length ? text(t.configRead) : null,
      ]),
    ],
    { ephemeral: true },
  );
}

export function configSetView(key: string, value: ConfigValue, by: string) {
  return message([
    card(accent.success, [
      title("tile_setup", t.configSetTitle(key)),
      divider(),
      fields([
        [t.fValue, md(shown(value))],
        [t.fType, kind(value)],
        [t.fBy, `<@${by}>`],
      ]),
      text(t.configLive),
    ]),
  ]);
}

export function configRemovedView(key: string, by: string) {
  return message([card(null, [title("tile_setup", t.configRemovedTitle(key)), divider(), fields([[t.fBy, `<@${by}>`]]), text(t.configLive)])]);
}

export function errorsView(groups: ErrorGroup[]) {
  if (!groups.length) return message([card(null, [title("tile_error", t.errorsTitle), divider(), text(t.errorsEmpty)])], { ephemeral: true });
  return message(
    [
      card(accent.danger, [
        title("tile_error", t.errorsTitle),
        divider(),
        ...groups.flatMap((g) => [text(`**${md(g.text.slice(0, 160))}**`, t.errorLine(num(g.count), md(g.script), ts(g.lastAt, "R")))]),
        row(btn.plain({ id: "errors:refresh", label: t.refresh, emoji: "ic_refresh" }), btn.danger({ id: "errors:clear", label: t.errorsClear, emoji: "ic_trash" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Nouvelle erreur, publiée une fois dans le salon de développement. */
export function errorNewView(g: ErrorGroup) {
  return message([
    card(accent.danger, [
      title("tile_error", t.errorNewTitle),
      divider(),
      text(code(g.text)),
      fields([
        [t.fScript, md(g.script)],
        g.version ? [t.fVersion, `v${g.version}`] : null,
        [t.fFirst, ts(g.firstAt, "R")],
      ]),
      g.trace ? text(code(g.trace.slice(0, 900))) : null,
    ]),
  ]);
}

const TEXT_CHANNELS = [ChannelType.GuildText, ChannelType.GuildAnnouncement];

export function studioView(cfg: GuildConfig) {
  const s = cfg.studio;
  return message(
    [
      card(s ? accent.success : null, [
        title("tile_module", t.studioTitle),
        divider(),
        text(s ? iconLine("ic_check", t.studioOn(s.user ? md(s.user) : undefined, ts(s.pairedAt, "R"))) : t.studioOff, s?.seenAt ? t.studioSeen(ts(s.seenAt, "R")) : null),
        text(...t.studioDoes.map((line) => `- ${line}`)),
        row(
          btn.plain({ id: "studio:plugin", label: t.studioPlugin, emoji: "ic_download" }),
          btn.plain({ id: "studio:pair", label: t.studioPair, emoji: "ic_login" }),
          ...(s ? [btn.danger({ id: "studio:unpair", label: t.studioUnpair, emoji: "ic_logout" })] : []),
        ),
        divider(),
        text(`### ${t.studioDevLabel}`, t.studioDevNote),
        channelSelect("studio:ch", t.studioDevPh, TEXT_CHANNELS, cfg.channels.dev),
      ]),
    ],
    { ephemeral: true },
  );
}

export function pairView(codeValue: string, until: number) {
  return message([card(accent.events, [title("tile_connect", t.pairTitle), divider(), text(t.pairCode(codeValue)), text(t.pairNote(ts(until, "R")), t.pairWarn)])], { ephemeral: true });
}

export function pluginView(fileName: string, content: Buffer) {
  return message([card(null, [title("tile_module", t.pluginTitle), divider(), file(fileName), text(...t.pluginSteps.map((s, i) => `${i + 1}. ${s}`))])], {
    ephemeral: true,
    files: [{ attachment: content, name: fileName }],
  });
}

export function unpairedView() {
  return message([card(null, [title("tile_success", t.unpairedTitle), divider(), text(t.unpairedNote)])], { ephemeral: true });
}

/** Notes de mise à jour écrites dans Studio, publiées dans le salon de développement. */
export function updateNotesView(u: { version?: number; notes: string }, user?: string) {
  return message([card(accent.events, [title("tile_game", t.updateTitle(u.version)), divider(), text(md(u.notes)), divider(), text(t.updateFrom(user ? md(user) : undefined))])]);
}

const ICON = { ok: "ic_check", warn: "ic_warning", bad: "ic_error" } as const;

export function statusView(checks: Check[]) {
  const worst = checks.some((c) => c.state === "bad") ? accent.danger : checks.some((c) => c.state === "warn") ? accent.reports : accent.success;
  return message(
    [
      card(worst, [
        title("tile_info", t.statusTitle),
        divider(),
        ...checks.map((c) => text(iconLine(ICON[c.state], c.state === "ok" ? c.label : `**${c.label}**`), c.hint ?? null)),
        row(btn.plain({ id: "status:refresh", label: t.refresh, emoji: "ic_refresh" })),
      ]),
    ],
    { ephemeral: true },
  );
}

export function auditView(entries: AuditEntry[]) {
  return message(
    [
      card(null, [
        title("tile_time", t.auditTitle),
        divider(),
        entries.length
          ? text(
              ...entries.map(
                (e) => `${ts(e.at, "R")} **${t.auditActions[e.action] ?? e.action}**${e.detail ? ` ${md(e.detail)}` : ""} ${e.by === "studio" ? t.auditStudio : `<@${e.by}>`}`,
              ),
            )
          : text(t.auditEmpty),
      ]),
    ],
    { ephemeral: true },
  );
}
