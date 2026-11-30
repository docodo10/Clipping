import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Dict } from "@/content/types";
import { SITE_NAME } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

/** Image de partage : ciel aux couleurs du logo, logo, titre, commande. Aucun logo tiers. */
export async function renderOg(t: Dict) {
  const [inter, mono, logo] = await Promise.all([
    readFile(join(process.cwd(), "src", "assets", "inter-700.ttf")),
    readFile(join(process.cwd(), "src", "assets", "geist-mono-400.ttf")),
    readFile(join(process.cwd(), "public", "brand", "lockup.png")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px 72px",
          backgroundColor: "#eaf3ff",
          backgroundImage:
            "radial-gradient(circle at 0% 0%, rgba(0, 200, 255, 0.38) 0%, rgba(0, 200, 255, 0) 55%), radial-gradient(circle at 100% 10%, rgba(61, 108, 255, 0.3) 0%, rgba(61, 108, 255, 0) 50%), radial-gradient(circle at 50% 120%, rgba(90, 51, 251, 0.35) 0%, rgba(90, 51, 251, 0) 60%)",
          color: "#0b0d1f",
          fontFamily: "Inter",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- satori n'accepte que <img> */}
        <img src={`data:image/png;base64,${logo.toString("base64")}`} alt={SITE_NAME} width={267} height={70} />
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.08, letterSpacing: -2.2 }}>
          <span>{t.hero.titleLines[0]}</span>
          <span style={{ color: "#3d6cff" }}>{t.hero.titleLines[1]}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              height: 60,
              padding: "0 26px",
              borderRadius: 14,
              backgroundImage: "linear-gradient(110deg, #00c8ff 0%, #3d6cff 50%, #5a33fb 100%)",
              color: "#ffffff",
              fontSize: 26,
            }}
          >
            {t.cta.primary}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              height: 60,
              padding: "0 22px",
              borderRadius: 14,
              background: "rgba(255, 255, 255, 0.85)",
              border: "1px solid rgba(11, 13, 31, 0.08)",
              fontFamily: "Geist Mono",
              fontSize: 23,
              color: "#0b0d1f",
            }}
          >
            /code create code:XMAS reward:500 gems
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
