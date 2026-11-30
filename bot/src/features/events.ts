import type { Client } from "discord.js";
import { t } from "../i18n";
import { newId } from "../lib/crypto";
import { parseDuration, parseWhen } from "../lib/time";
import { GAME } from "../roblox/openCloud";
import { dropDraft, getDraft, guild, putDraft, save } from "../store";
import type { GameEvent } from "../types";
import { deleteRef, editRef, post } from "../discord";
import { eventAnnouncementView, eventStatusView } from "../views/events";
import { NotConnected, UserError, cloudFor, isConnected, now, unix } from "./common";

const MAX_SEC = 30 * 86_400;
const endsAt = (ev: GameEvent) => ev.startsAt + ev.durationSec * 1000;

/** « Double XP » → « double-xp » : l'identifiant que lit le jeu. */
export function slug(name: string) {
  return (
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "event"
  );
}

/** « double-xp » → « Double XP » ; un nom déjà écrit avec des espaces reste tel quel. */
export function displayName(input: string) {
  const s = input.trim().replace(/\s+/g, " ").slice(0, 40);
  if (!/^[a-z0-9]+([-_][a-z0-9]+)*$/.test(s)) return s;
  return s
    .split(/[-_]/)
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

type EventDraft = { guildId: string; by: string; event: GameEvent };

/** Lit la date et la durée, et garde un brouillon à confirmer. Rien n'est encore envoyé au jeu. */
export function draftEvent(guildId: string, input: { name: string; when: string; duration?: string | null }, by: string) {
  const g = guild(guildId);
  if (!isConnected(g.config)) throw new NotConnected();
  const start = parseWhen(input.when, g.config.timezone);
  if (!start) throw new UserError(t.eventBadWhen);
  if (start.getTime() < now() - 120_000) throw new UserError(t.eventPast);
  const durationSec = input.duration?.trim() ? parseDuration(input.duration) : 3600;
  if (!durationSec || durationSec < 60 || durationSec > MAX_SEC) throw new UserError(t.eventBadDuration);
  const event: GameEvent = {
    id: newId(),
    kind: slug(input.name),
    name: displayName(input.name),
    startsAt: Math.max(start.getTime(), now()),
    durationSec,
    status: "scheduled",
    createdBy: by,
  };
  const draftId = newId();
  putDraft<EventDraft>(`event:${draftId}`, { guildId, by, event });
  return { ...event, draftId };
}

/** Brouillon à confirmer. On ne le retire qu'une fois l'événement envoyé au jeu, pour pouvoir réessayer. */
export function peekEventDraft(draftId: string) {
  const d = getDraft<EventDraft>(`event:${draftId}`);
  if (!d) throw new UserError(t.expired);
  return d;
}

export const dropEventDraft = (draftId: string) => dropDraft(`event:${draftId}`);

/**
 * Programme du jeu, lu par le module toutes les minutes et à chaque message : il allume et éteint
 * les événements lui-même à l'heure dite, même si le bot est hors ligne à ce moment-là.
 */
export async function writeSchedule(guildId: string) {
  const g = guild(guildId);
  const cloud = cloudFor(g.config);
  const events = Object.values(g.events)
    .filter((e) => e.status === "scheduled" || e.status === "live")
    .sort((a, b) => a.startsAt - b.startsAt)
    .slice(0, 50)
    .map((e) => ({ id: e.id, kind: e.kind, name: e.name, startsAt: unix(e.startsAt), endsAt: unix(endsAt(e)) }));
  await cloud.setEntry(GAME.eventsStore, GAME.scheduleEntry, { updatedAt: unix(now()), events });
  await cloud.publish(GAME.eventsTopic, { t: "schedule" }).catch((err) => console.warn("publish events :", err.message));
}

/** Purge les événements finis depuis plus de 30 jours, pour garder le fichier du serveur léger. */
function prune(guildId: string) {
  const g = guild(guildId);
  for (const [id, e] of Object.entries(g.events)) {
    if ((e.status === "ended" || e.status === "cancelled") && endsAt(e) < now() - 30 * 86_400_000) delete g.events[id];
  }
}

export async function confirmEvent(guildId: string, event: GameEvent) {
  const g = guild(guildId);
  if (event.startsAt <= now()) {
    event.startsAt = now();
    event.status = "live";
  }
  g.events[event.id] = event;
  prune(guildId);
  save(guildId);
  await writeSchedule(guildId);
  return event;
}

function find(guildId: string, id: string) {
  const ev = guild(guildId).events[id];
  if (!ev) throw new UserError(t.gone);
  return ev;
}

export async function startEventNow(guildId: string, id: string) {
  const ev = find(guildId, id);
  if (ev.status !== "scheduled") return ev;
  ev.startsAt = now();
  ev.status = "live";
  save(guildId);
  await writeSchedule(guildId);
  return ev;
}

export async function endEventNow(guildId: string, id: string) {
  const ev = find(guildId, id);
  if (ev.status !== "live") return ev;
  ev.durationSec = Math.max(60, Math.round((now() - ev.startsAt) / 1000));
  ev.status = "ended";
  save(guildId);
  await writeSchedule(guildId);
  return ev;
}

export async function cancelEvent(guildId: string, id: string) {
  const ev = find(guildId, id);
  if (ev.status !== "scheduled") return ev;
  ev.status = "cancelled";
  save(guildId);
  await writeSchedule(guildId);
  return ev;
}

/**
 * Annonce publique. Au démarrage, on remplace l'annonce « commence dans… » par un nouveau message
 * « a commencé » : il apparaît comme nouveau dans le salon. Sinon on modifie l'annonce en place.
 */
export async function announceEvent(client: Client, guildId: string, ev: GameEvent, opts: { fresh?: boolean } = {}) {
  const g = guild(guildId);
  const channel = g.config.channels.announcements;
  if (!channel) return;
  const view = await eventAnnouncementView(ev);
  if (opts.fresh || !ev.announcement) {
    if (opts.fresh) await deleteRef(client, ev.announcement);
    ev.announcement = (await post(client, channel, view, { crosspost: true })) ?? undefined;
  } else if (!(await editRef(client, ev.announcement, view))) {
    ev.announcement = undefined;
  }
  save(guildId);
}

/** Carte du staff, modifiée en place. `skipMain` : l'interaction en cours s'en charge. */
export async function syncEventStatus(client: Client, guildId: string, ev: GameEvent) {
  if (!ev.message) return;
  if (!(await editRef(client, ev.message, await eventStatusView(ev)))) ev.message = undefined;
  save(guildId);
}

/**
 * Toutes les 15 secondes : passe les événements de « programmé » à « en cours » puis « terminé » côté Discord.
 * Le jeu, lui, suit déjà le programme : ces messages ne font que refléter ce qui s'y passe.
 */
export async function tickEvents(client: Client, guildId: string) {
  const g = guild(guildId);
  for (const ev of Object.values(g.events)) {
    if (ev.status === "scheduled" && ev.startsAt <= now()) {
      ev.status = "live";
      save(guildId);
      await syncEventStatus(client, guildId, ev);
      await announceEvent(client, guildId, ev, { fresh: true });
    } else if (ev.status === "live" && endsAt(ev) <= now()) {
      ev.status = "ended";
      save(guildId);
      await syncEventStatus(client, guildId, ev);
      await announceEvent(client, guildId, ev);
      if (isConnected(g.config)) await writeSchedule(guildId).catch((err) => console.warn("schedule :", err.message));
    }
  }
}
