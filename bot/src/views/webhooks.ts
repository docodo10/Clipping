/** Webhooks Roblox : réglage (/webhooks), test reçu, demande d'effacement, autres notifications. */
import { escapeMarkdown } from "discord.js";
import type { RobloxNotification } from "../features/webhooks";
import { t } from "../i18n";
import { ts } from "../lib/time";
import type { GuildConfig } from "../types";
import { btn, card, divider, fields, iconLine, message, row, text, title } from "../ui/kit";
import { accent } from "../ui/theme";

const md = (s: string) => escapeMarkdown(s, { heading: true, bulletedList: true, numberedList: true, maskedLink: true });
/** Valeur envoyée par Roblox, montrée telle quelle dans un bloc de code (sans accent grave qui le casserait). */
const raw = (v: unknown) => `\`${(typeof v === "string" ? v : JSON.stringify(v)).replace(/`/g, "'").slice(0, 120)}\``;

export const WEBHOOK_GUIDE = "https://create.roblox.com/docs/cloud/webhooks/webhook-notifications";
export const ERASURE_GUIDE = "https://create.roblox.com/docs/cloud/webhooks/automate-right-to-erasure";

/** /webhooks : l'adresse et le secret à coller dans le Creator Dashboard. */
export function webhooksView(cfg: GuildConfig, url: string | null, secret: string | null) {
  return message(
    [
      card(cfg.webhookSeenAt ? accent.success : null, [
        title("tile_connect", t.webhooksTitle),
        divider(),
        text(t.webhooksIntro),
        url && secret
          ? text(...t.webhooksSteps.map((s, i) => `${i + 1}. ${s}`), "", `**${t.webhooksUrl}**`, `\`\`\`\n${url}\n\`\`\``, `**${t.webhooksSecret}**`, `\`\`\`\n${secret}\n\`\`\``)
          : text(iconLine("ic_warning", t.webhooksNoUrl), t.webhooksNoUrlHint),
        text(cfg.webhookSeenAt ? iconLine("ic_check", t.webhooksSeen(ts(cfg.webhookSeenAt, "R"))) : t.webhooksNone),
        row(...(url ? [btn.plain({ id: "webhooks:rotate", label: t.webhooksRotate, emoji: "ic_refresh" })] : []), btn.link(WEBHOOK_GUIDE, t.webhooksGuide)),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Bouton Test Response du Creator Dashboard : la liaison fonctionne. */
export function webhookTestView() {
  return message([card(accent.success, [title("tile_success", t.webhookTestTitle), divider(), text(t.webhookTestNote)])]);
}

/** Demande d'effacement : ce que le bot a fait de son côté, et ce qu'il reste à faire dans le jeu. */
export function erasureView(userId: number, games: string[], erased: { reports: number; bans: number; audit: number }) {
  return message([
    card(accent.reports, [
      title("tile_warning", t.erasureTitle),
      divider(),
      text(t.erasureNote),
      fields([
        [t.fUserId, raw(Number.isSafeInteger(userId) && userId > 0 ? String(userId) : "?")],
        games.length ? [t.fGames, games.map(raw).join(" ")] : null,
      ]),
      text(iconLine("ic_check", t.erasureDone(erased.reports, erased.bans))),
      row(btn.link(ERASURE_GUIDE, t.erasureGuide)),
    ]),
  ]);
}

/** Autre notification (abonnement, remboursement…) : montrée telle que Roblox l'envoie, sans interprétation. */
export function robloxEventView(n: RobloxNotification) {
  const entries = Object.entries(n.EventPayload).slice(0, 10);
  return message([
    card(accent.neutral, [
      title("tile_info", t.robloxEventTitle(md(n.EventType))),
      divider(),
      entries.length ? fields(entries.map(([k, v]): [string, string] => [md(k.slice(0, 40)), raw(v)])) : text(t.robloxEventEmpty),
      n.EventTime && Number.isFinite(Date.parse(n.EventTime)) ? text(ts(Date.parse(n.EventTime), "f")) : null,
    ]),
  ]);
}

/** Message d'un signalement effacé à la demande du joueur : plus aucune donnée personnelle. */
export function erasedRecordView(id: number) {
  return message([card(null, [title("tile_info", t.erasedRecordTitle(id)), divider(), text(t.erasedRecordNote)])]);
}
