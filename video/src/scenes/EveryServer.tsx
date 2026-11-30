import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Phrase, easeIn, linear, tw, useT } from "../lib";
import { LibraryCard } from "../ui/Bot";

export const SERVER_START = 541;

/** The same code, live in every server: four tilted cards around the line (the reference's "Multiple Languages"). */
const CARDS = [
  { x: 230, y: 175, rot: -4, title: "Server 07", sub: "XMAS live · 24 players" },
  { x: 1720, y: 160, rot: 30, title: "Server 12", sub: "XMAS live · 31 players" },
  { x: 250, y: 910, rot: 26, title: "Server 03", sub: "XMAS live · 18 players" },
  { x: 1740, y: 930, rot: 12, title: "Server 21", sub: "XMAS live · 27 players" },
];

export const EveryServer: React.FC = () => {
  const f = useT(SERVER_START);
  const drift = tw(f, 548, 600, 0, 1, linear);
  const whip = tw(f, 595, 607, 0, 1, easeIn);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-2100 * whip}px)`, filter: whip > 0.01 ? `blur(${whip * 22}px)` : undefined, opacity: 1 - tw(f, 603, 607, 0, 1) }}>
        {CARDS.map((c, i) => {
          // The four cards burst out of the picked card's place, each a few frames after the other.
          const fly = tw(f, 541 + i * 0.8, 556 + i * 0.8, 0, 1);
          const x = interpolate(fly, [0, 1], [960, c.x]) + (c.x < 960 ? -34 : 34) * drift;
          const y = interpolate(fly, [0, 1], [540, c.y]) + (c.y < 540 ? -16 : 16) * drift;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                transform: `translate(-50%, -50%) rotate(${c.rot + (1 - fly) * (i % 2 ? -70 : 70) + (i % 2 ? 2 : -2) * drift}deg) scale(${(0.35 + 0.65 * fly) * (1 + 0.05 * drift)})`,
                filter: fly < 0.99 ? `blur(${(1 - fly) * 16}px)` : undefined,
                opacity: Math.min(1, fly * 3),
              }}
            >
              <LibraryCard i={0} w={540} glow={0.6} title={c.title} sub={c.sub} />
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * drift})` }}>
          <Phrase
            frame={f}
            size={96}
            words={[
              { text: "Every", at: 556, deep: true },
              { text: "Server", at: 561, blue: true, rise: true },
            ]}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
