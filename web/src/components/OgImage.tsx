import { ImageResponse } from "next/og";
import type { Dict } from "@/content/types";
import { SITE_NAME } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

export function renderOg(t: Dict) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#08090a", color: "#f7f8f8", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 600 }}>
          <svg width="40" height="40" viewBox="0 0 18 18">
            <rect x="0.75" y="0.75" width="16.5" height="16.5" rx="3.5" fill="#f7f8f8" />
            <path d="M11.4 4.2 6.6 13.8" stroke="#08090a" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 72, lineHeight: 1.02, letterSpacing: -2, fontWeight: 600 }}>
          <span>{t.hero.titleLines[0]}</span>
          <span>{t.hero.titleLines[1]}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#d0d6e0" }}>
          <span style={{ padding: "8px 16px", border: "1px solid #37393e", borderRadius: 10, background: "#141516", fontFamily: "monospace" }}>/code create NOEL 500 gems 48h</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
