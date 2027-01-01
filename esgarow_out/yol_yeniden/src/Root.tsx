import React from 'react'; import { Composition } from 'remotion'; import { Film, SHOTS, SLOT } from './Film';
export const Root: React.FC = () => <Composition id="Yol" component={Film} width={1080} height={1920} fps={30} durationInFrames={SHOTS.length * SLOT * 30} />;
