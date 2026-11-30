import React from "react";
import { AbsoluteFill } from "remotion";
import { Phrase, easeIn, linear, smooth, tw, useT } from "../lib";
import { Phone } from "../ui/Phone";

export const TUNNEL_START = 174;

/**
 * Four phones lie on the walls of a tunnel and run toward the horizon; the camera looks down its axis.
 * The far ends of the phones frame an opening of about 760 × 500 px: the kinetic lines stay inside it.
 */
const PERSPECTIVE = 1000;
const BASE_W = 560;
const BASE_H = 934;
const SCALE = 1.82;
const PW = BASE_W * SCALE;
const PH = BASE_H * SCALE;
const FAR = -1150; // depth of the phones' far end
const RX = 820; // left and right walls
const RY = 560; // top and bottom walls
const walls = [
  { k: 0, r: RY, screen: 0, shift: 60 },
  { k: 1, r: RX, screen: 1, shift: 0 },
  { k: 2, r: RY, screen: 2, shift: 90 },
  { k: 3, r: RX, screen: 3, shift: 30 },
];
const TEXT = 64;

export const Tunnel: React.FC = () => {
  const f = useT(TUNNEL_START);

  // The phones come in from outside the frame while the camera rolls, drift slowly, then the camera flies through.
  const flyIn = tw(f, 187, 218, 0, 1);
  const hold = tw(f, 214, 290, 0, 1, linear);
  const exit = tw(f, 284, 300, 0, 1, easeIn);
  const zoom = (3.3 - 2.3 * flyIn) * (1 - 0.06 * hold) * (1 + 3.2 * exit);
  const roll = -70 * (1 - flyIn) - 17 + 9 * hold + 38 * exit;
  const opacity = tw(f, 187, 192, 0, 1) * tw(f, 295, 300, 1, 0);
  const blur = (1 - tw(f, 187, 200, 0, 1)) * 10 + exit * 14;

  const p1Out = tw(f, 216, 223, 0, 1, easeIn);
  const p2Out = tw(f, 256, 263, 0, 1, easeIn);
  const p3In = tw(f, 263, 273, 0, 1);
  const p3Out = tw(f, 285, 293, 0, 1, easeIn);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {opacity > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
          <div style={{ position: "absolute", inset: 0, perspective: PERSPECTIVE, transform: `scale(${zoom}) rotate(${roll}deg)` }}>
            <div style={{ position: "absolute", left: 960, top: 540, transformStyle: "preserve-3d" }}>
              {walls.map((w) => (
                <div
                  key={w.k}
                  style={{
                    position: "absolute",
                    left: -PW / 2,
                    top: -PH / 2,
                    width: PW,
                    height: PH,
                    transform: `rotateZ(${w.k * 90}deg) translateY(${w.r}px) translateZ(${FAR + PH / 2 - w.shift}px) rotateX(90deg)`,
                  }}
                >
                  <div style={{ width: BASE_W, height: BASE_H, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>
                    <Phone screen={w.screen} w={BASE_W} h={BASE_H} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {f < 224 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${tw(f, 174, 222, 1.5, 1, smooth) * (1 - 0.12 * p1Out)})`, opacity: 1 - p1Out, filter: `blur(${p1Out * 10}px)` }}>
          <Phrase
            frame={f}
            size={TEXT}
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
        <div style={{ position: "absolute", inset: 0, transform: `scale(${tw(f, 221, 263, 1.04, 0.98, linear) * (1 - 0.15 * p2Out)})`, opacity: 1 - p2Out, filter: `blur(${p2Out * 10}px)` }}>
          <Phrase
            frame={f}
            size={TEXT}
            gap={0.24}
            words={[
              { text: "Codes.", at: 221, blue: true },
              { text: "Events.", at: 234, blue: true },
              { text: "Bans.", at: 246, blue: true },
            ]}
          />
        </div>
      )}
      {f >= 263 && f < 294 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${(1.5 - 0.5 * p3In) * tw(f, 273, 290, 1, 0.97, linear) * (1 + 0.5 * p3Out)})`,
            opacity: Math.min(p3In * 1.4, 1) * (1 - p3Out),
            filter: `blur(${(1 - p3In) * 14 + p3Out * 12}px)`,
          }}
        >
          <Phrase
            frame={f}
            size={TEXT + 6}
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
    </AbsoluteFill>
  );
};
