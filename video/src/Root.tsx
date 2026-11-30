import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { fontsReady } from "./lib";
import { Promo, PROMO_REF_FRAMES } from "./Promo";

/** Renders nothing until Inter is loaded, so text measurements are right from the first frame. */
const FontGate: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading Inter"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsReady().then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready ? <Promo /> : null;
};

/** 60 fps: twice the in-between positions of the 30 fps reference, which is what makes fast moves read as smooth. */
const FPS = 60;

export const Root: React.FC = () => (
  <Composition id="Promo" component={FontGate} durationInFrames={(PROMO_REF_FRAMES * FPS) / 30} fps={FPS} width={1920} height={1080} />
);
