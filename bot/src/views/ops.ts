/** Cartes des opérations en direct : serveurs, redémarrage, annonce, expulsion, fiche d'un joueur. */
import { escapeMarkdown } from "discord.js";
import type { LiveServer, RestartScope } from "../features/ops";
import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { PlayerProfile } from "../roblox/openCloud";
import type { Ban, Report } from "../types";
import { btn, card, divider, fields, iconLine, message, row, section, text, thumbnail, title } from "../ui/kit";
import { accent } from "../ui/theme";

const md = (s: string) => escapeMarkdown(s, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });
const profileUrl = (userId: number) => `https://www.roblox.com/users/${userId}/profile`;
const SHOWN = 8;

export function serversView(s: { list: LiveServer[]; players: number; latest: number; outdated: number }) {
  if (!s.list.length) return message([card(null, [title("tile_flow", t.serversTitle), divider(), text(t.serversEmpty)])], { ephemeral: true });
  const now = Date.now();
  const rows = s.list
    .slice(0, SHOWN)
    .map((x) => t.serverRow(x.jobId.slice(0, 8), x.players, x.maxPlayers, x.placeVersion, formatDuration(Math.max(60, Math.floor((now - x.startedAt) / 1000)))));
  if (s.list.length > SHOWN) rows.push(t.serversMore(s.list.length - SHOWN));
  return message(
    [
      card(s.outdated ? accent.reports : accent.success, [
        title("tile_flow", t.serversTitle, t.serversLine(s.list.length, num(s.players))),
        divider(),
        text(s.outdated ? iconLine("ic_warning", t.serversOutdated(s.outdated, s.latest)) : iconLine("ic_check", t.serversAllLatest(s.latest))),
        text(...rows),
        row(
          btn.plain({ id: "ops:servers", label: t.refresh, emoji: "ic_refresh" }),
          s.outdated ? btn.plain({ id: "ops:ask:old", label: t.restartOld, emoji: "ic_live" }) : btn.plain({ id: "ops:ask:all", label: t.restartAll, emoji: "ic_live" }),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

export function restartAskView(scope: RestartScope) {
  return message(
    [
      card(accent.danger, [
        title("tile_warning", t.restartAskTitle(scope === "all")),
        divider(),
        text(t.restartAskNote),
        row(btn.danger({ id: `ops:restart:${scope}`, label: t.restartConfirm, emoji: "ic_live" }), btn.plain({ id: "ops:dismiss", label: t.cancel })),
      ]),
    ],
    { ephemeral: true },
  );
}

export function restartDoneView(scope: RestartScope, by: string) {
  return message([card(accent.success, [title("tile_live", t.restartDoneTitle), divider(), text(t.restartDoneNote(scope === "all")), fields([[t.fBy, `<@${by}>`]])])]);
}

export function announceView(textShown: string, by: string) {
  return message([card(accent.events, [title("tile_announce", t.announceTitle), divider(), text(`“${md(textShown)}”`), fields([[t.fBy, `<@${by}>`]]), text(t.announceNote)])]);
}

export function kickView(p: { id: number; name: string; reason: string }, by: string) {
  return message([
    card(accent.reports, [
      title("tile_players", t.kickTitle(md(p.name))),
      divider(),
      fields([p.reason ? [t.fReason, `“${md(p.reason)}”`] : null, [t.fBy, `<@${by}>`]]),
      text(t.kickNote),
      row(btn.link(profileUrl(p.id), t.profile)),
    ]),
  ]);
}

export function playerView(p: PlayerProfile & { ban?: Ban; reports: number; lastReport?: Report }) {
  const heading = `## ${md(p.displayName && p.displayName !== p.name ? `${p.displayName} (@${p.name})` : p.name)}`;
  const created = p.created ? Date.parse(p.created) : NaN;
  const info = fields([
    [t.fUserId, `\`${p.id}\``],
    Number.isFinite(created) ? [t.fCreated, ts(created, "D")] : null,
    [t.fReports, p.reports ? `${p.reports}${p.lastReport ? ` · last: “${md(p.lastReport.reason)}” ${ts(p.lastReport.createdAt, "R")}` : ""}` : "0"],
    [t.fBan, p.ban ? `${p.ban.durationSec === null ? t.banPermanent : formatDuration(p.ban.durationSec)} · “${md(p.ban.reason)}”` : t.playerNoBan],
  ]);
  return message(
    [
      card(p.ban ? accent.bans : null, [
        p.avatar ? section(heading, thumbnail(p.avatar, p.name)) : text(heading),
        divider(),
        info,
        p.isBanned ? text(iconLine("ic_warning", t.playerRobloxBanned)) : null,
        row(...(p.ban ? [btn.plain({ id: `ban:unban:${p.id}`, label: t.unban, emoji: "ic_user_add" })] : []), btn.link(profileUrl(p.id), t.profile)),
      ]),
    ],
    { ephemeral: true },
  );
}
