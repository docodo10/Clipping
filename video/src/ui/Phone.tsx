import React from "react";
import { FONT } from "../lib";
import { BotMessage, StatsCard, cards } from "./Bot";

/** A phone showing Brickops in Discord, used in the 3D tunnel and the swing transition. */
export function Phone({ screen, w = 560, h = 1180 }: { screen: number; w?: number; h?: number }) {
  const body: React.ReactNode[] = [
    <BotMessage key="c" command="/code create" scale={1.12}>
      {cards.code(1.0)}
    </BotMessage>,
    <BotMessage key="e" command="/event create" scale={1.12}>
      {cards.event(1.0)}
    </BotMessage>,
    <BotMessage key="s" command="/stats panel" scale={1.12}>
      <StatsCard scale={1.0} />
    </BotMessage>,
    <BotMessage key="r" command="/report" scale={1.12}>
      {cards.report(1.0)}
    </BotMessage>,
    <BotMessage key="b" command="/ban" scale={1.12}>
      {cards.ban(1.0)}
    </BotMessage>,
    <BotMessage key="x" command="/code create" scale={1.12}>
      {cards.code(1.0, "312")}
    </BotMessage>,
  ];
  const channel = ["game-ops", "game-ops", "live-stats", "reports", "staff-chat", "announcements"][screen % 6];
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 96,
        background: "#0a0a0c",
        padding: 16,
        boxShadow: "inset 0 0 0 3px #2a2b31",
        boxSizing: "border-box",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 82, background: "#fff", overflow: "hidden", fontFamily: FONT }}>
        <div style={{ position: "absolute", top: 22, left: "50%", transform: "translateX(-50%)", width: 150, height: 42, borderRadius: 30, background: "#0a0a0c" }} />
        <div style={{ position: "absolute", top: 28, left: 54, fontSize: 22, fontWeight: 600 }}>9:41</div>
        <div style={{ position: "absolute", top: 96, left: 0, right: 0, height: 70, display: "flex", alignItems: "center", gap: 10, padding: "0 34px", borderBottom: "1px solid rgba(11,13,31,0.08)", fontSize: 26, fontWeight: 600 }}>
          <span style={{ color: "#8a8ea8" }}>#</span>
          {channel}
        </div>
        <div style={{ position: "absolute", top: 196, left: 26, right: 26, display: "grid", gap: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "44px 1fr", gap: 13, fontSize: 18, color: "#0b0d1f" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#e8833a", color: "#fff", display: "grid", placeItems: "center", fontWeight: 600 }}>M</div>
            <div>
              <b>maya</b> <span style={{ color: "#8a8ea8", fontSize: 14 }}>4 min ago</span>
              <div>Update is out. Gems for everyone tonight?</div>
            </div>
          </div>
          {body[screen % body.length]}
        </div>
        <div style={{ position: "absolute", bottom: 40, left: 30, right: 30, height: 64, borderRadius: 18, background: "#eef0f7", display: "flex", alignItems: "center", padding: "0 24px", color: "#8a8ea8", fontSize: 20 }}>
          Message #{channel}
        </div>
      </div>
    </div>
  );
}
