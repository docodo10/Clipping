import { ComponentType, TextInputStyle, escapeMarkdown, type APIModalInteractionResponseCallbackData } from "discord.js";
import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { Ban, Report, StatsSnapshot } from "../types";
import { statsCard } from "../ui/cards";
import { e } from "../ui/emoji";
import { accent } from "../ui/theme";
import { btn, card, divider, facts, gallery, header, message, row, text } from "../ui/kit";

/** Texte venu d'un joueur ou de Roblox : affiché tel quel, sans mise en forme ni faux lien. */
const md = (s: string) => escapeMarkdown(s, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });

const profileUrl = (userId: number) => `https://www.roblox.com/users/${userId}/profile`;
/** Lien qui lance Roblox directement dans le serveur du signalement. */
const joinUrl = (placeId: number, jobId: string) => `https://www.roblox.com/games/start?placeId=${placeId}&gameInstanceId=${encodeURIComponent(jobId)}`;

const banLength = (b: Ban) => (b.durationSec === null ? t.banPermanent : t.banDuration(formatDuration(b.durationSec), ts(b.at + b.durationSec * 1000, "f")));

/** Premier message d'un fil de signalement : qui, pourquoi, où, et les deux décisions possibles. */
export function reportView(r: Report) {
  const open = r.status === "open";
  const color = open ? accent.reports : r.status === "banned" ? accent.bans : accent.neutral;
  return message([
    card(color, [
      header("tile_reports", t.reportTitle(r.id), t.reportSub(r.server, ts(r.createdAt, "R"))),
      facts([
        ["ic_user", `**${t.reportReported}** ${md(r.reportedName)} \`${r.reportedId}\``],
        ["ic_report", `**${t.reportReason}** ${md(r.reason)}`],
        ["ic_users", `**${t.reportBy}** ${md(r.reporterName)}`],
      ]),
      r.comment ? text(`> ${md(r.comment.replace(/\n+/g, " ").slice(0, 400))}`) : null,
      r.status === "banned" ? facts([["ic_hammer", t.reportBanned(`<@${r.handledBy}>`, ts(r.handledAt ?? Date.now(), "R"))]]) : null,
      r.status === "dismissed" ? facts([["ic_end", t.reportDismissed(`<@${r.handledBy}>`, ts(r.handledAt ?? Date.now(), "R"))]]) : null,
      divider(),
      open
        ? row(
            btn.danger({ id: `report:ban:${r.id}`, label: t.reportBan, emoji: "w_hammer" }),
            btn.plain({ id: `report:dismiss:${r.id}`, label: t.reportDismiss, emoji: "ic_end" }),
            btn.link(profileUrl(r.reportedId), t.profile),
            ...(r.placeId && r.jobId ? [btn.link(joinUrl(r.placeId, r.jobId), t.reportJoin)] : []),
          )
        : row(btn.link(profileUrl(r.reportedId), t.profile)),
    ]),
  ]);
}

/** Un autre joueur signale la même personne : une ligne de plus dans le fil existant, pas un nouveau fil. */
export function reportAgainView(r: Pick<Report, "reporterName" | "reason" | "comment" | "createdAt">) {
  return message([
    card(accent.reports, [
      facts([
        ["ic_users", `**${t.reportAlsoBy}** ${md(r.reporterName)} · ${ts(r.createdAt, "R")}`],
        ["ic_report", `**${t.reportReason}** ${md(r.reason)}`],
      ]),
      r.comment ? text(`> ${md(r.comment.replace(/\n+/g, " ").slice(0, 400))}`) : null,
    ]),
  ]);
}

