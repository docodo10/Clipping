import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { PromoCode } from "../types";
import { accent } from "../ui/theme";
import { codeCard } from "../ui/cards";
import { btn, card, divider, fields, gallery, message, row, section, text, title } from "../ui/kit";

/*
 * Mise en page commune à toutes les cartes :
 *   titre (icône de la fonction) · trait · lignes « Libellé valeur » · boutons en bas.
 */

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

const endsValue = (c: PromoCode) => (c.expiresAt ? ts(c.expiresAt, "R") : t.codeCard.noExpiry);

/** Réponse au staff après /code create. */
export async function codeCreatedView(c: PromoCode, announceChannel?: string, announceFailed = false) {
  return message([
    card(accent.success, [
      title("tile_codes", t.codeLiveTitle(c.code)),
      divider(),
      fields([
        [t.fReward, c.reward],
        [t.fEnds, endsValue(c)],
        [t.fUses, num(c.uses)],
        announceChannel && !announceFailed ? [t.fPosted, `<#${announceChannel}>`] : null,
      ]),
      announceChannel && announceFailed ? text(t.codeNotPosted(`<#${announceChannel}>`)) : null,
      announceChannel ? null : text(t.codeNoChannel),
      row(
        btn.plain({ id: `code:refresh:${c.code}`, label: t.refresh, emoji: "ic_refresh" }),
        btn.plain({ id: `code:copy:${c.code}`, label: t.codeCopy, emoji: "ic_copy" }),
        btn.danger({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "ic_end" }),
      ),
    ]),
  ]);
}

/** Le même message une fois le code terminé (à la main ou à échéance). */
export async function codeEndedView(c: PromoCode) {
  return message([
    card(null, [
      title("tile_codes", c.endedBy ? t.codeEndedTitle(c.code) : t.codeExpiredTitle(c.code)),
      divider(),
      fields([
        [t.fReward, c.reward],
        [t.fUses, num(c.uses)],
        [t.fEnded, ts(c.endedAt ?? Date.now(), "R")],
      ]),
    ]),
  ]);
}

/** Annonce publique : la carte, puis ce qu'on gagne et comment l'utiliser. */
export async function codeAnnouncementView(c: PromoCode) {
  const name = fileName(c);
  const ended = c.status === "ended";
  return message(
    [
      card(ended ? null : accent.codes, [
        gallery({ url: `attachment://${name}`, alt: `${c.code} · ${c.reward}` }),
        ended
          ? fields([
              [t.fReward, c.reward],
              [t.fEnded, ts(c.endedAt ?? Date.now(), "R")],
            ])
          : fields([
              [t.fReward, `${c.reward} for everyone`],
              [t.fEnds, endsValue(c)],
            ]),
        ended ? null : text(t.codeRedeem(c.code)),
        ended ? null : row(btn.plain({ id: `code:copy:${c.code}`, label: t.codeCopy, emoji: "ic_copy" })),
      ]),
    ],
    { files: [{ attachment: await codeImage(c), name }] },
  );
}

/** Le code seul, pour le copier d'un appui long sur mobile. */
export function codeCopyView(code: string) {
  return message([text("```", code, "```")], { ephemeral: true });
}

/** /code list : un code actif par bloc, avec son bouton de fin. */
export function codeListView(codes: PromoCode[]) {
  const active = codes.filter((c) => c.status === "active").sort((a, b) => b.createdAt - a.createdAt);
  const ended = codes.filter((c) => c.status === "ended").sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0));
  const last = ended[0];
  return message(
    [
      card(null, [
        title("tile_codes", t.codeListTitle),
        divider(),
        ...(active.length
          ? active.slice(0, 8).map((c) =>
              section(
                [`**\`${c.code}\`** ${c.reward}`, `${num(c.uses)} ${c.uses === 1 ? "use" : "uses"} · ${c.expiresAt ? t.codeEnds(ts(c.expiresAt, "R")) : t.codeNoExpiry}`].join("\n"),
                btn.plain({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "ic_end" }),
              ),
            )
          : [text(t.codeListEmpty)]),
        last ? divider() : null,
        last ? text(t.codeListEnded(ended.length, last.code, num(last.uses))) : null,
      ]),
    ],
    { ephemeral: true },
  );
}
