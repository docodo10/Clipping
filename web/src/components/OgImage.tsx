import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Dict } from "@/content/types";
import { SITE_NAME } from "@/lib/site";
import { DISCORD_BLURPLE, DISCORD_PATH, DISCORD_VIEWBOX, ROBLOX_PATH } from "./brand-marks";

export const ogSize = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "src/assets", file));

const TITLE = 84;

function Line({ text }: { text: string }) {
  const parts = text.split(/(\{roblox\}|\{discord\})/).filter(Boolean);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      {parts.map((p, i) => {
        if (p === "{roblox}")
          return (
            <svg key={i} width={66} height={66} viewBox="0 0 24 24" style={{ marginTop: 6 }}>
              <path fill="#f7f8f8" fillRule="evenodd" d={ROBLOX_PATH} />
            </svg>
          );
        if (p === "{discord}")
          return (
            <svg key={i} width={80} height={61} viewBox={DISCORD_VIEWBOX} style={{ marginTop: 8 }}>
              <path fill={DISCORD_BLURPLE} d={DISCORD_PATH} />
            </svg>
          );
        return <span key={i}>{p.trim()}</span>;
      })}
    </div>
  );
}

export async function renderOg(t: Dict) {
  const [title, text, mono] = await Promise.all([font("archivo-600-semiexpanded.ttf"), font("archivo-600.ttf"), font("geist-mono-400.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#08090a",
          color: "#f7f8f8",
          padding: "76px 84px 80px",
          fontFamily: "Archivo",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32 }}>
          <svg width="38" height="38" viewBox="0 0 18 18">
            <rect x="0.75" y="0.75" width="16.5" height="16.5" rx="3.5" fill="#f7f8f8" />
            <path d="M11.4 4.2 6.6 13.8" stroke="#08090a" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: "Archivo Title", fontSize: TITLE, lineHeight: 1.08, letterSpacing: -1.8 }}>
          <Line text={t.hero.titleLines[0]} />
          <Line text={t.hero.titleLines[1]} />
        </div>
        <div style={{ display: "flex" }}>
          <span
            style={{
              fontFamily: "Geist Mono",
              fontSize: 28,
              color: "#d0d6e0",
              padding: "12px 20px",
              border: "1px solid #37393e",
              borderRadius: 4,
              background: "#141516",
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
        { name: "Archivo Title", data: title, weight: 600, style: "normal" },
        { name: "Archivo", data: text, weight: 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