/** Ban depuis un signalement : la fenêtre sert de confirmation (durée et motif, préremplis). */
export function banModal(r: Report): APIModalInteractionResponseCallbackData {
  return {
    custom_id: `report:ban-modal:${r.id}`,
    title: t.banModalTitle(r.reportedName),
    components: [
      {
        type: ComponentType.Label,
        label: t.banModalDuration,
        description: t.banModalDurationHint,
        component: { type: ComponentType.TextInput, custom_id: "duration", style: TextInputStyle.Short, max_length: 20, required: true, value: "7d" },
      },
      {
        type: ComponentType.Label,
        label: t.banModalReason,
        description: t.banModalReasonHint,
        component: {
          type: ComponentType.TextInput,
          custom_id: "reason",
          style: TextInputStyle.Paragraph,
          max_length: 400,
          required: true,
          value: r.reason.slice(0, 400),
        },
      },
    ],
  };
}

/** Confirmation avant un ban : durée, motif affiché au joueur, portée. */
export function banConfirmView(b: Ban & { draftId: string }) {
  return message(
    [
      card(accent.bans, [
        header("tile_bans", t.banConfirmTitle),
        facts([
          ["ic_user", `**${md(b.userName)}** \`${b.userId}\``],
          ["ic_alarm", banLength(b)],
          ["ic_report", t.banReasonShown(md(b.reason))],
        ]),
        text(`-# ${t.banScope}`),
        divider(),
        row(
          btn.danger({ id: `ban:confirm:${b.draftId}`, label: t.banAction, emoji: "w_hammer" }),
          btn.plain({ id: `ban:dismiss:${b.draftId}`, label: t.cancel }),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Journal de modération après un ban, avec le bouton pour revenir en arrière. */
export function banDoneView(b: Ban, unbanned = false) {
  return message([
    card(unbanned ? accent.neutral : accent.bans, [
      header(unbanned ? "tile_success" : "tile_bans", unbanned ? t.unbanDoneTitle : t.banDoneTitle, `${t.by(`<@${b.by}>`)} · ${ts(b.at, "R")}`),
      facts([
        ["ic_user", `**${md(b.userName)}** \`${b.userId}\``],
        unbanned ? null : ["ic_alarm", banLength(b)],
        unbanned ? null : ["ic_report", t.banReasonShown(md(b.reason))],
      ]),
      divider(),
      unbanned
        ? row(btn.link(profileUrl(b.userId), t.profile))
        : row(btn.plain({ id: `ban:unban:${b.userId}`, label: t.unban, emoji: "ic_user_add" }), btn.link(profileUrl(b.userId), t.profile)),
    ]),
  ]);
}

const shortDate = (ms: number, timeZone: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone }).format(ms);

/** Panneau du salon de stats : carte image + chiffres en texte (lisibles et cherchables). */
export async function statsPanelView(s: StatsSnapshot | null, game?: string, timeZone = "UTC") {
  const refresh = btn.plain({ id: "stats:refresh", label: t.refresh, emoji: "ic_refresh" });
  if (!s) {
    return message([card(accent.stats, [header("tile_stats", t.statsTitle, undefined, refresh), divider(), text(`${e("ic_cloud_warn")} ${t.statsWaiting}`)])]);
  }
  const png = await statsCard({
    online: num(s.online),
    peak: num(s.peakToday),
    record: num(s.record),
    version: s.version,
    updated: s.versionAt ? shortDate(s.versionAt, timeZone) : undefined,
    history: s.history,
    game,
    s: t.statsCard,
  });
  return message(
    [
      card(accent.stats, [
        header("tile_stats", t.statsTitle, t.statsUpdated(ts(s.updatedAt, "R")), refresh),
        gallery({ url: "attachment://stats.png", alt: t.statsOnline(num(s.online)).replace(/\*/g, "") }),
        facts([
          s.recordAt ? ["ic_trophy", t.statsRecordSet(ts(s.recordAt, "D"))] : null,
          s.versionAt ? ["ic_bell", s.version ? t.statsUpdate(s.version, ts(s.versionAt, "R")) : t.statsGameUpdated(ts(s.versionAt, "R"))] : null,
        ]),
      ]),
    ],
    { files: [{ attachment: png, name: "stats.png" }] },
  );
}
