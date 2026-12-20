import React from "react";
import { Composition } from "remotion";
import { Perqament } from "./Perqament";
import TL from "./timeline.json";
export const RemotionRoot: React.FC = () => (
  <Composition id="Perqament" component={Perqament} width={1920} height={1080} fps={(TL as any).fps}
    durationInFrames={Math.round((TL as any).duration * (TL as any).fps)} />
);
