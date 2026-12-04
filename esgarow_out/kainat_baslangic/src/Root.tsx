import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { FirstScene, FPS } from "./FirstScene";

// Səhnənin uzunluğu səs faylından avtomatik götürülür (3456.mp4 ≈ 36.86 s).
export const RemotionRoot: React.FC = () => (
  <Composition
    id="FirstScene"
    component={FirstScene}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={Math.round(36.864 * FPS)}
    calculateMetadata={async () => {
      const sec = await getAudioDurationInSeconds(staticFile("3456.mp4"));
      return { durationInFrames: Math.ceil(sec * FPS) };
    }}
  />
);
