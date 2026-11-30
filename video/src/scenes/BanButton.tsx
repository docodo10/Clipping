import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, Hand, easeIn, easeInOut, tw } from "../lib";
import Glyph, { type GlyphName } from "../ui/Glyph";

export const BAN_START = 603;

const ROWS: { name: string; why: string; icon: GlyphName; from: string; to: string }[] = [
  { name: "Speedy_8", why: "Exploiting · 3 reports", icon: "flash", from: "#F23F43", to: "#FF7A1A" },
  { name: "Nova_K", why: "Spam in chat", icon: "chat", from: "#3D6CFF", to: "#00C8FF" },
  { name: "Builder_X", why: "Griefing", icon: "wrench", from: "#5A33FB", to: "#3D6CFF" },
  { name: "Kira_77", why: "Glitch abuse", icon: "warning", from: "#F59E0B", to: "#F23F43" },
  { name: "Player_1290", why: "Toxic chat", icon: "report", from: "#14B8A6", to: "#00C8FF" },
];

function Thumb({ r, size }: { r: (typeof ROWS)[number]; size: number }) {
  return (
    <div style={{ width: size * 1.5, height: size, borderRadius: size * 0.08, background: `linear-gradient(135deg, ${r.from}, ${r.to})`, display: "grid", placeItems: "center", color: "#fff", flex: "none" }}>
      <Glyph name={r.icon} size={size * 0.42} />
    </div>
  );
}

