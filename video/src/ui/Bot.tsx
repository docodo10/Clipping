import React from "react";
import { Img, staticFile } from "remotion";
import { FONT } from "../lib";
import Glyph, { type GlyphName } from "./Glyph";

/** Brickops' Discord UI in miniature: the cards the bot posts (Components V2 look), for phones, covers and windows. */

const ink = "#0b0d1f";
const muted = "#6b7090";

export function Tile({ name, size = 30, dark = false }: { name: GlyphName; size?: number; dark?: boolean }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: dark ? ink : "#fff",
        color: dark ? "#fff" : ink,
        boxShadow: dark ? "none" : "0 0 0 1px rgba(11,13,31,0.1)",
        display: "grid",
        placeItems: "center",
        flex: "none",
      }}
    >
      <Glyph name={name} size={size * 0.52} />
    </span>
  );
}

export function BotAvatar({ size = 40 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#0b0d1f", display: "grid", placeItems: "center", flex: "none" }}>
      <Img src={staticFile("mark.png")} style={{ width: size * 0.7 }} />
    </div>
  );
}

type Field = [string, string];

/** A bot card: accent bar, icon + title, divider, labelled lines, buttons. */
export function BotCard({
  icon,
  title,
  code,
  fields,
  buttons = [],
  accent = "#23a55a",
  width = 420,
  scale = 1,
}: {
  icon: GlyphName;
  title: string;
  code?: string;
  fields: Field[];
  buttons?: { label: string; danger?: boolean; icon?: GlyphName }[];
  accent?: string;
  width?: number;
  scale?: number;
}) {
  const s = scale;
  return (
    <div
      style={{
        position: "relative",
        width: width * s,
        padding: `${14 * s}px ${16 * s}px ${14 * s}px ${20 * s}px`,
        borderRadius: 10 * s,
        background: "#fff",
        boxShadow: "0 0 0 1px rgba(11,13,31,0.07)",
        overflow: "hidden",
        fontFamily: FONT,
        color: ink,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4 * s, background: accent }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s, fontWeight: 600, fontSize: 18 * s }}>
        <Tile name={icon} size={28 * s} />
        <span>
          {code && (
            <span style={{ fontFamily: "monospace", fontSize: 16 * s, background: "#f0f2f9", padding: `${1 * s}px ${6 * s}px`, borderRadius: 5 * s, marginRight: 6 * s }}>{code}</span>
          )}
          {title}
        </span>
      </div>
      <div style={{ height: 1, background: "rgba(11,13,31,0.08)", margin: `${12 * s}px 0` }} />
      <div style={{ display: "grid", gap: 4 * s, fontSize: 14 * s }}>
        {fields.map(([k, v]) => (
          <div key={k}>
            <b style={{ fontWeight: 600, marginRight: 6 * s }}>{k}</b>
            <span style={{ color: v.startsWith("#") ? "#3D6CFF" : ink }}>{v}</span>
          </div>
        ))}
      </div>
      {buttons.length > 0 && (
        <div style={{ display: "flex", gap: 8 * s, marginTop: 14 * s }}>
          {buttons.map((b) => (
            <span
              key={b.label}
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: 32 * s,
                padding: `0 ${12 * s}px`,
                borderRadius: 8 * s,
                background: b.danger ? "#e5484d" : "#eef0f7",
                color: b.danger ? "#fff" : ink,
                fontSize: 13 * s,
                fontWeight: 500,
              }}
            >
              {b.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** A chat message from the bot, with "theo used /command" above it. */
export function BotMessage({ command, children, scale = 1 }: { command: string; children: React.ReactNode; scale?: number }) {
  const s = scale;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `${40 * s}px 1fr`, gap: 12 * s, fontFamily: FONT, color: ink }}>
      <BotAvatar size={40 * s} />
      <div>
        <div style={{ fontSize: 13 * s, color: muted }}>
          theo used <span style={{ fontFamily: "monospace", color: "#3D6CFF", background: "rgba(61,108,255,0.08)", padding: `${1 * s}px ${5 * s}px`, borderRadius: 4 * s }}>{command}</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 * s, fontWeight: 600, fontSize: 15 * s, margin: `${2 * s}px 0 ${6 * s}px` }}>
          Brickops
          <span style={{ background: "#3D6CFF", color: "#fff", fontSize: 10 * s, padding: `${1 * s}px ${5 * s}px`, borderRadius: 4 * s }}>APP</span>
          <span style={{ fontWeight: 400, fontSize: 12 * s, color: muted }}>just now</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Ready-made cards used across scenes. */
export const cards = {
  code: (s = 1, uses = "128") => (
    <BotCard
      scale={s}
      icon="coupon"
      code="XMAS"
      title="is live"
      fields={[
        ["Reward", "500 gems"],
        ["Ends", "in 2 days"],
        ["Uses", uses],
        ["Posted in", "#announcements"],
      ]}
      buttons={[{ label: "Copy code" }, { label: "End code", danger: true }]}
    />
  ),
  event: (s = 1) => (
    <BotCard
      scale={s}
      accent="#2f7cf6"
      icon="flash"
      title="Double XP is live"
      fields={[
        ["When", "Saturday 3:00 PM"],
        ["Duration", "2 hours"],
        ["Servers", "Every server"],
      ]}
      buttons={[{ label: "End now", danger: true }]}
    />
  ),
  report: (s = 1) => (
    <BotCard
      scale={s}
      accent="#ff7a1a"
      icon="report"
      title="#214 · Speedy_8"
      fields={[
        ["Reason", "flying across the map"],
        ["By", "Kira_77"],
      ]}
      buttons={[{ label: "Ban", danger: true }, { label: "Dismiss" }, { label: "Join server" }]}
    />
  ),
  ban: (s = 1) => (
    <BotCard
      scale={s}
      accent="#f23f43"
      icon="hammer"
      title="Speedy_8 banned"
      fields={[
        ["Duration", "7 days"],
        ["Shown to the player", "Exploiting"],
      ]}
      buttons={[{ label: "Unban" }]}
    />
  ),
};

/** Live stats panel: number and a small curve. */
export function StatsCard({ scale = 1 }: { scale?: number }) {
  const s = scale;
  return (
    <div style={{ width: 420 * s, padding: 16 * s, borderRadius: 12 * s, background: "#fff", boxShadow: "0 0 0 1px rgba(11,13,31,0.07)", fontFamily: FONT, color: ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * s, fontWeight: 600, fontSize: 18 * s }}>
        <Tile name="pie" size={28 * s} /> Live stats
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 * s }}>
        <span style={{ fontSize: 44 * s, fontWeight: 600, letterSpacing: -1 * s }}>1,204</span>
        <span style={{ fontSize: 13 * s, color: "#23a55a", fontWeight: 600 }}>● players online</span>
      </div>
      <svg viewBox="0 0 240 80" style={{ width: "100%", height: 80 * s, marginTop: 6 * s }}>
        <defs>
          <linearGradient id="sc" x1="0" x2="1">
            <stop offset="0" stopColor="#00C8FF" />
            <stop offset="1" stopColor="#5A33FB" />
          </linearGradient>
        </defs>
        <path d="M0 66 C 20 62, 32 50, 48 52 S 78 32, 94 36 S 124 16, 142 24 S 174 12, 192 8 S 222 16, 240 4" fill="none" stroke="url(#sc)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** Cover art for library cards: gradient, big icon, label. */
export const COVERS: { name: string; sub: string; icon: GlyphName; from: string; to: string }[] = [
  { name: "XMAS", sub: "500 gems · 128 uses", icon: "coupon", from: "#3D6CFF", to: "#00C8FF" },
  { name: "Double XP", sub: "Sat 3:00 PM · Live", icon: "flash", from: "#5A33FB", to: "#3D6CFF" },
  { name: "Boss Rush", sub: "Mon 8:00 PM", icon: "trophy", from: "#FF7A1A", to: "#F6A8E8" },
  { name: "Weekend Sale", sub: "Sun 6:00 PM", icon: "calendar", from: "#14B8A6", to: "#00C8FF" },
  { name: "Speedy_8", sub: "Banned · 7 days", icon: "hammer", from: "#F23F43", to: "#FF7A1A" },
  { name: "1,204 online", sub: "Live stats", icon: "pie", from: "#00C8FF", to: "#3D6CFF" },
  { name: "Update v214", sub: "Every server", icon: "cloud", from: "#3D6CFF", to: "#5A33FB" },
  { name: "Halloween", sub: "Oct 31 · 9:00 PM", icon: "alarm", from: "#F59E0B", to: "#F23F43" },
];

export function Cover({ i, w, h }: { i: number; w: number; h: number }) {
  const c = COVERS[i % COVERS.length];
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: Math.min(w, h) * 0.08,
        background: `linear-gradient(135deg, ${c.from}, ${c.to})`,
        position: "relative",
        overflow: "hidden",
        color: "#fff",
      }}
    >
      <div style={{ position: "absolute", right: -h * 0.12, bottom: -h * 0.18, width: h * 0.95, height: h * 0.95, opacity: 0.22 }}>
        <Glyph name={c.icon} size="100%" />
      </div>
      <div style={{ position: "absolute", left: h * 0.12, top: h * 0.12, width: h * 0.32, height: h * 0.32 }}>
        <Glyph name={c.icon} size="100%" />
      </div>
      <div style={{ position: "absolute", left: h * 0.12, bottom: h * 0.12, fontFamily: FONT, fontWeight: 600, fontSize: h * 0.17, letterSpacing: -0.5 }}>{c.name}</div>
    </div>
  );
}

