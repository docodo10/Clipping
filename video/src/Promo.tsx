import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C } from "./lib";
import { BAN_START, BanButton } from "./scenes/BanButton";
import { CARDS_START, Cards } from "./scenes/Cards";
import { SERVER_START, EveryServer } from "./scenes/EveryServer";
import { FINALE_START, Finale } from "./scenes/Finale";
import { Intro } from "./scenes/Intro";
import { PROGRESS_START, Progress } from "./scenes/Progress";
import { TUNNEL_START, Tunnel } from "./scenes/Tunnel";

export const PROMO_FRAMES = 990;

/** Timeline, beat for beat with the reference (30 fps, 33 s). Later scenes sit on top of earlier ones where they overlap. */
export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={0} durationInFrames={TUNNEL_START} name="Intro · Run Roblox live ops from Discord">
      <Intro />
    </Sequence>
    <Sequence from={TUNNEL_START} durationInFrames={300 - TUNNEL_START} name="Tunnel · Just type and go">
      <Tunnel />
    </Sequence>
    <Sequence from={PROGRESS_START} durationInFrames={CARDS_START - PROGRESS_START} name="Progress · 100/100, Live">
      <Progress />
    </Sequence>
    <Sequence from={CARDS_START} durationInFrames={SERVER_START + 3 - CARDS_START} name="Cards · library">
      <Cards />
    </Sequence>
    <Sequence from={SERVER_START} durationInFrames={BAN_START + 3 - SERVER_START} name="Every Server">
      <EveryServer />
    </Sequence>
    <Sequence from={BAN_START} durationInFrames={FINALE_START + 8 - BAN_START} name="Ban everywhere">
      <BanButton />
    </Sequence>
    <Sequence from={FINALE_START} durationInFrames={PROMO_FRAMES - FINALE_START} name="Star, tagline, logo">
      <Finale />
    </Sequence>
  </AbsoluteFill>
);
