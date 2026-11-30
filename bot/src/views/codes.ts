import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { PromoCode } from "../types";
import { accent } from "../ui/theme";
import { codeCard } from "../ui/cards";
import { e } from "../ui/emoji";
import { btn, card, divider, facts, gallery, header, message, row, section, text } from "../ui/kit";

const fileName = (code: PromoCode) => `code-${code.code.toLowerCase()}.png`;

async function codeImage(c: PromoCode) {
  const length = c.expiresAt ? Math.max(0, Math.round((c.expiresAt - c.createdAt) / 1000)) : null;
  return codeCard({
    code: c.code,
    reward: c.reward,
    duration: length === null ? null : formatDuration(length),
    active: c.status === "active",
    s: t.codeCard,
  });
}

/** Réponse au staff après /code create : la carte, l'état, le compteur, et les actions. */
export async function codeCreatedView(c: PromoCode, announceChannel?: string, announceFailed = false) {
  const name = fileName(c);
  return message(
    [
      card(accent.codes, [
        header("tile_codes", t.codeCreatedTitle, t.codeCreatedSub(`<@${c.createdBy}>`)),
        gallery({ url: `attachment://${name}`, alt: `${c.code} · ${c.reward}` }),
        facts([
          ["ic_check", `**${t.codeActive}** · ${c.expiresAt ? t.codeExpires(ts(c.expiresAt, "R")) : t.codeNoExpiry}`],
          ["ic_users", t.codeUsesSoFar(num(c.uses), c.uses)],
          announceChannel
            ? announceFailed
              ? ["ic_cloud_warn", t.codeAnnounceFailed(`<#${announceChannel}>`)]
              : ["ic_megaphone", t.codeAnnouncedIn(`<#${announceChannel}>`)]
            : ["ic_info", t.codeNoAnnounce],
        ]),
        divider(),
        row(
          btn.plain({ id: `code:refresh:${c.code}`, label: t.refresh, emoji: "ic_refresh" }),
          btn.plain({ id: `code:copy:${c.code}`, label: t.codeCopy, emoji: "ic_copy" }),
          btn.danger({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "w_end" }),
        ),
      ]),
    ],
    { files: [{ attachment: await codeImage(c), name }] },
  );
}

/** Même message une fois le code terminé (à la main ou à échéance) : plus d'actions, compteur final. */
export async function codeEndedView(c: PromoCode) {
  const name = fileName(c);
  const at = ts(c.endedAt ?? Date.now(), "R");
  return message(
    [
      card(accent.neutral, [
        header("tile_codes", t.codeEndedTitle, c.endedBy ? t.codeEndedSub(`<@${c.endedBy}>`, at) : t.codeExpiredSub(at)),
        gallery({ url: `attachment://${name}`, alt: `${c.code} · ${t.codeEndedLabel}` }),
        facts([
          ["ic_end", `**${t.codeEndedLabel}** ${at}`],
          ["ic_coupon", t.codeReward(c.reward)],
          ["ic_users", t.codeTotalUses(num(c.uses), c.uses)],
        ]),
      ]),
    ],
    { files: [{ attachment: await codeImage(c), name }] },
  );
}

/** Annonce publique : la carte, la récompense, l'échéance, et un bouton pour copier le code sur mobile. Une fois le code terminé, l'annonce le dit. */
export async function codeAnnouncementView(c: PromoCode) {
  const name = fileName(c);
  const ended = c.status === "ended";
  return message(
    [
      card(ended ? accent.neutral : accent.codes, [
        gallery({ url: `attachment://${name}`, alt: `${c.code} · ${c.reward}` }),
        text(`## ${t.codeAnnTitle(c.code)}`),
        facts([
          ["ic_coupon", t.codeAnnReward(c.reward)],
          ended
            ? ["ic_end", t.codeAnnEnded(ts(c.endedAt ?? Date.now(), "R"))]
            : c.expiresAt
              ? ["ic_alarm", t.codeAnnExpires(ts(c.expiresAt, "R"))]
              : null,
        ]),
        ended ? null : text(`-# ${t.codeAnnHint(c.code)}`),
        ended ? null : row(btn.plain({ id: `code:copy:${c.code}`, label: t.codeCopy, emoji: "ic_copy" })),
      ]),
    ],
    { files: [{ attachment: await codeImage(c), name }] },
  );
}

/** Code en texte brut, pour le copier d'un appui long sur mobile. */
export function codeCopyView(code: string) {
  return message([text("```", code, "```", `-# ${t.codeCopyHint}`)], { ephemeral: true });
}

/** /code list : les codes actifs avec leur bouton de fin, puis le résumé des codes terminés. */
export function codeListView(codes: PromoCode[]) {
  const active = codes.filter((c) => c.status === "active").sort((a, b) => b.createdAt - a.createdAt);
  const ended = codes.filter((c) => c.status === "ended").sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0));
  const last = ended[0];
  return message(
    [
      card(accent.codes, [
        header("tile_codes", t.codeListTitle, t.codeListSub(active.length, ended.length)),
        divider(),
        ...(active.length
          ? active.slice(0, 8).map((c) =>
              section(
                [
                  `**\`${c.code}\`** · ${c.reward}`,
                  `-# ${e("ic_users")} ${t.codeUses(num(c.uses), c.uses)} · ${c.expiresAt ? t.codeExpires(ts(c.expiresAt, "R")) : t.codeNoExpiry}`,
                ].join("\n"),
                btn.plain({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "ic_end" }),
              ),
            )
          : [text(`${e("ic_info")} ${t.codeListEmpty}`)]),
        last ? divider() : null,
        last ? text(`-# ${e("ic_archive")} ${t.codeListEnded(ended.length, last.code, num(last.uses))}`) : null,
      ]),
    ],
    { ephemeral: true },
  );
}
