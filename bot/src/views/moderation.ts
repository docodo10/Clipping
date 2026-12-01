import { ComponentType, TextInputStyle, escapeMarkdown, type APIModalInteractionResponseCallbackData } from "discord.js";
import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { Ban, Report, StatsSnapshot } from "../types";
import { statsCard } from "../ui/cards";
import { accent } from "../ui/theme";
import { btn, card, divider, fields, gallery, message, row, text, title } from "../ui/kit";

/** Texte venu d'un joueur ou de Roblox : affiché tel quel, sans mise en forme ni faux lien. */
const md = (s: string) => escapeMarkdown(s, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });

const profileUrl = (userId: number) => `https://www.roblox.com/users/${userId}/profile`;
/** Lien qui lance Roblox directement dans le serveur du signalement. */
const joinUrl = (placeId: number, jobId: string) => `https://www.roblox.com/games/start?placeId=${placeId}&gameInstanceId=${encodeURIComponent(jobId)}`;

const banLength = (b: Ban) => (b.durationSec === null ? t.banPermanent : formatDuration(b.durationSec));
const quote = (s: string) => `> ${md(s.replace(/\n+/g, " ").slice(0, 400))}`;

/** Signalement : qui, pourquoi, par qui, et les décisions. Une fois traité, qui a décidé. */
export function reportView(r: Report) {
  const open = r.status === "open";
  const handledAt = ts(r.handledAt ?? Date.now(), "R");
  return message([
    card(open ? accent.reports : r.status === "banned" ? accent.bans : null, [
      title("tile_reports", t.reportTitle(r.id, md(r.reportedName))),
      divider(),
      fields([
        [t.fReason, md(r.reason)],
        [t.fReportedBy, `${md(r.reporterName)} · ${ts(r.createdAt, "R")}`],
        r.status === "banned" ? [t.fStatus, t.reportBanned(t.who(r.handledBy ?? ""), handledAt)] : null,
        r.status === "dismissed" ? [t.fStatus, t.reportDismissed(t.who(r.handledBy ?? ""), handledAt)] : null,
      ]),
      r.comment ? text(quote(r.comment)) : null,
      open
        ? row(
            btn.danger({ id: `report:ban:${r.id}`, label: t.reportBan, emoji: "ic_hammer" }),
            btn.plain({ id: `report:dismiss:${r.id}`, label: t.reportDismiss, emoji: "ic_end" }),
            btn.link(profileUrl(r.reportedId), t.profile),
            ...(r.placeId && r.jobId ? [btn.link(joinUrl(r.placeId, r.jobId), t.reportJoin)] : []),
          )
        : row(btn.link(profileUrl(r.reportedId), t.profile)),
    ]),
  ]);
}

/** Un autre joueur signale la même personne : une ligne dans le fil existant. */
export function reportAgainView(r: Pick<Report, "reporterName" | "reason" | "comment" | "createdAt">) {
  return message([
    card(accent.reports, [
      fields([
        [t.fReportedBy, `${md(r.reporterName)} · ${ts(r.createdAt, "R")}`],
        [t.fReason, md(r.reason)],
      ]),
      r.comment ? text(quote(r.comment)) : null,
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

/** Confirmation avant un ban : durée et motif montré au joueur. */
export function banConfirmView(b: Ban & { draftId: string }) {
  return message(
    [
      card(accent.bans, [
        title("tile_bans", t.banConfirmTitle(md(b.userName))),
        divider(),
        fields([
          [t.fDuration, banLength(b)],
          [t.fShown, `“${md(b.reason)}”`],
        ]),
        row(
          btn.danger({ id: `ban:confirm:${b.draftId}`, label: t.banAction, emoji: "ic_hammer" }),
          btn.plain({ id: `ban:dismiss:${b.draftId}`, label: t.cancel }),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Journal de modération après un ban, avec le bouton pour revenir en arrière. */
export function banDoneView(b: Ban, unbanned = false) {
  const name = md(b.userName);
  if (unbanned) {
    return message([
      card(null, [title("tile_success", t.unbanDoneTitle(name)), divider(), fields([[t.fBy, t.who(b.by)]]), row(btn.link(profileUrl(b.userId), t.profile))]),
    ]);
  }
  return message([
    card(accent.bans, [
      title("tile_bans", t.banDoneTitle(name)),
      divider(),
      fields([
        [t.fDuration, banLength(b)],
        [t.fShown, `“${md(b.reason)}”`],
        [t.fBy, t.who(b.by)],
      ]),
      row(btn.plain({ id: `ban:unban:${b.userId}`, label: t.unban, emoji: "ic_user_add" }), btn.link(profileUrl(b.userId), t.profile)),
    ]),
  ]);
}

const shortDate = (ms: number, timeZone: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone }).format(ms);

/** Panneau du salon de stats : la carte (chiffres et courbe) et un bouton pour actualiser. */
export async function statsPanelView(s: StatsSnapshot | null, game?: string, timeZone = "UTC") {
  const refresh = row(btn.plain({ id: "stats:refresh", label: t.refresh, emoji: "ic_refresh" }));
  if (!s) return message([card(accent.stats, [title("tile_stats", t.statsTitle), divider(), text(t.statsWaiting), refresh])]);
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
  return message([card(accent.stats, [gallery({ url: "attachment://stats.png", alt: t.statsAlt(num(s.online), game ?? t.statsTitle) }), refresh])], {
    files: [{ attachment: png, name: "stats.png" }],
  });
}
