import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { BLUE_TEXT, FONT, easeIn, easeInOut, linear, smooth, springAt, tw, useT } from "../lib";
import { Phone } from "../ui/Phone";

export const PROGRESS_START = 294;

const BAR_Y = 598;
const BAR_H = 155;

/** Count from 63 to 100, fast then slow, like the reference. */
function countAt(f: number) {
  return Math.round(interpolate(f, [336, 378], [63, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 2.6) }));
}

/** Screen x of the fill's right end: it races in, then eases to a stop (one curve, no change of speed mid-way). */
const fillEndAt = (f: number) => tw(f, 333, 382, 1900, 1530, (t) => 1 - Math.pow(1 - t, 3));

const CONFETTI_COLORS = ["#0D47E0", "#0A84FF", "#00C0F0", "#7CC8FF", "#F5A0F0", "#3D6CFF", "#5A33FB"];

/** Confetti bursting from behind the check circle: fast at first, then slowing and falling, growing as it nears the camera. */
function Confetti({ f }: { f: number }) {
  const t0 = 392;
  if (f < t0) return null;
  const t = f - t0;
  const fade = tw(f, 422, 432, 1, 0, easeIn);
  const pieces = Array.from({ length: 34 }, (_, i) => {
    const r = (k: string) => random(`c-${i}-${k}`);
    const angle = -Math.PI / 2 + (r("a") - 0.5) * Math.PI * 1.95;
    const speed = 30 + r("s") * 42;
    const travel = speed * ((1 - Math.pow(0.9, t)) / 0.1); // geometric slowdown
    const depth = 0.55 + r("z") * 1.6; // nearer pieces are larger, faster on screen and out of focus
    const size = (38 + r("w") * 78) * depth * (1 + t * 0.012);
    const x = 960 + Math.cos(angle) * (150 + travel * depth) * 1.2;
    const y = 590 + Math.sin(angle) * (120 + travel * depth) + 0.16 * t * t * depth;
    const rot = r("r") * 360 + t * (r("v") - 0.5) * 16;
    const flip = Math.cos(t * (0.14 + r("f") * 0.22) + r("p") * 6);
    const blur = depth > 1.5 ? (depth - 1.5) * 16 : 0;
    const shape = `polygon(${(r("p1") * 30).toFixed(0)}% 0%, 100% ${(r("p2") * 30).toFixed(0)}%, ${(70 + r("p3") * 30).toFixed(0)}% 100%, 0% ${(60 + r("p4") * 40).toFixed(0)}%)`;
    return { x, y, size, rot, flip, blur, color: CONFETTI_COLORS[Math.floor(r("c") * CONFETTI_COLORS.length)], shape, i };
  });
  const pop = tw(f, t0, t0 + 4, 0, 1);
  return (
    <>
      {pieces.map((p) => (
        <div
          key={p.i}
          style={{
            position: "absolute",
            left: p.x - p.size / 2,
            top: p.y - p.size * 0.35,
            width: p.size,
            height: p.size * 0.7,
            background: p.color,
            clipPath: p.shape,
            transform: `rotate(${p.rot}deg) scaleY(${p.flip}) scale(${pop})`,
            filter: p.blur ? `blur(${p.blur}px)` : undefined,
            opacity: fade * pop,
          }}
        />
      ))}
    </>
  );
}

/**
 * Ribbon of light that pours out from behind the phone, then thins into the progress bar.
 * Its left end stays hidden behind the phone, then off screen: no hard edge is ever visible.
 */
