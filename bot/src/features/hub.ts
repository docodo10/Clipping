/**
 * Événements du bot pour les programmes branchés sur l'API d'extensions (scripts Python, Rust…) :
 * actions des admins (le journal /audit), signalements, nouvelles erreurs du jeu, démarrage d'un serveur, joueurs en ligne.
 * Les 500 derniers restent en mémoire : un programme qui se reconnecte reprend où il s'était arrêté.
 */
import { EventEmitter } from "node:events";

export type HubEvent = {
  /** Numéro croissant, pour reprendre après une coupure (?after=) */
  seq: number;
  at: number;
  guildId: string;
  /** « code.create », « ban »… (les actions du journal), « report.new », « error.new », « server.start », « players » */
  type: string;
  data: Record<string, unknown>;
};

const KEEP = 500;
const recent: HubEvent[] = [];
let seq = 0;

export const hub = new EventEmitter();
hub.setMaxListeners(200);

export function emit(guildId: string, type: string, data: Record<string, unknown> = {}) {
  const event: HubEvent = { seq: ++seq, at: Date.now(), guildId, type, data };
  recent.push(event);
  if (recent.length > KEEP) recent.splice(0, recent.length - KEEP);
  hub.emit("event", event);
}

/** Filtre commun au flux en direct et à la reprise : serveur Discord et types voulus (« code.* » accepté). */
export function matches(event: HubEvent, filter: { guildId?: string; types?: string[] }) {
  if (filter.guildId && event.guildId !== filter.guildId) return false;
  if (!filter.types?.length) return true;
  return filter.types.some((t) => (t.endsWith(".*") ? event.type.startsWith(t.slice(0, -1)) : event.type === t));
}

export const lastSeq = () => seq;

export const eventsAfter = (after: number, filter: { guildId?: string; types?: string[] } = {}) =>
  recent.filter((e) => e.seq > after && matches(e, filter));
