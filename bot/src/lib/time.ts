import * as chrono from "chrono-node";

const UNITS: Record<string, number> = {
  s: 1, sec: 1, secs: 1, second: 1, seconds: 1, seconde: 1, secondes: 1,
  m: 60, min: 60, mins: 60, minute: 60, minutes: 60,
  h: 3600, hr: 3600, hrs: 3600, hour: 3600, hours: 3600, heure: 3600, heures: 3600,
  d: 86400, day: 86400, days: 86400, j: 86400, jour: 86400, jours: 86400,
  w: 604800, week: 604800, weeks: 604800, sem: 604800, semaine: 604800, semaines: 604800,
};

/**
 * « 48h », « 2d », « 1h30m », « 90 min », « 2 jours » → secondes.
 * « perm », « permanent », « forever », « 0 » → null (sans fin). Texte illisible → undefined.
 */
export function parseDuration(input: string): number | null | undefined {
  const s = input.trim().toLowerCase().replace(",", ".");
  if (["0", "perm", "permanent", "forever", "never", "jamais", "illimité", "illimite"].includes(s)) return null;
  const re = /(\d+(?:\.\d+)?)\s*([a-zé]+)/g;
  let total = 0;
  let matched = "";
  for (const m of s.matchAll(re)) {
    const unit = UNITS[m[2]];
    if (!unit) return undefined;
    total += Number(m[1]) * unit;
    matched += m[0];
  }
  if (!total || matched.replace(/\s/g, "") !== s.replace(/\s/g, "")) return undefined;
  return Math.round(total);
}

/** 172800 → « 48h » ; 5400 → « 1h 30m » ; 2700 → « 45 min » ; 604800 → « 7 days ». */
export function formatDuration(sec: number | null): string {
  if (sec === null) return "no end";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const day = (n: number) => `${n}\u00a0day${n > 1 ? "s" : ""}`;
  if (d >= 3 && !h && !m) return day(d);
  if (d && sec >= 3 * 86400) return day(d);
  const hours = Math.floor(sec / 3600);
  if (hours && m) return `${hours}h ${m}m`;
  if (hours) return `${hours}h`;
  return `${Math.max(1, m)}\u00a0min`;
}

/** Décalage d'un fuseau IANA par rapport à UTC, en minutes, à un instant donné. */
export function tzOffsetMinutes(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/**
 * « saturday 3pm », « tomorrow 18:00 », « in 2 hours », « now » → Date, dans le fuseau du serveur.
 * Toujours dans le futur. null si le texte ne contient pas de date.
 * Le bot parle anglais, mais une date tapée en français (« samedi 15h ») est comprise aussi.
 */
export function parseWhen(input: string, timeZone: string, now = new Date()): Date | null {
  const offset = tzOffsetMinutes(timeZone, now);
  const ref = { instant: now, timezone: offset };
  // On garde la lecture qui reconnaît le plus de texte : « samedi 15h » en français plutôt que « 15h » lu « dans 15 heures ».
  const en = chrono.en.parse(input, ref, { forwardDate: true })[0];
  const fr = chrono.fr.parse(input, ref, { forwardDate: true })[0];
  const best = !fr || (en && en.text.length >= fr.text.length) ? en : fr;
  let date = best ? best.start.date() : null;
  if (!date) return null;
  // Changement d'heure entre maintenant et la date visée : on recale sur le décalage de ce jour-là.
  const offsetThen = tzOffsetMinutes(timeZone, date);
  if (offsetThen !== offset) date = new Date(date.getTime() - (offsetThen - offset) * 60000);
  return date;
}

/** Horodatage Discord : affiché dans le fuseau et la langue de chaque lecteur. */
export function ts(date: Date | number, style: "t" | "T" | "d" | "D" | "f" | "F" | "R" = "f") {
  const ms = typeof date === "number" ? date : date.getTime();
  return `<t:${Math.floor(ms / 1000)}:${style}>`;
}
