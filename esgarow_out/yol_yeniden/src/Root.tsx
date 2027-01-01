import React from 'react'; import { Composition } from 'remotion'; import { Film } from './Film'; import { END } from './time';
export const Root: React.FC = () => <Composition id="Yol" component={Film} width={1080} height={1920} fps={60} durationInFrames={Math.round(END * 60)} />;
