import React from 'react';
import { AbsoluteFill, Audio, Composition, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { AgeLine, BankCards, Counter } from './hud';
import { Grain, clamp, useFonts } from './kit';
import { LUKS_END, Luks } from './luks';
import { STUDIO_END, Studio } from './studio';
import { VIEW } from './scenes';
import { END, FPS, H, SCENES, W, endOf } from './timeline';

const WHIP = 4 / FPS;                                   // 4 frames out + 4 frames in
const Zaman: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ok = useFonts(); if (!ok) return null;
  const s = [...SCENES].reverse().find((x) => t >= x.at)!, a = s.at, b = endOf(s.id), { c: Scene, dark } = VIEW[s.id];
  const inn = a > 0 ? clamp(1 - (t - a) / WHIP) : 0, outt = b < END ? clamp((t - b + WHIP) / WHIP) : 0, w = Math.max(inn, outt), x = outt * outt * -900 + inn * inn * 900;
  const voice = getStaticFiles().some((q) => q.name === 'audio/voice.mp3');      // no file -> silent, no error
  return (
    <AbsoluteFill style={{ background: '#050505', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: w ? `translateX(${x}px) scaleX(${1 + w * 0.5})` : undefined, filter: w ? `blur(${w * 22}px) brightness(${1 - w * 0.75})` : undefined }}><Scene t={t - a} d={b - a} /></AbsoluteFill>
      <Grain f={f} /><AgeLine t={t} dark={dark} /><BankCards t={t} /><Counter t={t} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 26, letterSpacing: 3, color: dark ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.45)' }}>@esgarow</div>
      {voice ? <Audio src={staticFile('audio/voice.mp3')} /> : null}
      {getStaticFiles().some((q) => q.name === 'audio/sfx.mp3') ? <Audio src={staticFile('audio/sfx.mp3')} /> : null}
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => <><Composition id="Studio" component={Studio} width={W} height={H} fps={FPS} durationInFrames={Math.round(STUDIO_END * FPS)} /><Composition id="Luks" component={Luks} width={W} height={H} fps={FPS} durationInFrames={Math.round(LUKS_END * FPS)} /><Composition id="Zaman" component={Zaman} width={W} height={H} fps={FPS} durationInFrames={Math.round(END * FPS)} /></>;
