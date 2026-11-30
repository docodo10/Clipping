import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Dict } from "@/content/types";
import { SITE_NAME } from "@/lib/site";
import { DISCORD_BLURPLE, DISCORD_PATH, DISCORD_VIEWBOX, ROBLOX_PATH } from "./brand-marks";

export const ogSize = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "src/assets", file));

function Line({ text }: { text: string }) {
  const parts = text.split(/(\{roblox\}|\{discord\})/).filter(Boolean);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      {parts.map((p, i) => {
        if (p === "{roblox}")
          return (
            <svg key={i} width={64} height={64} viewBox="0 0 24 24" style={{ marginTop: 6 }}>
              <path fill="#ffffff" fillRule="evenodd" d={ROBLOX_PATH} />
            </svg>
          );
        if (p === "{discord}")
          return (
            <svg key={i} width={78} height={59} viewBox={DISCORD_VIEWBOX} style={{ marginTop: 8 }}>
              <path fill={DISCORD_BLURPLE} d={DISCORD_PATH} />
            </svg>
          );
        return <span key={i}>{p.trim()}</span>;
      })}
    </div>
  );
}

export async function renderOg(t: Dict) {
  const [inter, mono, logo] = await Promise.all([font("inter-700.ttf"), font("geist-mono-400.ttf"), font("logo-lockup.png")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#05060c",
          backgroundImage: "radial-gradient(circle at 0% 0%, rgba(40, 66, 170, 0.75) 0%, rgba(5, 6, 12, 0) 55%), radial-gradient(circle at 100% 100%, rgba(84, 30, 141, 0.45) 0%, rgba(5, 6, 12, 0) 50%)",
          color: "#ffffff",
          padding: "72px 84px 78px",
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- satori n'accepte que <img> */}
          <img src={`data:image/png;base64,${logo.toString("base64")}`} alt={SITE_NAME} width={238} height={66} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 80, lineHeight: 1.08, letterSpacing: -2.4 }}>
          <Line text={t.hero.titleLines[0]} />
          <Line text={t.hero.titleLines[1]} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ display: "flex", alignItems: "center", height: 60, padding: "0 26px", borderRadius: 14, background: "#0668e6", fontSize: 26 }}>{t.cta.primary}</span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              height: 60,
              padding: "0 22px",
              borderRadius: 14,
              border: "1px solid rgba(255, 255, 255, 0.18)",
              background: "#0c0c10",
              fontFamily: "Geist Mono",
              fontSize: 24,
              color: "#e9ebf0",
            }}
          >
            /code create NOEL 500 gems 48h
          </span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Inter", data: inter, weight: 700, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
