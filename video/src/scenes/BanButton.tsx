import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { FONT, Hand, easeIn, easeInOut, linear, smooth, tw, useT } from "../lib";
import Glyph, { type GlyphName } from "../ui/Glyph";

export const BAN_START = 601;

const ROWS: { name: string; why: string; icon: GlyphName; from: string; to: string }[] = [
  { name: "Speedy_8", why: "Exploiting · 3 reports", icon: "flash", from: "#F23F43", to: "#FF7A1A" },
  { name: "Nova_K", why: "Spam in chat", icon: "chat", from: "#3D6CFF", to: "#00C8FF" },
  { name: "Builder_X", why: "Griefing", icon: "wrench", from: "#5A33FB", to: "#3D6CFF" },
  { name: "Kira_77", why: "Glitch abuse", icon: "warning", from: "#F59E0B", to: "#F23F43" },
  { name: "Player_1290", why: "Toxic chat", icon: "report", from: "#14B8A6", to: "#00C8FF" },
];

function Thumb({ r, size }: { r: (typeof ROWS)[number]; size: number }) {
  return (
    <div style={{ width: size * 1.5, height: size, borderRadius: size * 0.1, background: `linear-gradient(135deg, ${r.from}, ${r.to})`, display: "grid", placeItems: "center", color: "#fff", flex: "none" }}>
      <Glyph name={r.icon} size={size * 0.42} />
    </div>
  );
}

const LIST_W = 1180;
const LIST_H = 700;

