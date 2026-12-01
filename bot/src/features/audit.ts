import { guild, save } from "../store";

/** Actions notées dans le journal (/audit). */
export type AuditAction =
  | "code.create"
  | "code.end"
  | "event.schedule"
  | "event.start"
  | "event.cancel"
  | "event.end"
  | "ban"
  | "unban"
  | "kick"
  | "announce"
  | "restart"
  | "config.set"
  | "config.remove"
  | "game.connect"
  | "module.key"
  | "studio.pair"
  | "studio.unpair"
  | "studio.update"
  | "errors.clear";

const KEEP = 200;

/** Note qui a fait quoi. `by` : identifiant Discord, ou « studio » pour une action venue du plugin. */
export function audit(guildId: string, by: string, action: AuditAction, detail = "") {
  const g = guild(guildId);
  g.audit.push({ at: Date.now(), by, action, detail: detail.replace(/\s+/g, " ").slice(0, 140) });
  if (g.audit.length > KEEP) g.audit.splice(0, g.audit.length - KEEP);
  save(guildId);
}

export const recentAudit = (guildId: string, limit = 15) => guild(guildId).audit.slice(-limit).reverse();
