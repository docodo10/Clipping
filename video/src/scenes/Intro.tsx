import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BLUE_TEXT, FONT, Hand, Phrase, easeIn, easeInOut, linear, roundedPoly, smooth, springAt, textWidth, tilt, tw, useT } from "../lib";
import Glyph from "../ui/Glyph";

/** Glass "app tile" holding the Brickops mark: the reference's folder icon, rebuilt with our logo. */
export function BrickTile({ size = 340 }: { size?: number }) {
  const s = size / 340;
  return (
    <div style={{ position: "relative", width: 340 * s, height: 330 * s }}>
      <div
        style={{
          position: "absolute",
          left: "8%",
          right: "8%",
          bottom: -26 * s,
          height: 90 * s,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(61,108,255,0.38), rgba(61,108,255,0))",
          filter: `blur(${10 * s}px)`,
        }}
      />
      <div style={{ position: "absolute", inset: 0, borderRadius: 28 * s, background: "linear-gradient(180deg, #2A62F5 0%, #3B82FF 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 44 * s,
          top: 22 * s,
          width: 190 * s,
          height: 150 * s,
          borderRadius: 12 * s,
          background: "#fff",
          transform: "rotate(-2deg)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Img src={staticFile("mark.png")} style={{ width: 82 * s, transform: "translateY(-10px)" }} />
      </div>
      <div style={{ position: "absolute", left: 210 * s, top: 34 * s, width: 70 * s, height: 140 * s, borderRadius: 10 * s, background: "#f2f5ff", transform: "rotate(4deg)" }} />
      <div style={{ position: "absolute", left: 245 * s, top: 40 * s, width: 60 * s, height: 140 * s, borderRadius: 10 * s, background: "#1d2a52", transform: "rotate(6deg)" }} />
      {/* front pocket, frosted, with the folder tab */}
      <svg viewBox="0 0 340 330" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="pocket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C9DFFF" stopOpacity="0.92" />
            <stop offset="0.6" stopColor="#7FB1FF" stopOpacity="0.95" />
            <stop offset="1" stopColor="#4C8DFF" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path d="M0 118 Q0 104 14 104 L104 104 Q118 104 126 116 L140 136 Q146 144 158 144 L326 144 Q340 144 340 158 L340 302 Q340 330 312 330 L28 330 Q0 330 0 302 Z" fill="url(#pocket)" />
        <path d="M0 118 Q0 104 14 104 L104 104 Q118 104 126 116 L140 136 Q146 144 158 144 L326 144 Q340 144 340 158" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" />
      </svg>
      <div style={{ position: "absolute", left: 34 * s, bottom: 44 * s, color: "#fff", fontFamily: FONT }}>
        <div style={{ fontSize: 34 * s, fontWeight: 500, letterSpacing: -0.5 * s }}>Brickops</div>
        <div style={{ fontSize: 15 * s, opacity: 0.85 }}>Discord bot</div>
      </div>
      <div style={{ position: "absolute", right: 34 * s, bottom: 48 * s, color: "#fff" }}>
        <Glyph name="cog" size={26 * s} />
      </div>
    </div>
  );
}

/** Where the drop window sits at reference frame f (centre, tilt, scale): shared by the window and the falling tile. */
function windowPose(f: number) {
  const appear = tw(f, 136, 147, 0, 1);
  const push = tw(f, 142, 176, 0, 1, smooth);
  return { angle: 64 - 30 * push, scale: (0.86 + 0.14 * appear) * (1 + 0.42 * push), cx: 960, cy: 455 + 120 * push, appear };
}

/**
 * Wide drop window tilted back, with stacked glass layers once the tile has fallen in.
 * Drawn as 2D polygons from exact perspective maths: no CSS 3D, so no compositing artefacts.
 */
function DropWindow({ f }: { f: number }) {
  const { angle, scale, cx, cy, appear } = windowPose(f);
  const layers = tw(f, 148, 162, 0, 1);
  const out = tw(f, 166, 175, 0, 1, easeIn);
  const opacity = appear * (1 - out);
  if (opacity <= 0) return null;
  const P = (x: number, y: number) => tilt(x, y, angle, scale, cx, cy);
  const quad = (w: number, h: number, oy = 0): [number, number][] => [P(-w / 2, -h / 2 + oy), P(w / 2, -h / 2 + oy), P(w / 2, h / 2 + oy), P(-w / 2, h / 2 + oy)];
  const W = 1240;
  const H = 470;
  const breathe = 1 + 0.03 * Math.sin((f - 150) / 5);
  const [lx, ly] = P(-W / 2 + 70, H / 2 - 62);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, filter: out > 0 ? `blur(${out * 12}px)` : undefined, overflow: "visible" }}>
      <defs>
        <linearGradient id="dw-stroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B9CCFF" stopOpacity="0.25" />
          <stop offset="1" stopColor="#5C8BFF" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="dw-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="dw-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE8FF" />
        </linearGradient>
        <filter id="dw-shadow" x="-20%" y="-50%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="dw-soft" x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <path d={roundedPoly(quad(W * 0.86, H * 0.5, 150), 30 * scale)} fill="#6F97FF" opacity={0.16} filter="url(#dw-shadow)" />
      <path d={roundedPoly(quad(W, H), 34 * scale)} fill="url(#dw-fill)" stroke="url(#dw-stroke)" strokeWidth={3} />
      {[0, 1, 2].map((k) => {
        const g = (0.82 + 0.18 * layers) * (k === 2 ? breathe : 1 + (breathe - 1) * 0.4 * k);
        return (
          <g key={k} opacity={layers * (0.5 + 0.2 * k)}>
            <path d={roundedPoly(quad((700 - k * 140) * g, (300 - k * 62) * g, -6 + 14 * g), 26 * scale)} fill="#7FA6FF" opacity={0.35} filter="url(#dw-shadow)" />
            <path
              d={roundedPoly(quad((700 - k * 140) * g, (300 - k * 62) * g, -14), 26 * scale)}
              fill="url(#dw-glass)"
              stroke="#FFFFFF"
              strokeWidth={2}
              filter={k < 2 ? "url(#dw-soft)" : undefined}
            />
          </g>
        );
      })}
      <g transform={`translate(${lx} ${ly}) scale(${scale})`} fontFamily={FONT}>
        <text fontSize={15} fontWeight={600} fill="#3b4260">
          Add to your server
        </text>
        <text y={20} fontSize={12} fill="#7a819c">
          Your studio · 11 channels
        </text>
      </g>
    </svg>
  );
}

