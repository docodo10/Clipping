import { loadFont } from "@remotion/google-fonts/Inter";
import { measureText } from "@remotion/layout-utils";
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const font = loadFont("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
export const FONT = font.fontFamily;
export const fontsReady = font.waitUntilDone;

/** Palette: the reference's off-white stage, with Brickops' logo blues for the accent words. */
export const C = {
  bg: "#F8F7FE",
  ink: "#05060F",
  blueTop: "#3566FF",
  blueBottom: "#35B6FF",
  cyan: "#00C8FF",
  blue: "#3D6CFF",
  violet: "#5A33FB",
  pink: "#F6A8E8",
};
export const BLUE_TEXT: React.CSSProperties = {
  backgroundImage: `linear-gradient(180deg, ${C.blueTop} 10%, ${C.blueBottom} 95%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

export const DEEP_TEXT: React.CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #1238C4 10%, #2A6AF0 95%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // easeOutQuint-like
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/**
 * Time in "reference frames" (30 per second), offset by the scene's start. The timeline is written in these units;
 * at 60 fps the value is fractional, so every animation gets twice as many in-between positions.
 */
export const BASE_FPS = 30;
export function useT(start = 0) {
  const { fps } = useVideoConfig();
  return (useCurrentFrame() * BASE_FPS) / fps + start;
}

/** Spring that starts at reference frame `start`. */
export const springAt = (f: number, start: number, config: { damping: number; stiffness: number; mass?: number }) =>
  spring({ frame: Math.max(0, f - start), fps: BASE_FPS, config });

/** Point of a plane tilted back by `angle` degrees (top edge away), seen from distance d: fake 3D with exact 2D maths. */
export function tilt(x: number, y: number, angle: number, scale: number, cx: number, cy: number, d = 1400): [number, number] {
  const rad = (angle * Math.PI) / 180;
  const s = (d / (d - y * Math.sin(rad))) * scale;
  return [cx + x * s, cy + y * Math.cos(rad) * s];
}

/** SVG path of a polygon with rounded corners. */
export function roundedPoly(pts: [number, number][], r: number) {
  const n = pts.length;
  const toward = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.min(r / (Math.hypot(dx, dy) || 1), 0.5);
    return [a[0] + dx * t, a[1] + dy * t];
  };
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = toward(pts[i], pts[(i + n - 1) % n]);
    const b = toward(pts[i], pts[(i + 1) % n]);
    d += `${i ? "L" : "M"} ${a[0].toFixed(2)} ${a[1].toFixed(2)} Q ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)} ${b[0].toFixed(2)} ${b[1].toFixed(2)} `;
  }
  return `${d}Z`;
}

export const smooth = Easing.bezier(0.4, 0, 0.2, 1);
export const linear = (t: number) => t;

/** interpolate() with clamping and an easing, from frame a to frame b. */
export const tw = (f: number, a: number, b: number, from: number, to: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

export type WordSpec = { text: string; at: number; blue?: boolean; deep?: boolean; dim?: boolean; rise?: boolean };

const widthCache = new Map<string, number>();
export function textWidth(text: string, size: number, weight = 400) {
  const key = `${text}|${size}|${weight}`;
  let w = widthCache.get(key);
  if (w === undefined) {
    w = measureText({ text, fontFamily: FONT, fontSize: size, fontWeight: String(weight), letterSpacing: `${-0.02 * size}px` }).width;
    widthCache.set(key, w);
  }
  return w;
}

/**
 * A line of words that arrive one by one, blurred then sharp, while the line stays centred:
 * each new word pushes the earlier ones aside smoothly (as in the reference).
 */
export function Phrase({
  words,
  frame,
  size,
  gap = 0.28,
  enterFrames = 7,
  weight = 400,
  style,
}: {
  words: WordSpec[];
  frame: number;
  size: number;
  gap?: number;
  enterFrames?: number;
  weight?: number;
  style?: React.CSSProperties;
}) {
  const gapPx = size * gap;
  const progress = words.map((w) => tw(frame, w.at, w.at + enterFrames, 0, 1));
  const widths = words.map((w) => textWidth(w.text, size, weight));
  const total = widths.reduce((s, w, i) => s + (w + (i ? gapPx : 0)) * progress[i], 0);
  let x = -total / 2;
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", height: 0, width: 0, ...style }}>
      {words.map((w, i) => {
        const p = progress[i];
        const left = x + (i ? gapPx * p : 0);
        x += (widths[i] + (i ? gapPx : 0)) * p;
        if (p <= 0) return null;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left,
              top: 0,
              transform: `translateY(-50%) translateY(${w.rise ? (1 - p) * size * 0.45 : 0}px) scale(${0.92 + 0.08 * p})`,
              transformOrigin: "0% 50%",
              whiteSpace: "pre",
              fontFamily: FONT,
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.15,
              letterSpacing: `${-0.02 * size}px`,
              color: w.dim ? "#8A93A8" : C.ink,
              opacity: p,
              filter: `blur(${(1 - p) * size * 0.12}px)`,
              ...(w.blue ? BLUE_TEXT : {}),
              ...(w.deep ? DEEP_TEXT : {}),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
}

/** Pointing-hand cursor (outline), with a press when `press` goes from 0 to 1. */
export function Hand({ x, y, press = 0, opacity = 1, size = 64 }: { x: number; y: number; press?: number; opacity?: number; size?: number }) {
  const s = 1 - 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, press)));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      style={{ position: "absolute", left: x - size * 0.36, top: y - size * 0.06, transform: `scale(${s})`, transformOrigin: "36% 6%", opacity, overflow: "visible" }}
    >
      <path
        d="M11.2 3.2c0-1.1.9-1.9 2-1.9s2 .8 2 1.9v8.1c.3-.9 1.1-1.5 2-1.5 1.1 0 2 .8 2 1.9v.9c.3-.8 1.1-1.4 2-1.4 1.1 0 2 .9 2 2v1.1c.3-.7 1-1.2 1.9-1.2 1.1 0 2 .9 2 2v6.2c0 4.6-3.4 8.4-8.1 8.4h-1.6c-2.6 0-4.4-.9-6-2.8l-5.1-6c-.8-.9-.7-2.2.2-2.9.9-.7 2.2-.6 3 .2l1.7 1.8V3.2Z"
        fill="#ffffff"
        stroke="#1c2f78"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M15.2 13v4.6M19.2 13.6v4M23.2 15.2v3.2" stroke="#1c2f78" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Four-point sparkle star (the reference's transition element), in the logo blues. */
export function Star({ size, rotate = 0, halo = 0, style }: { size: number; rotate?: number; halo?: number; style?: React.CSSProperties }) {
  const d = "M0,-1 C0.12,-0.34 0.34,-0.12 1,0 C0.34,0.12 0.12,0.34 0,1 C-0.12,0.34 -0.34,0.12 -1,0 C-0.34,-0.12 -0.12,-0.34 0,-1 Z";
  return (
    <svg width={size} height={size} viewBox="-1 -1 2 2" style={{ transform: `rotate(${rotate}deg)`, overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="star-g" cx="-0.25" cy="0.35" r="1.35" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7FDBFF" />
          <stop offset="0.45" stopColor="#4C93FF" />
          <stop offset="0.8" stopColor="#3C78F5" />
          <stop offset="1" stopColor="#B7D4FF" />
        </radialGradient>
        <filter id="star-halo" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="0.18" />
        </filter>
      </defs>
      {halo > 0 && <path d={d} fill="#6FB6FF" opacity={halo} filter="url(#star-halo)" transform="scale(1.25)" />}
      <path d={d} fill="url(#star-g)" stroke="#9CCBFF" strokeWidth="0.02" strokeLinejoin="round" />
    </svg>
  );
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