function Ribbon({ f, x0 }: { f: number; x0: number }) {
  const opacity = Math.min(tw(f, 300, 308, 0, 1), tw(f, 333, 337, 1, 0));
  if (opacity <= 0) return null;
  const hl = interpolate(f, [300, 309, 317, 326, 333], [520, 1040, 980, 330, BAR_H], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
  const hr = interpolate(f, [300, 318, 333], [190, 215, BAR_H], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
  const neck = interpolate(f, [300, 316, 333], [1000, 820, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
  const reach = Math.max(x0 + neck + 120, interpolate(f, [300, 312], [x0 + 700, 2200], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth }));
  const soft = interpolate(f, [300, 314, 332], [30, 16, 1.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = BAR_Y;
  const d = `M ${x0} ${y - hl / 2} C ${x0 + neck * 0.5} ${y - hl / 2}, ${x0 + neck * 0.5} ${y - hr / 2}, ${x0 + neck} ${y - hr / 2} L ${reach} ${y - hr / 2} L ${reach} ${y + hr / 2} L ${x0 + neck} ${y + hr / 2} C ${x0 + neck * 0.5} ${y + hr / 2}, ${x0 + neck * 0.5} ${y + hl / 2}, ${x0} ${y + hl / 2} Z`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, filter: `blur(${soft}px)`, overflow: "visible" }}>
      <defs>
        <linearGradient id="rib" gradientUnits="userSpaceOnUse" x1="0" x2="1920">
          <stop offset="0" stopColor="#8E96FF" />
          <stop offset="0.3" stopColor="#4450F2" />
          <stop offset="0.75" stopColor="#4C66F5" />
          <stop offset="1" stopColor="#7AA7FF" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#rib)" />
    </svg>
  );
}

export const Progress: React.FC = () => {
  const f = useT(PROGRESS_START);

  // A phone swings up out of the tunnel, crosses the frame to the left, and the light pours out from behind it.
  const at = (frames: number[], values: number[]) => interpolate(f, frames, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
  const phoneX = at([296, 305, 315, 324], [1250, 420, 110, -760]);
  const phoneY = at([296, 305, 324], [1560, 690, 600]);
  const phoneRot = at([296, 305, 315, 324], [-52, -24, -9, -2]);
  const phoneScale = at([296, 306, 324], [1.9, 1.55, 1.45]);
  const phoneOpacity = tw(f, 296, 299, 0, 1);
  const phoneBlur = at([296, 302, 312, 318, 324], [10, 3, 1.5, 4, 10]);
  const PHONE_W = 560;

  // Bar (333 → 392), counter, then the zoom out into a pill and the glass circle
  const count = countAt(f);
  const fillEnd = fillEndAt(f);
  const trackEnd = fillEnd + (100 - count) * 12;
  const shrink = tw(f, 384, 392, 0, 1, easeInOut);
  const pillW = 230;
  const pillH = 150;
  const left = interpolate(shrink, [0, 1], [-60, 960 - pillW / 2]);
  const right = interpolate(shrink, [0, 1], [fillEnd, 960 + pillW / 2]);
  const barH = interpolate(shrink, [0, 1], [BAR_H, pillH]);
  const barY = interpolate(shrink, [0, 1], [BAR_Y, 586]);
  const barOpacity = Math.min(tw(f, 331, 336, 0, 1), tw(f, 391, 394, 1, 0));
  const toCircle = springAt(f, 391, { damping: 14, stiffness: 120 });
  const circleD = interpolate(toCircle, [0, 1], [180, 400]);
  const check = tw(f, 395, 405, 0, 1, easeInOut);
  const circleOut = tw(f, 426, 432, 0, 1, easeIn);

  // Counter: large at the bar's end, then small at the centre
  const cx = interpolate(shrink, [0, 1], [trackEnd - 90, 960]);
  const cy = interpolate(shrink, [0, 1], [330, 250]);
  const cSize = interpolate(shrink, [0, 1], [150, 110]);
  const counterOpacity = Math.min(tw(f, 334, 338, 0, 1), tw(f, 391, 394, 1, 0));
  const liveIn = tw(f, 391, 398, 0, 1);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Ribbon f={f} x0={phoneX + PHONE_W * phoneScale * 0.2} />
      {f >= 296 && f < 325 && (
        <div
          style={{
            position: "absolute",
            left: phoneX,
            top: phoneY,
            transform: `translate(-50%, -50%) rotate(${phoneRot}deg) scale(${phoneScale})`,
            opacity: phoneOpacity,
            filter: `blur(${phoneBlur}px)`,
          }}
        >
          <Phone screen={2} w={PHONE_W} h={1180} />
        </div>
      )}

      {barOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: barOpacity }}>
          {/* track */}
          {shrink < 1 && (
            <div
              style={{
                position: "absolute",
                left: left,
                width: Math.max(0, interpolate(shrink, [0, 1], [trackEnd, 960 + pillW / 2]) - left),
                top: barY - barH / 2,
                height: barH,
                borderRadius: barH / 2,
                background: "#F9F9FF",
                boxShadow: "0 30px 60px -20px rgba(70,110,240,0.35)",
              }}
            />
          )}
          {/* fill */}
          <div
            style={{
              position: "absolute",
              left,
              width: Math.max(barH, right - left),
              top: barY - barH / 2,
              height: barH,
              borderRadius: barH / 2,
              background: shrink > 0.5
                ? "linear-gradient(90deg, #5AB0FF, #8ED2FF)"
                : "linear-gradient(90deg, #D0CEFF 0%, #A9A8FF 14%, #6470F7 30%, #5469F6 48%, #5C8FF8 64%, #86C1FB 84%, #A2DCFC 100%)",
              boxShadow: "inset 0 3px 0 rgba(0,190,255,0.85), inset -3px 0 0 rgba(0,190,255,0.7), 0 40px 60px -30px rgba(0,200,255,0.55)",
            }}
          />
        </div>
      )}

      {counterOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: cx,
            top: cy,
            transform: `translate(${shrink < 0.5 ? "-100%" : "-50%"}, -50%)`,
            fontFamily: FONT,
            fontSize: cSize,
            fontWeight: 400,
            letterSpacing: -0.03 * cSize,
            whiteSpace: "nowrap",
            opacity: counterOpacity,
          }}
        >
          <span style={BLUE_TEXT}>{count}</span>
          <span style={{ color: "#DCDCEF" }}>/100</span>
        </div>
      )}

      {f >= 391 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 960,
              top: 250,
              transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * liveIn) * (1 - 0.5 * circleOut)})`,
              fontFamily: FONT,
              fontSize: 150,
              letterSpacing: -4,
              opacity: liveIn * (1 - circleOut),
              filter: `blur(${(1 - liveIn) * 10}px)`,
              ...BLUE_TEXT,
            }}
          >
            Live
          </div>
          <div
            style={{
              position: "absolute",
              left: 960,
              top: interpolate(circleOut, [0, 1], [603, 600]),
              width: circleD,
              height: circleD,
              transform: `translate(-50%, -50%) scale(${1 - 0.38 * circleOut})`,
              borderRadius: "50%",
              background: "radial-gradient(120% 120% at 20% 25%, rgba(140,170,255,0.75) 0%, rgba(214,228,255,0.6) 40%, rgba(255,255,255,0.95) 75%)",
              boxShadow: "inset 0 0 0 4px rgba(120,160,255,0.45), 0 30px 60px -30px rgba(60,100,240,0.35)",
            }}
          >
            <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <linearGradient id="ring" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#3D6CFF" />
                  <stop offset="0.6" stopColor="#8FC5FF" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="49" fill="none" stroke="url(#ring)" strokeWidth="1.2" />
              <path
                d="M27 49 L44 63 L72 34"
                fill="none"
                stroke="#3D74F5"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - check}
              />
            </svg>
          </div>
        </>
      )}
      <Confetti f={f} />
    </AbsoluteFill>
  );
};
