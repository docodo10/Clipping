import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT, Phrase, easeIn, tw } from "../lib";
import { LibraryCard } from "../ui/Bot";

export const SERVER_START = 543;

/** The same code, live in every server: four tilted cards around the line (the reference's "Multiple Languages"). */
const CARDS = [
  { x: 230, y: 175, rot: -4, ry: 8, title: "Server 07", sub: "XMAS live · 24 players" },
  { x: 1720, y: 160, rot: 30, ry: -18, title: "Server 12", sub: "XMAS live · 31 players" },
  { x: 250, y: 910, rot: 26, ry: 14, title: "Server 03", sub: "XMAS live · 18 players" },
  { x: 1740, y: 930, rot: 12, ry: -12, title: "Server 21", sub: "XMAS live · 27 players" },
];

export const EveryServer: React.FC = () => {
  const f = useCurrentFrame() + SERVER_START;
  const fly = tw(f, 543, 554, 0, 1);
  const drift = tw(f, 554, 600, 0, 1, (t) => t);
  const whip = tw(f, 596, 606, 0, 1, easeIn);

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-1900 * whip}px)`, filter: `blur(${whip * 24}px)`, opacity: 1 - tw(f, 602, 606, 0, 1) }}>
        {CARDS.map((c, i) => {
          const x = interpolate(fly, [0, 1], [960 + (i % 2 ? 300 : -300), c.x]) + (c.x < 960 ? -30 : 30) * drift;
          const y = interpolate(fly, [0, 1], [540 + (i < 2 ? -120 : 120), c.y]) + (c.y < 540 ? -14 : 14) * drift;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                transform: `translate(-50%, -50%) perspective(1400px) rotateY(${c.ry * (2 - fly)}deg) rotate(${c.rot + (1 - fly) * 60}deg) scale(${0.6 + 0.4 * fly})`,
                filter: `blur(${(1 - fly) * 18}px)`,
                opacity: Math.min(1, fly * 2),
              }}
            >
              <LibraryCard i={0} w={540} glow={0.6} title={c.title} sub={c.sub} />
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * drift})` }}>
          <Phrase
            frame={f}
            size={96}
            words={[
              { text: "Every", at: 556, deep: true },
              { text: "Server", at: 561, blue: true, rise: true },
            ]}
            style={{ fontFamily: FONT }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
