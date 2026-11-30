import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { C, FONT, Phrase, Star, easeIn, easeInOut, linear, springAt, textWidth, tw, useT, type WordSpec } from "../lib";

export const FINALE_START = 730;
export const SITE = "docodo10.github.io/Clipping/brickops";

const TAG: WordSpec[] = [
  { text: "Create.", at: 786, blue: true },
  { text: "Schedule.", at: 798, blue: true },
  { text: "Moderate", at: 816 },
];
const TAG_SIZE = 92;

/** Right edge of the tagline (it stays centred while words arrive), for the star that rides at its end. */
function tagRight(f: number) {
  const gap = TAG_SIZE * 0.28;
  const total = TAG.reduce((s, w, i) => s + (textWidth(w.text, TAG_SIZE) + (i ? gap : 0)) * tw(f, w.at, w.at + 7, 0, 1), 0);
  return 960 + total / 2;
}

/** Star path: big spin at the centre, out to the bottom right, back from the top left drawing a check, then riding the text. */
function starAt(f: number): { x: number; y: number; size: number; rot: number } {
  const k = (frames: number[], values: number[]) =>
    interpolate(f, frames, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  if (f < 774) {
    const frames = [729, 741, 747, 753, 759, 765, 768, 774];
    return {
      x: k(frames, [960, 960, 965, 975, 1040, 1229, 1389, 2100]),
      y: k(frames, [540, 540, 540, 540, 540, 540, 557, 1150]),
      size: k(frames, [5600, 1050, 560, 420, 320, 250, 210, 160]),
      rot: k(frames, [80, 22, -18, 10, -16, 18, 30, 60]),
    };
  }
  if (f < 798) {
    const frames = [774, 777, 781, 786, 791, 795, 798];
    return {
      x: k(frames, [640, 760, 880, 945, 1060, 1100, 1110]),
      y: k(frames, [-40, 130, 300, 395, 285, 300, 310]),
      size: k(frames, [150, 140, 110, 85, 70, 62, 58]),
      rot: k(frames, [0, 20, 40, 60, 80, 90, 100]),
    };
  }
  const rx = tagRight(f) + 34;
  const settle = tw(f, 798, 804, 0, 1);
  const toCenter = tw(f, 852, 858, 0, 1, easeInOut);
  const x0 = interpolate(settle, [0, 1], [1110, rx]);
  const y = interpolate(settle, [0, 1], [310, 562]) * (1 - toCenter) + 540 * toCenter;
  return { x: x0 * (1 - toCenter) + 960 * toCenter, y, size: interpolate(settle, [0, 1], [58, 44]) * (1 - toCenter) + 60 * toCenter, rot: f * 4 };
}

function Trail({ f }: { f: number }) {
  if (f < 764 || f > 806) return null;
  const n = f > 776 ? 16 : 10;
  const pts = Array.from({ length: n }, (_, i) => f - i * 0.8)
    .filter((t) => (f >= 774 ? t >= 774 : true))
    .map((t) => starAt(t));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "blur(3px)" }}>
      {pts.length > 1 && pts.slice(1).map((p, i) =>
        Math.hypot(p.x - pts[i].x, p.y - pts[i].y) > 300 ? null : (
        <line
          key={i}
          x1={pts[i].x}
          y1={pts[i].y}
          x2={p.x}
          y2={p.y}
          stroke="#8EC5FF"
          strokeOpacity={0.45 * (1 - i / n)}
          strokeWidth={Math.max(10, pts[i].size * 0.45) * (1 - i / (n + 4))}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export const Finale: React.FC = () => {
  const f = useT(FINALE_START);

  const flash = Math.min(tw(f, 730, 735, 0, 0.5, linear), tw(f, 735, 742, 0.5, 0, linear));
  const star = starAt(f);
  // The star fades in while it is still larger than the frame: a soft blue wash that resolves into the shape, not a pop.
  const starOpacity = Math.min(tw(f, 731, 740, 0, 1, linear), tw(f, 858, 863, 1, 0));
  const tagOut = tw(f, 850, 856, 0, 1, easeIn);

  // Logo: mark from the star, then the word slides out of it, then the address types in
  const mark = springAt(f, 857, { damping: 13, stiffness: 150, mass: 0.6 });
  const settle = tw(f, 870, 990, 1, 1.035, linear); // the logo never quite stops: a slow push in
  const MARK_H = 150;
  const WORD_H = 125;
  const WORD_W = (910 / 220) * WORD_H;
  const GAP = 32;
  const total = MARK_H + GAP + WORD_W;
  const split = tw(f, 860, 872, 0, 1, easeInOut);
  const markX = interpolate(split, [0, 1], [960, 960 - total / 2 + MARK_H / 2]);
  const reveal = split;
  const typed = Math.max(0, Math.min(SITE.length, Math.floor((f - 885) * 1.4)));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "#D6E5FF", opacity: flash }} />
      <Trail f={f} />
      {starOpacity > 0 && (
        <div style={{ position: "absolute", left: star.x, top: star.y, transform: "translate(-50%, -50%)", opacity: starOpacity }}>
          <Star size={star.size} rotate={star.rot} halo={f >= 744 && f < 774 ? 0.55 : 0} />
        </div>
      )}
      {f >= 786 && tagOut < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - tagOut, filter: `blur(${tagOut * 10}px)` }}>
          <Phrase frame={f} size={TAG_SIZE} words={TAG} />
        </div>
      )}
      {f >= 857 && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${settle})` }}>
          <Img src={staticFile("mark.png")} style={{ position: "absolute", left: markX, top: 540, height: MARK_H, transform: `translate(-50%, -50%) scale(${mark})` }} />
          {/* The word slides out from behind the mark: it is anchored to the mark and uncovered from the left. */}
          {reveal > 0.02 && (
            <div
              style={{
                position: "absolute",
                left: markX + MARK_H / 2 + GAP,
                top: 540,
                width: WORD_W * reveal,
                height: WORD_H,
                transform: "translateY(-46%)",
                overflow: "hidden",
                opacity: tw(reveal, 0.02, 0.25, 0, 1, linear),
              }}
            >
              <Img src={staticFile("wordmark.png")} style={{ position: "absolute", left: 0, top: 0, width: WORD_W, height: WORD_H, maxWidth: "none" }} />
            </div>
          )}
          {typed > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 922, textAlign: "center", fontFamily: FONT, fontSize: 30, letterSpacing: -0.2, color: C.ink }}>
              {SITE.slice(0, typed)}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