export const Intro: React.FC = () => {
  const f = useT();

  // A · "Run Roblox", slow push back, then a fast zoom out (0 → 31)
  const aScale = tw(f, 0, 27, 1, 0.9, linear) * tw(f, 26, 32, 1, 0.3, easeIn);
  const aOpacity = tw(f, 28, 32, 1, 0, easeIn);

  // B · "Live ops", arrives huge and blurred, settles, drifts back, fades (32 → 66)
  const bIn = tw(f, 32, 42, 0, 1);
  const bScale = (1.9 - 0.9 * bIn) * tw(f, 40, 66, 1, 0.84, linear) * tw(f, 60, 67, 1, 0.55, easeIn);
  const bBlur = tw(f, 32, 41, 18, 0, (t) => t) + tw(f, 60, 66, 0, 10, easeIn);
  const bOpacity = Math.min(tw(f, 32, 35, 0, 1), tw(f, 61, 66, 1, 0, easeIn));

  // C · "From Discord" (66 → 96), then D · split around the tile with "Instantly" (96 → 134)
  const size = 108;
  const tileW = 340;
  const wLeft = textWidth("From", size) + size * 0.28 + textWidth("Discord", size);
  const wRight = textWidth("Instantly", size);
  const gapL = 120;
  const gapR = 160;
  const total = wLeft + gapL + tileW + gapR + wRight;
  const leftCenter = -total / 2 + wLeft / 2;
  const tileCenter = -total / 2 + wLeft + gapL + tileW / 2;
  const rightLeft = -total / 2 + wLeft + gapL + tileW + gapR;

  const cIn = tw(f, 66, 74, 0, 1);
  const split = tw(f, 96, 106, 0, 1, easeInOut);
  const slow = tw(f, 96, 134, 1, 1.04, linear);
  const cScale = (1.35 - 0.35 * cIn) * tw(f, 70, 96, 1, 0.92, linear) * (1 + 0.08 * split) * slow;
  const cX = leftCenter * split;
  const wordsOut = tw(f, 128, 134, 0, 1, easeIn);

  // Tile: spring pop, click squeeze, move to centre, fall into the window
  const pop = springAt(f, 102, { damping: 12, stiffness: 150, mass: 0.7 });
  const pose = windowPose(f);
  const [wx, wy] = tilt(0, -14, pose.angle, pose.scale, pose.cx, pose.cy);
  const squeeze = 1 - 0.05 * Math.sin(Math.PI * tw(f, 122, 130, 0, 1, (t) => t));
  const toCenter = tw(f, 131, 143, 0, 1, easeInOut);
  const drop = tw(f, 143, 153, 0, 1, easeInOut);
  const float = 6 * Math.sin(f / 9) * (1 - drop);
  const tileX = (960 + tileCenter) * (1 - toCenter) + 960 * toCenter + (wx - 960) * drop;
  const tileY = 540 + float - 60 * toCenter * (1 - drop) + (wy - 540) * drop;
  const tileScale = pop * squeeze * (1 + 0.3 * toCenter) * (1 - 0.62 * drop) * slow;

  // Cursor
  const handIn = tw(f, 112, 121, 0, 1);
  const hx = 960 + tileCenter + 120 + (1 - handIn) * 420;
  const hy = 540 + 95 + (1 - handIn) * 330;
  const handOpacity = Math.min(tw(f, 112, 115, 0, 1), tw(f, 129, 135, 1, 0));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {f < 33 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${aScale})`, opacity: aOpacity }}>
          <Phrase
            frame={f}
            size={108}
            words={[
              { text: "Run", at: -4, blue: true },
              { text: "Roblox", at: 9 },
            ]}
          />
        </div>
      )}
      {f >= 32 && f < 67 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${bScale})`, opacity: bOpacity, filter: `blur(${bBlur}px)` }}>
          <Phrase frame={f} size={150} enterFrames={1} words={[{ text: "Live ops", at: 31, blue: true }]} />
        </div>
      )}
      {f >= 66 && f < 136 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${cX}px) scale(${cScale})`, opacity: 1 - wordsOut, filter: `blur(${wordsOut * 12}px)` }}>
          <Phrase
            frame={f}
            size={size}
            words={[
              { text: "From", at: 64, blue: true },
              { text: "Discord", at: 78 },
            ]}
          />
        </div>
      )}
      {f >= 97 && f < 136 && (
        <div
          style={{
            position: "absolute",
            left: 960 + rightLeft,
            top: 540,
            transform: `translateY(-50%) translateX(${(1 - split) * -80}px) scale(${slow})`,
            fontFamily: FONT,
            fontSize: size,
            letterSpacing: -0.02 * size,
            whiteSpace: "pre",
            opacity: tw(f, 101, 110, 0, 1) * (1 - wordsOut),
            filter: `blur(${(1 - tw(f, 101, 110, 0, 1)) * 12 + wordsOut * 12}px)`,
            ...BLUE_TEXT,
          }}
        >
          Instantly
        </div>
      )}
      <DropWindow f={f} />
      {f >= 102 && f < 154 && (
        <div
          style={{
            position: "absolute",
            left: tileX,
            top: tileY,
            transform: `translate(-50%, -50%) rotate(${-4 * (1 - pop) - 2 * (1 - drop)}deg) scale(${tileScale})`,
            opacity: 1 - tw(f, 148, 154, 0, 1),
          }}
        >
          <BrickTile />
        </div>
      )}
      {f >= 112 && f < 136 && <Hand x={hx} y={hy} press={tw(f, 122, 129, 0, 1, (t) => t)} opacity={handOpacity} size={70} />}
    </AbsoluteFill>
  );
};
