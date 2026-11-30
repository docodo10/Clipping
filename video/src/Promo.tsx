import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { BASE_FPS, C } from "./lib";
import { BAN_START, BanButton } from "./scenes/BanButton";
import { CARDS_START, Cards } from "./scenes/Cards";
import { SERVER_START, EveryServer } from "./scenes/EveryServer";
import { FINALE_START, Finale } from "./scenes/Finale";
import { Intro } from "./scenes/Intro";
import { PROGRESS_START, Progress } from "./scenes/Progress";
import { TUNNEL_START, Tunnel } from "./scenes/Tunnel";

/** Length in reference frames (30 per second): 33 s, like the reference. */
export const PROMO_REF_FRAMES = 990;

/** A scene placed on the timeline in reference frames, whatever the render frame rate. */
const Scene: React.FC<{ from: number; to: number; name: string; children: React.ReactNode }> = ({ from, to, name, children }) => {
  const { fps } = useVideoConfig();
  const k = fps / BASE_FPS;
  return (
    <Sequence from={Math.round(from * k)} durationInFrames={Math.round((to - from) * k)} name={name}>
      {children}
    </Sequence>
  );
};

/**
 * Timeline, beat for beat with the reference. Scenes have no background of their own and overlap by a few frames:
 * each one finishes its exit while the next one enters, so there is no hard cut.
 */
export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Scene from={0} to={176} name="Intro · Run Roblox live ops from Discord">
      <Intro />
    </Scene>
    <Scene from={TUNNEL_START} to={300} name="Tunnel · Just type and go">
      <Tunnel />
    </Scene>
    <Scene from={PROGRESS_START} to={432} name="Progress · 100/100, Live">
      <Progress />
    </Scene>
    <Scene from={CARDS_START} to={547} name="Cards · library">
      <Cards />
    </Scene>
    <Scene from={SERVER_START} to={607} name="Every Server">
      <EveryServer />
    </Scene>
    <Scene from={BAN_START} to={739} name="Ban everywhere">
      <BanButton />
    </Scene>
    <Scene from={FINALE_START} to={PROMO_REF_FRAMES} name="Star, tagline, logo">
      <Finale />
    </Scene>
  </AbsoluteFill>
);