/** Reports list in Brickops (the reference's video list). Drawn at 1180 × 700 and scaled up, so the rows read at a glance. */
function ReportsList() {
  return (
    <div style={{ width: LIST_W, height: LIST_H, borderRadius: 22, background: "rgba(255,255,255,0.97)", boxShadow: "0 0 0 2px rgba(120,160,255,0.5), 0 50px 100px -40px rgba(50,90,220,0.35)", fontFamily: FONT, color: "#0b0d1f", display: "grid", gridTemplateColumns: "190px 1fr", overflow: "hidden" }}>
      <div style={{ borderRight: "1px solid rgba(11,13,31,0.06)", padding: "24px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 19 }}>
          <Img src={staticFile("mark.png")} style={{ width: 28 }} /> Brickops
        </div>
        {["Home", "Reports", "Bans", "Players"].map((x, k) => (
          <div key={x} style={{ marginTop: k ? 4 : 26, padding: "8px 10px", borderRadius: 9, fontSize: 15, background: k === 1 ? "rgba(61,108,255,0.08)" : "none", color: k === 1 ? "#3D6CFF" : "#5c6079" }}>
            {x}
          </div>
        ))}
      </div>
      <div style={{ padding: "24px 30px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 600 }}>Reports</div>
          <span style={{ background: "#0b0d1f", color: "#fff", borderRadius: 9, padding: "8px 14px", fontSize: 14, fontWeight: 500 }}>Ban everywhere</span>
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 14, fontSize: 15, color: "#5c6079" }}>
          {["All", "Open", "Banned"].map((x, k) => (
            <span key={x} style={{ color: k === 1 ? "#3D6CFF" : undefined, borderBottom: k === 1 ? "3px solid #3D6CFF" : "3px solid transparent", paddingBottom: 5 }}>
              {x}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 14, height: 36, borderRadius: 9, background: "rgba(61,108,255,0.06)", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 13, color: "#5c6079", gap: 10 }}>
          <span style={{ width: 15, height: 15, borderRadius: 4, border: "1.5px solid #c2c6d8" }} /> Select all
        </div>
        {ROWS.map((r, k) => (
          <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 16, padding: "13px 14px", borderBottom: "1px solid rgba(11,13,31,0.06)" }}>
            <span style={{ width: 15, height: 15, borderRadius: 4, border: "1.5px solid #c2c6d8" }} />
            <Thumb r={r} size={50} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 500 }}>
                {r.name} <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#F23F43", marginLeft: 3 }} />
              </div>
              <div style={{ fontSize: 14, color: "#6b7090", marginTop: 2 }}>{r.why}</div>
            </div>
            <span style={{ marginLeft: "auto", fontSize: 13, color: "#8a8ea8" }}>{k * 3 + 2} min ago</span>
            <span style={{ background: "#eef0f7", borderRadius: 8, padding: "7px 14px", fontSize: 13, fontWeight: 500 }}>Review</span>
            <span style={{ color: "#a1a5bd", fontSize: 18, letterSpacing: 1 }}>···</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** One long row: the player on the left, the black button at its right end. The camera pans along it. */
const ROW_W = 2760;
const ROW_H = 300;
const BTN_W = 590;
const BTN_H = 172;

/** Whip in → tilted reports list → zoom on one row → pan to its button → click → the button turns blue and takes the stage. */
export const BanButton: React.FC = () => {
  const f = useT(BAN_START);

  const whipIn = tw(f, 601, 615, 0, 1);
  const listPush = tw(f, 610, 664, 0, 1, linear);
  const zoom = tw(f, 656, 668, 0, 1, easeInOut);

  // cursor wandering over the list, one smooth arc
  const wander = tw(f, 620, 660, 0, 1, smooth);
  const lhx = interpolate(wander, [0, 1], [760, 1180]) + 90 * Math.sin(wander * Math.PI * 1.5);
  const lhy = interpolate(wander, [0, 1], [760, 470]);

  // the row, the pan to its button, the click
  const rowIn = tw(f, 659, 670, 0, 1);
  const pan = tw(f, 678, 696, 0, 1, easeInOut);
  const handIn = tw(f, 690, 705, 0, 1, easeInOut);
  const press = tw(f, 707, 714, 0, 1, linear);
  const blue = tw(f, 711, 717, 0, 1);
  const solo = tw(f, 714, 728, 0, 1, easeInOut);
  const out = tw(f, 731, 739, 0, 1, easeIn);

  const r = ROWS[0];
  const rowLeft = interpolate(rowIn, [0, 1], [300, 200]) - (ROW_W - 1540) * pan;
  const rowTop = 540 - ROW_H / 2;
  const btnCx = (rowLeft + ROW_W - 64 - BTN_W / 2) * (1 - solo) + 960 * solo;
  const btnScale = (1 + 0.2 * solo) * (1 - 0.05 * Math.sin(Math.PI * press));
  const handX = interpolate(handIn, [0, 1], [1700, btnCx + 150]) + tw(f, 718, 732, 0, -420, easeIn);
  const handY = interpolate(handIn, [0, 1], [1180, 600]) + tw(f, 718, 732, 0, -760, easeIn);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {zoom < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: tw(f, 601, 606, 0, 1) * (1 - zoom), filter: `blur(${zoom * 14 + (1 - whipIn) * 20}px)` }}>
          <div style={{ position: "absolute", inset: 0, perspective: 2200 }}>
            <div
              style={{
                position: "absolute",
                left: 960 + (1 - whipIn) * 1700 - LIST_W / 2,
                top: 600 - LIST_H / 2,
                transform: `rotateX(${12 - 3 * listPush}deg) rotateY(${-11 + 3 * listPush}deg) rotateZ(${-3 + 1.5 * listPush}deg) scale(${(1.5 + 0.12 * listPush) * (1 + 0.5 * zoom)})`,
              }}
            >
              <ReportsList />
            </div>
          </div>
          {f >= 620 && <Hand x={lhx} y={lhy} size={90} opacity={tw(f, 620, 625, 0, 1)} />}
        </div>
      )}

      {rowIn > 0 && out < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
          <div
            style={{
              position: "absolute",
              left: rowLeft,
              top: rowTop,
              width: ROW_W,
              height: ROW_H,
              borderRadius: 40,
              background: "#fff",
              boxShadow: "0 50px 90px -40px rgba(70,120,255,0.45)",
              opacity: rowIn * (1 - solo),
              transform: `scale(${0.94 + 0.06 * rowIn})`,
              transformOrigin: "20% 50%",
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "0 56px",
              boxSizing: "border-box",
              fontFamily: FONT,
              color: "#0b0d1f",
            }}
          >
            <span style={{ width: 64, height: 64, borderRadius: 14, border: "3px solid #d5d9e6", flex: "none" }} />
            <Thumb r={r} size={175} />
            <div>
              <div style={{ fontSize: 60, fontWeight: 500, letterSpacing: -1, display: "flex", alignItems: "center", gap: 18 }}>
                {r.name}
                <span style={{ width: 32, height: 32, borderRadius: "50%", background: "#F23F43", display: "inline-block" }} />
              </div>
              <div style={{ fontSize: 46, color: "#6b7090", marginTop: 6 }}>{r.why}</div>
            </div>
          </div>
          {/* The button belongs to the row until the click, then it stays alone and moves to the centre. */}
          <div
            style={{
              position: "absolute",
              left: btnCx,
              top: 540,
              width: BTN_W,
              height: BTN_H,
              transform: `translate(-50%, -50%) scale(${btnScale})`,
              borderRadius: 30,
              display: "grid",
              placeItems: "center",
              background: "#0b0b0f",
              color: "#fff",
              fontFamily: FONT,
              fontSize: 58,
              fontWeight: 500,
              whiteSpace: "nowrap",
              opacity: rowIn,
              overflow: "hidden",
              boxShadow: `0 30px 60px -20px rgba(46,110,245,${0.55 * blue})`,
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #4CAAFF 0%, #2E6EF5 100%)", opacity: blue }} />
            <span style={{ position: "relative" }}>Ban everywhere</span>
          </div>
          {f >= 690 && f < 733 && <Hand x={handX} y={handY} press={press} size={100} />}
        </div>
      )}
    </AbsoluteFill>
  );
};
