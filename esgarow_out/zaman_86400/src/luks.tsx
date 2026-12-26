// "Luks" format (reference: PXEDITZ-style kinetic edit): only black + gold, no HUD, one huge word per 2-3 s,
// every shot is ONE camera move: thrown in zoomed + tilted, settling with a long ease; the hero covers the word and bleeds off the bottom.
import '@fontsource/roboto-serif/600.css';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { A, Grain, Obj, clamp, ease } from './kit';
import { FPS, H, W } from './timeline';
const Y = '#F2DC45', FONT = '"Roboto Serif"';
type Shot = { at: number; intro: string; word: string; hero: string; h: number; x?: number; y: number; r?: number; dir: 1 | -1; bg: 0 | 1 | 2; tone?: number; prop?: string; from?: [number, number] };
export const SHOTS: Shot[] = [
  { at: 0, intro: 'hər səhər oyananda', word: 'TƏSƏVVÜR ET', hero: A.bust, h: 1560, y: 1530, dir: 1, bg: 0, prop: 'coin_0' },
  { at: 2.25, intro: 'bank hesabına', word: '86.400', hero: A.suitcase, h: 1080, x: 560, y: 1330, dir: -1, bg: 1, prop: 'coin_3' },
  { at: 6.2, intro: 'amma bir', word: 'ŞƏRT VAR', hero: A.key, h: 1500, y: 1440, r: 24, dir: 1, bg: 2, prop: 'coin_1' },
  { at: 7.95, intro: 'axşam saat', word: 'ON İKİDƏ', hero: A.watch, h: 1900, x: 500, y: 1190, r: 8, dir: -1, bg: 0, prop: 'coin_4' },
  { at: 9.65, intro: 'xərcləmədiyin hər qəpik', word: 'SİLİNİR', hero: A.hand, h: 1200, x: 600, y: 1420, dir: 1, bg: 1, prop: 'coin_0' },
  { at: 12.1, intro: 'növbəti günə', word: 'KEÇMİR', hero: A.hourglass, h: 1400, y: 1450, r: 8, dir: -1, bg: 2, prop: 'coin_3' },
  { at: 14.5, intro: 'nə', word: 'EDƏRDİN?', hero: A.mirror, h: 1330, y: 1440, dir: 1, bg: 0, prop: 'coin_1' },
  { at: 15.95, intro: 'son qəpiyinə qədər', word: 'ƏN DƏYƏRLİ', hero: A.chains, h: 1500, y: 1500, dir: -1, bg: 1, prop: 'coin_4' },
  { at: 20.85, intro: 'o hesab', word: 'HAMIMIZDA', hero: A.lantern, h: 1500, y: 1420, dir: 1, bg: 2, prop: 'coin_0' },
  { at: 23.5, intro: 'adı', word: 'ZAMANDIR', hero: A.watch, h: 1950, x: 540, y: 1190, r: -6, dir: -1, bg: 1, prop: 'coin_3' },
];
export const LUKS_END = 26.2;
const settle = (t: number, k = 3.4) => 1 - Math.exp(-k * Math.max(0, t));       // fast throw, long tail: never stops dead
const PATHS = ['M-80 520 C 300 330 800 640 1180 380 M640 -60 C 760 400 120 760 90 1080 C 80 1330 560 1240 700 1010', 'M-60 -40 C 260 120 60 420 330 520 C 700 640 1040 560 1010 960 C 990 1230 860 1500 1140 1700', 'M-80 760 C 260 560 700 420 1160 90 M-60 1500 C 380 1660 1010 1420 1000 1010 C 990 640 940 300 1040 -60'];
let cx: CanvasRenderingContext2D | null = null;
/** condensed western look: the slab serif is squeezed until the word is `w` wide and the capitals stay tall */
const squeeze = (s: string, size: number, w: number, max: number) => { cx = cx ?? document.createElement('canvas').getContext('2d')!; cx.font = `600 100px ${FONT}`; return Math.min(max, w / (cx.measureText(s).width * size / 100)); };
const One: React.FC<{ s: Shot; t: number; d: number }> = ({ s, t, d }) => {
  const k = settle(t), u = 1 - k, late = settle(t - 0.1, 3), slow = t / 60, ghost = s.bg === 0;
  const world = `translate(${u * 260 * s.dir}px,${u * -260}px) rotate(${u * -26 * s.dir}deg) scale(${1 + u * 1.15 - slow})`;
  const fs = 440, sx = squeeze(s.word, fs, 850, 0.6), ix = squeeze(s.intro, 92, 610, 0.6), dot = /[İÜÖĞ]/.test(s.word), wordY = 690, wo = clamp((t - 0.03) / 0.22);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(70% 50% at 50% 50%,#0c0b07,#060605)' }}>
      <AbsoluteFill style={{ transform: world, transformOrigin: '50% 45%', filter: u > 0.12 ? `blur(${(u - 0.12) * 9}px)` : undefined }}>
        <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible' }}><path d={PATHS[s.bg]} fill="none" stroke={Y} strokeWidth={30} opacity={0.035} /><path d={PATHS[s.bg]} fill="none" stroke={Y} strokeWidth={12} opacity={0.08} /><path d={PATHS[s.bg]} fill="none" stroke="#D9BE2F" strokeWidth={3.4} strokeDasharray="15 11" strokeDashoffset={-t * 60} opacity={0.95} /></svg>
        {s.hero === A.watch ? null : <Obj name={A.watch} h={ghost ? 1150 : 760} x={(ghost ? 60 : -5) - (1 - late) * 620} y={ghost ? 330 : 165} r={(ghost ? 25 : -62) + (1 - late) * 50 + t * 3} o={ghost ? 0.26 : 1} shadow={false} bright={ghost ? 0.7 : 0.95} />}
        <div style={{ position: 'absolute', left: 0, width: W, top: wordY - (dot ? 352 : 292), display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 92, lineHeight: 1, whiteSpace: 'nowrap', transform: `scaleX(${ix})`, color: Y, opacity: clamp(t / 0.15), textShadow: `0 0 30px rgba(242,220,69,.28)` }}>{s.intro}</div>
        <div style={{ position: 'absolute', left: 0, width: W, top: wordY - fs * 0.5, height: fs, lineHeight: `${fs}px`, display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: 600, fontVariantNumeric: 'lining-nums', fontSize: fs, color: Y, whiteSpace: 'nowrap', opacity: wo, transform: `scaleX(${sx})`, textShadow: '0 0 34px rgba(242,220,69,.30)' }}>{s.word}</div>
        {s.prop ? <>{[[985, ghost ? 250 : 1080, 230, 0], [1060, ghost ? 440 : 1300, 180, 1], [900, ghost ? 120 : 1230, 105, 2]].map(([x, y, w, i]) => <Obj key={i} name={i ? `coin_${(Number(s.prop!.slice(5)) + i * 2) % 9}` : s.prop!} w={w} x={x + (1 - late) * (500 + i * 160) - t * 7} y={y + 14 * Math.sin(t * 1.6 + i)} r={i * 50 + t * 26 + (1 - late) * 160} blur={i === 1 ? 3 : 0} />)}</> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ filter: 'url(#duo)' }}><Obj name={s.hero} h={s.h} x={(s.x ?? 540) + (1 - late) * 420 * s.dir} y={s.y + (1 - settle(t - 0.05, 3.2)) * 1500 - t * 7} r={(s.r ?? 0) + (1 - late) * 16 * s.dir} s={1 + (1 - late) * 0.35} bright={1.02} /></AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,transparent 78%,rgba(6,6,5,.72))' }} />
      <AbsoluteFill style={{ background: '#060605', opacity: ease((t - d + 0.05) / 0.05) * 0.8 }} />
    </AbsoluteFill>);
};
export const Luks: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS; const [ok, set] = useState(false); const [h] = useState(() => delayRender('font'));
  useEffect(() => { document.fonts.load(`600 80px ${FONT}`, 'AƏəıİşŞ0').then(() => { set(true); continueRender(h); }); }, [h]); if (!ok) return null;
  const i = SHOTS.filter((x) => t >= x.at).length - 1, s = SHOTS[i], b = SHOTS[i + 1]?.at ?? LUKS_END;
  return <AbsoluteFill style={{ background: '#060605', overflow: 'hidden' }}>
    <svg width={0} height={0}><filter id="duo" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values=".33 .55 .12 0 0 .33 .55 .12 0 0 .33 .55 .12 0 0 0 0 0 1 0" /><feComponentTransfer><feFuncR type="table" tableValues="0 .33 .72 .97 1" /><feFuncG type="table" tableValues="0 .27 .62 .87 .97" /><feFuncB type="table" tableValues="0 .10 .30 .52 .78" /></feComponentTransfer></filter></svg>
    <AbsoluteFill><One key={i} s={s} t={t - s.at} d={b - s.at} /></AbsoluteFill><Grain f={f} o={0.05} />
    <div style={{ position: 'absolute', bottom: 150, width: W, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 600, fontSize: 26, letterSpacing: 3, color: Y, opacity: 0.75, textShadow: '0 2px 10px #000' }}>@esgarow</div>
    {getStaticFiles().some((q) => q.name === 'audio/voice.mp3') ? <Audio src={staticFile('audio/voice.mp3')} /> : null}
  </AbsoluteFill>;
};
