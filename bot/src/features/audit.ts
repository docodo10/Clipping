import { guild, save } from "../store";
import { emit } from "./hub";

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
  | "errors.clear"
  | "message"
  | "webhook.secret";

const KEEP = 200;

/** Note qui a fait quoi, et le diffuse aux programmes branchés. `by` : identifiant Discord, « studio » (plugin) ou « api:nom » (script). */
export function audit(guildId: string, by: string, action: AuditAction, detail = "") {
  const g = guild(guildId);
  g.audit.push({ at: Date.now(), by, action, detail: detail.replace(/\s+/g, " ").slice(0, 140) });
  if (g.audit.length > KEEP) g.audit.splice(0, g.audit.length - KEEP);
  save(guildId);
  emit(guildId, action, { by, detail });
}

export const recentAudit = (guildId: string, limit = 15) => guild(guildId).audit.slice(-limit).reverse();
