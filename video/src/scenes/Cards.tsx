import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, Hand, easeIn, easeInOut, tw } from "../lib";
import { LibraryCard } from "../ui/Bot";
import Glyph from "../ui/Glyph";

export const CARDS_START = 432;

const CARD_W = 580;
const PITCH = 664;

/** Brickops' live-ops library (the reference's "Library" page): sidebar, tabs, search, a grid of cards. */
export function LibraryPanel({ width = 1700, highlight = -1, hoverGlow = 0, hideIndex = -1 }: { width?: number; highlight?: number; hoverGlow?: number; hideIndex?: number }) {
  const cardW = 380;
  return (
    <div
      style={{
        width,
        height: 1080,
        borderRadius: 26,
        background: "rgba(255,255,255,0.96)",
        boxShadow: "0 0 0 2px rgba(120,160,255,0.55), 0 60px 120px -40px rgba(50,90,220,0.35)",
        display: "grid",
        gridTemplateColumns: "250px 1fr",
        overflow: "hidden",
        fontFamily: FONT,
        color: "#0b0d1f",
      }}
    >
      <div style={{ borderRight: "1px solid rgba(11,13,31,0.06)", padding: "28px 22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 22 }}>
          <Img src={staticFile("mark.png")} style={{ width: 34 }} /> Brickops
          <span style={{ fontSize: 11, color: "#3D6CFF", border: "1px solid #9fb6ff", borderRadius: 6, padding: "1px 6px" }}>LIVE</span>
        </div>
        {["Home", "Codes", "Events", "Players", "Settings"].map((x, k) => (
          <div key={x} style={{ marginTop: k ? 6 : 34, padding: "10px 12px", borderRadius: 10, fontSize: 17, background: k === 1 ? "rgba(61,108,255,0.08)" : "none", color: k === 1 ? "#3D6CFF" : "#5c6079" }}>
            {x}
          </div>
        ))}
      </div>
      <div style={{ padding: "30px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 600 }}>Library</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 14, color: "#3D6CFF" }}>● 24 servers online</span>
            <span style={{ background: "#0b0d1f", color: "#fff", borderRadius: 10, padding: "9px 16px", fontSize: 15, fontWeight: 500 }}>+ New code</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: 22, fontSize: 18, color: "#5c6079" }}>
          {["All", "Codes", "Events", "Bans"].map((x, k) => (
            <span key={x} style={{ color: k === 1 ? "#3D6CFF" : undefined, borderBottom: k === 1 ? "3px solid #3D6CFF" : "3px solid transparent", paddingBottom: 6 }}>
              {x}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 22, width: 340, height: 44, borderRadius: 10, border: "1px solid rgba(11,13,31,0.12)", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", color: "#8a8ea8", fontSize: 16 }}>
          <Glyph name="help" size={16} /> Search
        </div>
        <div style={{ marginTop: 18, height: 42, borderRadius: 10, background: "rgba(61,108,255,0.06)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 15, color: "#5c6079", gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, border: "1.5px solid #c2c6d8" }} /> Select all
        </div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(4, ${cardW}px)`, gap: 26, marginTop: 24 }}>
          {Array.from({ length: 8 }, (_, k) => (
            <div key={k} style={{ opacity: k === hideIndex ? 0 : 1, transform: k === highlight ? `scale(${1 + 0.05 * hoverGlow})` : undefined }}>
              <LibraryCard i={k} w={cardW} glow={k === highlight ? hoverGlow : 0} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Check circle → card → carousel → library → picked card flies to the front, then spins away. */
export const Cards: React.FC = () => {
  const f = useCurrentFrame() + CARDS_START;

  // 1 · morph from the check circle to a card, then the carousel (432 → 474)
  const morph = tw(f, 431, 436, 0, 1, easeInOut);
  const k = interpolate(f, [438, 452, 474], [0, 2.47, 2.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const carousel = f >= 438 && f < 474;

  // 2 · library (474 → 525), push in toward card #1
  const lib = f >= 474 && f < 546;
  const push = tw(f, 474, 522, 0, 1, easeInOut);
  const libScale = 1.18 + 0.42 * push;
  const libRotX = 16 - 9 * push;
  const libRotY = -12 + 8 * push;
  const hover = tw(f, 514, 520, 0, 1);
  const lift = tw(f, 522, 540, 0, 1, easeInOut);
  const spin = tw(f, 539, 546, 0, 1, easeIn);

  // cursor over card #1 of the grid
  const handT = tw(f, 496, 516, 0, 1, easeInOut);
  const hx = interpolate(handT, [0, 1], [1700, 1080]) + 18 * Math.sin(f / 8) * (1 - handT);
  const hy = interpolate(handT, [0, 1], [1100, 690]);

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {f < 440 && (
        <div
          style={{
            position: "absolute",
            left: 960,
            top: 540,
            width: interpolate(morph, [0, 1], [248, 460]),
            height: interpolate(morph, [0, 1], [248, 428]),
            borderRadius: interpolate(morph, [0, 1], [124, 95]),
            transform: "translate(-50%, -50%)",
            background: "#fff",
            boxShadow: "0 0 0 3px rgba(110,160,255,0.85), 0 0 40px rgba(90,140,255,0.45)",
          }}
        />
      )}
      {carousel &&
        Array.from({ length: 7 }, (_, i) => {
          const dx = (i - k) * PITCH + 80;
          const enter = tw(f, 438 + i * 2, 446 + i * 2, 0, 1);
          const fade = 1 - Math.max(0, Math.min(1, (Math.abs(dx) - 620) / 420));
          if (dx > 1500 || dx < -1500) return null;
          return (
            <div key={i} style={{ position: "absolute", left: 960 + dx, top: 608, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * enter})`, opacity: enter * fade }}>
              <LibraryCard i={i} w={CARD_W} glow={0.5} />
            </div>
          );
        })}
      {lib && (
        <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
          <div
            style={{
              position: "absolute",
              left: 960,
              top: 560,
              transform: `translate(-50%, -44%) rotateX(${libRotX}deg) rotateY(${libRotY}deg) rotateZ(${3 - 3 * push}deg) scale(${libScale})`,
              transformOrigin: "40% 45%",
              filter: `blur(${lift * 10}px)`,
              opacity: 1 - lift * 0.55,
            }}
          >
            <LibraryPanel highlight={1} hoverGlow={hover} hideIndex={lift > 0 ? 1 : -1} />
          </div>
        </div>
      )}
      {lib && lift > 0 && (
        <div
          style={{
            position: "absolute",
            left: interpolate(lift, [0, 1], [1010, 960]) - 900 * spin,
            top: interpolate(lift, [0, 1], [640, 560]),
            transform: `translate(-50%, -50%) perspective(1400px) rotateY(${-6 * lift + 75 * spin}deg) rotate(${-3 * lift - 20 * spin}deg) scale(${interpolate(lift, [0, 1], [1.05, 2.25])})`,
            filter: `blur(${spin * 14}px)`,
            opacity: 1 - tw(f, 543, 546, 0, 1),
          }}
        >
          <LibraryCard i={1} w={380} glow={1} />
        </div>
      )}
      {lib && f >= 496 && f < 540 && <Hand x={hx + (lift > 0 ? 40 * lift : 0)} y={hy + (lift > 0 ? 40 * lift : 0)} press={tw(f, 519, 524, 0, 1, (t) => t)} size={80} opacity={tw(f, 496, 499, 0, 1) * tw(f, 534, 540, 1, 0)} />}
    </AbsoluteFill>
  );
};
