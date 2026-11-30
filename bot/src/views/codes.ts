import { num, t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { PromoCode } from "../types";
import { accent } from "../ui/theme";
import { codeCard } from "../ui/cards";
import { btn, card, gallery, iconLine, line, message, row, section, text, title } from "../ui/kit";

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

const ends = (c: PromoCode) => (c.expiresAt ? t.codeEnds(ts(c.expiresAt, "R")) : t.codeNoExpiry);

/** Réponse au staff après /code create : le code, l'essentiel en une ligne, les actions. */
export async function codeCreatedView(c: PromoCode, announceChannel?: string, announceFailed = false) {
  const posted = announceChannel
    ? announceFailed
      ? iconLine("ic_cloud_warn", t.codeNotPosted(`<#${announceChannel}>`))
      : iconLine("ic_megaphone", t.codePosted(`<#${announceChannel}>`))
    : iconLine("ic_info", t.codeNoChannel);
  return message([
    card(accent.success, [
      title("tile_codes", t.codeLiveTitle(c.code), line(`**${c.reward}**`, ends(c), t.codeUses(num(c.uses), c.uses))),
      text(posted),
      row(
        btn.plain({ id: `code:refresh:${c.code}`, label: t.refresh, emoji: "ic_refresh" }),
        btn.plain({ id: `code:copy:${c.code}`, label: t.codeCopy, emoji: "ic_copy" }),
        btn.danger({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "ic_end" }),
      ),
    ]),
  ]);
}

/** Même message une fois le code terminé (à la main ou à échéance) : le compte final, plus d'actions. */
export async function codeEndedView(c: PromoCode) {
  return message([
    card(null, [
      title(
        "tile_codes",
        c.endedBy ? t.codeEndedTitle(c.code) : t.codeExpiredTitle(c.code),
        line(`**${c.reward}**`, t.codeUses(num(c.uses), c.uses), ts(c.endedAt ?? Date.now(), "R")),
      ),
    ]),
  ]);
}

/** Annonce publique : la carte, ce qu'on gagne, comment l'utiliser, un bouton pour copier sur mobile. */
export async function codeAnnouncementView(c: PromoCode) {
  const name = fileName(c);
  const ended = c.status === "ended";
  return message(
    [
      card(ended ? null : accent.codes, [
        gallery({ url: `attachment://${name}`, alt: `${c.code} · ${c.reward}` }),
        ended
          ? text(iconLine("ic_end", line(`**${c.reward}**`, t.codeEndedAt(ts(c.endedAt ?? Date.now(), "R")))))
          : text(iconLine("ic_coupon", line(t.codeForEveryone(c.reward), ends(c))), iconLine("ic_game", t.codeRedeem(c.code))),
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

/** /code list : un code actif par ligne avec son bouton de fin, puis les codes terminés en une ligne. */
export function codeListView(codes: PromoCode[]) {
  const active = codes.filter((c) => c.status === "active").sort((a, b) => b.createdAt - a.createdAt);
  const ended = codes.filter((c) => c.status === "ended").sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0));
  const last = ended[0];
  return message(
    [
      card(null, [
        title("tile_codes", t.codeListTitle),
        ...(active.length
          ? active
              .slice(0, 8)
              .map((c) =>
                section(
                  line(`**\`${c.code}\`** ${c.reward}`, t.codeUses(num(c.uses), c.uses), ends(c)),
                  btn.plain({ id: `code:end:${c.code}`, label: t.codeEnd, emoji: "ic_end" }),
                ),
              )
          : [text(iconLine("ic_info", t.codeListEmpty))]),
        last ? text(iconLine("ic_archive", t.codeListEnded(ended.length, last.code, num(last.uses)))) : null,
      ]),
    ],
    { ephemeral: true },
  );
}
