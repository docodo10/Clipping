import { t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { GameEvent } from "../types";
import { eventCard } from "../ui/cards";
import { accent } from "../ui/theme";
import { btn, card, divider, fields, gallery, message, row, title } from "../ui/kit";

const fileName = (ev: GameEvent) => `event-${ev.id}.png`;
const endsAt = (ev: GameEvent) => ev.startsAt + ev.durationSec * 1000;

async function eventImage(ev: GameEvent) {
  return eventCard({ name: ev.name, duration: formatDuration(ev.durationSec), status: ev.status, s: t.eventCard });
}

const color = (ev: GameEvent) => (ev.status === "live" ? accent.success : ev.status === "scheduled" ? accent.events : null);

/** Quand, combien de temps, et l'état : les mêmes lignes partout. */
function details(ev: GameEvent) {
  switch (ev.status) {
    case "scheduled":
      return fields([
        [t.fStarts, ts(ev.startsAt, "R")],
        [t.fWhen, ts(ev.startsAt, "f")],
        [t.fDuration, formatDuration(ev.durationSec)],
      ]);
    case "live":
      return fields([
        [t.fStatus, t.eventLiveNow],
        [t.fEnds, ts(endsAt(ev), "R")],
      ]);
    case "ended":
      return fields([[t.fStatus, `${t.eventEnded} ${ts(endsAt(ev), "R")}`]]);
    case "cancelled":
      return fields([[t.fStatus, t.eventCancelled]]);
  }
}

/** Avant de programmer : le nom, la date lue (dans le fuseau de chaque lecteur), la durée. */
export function eventConfirmView(draft: GameEvent & { draftId: string }, _timezone: string) {
  return message(
    [
      card(accent.events, [
        title("tile_events", draft.name),
        divider(),
        details(draft),
        row(
          btn.go({ id: `event:confirm:${draft.draftId}`, label: t.eventSchedule, emoji: "ic_check" }),
          btn.plain({ id: `event:dismiss:${draft.draftId}`, label: t.cancel }),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Message du staff : suit l'événement de « programmé » à « en cours » puis « terminé ». */
export async function eventStatusView(ev: GameEvent) {
  return message([
    card(color(ev), [
      title(ev.status === "live" ? "tile_live" : "tile_events", ev.name),
      divider(),
      details(ev),
      ev.status === "scheduled"
        ? row(
            btn.go({ id: `event:start:${ev.id}`, label: t.eventStartNow, emoji: "ic_live" }),
            btn.plain({ id: `event:cancel:${ev.id}`, label: t.eventCancel, emoji: "ic_end" }),
          )
        : null,
      ev.status === "live" ? row(btn.danger({ id: `event:end:${ev.id}`, label: t.eventEndNow, emoji: "ic_end" })) : null,
    ]),
  ]);
}

/** Annonce publique : la carte, puis quand (à l'heure de chaque lecteur). */
export async function eventAnnouncementView(ev: GameEvent) {
  const name = fileName(ev);
  return message(
    [card(color(ev), [gallery({ url: `attachment://${name}`, alt: `${ev.name} · ${formatDuration(ev.durationSec)}` }), details(ev)])],
    { files: [{ attachment: await eventImage(ev), name }] },
  );
}
