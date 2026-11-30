import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { fontsReady } from "./lib";
import { Promo, PROMO_FRAMES } from "./Promo";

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

export const Root: React.FC = () => (
  <Composition id="Promo" component={FontGate} durationInFrames={PROMO_FRAMES} fps={30} width={1920} height={1080} />
);