/** Reports list in Brickops, seen in perspective (the reference's video list). */
function ReportsList() {
  return (
    <div style={{ width: 1800, height: 1000, borderRadius: 28, background: "rgba(255,255,255,0.97)", boxShadow: "0 0 0 2px rgba(120,160,255,0.5), 0 60px 120px -40px rgba(50,90,220,0.35)", fontFamily: FONT, color: "#0b0d1f", display: "grid", gridTemplateColumns: "250px 1fr", overflow: "hidden" }}>
      <div style={{ borderRight: "1px solid rgba(11,13,31,0.06)", padding: "30px 22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 22 }}>
          <Img src={staticFile("mark.png")} style={{ width: 34 }} /> Brickops
        </div>
        {["Home", "Reports", "Bans", "Players"].map((x, k) => (
          <div key={x} style={{ marginTop: k ? 6 : 34, padding: "10px 12px", borderRadius: 10, fontSize: 17, background: k === 1 ? "rgba(61,108,255,0.08)" : "none", color: k === 1 ? "#3D6CFF" : "#5c6079" }}>
            {x}
          </div>
        ))}
      </div>
      <div style={{ padding: "30px 44px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 600 }}>Reports</div>
          <span style={{ background: "#0b0d1f", color: "#fff", borderRadius: 10, padding: "9px 16px", fontSize: 15, fontWeight: 500 }}>Ban everywhere</span>
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: 22, fontSize: 18, color: "#5c6079" }}>
          {["All", "Open", "Banned"].map((x, k) => (
            <span key={x} style={{ color: k === 1 ? "#3D6CFF" : undefined, borderBottom: k === 1 ? "3px solid #3D6CFF" : "3px solid transparent", paddingBottom: 6 }}>
              {x}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 22, height: 42, borderRadius: 10, background: "rgba(61,108,255,0.06)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 15, color: "#5c6079", gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, border: "1.5px solid #c2c6d8" }} /> Select all
        </div>
        {ROWS.map((r) => (
          <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 16px", borderBottom: "1px solid rgba(11,13,31,0.06)" }}>
            <span style={{ width: 18, height: 18, borderRadius: 4, border: "1.5px solid #c2c6d8" }} />
            <Thumb r={r} size={56} />
            <div>
              <div style={{ fontSize: 19, fontWeight: 500 }}>
                {r.name} <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: "#F23F43", marginLeft: 4 }} />
              </div>
              <div style={{ fontSize: 15, color: "#6b7090", marginTop: 3 }}>{r.why}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Whip in → tilted reports list → zoom on one row → the black button slides in → click → blue. */
export const BanButton: React.FC = () => {
  const f = useCurrentFrame() + BAN_START;

  const whipIn = tw(f, 603, 614, 0, 1);
  const listPush = tw(f, 612, 660, 0, 1, (t) => t);
  const zoom = tw(f, 658, 668, 0, 1, easeInOut);

  // cursor wandering over the list
  const wander = tw(f, 622, 660, 0, 1, (t) => t);
  const lhx = interpolate(wander, [0, 0.35, 0.7, 1], [820, 1120, 980, 1240]);
  const lhy = interpolate(wander, [0, 0.35, 0.7, 1], [720, 560, 470, 430]);

  // isolated row, then the button
  const rowIn = tw(f, 660, 668, 0, 1);
  const slide = tw(f, 668, 684, 0, 1, (t) => t);
  const swap = tw(f, 683, 692, 0, 1, easeInOut);
  const handIn = tw(f, 690, 702, 0, 1, easeInOut);
  const press = tw(f, 704, 711, 0, 1, (t) => t);
  const blue = tw(f, 711, 716, 0, 1);
  const recenter = tw(f, 712, 726, 0, 1, easeInOut);
  const out = tw(f, 730, 738, 0, 1, easeIn);

  const r = ROWS[0];
  const btnX = interpolate(swap, [0, 1], [1700, 958]) * (1 - recenter) + 960 * recenter;
  const btnY = 534 * (1 - recenter) + 540 * recenter;
  const btnScale = 1 + 0.22 * recenter;

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {zoom < 1 && (
        <div style={{ position: "absolute", inset: 0, perspective: 1500, opacity: 1 - zoom, filter: `blur(${zoom * 14 + (1 - whipIn) * 22}px)` }}>
          <div
            style={{
              position: "absolute",
              left: 960 + (1 - whipIn) * 1600,
              top: 540,
              transform: `translate(-46%, -50%) rotateX(${20 - 5 * listPush}deg) rotateY(${-18 + 5 * listPush}deg) rotateZ(${-5 + 2 * listPush}deg) scale(${(1.12 + 0.14 * listPush) * (1 + 0.6 * zoom)})`,
            }}
          >
            <ReportsList />
          </div>
          {f >= 622 && <Hand x={lhx} y={lhy} size={78} opacity={tw(f, 622, 626, 0, 1)} />}
        </div>
      )}

      {rowIn > 0 && out < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
          <div
            style={{
              position: "absolute",
              left: interpolate(rowIn, [0, 1], [320, 220]) - 60 * slide - 1300 * swap,
              top: 384,
              width: 1720 - 300 * swap,
              height: 300,
              borderRadius: 40,
              background: "#fff",
              boxShadow: "0 50px 90px -40px rgba(70,120,255,0.45)",
              opacity: rowIn * (1 - recenter),
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "0 50px",
              fontFamily: FONT,
              color: "#0b0d1f",
            }}
          >
            <span style={{ width: 64, height: 64, borderRadius: 14, border: "3px solid #d5d9e6", flex: "none" }} />
            <Thumb r={r} size={175} />
            <div style={{ opacity: 1 - swap }}>
              <div style={{ fontSize: 60, fontWeight: 500, letterSpacing: -1, display: "flex", alignItems: "center", gap: 18 }}>
                {r.name}
                <span style={{ width: 32, height: 32, borderRadius: "50%", background: "#F23F43", display: "inline-block" }} />
              </div>
              <div style={{ fontSize: 46, color: "#6b7090", marginTop: 6 }}>{r.why}</div>
            </div>
          </div>
          {swap > 0 && (
            <div
              style={{
                position: "absolute",
                left: btnX,
                top: btnY,
                transform: `translate(-50%, -50%) scale(${btnScale * (1 - 0.06 * Math.sin(Math.PI * press))})`,
                height: 172,
                padding: "0 64px",
                borderRadius: 30,
                display: "flex",
                alignItems: "center",
                background: blue > 0 ? `linear-gradient(90deg, rgba(76,170,255,${blue}) 0%, rgba(46,110,245,${blue}) 100%), #0b0b0f` : "#0b0b0f",
                color: "#fff",
                fontFamily: FONT,
                fontSize: 58,
                fontWeight: 500,
                whiteSpace: "nowrap",
                boxShadow: blue > 0 ? `0 30px 60px -20px rgba(46,110,245,${0.5 * blue})` : "none",
              }}
            >
              Ban everywhere
            </div>
          )}
          {f >= 690 && f < 732 && (
            <Hand
              x={interpolate(handIn, [0, 1], [1750, 1150]) + tw(f, 716, 730, 0, -500, easeIn)}
              y={interpolate(handIn, [0, 1], [1080, 585]) + tw(f, 716, 730, 0, -700, easeIn)}
              press={press}
              size={96}
            />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
