import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BLUE_TEXT, C, FONT, Hand, Phrase, easeIn, easeInOut, textWidth, tw } from "../lib";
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

/** Wide drop window seen in perspective, with stacked glass layers once the tile falls in. */
function DropWindow({ f }: { f: number }) {
  const appear = tw(f, 136, 146, 0, 1);
  const layers = tw(f, 148, 160, 0, 1);
  const push = tw(f, 146, 172, 0, 1, (t) => t);
  const out = tw(f, 168, 174, 0, 1, easeIn);
  const breathe = 1 + 0.02 * Math.sin((f - 150) / 4);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 1240,
        height: 440,
        transform: `translate(-50%, -50%) translateY(${-10 + 60 * push}px) perspective(1400px) rotateX(${54 - 22 * push}deg) scale(${(0.92 + 0.08 * appear) * (1 + 0.32 * push)})`,
        opacity: appear * (1 - out),
        filter: `blur(${out * 10}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 30,
          background: "rgba(255,255,255,0.78)",
          border: "2px solid rgba(110,150,255,0.55)",
          boxShadow: "0 40px 80px -30px rgba(60,100,230,0.35)",
        }}
      />
      <div style={{ position: "absolute", left: 36, bottom: 30, fontFamily: FONT, color: "#7a819c" }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#3b4260" }}>Add to your server</div>
        <div style={{ fontSize: 12 }}>Your studio · 11 channels</div>
      </div>
      {[0, 1, 2].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            width: 640 - k * 130,
            height: 260 - k * 56,
            borderRadius: 26 - k * 4,
            transform: `translate(-50%, -50%) scale(${(0.8 + 0.2 * layers) * (k === 2 ? breathe : 1)})`,
            background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(225,236,255,0.9))",
            boxShadow: "0 18px 40px -16px rgba(60,110,240,0.45), inset 0 0 0 1px rgba(255,255,255,0.9)",
            opacity: layers * (0.55 + 0.15 * k),
            filter: `blur(${(2 - k) * 1.2}px)`,
          }}
        />
      ))}
    </div>
  );
}

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // A · "Run Roblox", slow push back, then a fast zoom out (0 → 31)
  const aScale = tw(f, 0, 27, 1, 0.9, (t) => t) * tw(f, 27, 31, 1, 0.38, easeIn);
  const aOpacity = tw(f, 28, 32, 1, 0, easeIn);

  // B · "Live ops", arrives huge and blurred, settles, drifts back, fades (32 → 66)
  const bIn = tw(f, 32, 42, 0, 1);
  const bScale = (1.9 - 0.9 * bIn) * tw(f, 42, 62, 1, 0.84, (t) => t) * tw(f, 60, 66, 1, 0.8, easeIn);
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
  const split = tw(f, 96, 103, 0, 1);
  const cScale = (1.35 - 0.35 * cIn) * tw(f, 74, 96, 1, 0.92, (t) => t) * (1 + 0.08 * split) * tw(f, 103, 128, 1, 1.03, (t) => t);
  const cX = leftCenter * split;
  const wordsOut = tw(f, 128, 134, 0, 1, easeIn);

  // Tile: spring pop, click squeeze, move to centre, fall into the window
  const pop = spring({ frame: f - 96, fps, config: { damping: 11, stiffness: 140, mass: 0.7 } });
  const squeeze = 1 - 0.05 * Math.sin(Math.PI * tw(f, 122, 130, 0, 1, (t) => t));
  const toCenter = tw(f, 132, 142, 0, 1, easeInOut);
  const drop = tw(f, 142, 151, 0, 1, easeIn);
  const tileX = tileCenter * (1 - toCenter);
  const tileScale = pop * squeeze * (1 + 0.3 * toCenter) * (1 - 0.55 * drop) * tw(f, 103, 128, 1, 1.03, (t) => t);
  const tileY = -40 * toCenter + 70 * drop + 6 * Math.sin(f / 9);

  // Cursor
  const handIn = tw(f, 112, 121, 0, 1);
  const hx = 960 + tileCenter + 120 + (1 - handIn) * 420;
  const hy = 540 + 95 + (1 - handIn) * 330;
  const handOpacity = Math.min(tw(f, 112, 115, 0, 1), tw(f, 129, 135, 1, 0));

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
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
            transform: `translateY(-50%) scale(${tw(f, 103, 128, 1, 1.03, (t) => t)})`,
            fontFamily: FONT,
            fontSize: size,
            letterSpacing: -0.02 * size,
            whiteSpace: "pre",
            opacity: tw(f, 97, 104, 0, 1) * (1 - wordsOut),
            filter: `blur(${(1 - tw(f, 97, 104, 0, 1)) * 12 + wordsOut * 12}px)`,
            ...BLUE_TEXT,
          }}
        >
          Instantly
        </div>
      )}
      <DropWindow f={f} />
      {f >= 96 && f < 152 && (
        <div
          style={{
            position: "absolute",
            left: 960 + tileX,
            top: 540 + tileY,
            transform: `translate(-50%, -50%) rotate(${-4 * (1 - pop) - 2}deg) scale(${tileScale})`,
            opacity: 1 - tw(f, 146, 151, 0, 1),
          }}
        >
          <BrickTile />
        </div>
      )}
      {f >= 112 && f < 136 && <Hand x={hx} y={hy} press={tw(f, 122, 129, 0, 1, (t) => t)} opacity={handOpacity} size={70} />}
    </AbsoluteFill>
  );
};