/** Library card (cover + title + meta line), like the reference's video cards. */
export function LibraryCard({ i, w, glow = 0, title, sub }: { i: number; w: number; glow?: number; title?: string; sub?: string }) {
  const c = { ...COVERS[i % COVERS.length], ...(title ? { name: title } : {}), ...(sub ? { sub } : {}) };
  const pad = w * 0.045;
  return (
    <div
      style={{
        width: w,
        padding: pad,
        borderRadius: w * 0.07,
        background: "#fff",
        boxShadow: `0 0 0 ${w * 0.008}px rgba(120,160,255,${0.35 + glow * 0.5}), 0 ${w * 0.05}px ${w * 0.12}px -${w * 0.04}px rgba(40,80,200,${0.25 + glow * 0.25})`,
        fontFamily: FONT,
        color: ink,
      }}
    >
      <Cover i={i} w={w - pad * 2} h={(w - pad * 2) * 0.62} />
      <div style={{ fontSize: w * 0.06, fontWeight: 600, marginTop: pad * 1.2, display: "flex", alignItems: "center", gap: w * 0.02 }}>
        {c.name}
        <span style={{ width: w * 0.03, height: w * 0.03, borderRadius: "50%", background: i % 3 === 1 ? "#23a55a" : "#3D6CFF", display: "inline-block" }} />
      </div>
      <div style={{ fontSize: w * 0.045, color: muted, marginTop: w * 0.01 }}>{c.sub}</div>
    </div>
  );
}
