import React from 'react';
import { Composition } from 'remotion';
import { Kitab } from './Kitab';
import { AUDIO, FPS, TAIL } from './pagesData';
export const Root: React.FC = () => (
  <Composition id="NizamiKitab" component={Kitab} fps={FPS} width={1920} height={1080}
    durationInFrames={Math.ceil((AUDIO.end - AUDIO.start + TAIL) * FPS)} />
);
