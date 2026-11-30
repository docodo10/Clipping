import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, Phrase, easeIn, easeInOut, tw } from "../lib";
import { Phone } from "../ui/Phone";

export const TUNNEL_START = 174;

const R = 600; // distance from the tunnel axis to each wall
const BASE_W = 560; // phone drawn at this size, then scaled up
const BASE_H = 934;
const SCALE = 1.82;
const PW = BASE_W * SCALE;
const PH = BASE_H * SCALE;
const walls = [
  { k: 0, depth: -150, screen: 0 },
  { k: 1, depth: -120, screen: 1 },
  { k: 2, depth: -170, screen: 2 },
  { k: 3, depth: -140, screen: 3 },
];

/** 3D tunnel of phones (the camera rolls and moves forward), with the kinetic lines in the middle. */
export const Tunnel: React.FC = () => {
  const f = useCurrentFrame() + TUNNEL_START;

  const flyIn = tw(f, 188, 216, 0, 1);
  const exit = tw(f, 284, 300, 0, 1, easeIn);
  const camZ = tw(f, 214, 284, 0, 70, (t) => t);
  const roll = -95 * (1 - flyIn) - 18 + tw(f, 214, 284, 0, 9, (t) => t) + 75 * exit;
  const zoom = (1.75 - 0.75 * flyIn) * (1 + 0.9 * exit);
  const tunnelOpacity = tw(f, 188, 193, 0, 1);

  // Lines of text
  const p1Scale = tw(f, 174, 222, 1.06, 0.86, (t) => t);
  const p1Out = tw(f, 218, 223, 0, 1, easeIn);
  const p2Out = tw(f, 256, 263, 0, 1, easeIn);
  const p3In = tw(f, 263, 272, 0, 1);
  const p3Out = tw(f, 286, 293, 0, 1, easeIn);

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, perspective: 1000, perspectiveOrigin: "50% 50%", opacity: tunnelOpacity, transform: `scale(${zoom})` }}>
        <div
          style={{
            position: "absolute",
            left: 960,
            top: 540,
            transformStyle: "preserve-3d",
            transform: `translateZ(${camZ}px) rotateZ(${roll}deg)`,
          }}
        >
          {walls.map((w, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: -PW / 2,
                top: -PH / 2,
                width: PW,
                height: PH,
                transformStyle: "preserve-3d",
                transform: `rotateZ(${w.k * 90}deg) translateY(${R}px) translateZ(${w.depth}px) rotateX(90deg)`,
              }}
            >
              <div style={{ width: BASE_W, height: BASE_H, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>
                <Phone screen={w.screen} w={BASE_W} h={BASE_H} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {f < 224 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${p1Scale * (1 - 0.12 * p1Out)})`, opacity: 1 - p1Out, filter: `blur(${p1Out * 10}px)` }}>
          <Phrase
            frame={f}
            size={86}
            words={[
              { text: "Just", at: 172 },
              { text: "type", at: 177, blue: true },
              { text: "and", at: 192 },
              { text: "go", at: 198, blue: true },
            ]}
          />
        </div>
      )}
      {f >= 221 && f < 264 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - 0.15 * p2Out})`, opacity: 1 - p2Out, filter: `blur(${p2Out * 10}px)` }}>
          <Phrase
            frame={f}
            size={86}
            gap={0.24}
            words={[
              { text: "Codes.", at: 221, blue: true },
              { text: "Events.", at: 234, blue: true },
              { text: "Bans.", at: 246, blue: true },
            ]}
          />
        </div>
      )}
      {f >= 263 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${(1.55 - 0.55 * p3In) * (1 - 0.1 * p3Out)})`,
            opacity: Math.min(p3In * 1.4, 1) * (1 - p3Out),
            filter: `blur(${(1 - p3In) * 14 + p3Out * 12}px)`,
          }}
        >
          <Phrase
            frame={f}
            size={80}
            enterFrames={2}
            gap={0.24}
            words={[
              { text: "All", at: 262 },
              { text: "In", at: 262 },
              { text: "One", at: 262 },
              { text: "Bot", at: 262, blue: true },
            ]}
          />
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, background: C.bg, opacity: tw(f, 296, 300, 0, 1, easeInOut), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
