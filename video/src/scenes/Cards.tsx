import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { FONT, Hand, easeIn, easeInOut, linear, smooth, tw, useT } from "../lib";
import { LibraryCard } from "../ui/Bot";
import Glyph from "../ui/Glyph";

export const CARDS_START = 430;

const CARD_W = 580;
const PITCH = 664;

/** Library panel geometry (px, panel coordinates): the grid is placed by hand so the picked card's centre is known exactly. */
const PANEL_W = 1700;
const PANEL_H = 1010;
const GRID_X = 290;
const GRID_Y = 316;
const TILE_W = 322;
const TILE_H = 280;
const GAP = 27;
const PICK = 1; // the card the cursor picks
const PICK_X = GRID_X + PICK * (TILE_W + GAP) + TILE_W / 2;
const PICK_Y = GRID_Y + TILE_H / 2;

/** Brickops' live-ops library (the reference's "Library" page): sidebar, tabs, search, a grid of cards. */
function LibraryPanel({ hover, lift, spin }: { hover: number; lift: number; spin: number }) {
  const dim = 1 - 0.72 * lift;
  return (
    <div style={{ position: "relative", width: PANEL_W, height: PANEL_H, fontFamily: FONT, color: "#0b0d1f" }}>
      <div style={{ position: "absolute", inset: 0, opacity: dim * (1 - spin), filter: lift > 0.01 ? `blur(${lift * 14}px)` : undefined }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 26,
            background: "rgba(255,255,255,0.96)",
            boxShadow: "0 0 0 2px rgba(120,160,255,0.55), 0 60px 120px -40px rgba(50,90,220,0.35)",
          }}
        />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 250, borderRight: "1px solid rgba(11,13,31,0.06)", padding: "28px 22px", boxSizing: "border-box" }}>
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
        <div style={{ position: "absolute", left: GRID_X, right: 40, top: 30 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 44 }}>
            <div style={{ fontSize: 26, fontWeight: 600 }}>Library</div>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <span style={{ fontSize: 14, color: "#3D6CFF" }}>● 24 servers online</span>
              <span style={{ background: "#0b0d1f", color: "#fff", borderRadius: 10, padding: "9px 16px", fontSize: 15, fontWeight: 500 }}>+ New code</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 30, marginTop: 18, fontSize: 18, color: "#5c6079", height: 36 }}>
            {["All", "Codes", "Events", "Bans"].map((x, k) => (
              <span key={x} style={{ color: k === 1 ? "#3D6CFF" : undefined, borderBottom: k === 1 ? "3px solid #3D6CFF" : "3px solid transparent" }}>
                {x}
              </span>
            ))}
          </div>
          <div style={{ marginTop: 18, width: 340, height: 44, borderRadius: 10, border: "1px solid rgba(11,13,31,0.12)", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", color: "#8a8ea8", fontSize: 16, boxSizing: "border-box" }}>
            <Glyph name="help" size={16} /> Search
          </div>
          <div style={{ marginTop: 16, height: 42, borderRadius: 10, background: "rgba(61,108,255,0.06)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 15, color: "#5c6079", gap: 12 }}>
            <span style={{ width: 18, height: 18, borderRadius: 4, border: "1.5px solid #c2c6d8" }} /> Select all
          </div>
        </div>
        {Array.from({ length: 8 }, (_, k) =>
          k === PICK ? null : (
            <div key={k} style={{ position: "absolute", left: GRID_X + (k % 4) * (TILE_W + GAP), top: GRID_Y + Math.floor(k / 4) * (TILE_H + GAP) }}>
              <LibraryCard i={k} w={TILE_W} />
            </div>
          ),
        )}
      </div>
      {/* The picked card: it stays sharp, grows from its own centre, then turns away. */}
      <div
        style={{
          position: "absolute",
          left: GRID_X + PICK * (TILE_W + GAP),
          top: GRID_Y,
          width: TILE_W,
          height: TILE_H,
          transform: `scale(${(1 + 0.05 * hover + 0.62 * lift) * (1 - 0.45 * spin)}) rotate(${-3 * lift - 24 * spin}deg) scaleX(${1 - 0.92 * spin})`,
          opacity: 1 - tw(spin, 0.7, 1, 0, 1, linear),
          filter: spin > 0.01 ? `blur(${spin * 12}px)` : undefined,
        }}
      >
        <LibraryCard i={PICK} w={TILE_W} glow={Math.max(hover, lift)} />
      </div>
    </div>
  );
}

/** Check circle → first card → carousel → library → the picked card grows to the front, then turns away. */
export const Cards: React.FC = () => {
  const f = useT(CARDS_START);

  // 1 · the glass circle becomes the first card, the row of cards slides in (431 → 470)
  const morph = tw(f, 431, 438, 0, 1, easeInOut);
  const content = tw(f, 436, 442, 0, 1);
  const k = tw(f, 438, 458, 0, 2.42, (t) => 1 - Math.pow(1 - t, 3)) + tw(f, 438, 478, 0, 0.3, linear);
  const leave = tw(f, 468, 478, 0, 1, easeInOut);

  // 2 · library: the camera starts wide and tilted, then pushes in on the picked card until it is flat and centred
  const arrive = tw(f, 469, 482, 0, 1);
  const push = tw(f, 476, 522, 0, 1, smooth);
  const hover = tw(f, 512, 519, 0, 1);
  const lift = tw(f, 521, 537, 0, 1, easeInOut);
  const spin = tw(f, 537, 546, 0, 1, easeIn);
  const camX = interpolate(push, [0, 1], [900, 960]);
  const camY = interpolate(push, [0, 1], [500, 540]);
  const camScale = (1.5 - 0.5 * arrive) * interpolate(push, [0, 1], [1, 1.75]);

  // cursor: wanders in from the bottom right and stops on the card
  const handT = tw(f, 492, 514, 0, 1, easeInOut);
  const hx = interpolate(handT, [0, 1], [1560, 1040]) + 30 * Math.sin(handT * Math.PI);
  const hy = interpolate(handT, [0, 1], [1160, 610]) - 60 * Math.sin(handT * Math.PI);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {f >= 431 && leave < 1 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-70 * leave}px) scale(${1 - 0.42 * leave})`, opacity: 1 - leave, filter: leave > 0.01 ? `blur(${leave * 10}px)` : undefined }}>
          {Array.from({ length: 7 }, (_, i) => {
            const dx = (i - k) * PITCH;
            if (dx > 1500 || dx < -1500) return null;
            const enter = i === 0 ? 1 : tw(f, 438 + i * 1.5, 448 + i * 1.5, 0, 1);
            const edge = 1 - Math.max(0, Math.min(1, (Math.abs(dx) - 640) / 420));
            const scale = i === 0 ? interpolate(morph, [0, 1], [0.43, 1]) : 0.9 + 0.1 * enter;
            return (
              <div key={i} style={{ position: "absolute", left: 960 + dx, top: 600, transform: `translate(-50%, -50%) scale(${scale})`, opacity: enter * edge }}>
                <div style={{ opacity: i === 0 ? content : 1 }}>
                  <LibraryCard i={i} w={CARD_W} glow={0.5} />
                </div>
                {i === 0 && content < 1 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: interpolate(morph, [0, 1], [290, CARD_W * 0.07]),
                      background: "#fff",
                      boxShadow: "0 0 0 3px rgba(110,160,255,0.85), 0 0 40px rgba(90,140,255,0.45)",
                      opacity: 1 - content,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {arrive > 0 && f < 547 && (
        <div style={{ position: "absolute", inset: 0, perspective: 1700, opacity: tw(f, 469, 477, 0, 1) }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transformOrigin: `${PICK_X}px ${PICK_Y}px`,
              transform: `translate(${camX - PICK_X}px, ${camY - PICK_Y}px) rotateX(${16 * (1 - push)}deg) rotateY(${-13 * (1 - push)}deg) rotateZ(${3 * (1 - push)}deg) scale(${camScale})`,
            }}
          >
            <LibraryPanel hover={hover} lift={lift} spin={spin} />
          </div>
        </div>
      )}
      {f >= 492 && f < 540 && (
        <Hand x={hx} y={hy + 40 * lift} press={tw(f, 517, 523, 0, 1, linear)} size={84} opacity={tw(f, 492, 496, 0, 1) * tw(f, 532, 540, 1, 0)} />
      )}
    </AbsoluteFill>
  );
};
