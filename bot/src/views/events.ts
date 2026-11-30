import { t } from "../i18n";
import { formatDuration, ts } from "../lib/time";
import type { GameEvent } from "../types";
import { eventCard } from "../ui/cards";
import { accent } from "../ui/theme";
import { btn, card, divider, facts, gallery, header, message, row, text } from "../ui/kit";

const fileName = (ev: GameEvent) => `event-${ev.id}.png`;
const endsAt = (ev: GameEvent) => ev.startsAt + ev.durationSec * 1000;

async function eventImage(ev: GameEvent) {
  return eventCard({ name: ev.name, duration: formatDuration(ev.durationSec), status: ev.status, s: t.eventCard });
}

/** Avant de programmer : la date lue, dans le fuseau de chaque lecteur, à confirmer. */
export function eventConfirmView(draft: GameEvent & { draftId: string }, timezone: string) {
  return message(
    [
      card(accent.events, [
        header("tile_events", t.eventConfirmTitle),
        facts([
          ["ic_calendar", `**${draft.name}**`],
          ["ic_alarm", t.eventStarts(ts(draft.startsAt, "F"), ts(draft.startsAt, "R"))],
          ["ic_live", t.eventLasts(formatDuration(draft.durationSec), ts(endsAt(draft), "t"))],
          ["ic_flow", t.everyServer],
        ]),
        text(`-# ${t.eventTzHint(timezone)}`),
        divider(),
        row(
          btn.go({ id: `event:confirm:${draft.draftId}`, label: t.eventSchedule, emoji: "w_check" }),
          btn.plain({ id: `event:dismiss:${draft.draftId}`, label: t.cancel }),
        ),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Message du staff : suit l'événement de « programmé » à « en cours » puis « terminé ». */
export async function eventStatusView(ev: GameEvent) {
  const name = fileName(ev);
  const duration = formatDuration(ev.durationSec);
  const title = { scheduled: t.eventScheduledTitle, live: t.eventLiveTitle, ended: t.eventEndedTitle, cancelled: t.eventCancelledTitle }[ev.status];
  const color = ev.status === "live" ? accent.success : ev.status === "scheduled" ? accent.events : accent.neutral;
  return message(
    [
      card(color, [
        header(ev.status === "live" ? "tile_live" : "tile_events", title, t.by(`<@${ev.createdBy}>`)),
        gallery({ url: `attachment://${name}`, alt: `${ev.name} · ${duration}` }),
        facts([
          ev.status === "scheduled" ? ["ic_alarm", t.eventStarts(ts(ev.startsAt, "F"), ts(ev.startsAt, "R"))] : null,
          ev.status === "live" ? ["ic_alarm", t.eventEndsIn(ts(endsAt(ev), "R"))] : null,
          ev.status === "scheduled" ? ["ic_live", t.eventLasts(duration, ts(endsAt(ev), "t"))] : null,
          ev.status === "scheduled" || ev.status === "live" ? ["ic_flow", t.everyServer] : null,
          ev.status === "ended" ? ["ic_check", `**${t.eventEndedTitle}** ${ts(endsAt(ev), "R")}`] : null,
          ev.status === "cancelled" ? ["ic_end", `**${t.eventCancelledTitle}**`] : null,
        ]),
        ev.status === "scheduled" || ev.status === "live" ? divider() : null,
        ev.status === "scheduled"
          ? row(
              btn.go({ id: `event:start:${ev.id}`, label: t.eventStartNow, emoji: "w_live" }),
              btn.plain({ id: `event:cancel:${ev.id}`, label: t.eventCancel, emoji: "ic_end" }),
            )
          : null,
        ev.status === "live" ? row(btn.danger({ id: `event:end:${ev.id}`, label: t.eventEndNow, emoji: "w_end" })) : null,
      ]),
    ],
    { files: [{ attachment: await eventImage(ev), name }] },
  );
}

/** Annonce publique : « Double XP starts in 2 days », puis « is live », puis « has ended » (ou « is cancelled »). */
export async function eventAnnouncementView(ev: GameEvent) {
  const name = fileName(ev);
  const duration = formatDuration(ev.durationSec);
  const title = {
    scheduled: t.eventAnnTitle(ev.name, ts(ev.startsAt, "R")),
    live: t.eventAnnLiveTitle(ev.name),
    ended: t.eventAnnEndedTitle(ev.name),
    cancelled: t.eventAnnCancelledTitle(ev.name),
  }[ev.status];
  const open = ev.status === "scheduled" || ev.status === "live";
  return message(
    [
      card(ev.status === "live" ? accent.success : ev.status === "scheduled" ? accent.events : accent.neutral, [
        gallery({ url: `attachment://${name}`, alt: `${ev.name} · ${duration}` }),
        text(`## ${title}`),
        facts([
          ev.status === "scheduled" ? ["ic_alarm", ts(ev.startsAt, "F")] : null,
          ev.status === "live" ? ["ic_alarm", t.eventEndsIn(ts(endsAt(ev), "R"))] : null,
          ev.status === "ended" ? ["ic_check", `**${t.eventEndedTitle}** ${ts(endsAt(ev), "R")}`] : null,
          open ? ["ic_flow", t.eventAnnWhere(duration)] : null,
        ]),
      ]),
    ],
    { files: [{ attachment: await eventImage(ev), name }] },
  );
}
