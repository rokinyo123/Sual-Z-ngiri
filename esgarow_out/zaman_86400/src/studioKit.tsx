// "Studio" format (reference: user's Burzaev-style clip): 1.2-3 s shots, one art-directed set each (grey fog, brown-black, white with hairlines,
// photo line, black/white flicks), a hero that rises slowly and overlaps the words, and type that is animated LETTER BY LETTER.
import '@fontsource/noto-serif-display/600.css'; import '@fontsource/noto-serif-display/600-italic.css'; import '@fontsource/noto-serif-display/300-italic.css'; import '@fontsource/noto-serif-display/700.css';
import '@fontsource/albert-sans/400.css'; import '@fontsource/albert-sans/600.css'; import '@fontsource/permanent-marker/400.css';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Dust, Obj, clamp, ease, mix, out } from './kit';
import { H, W } from './timeline';

export const SE = '"Noto Serif Display"', SA = '"Albert Sans"';
export type Mode = 'flip' | 'fade' | 'wave' | 'word';
export type Ink = 'gold' | 'lit' | 'deep' | 'silver' | 'ink' | 'white' | 'brown';
const RAMP: Record<Ink, [number, number, number][]> = {
  deep: [[62, 45, 6], [122, 91, 12], [156, 119, 22], [92, 68, 8]], lit: [[150, 116, 22], [240, 205, 84], [255, 236, 160], [196, 154, 34]], gold: [[74, 57, 8], [176, 137, 18], [226, 189, 58], [120, 92, 12]], silver: [[128, 126, 130], [236, 236, 240], [255, 255, 255], [150, 148, 152]],
  ink: [[20, 20, 22], [44, 44, 48], [84, 84, 90], [20, 20, 22]], white: [[255, 255, 255], [255, 255, 255]], brown: [[58, 40, 30], [58, 40, 30]],
};
const tint = (ink: Ink, u: number) => { const r = RAMP[ink], v = (((u % 1) + 1) % 1) * r.length, i = Math.floor(v), a = r[i], b = r[(i + 1) % r.length], k = v - i; return `rgb(${a.map((x, j) => Math.round(mix(x, b[j], k))).join(',')})`; };
let cx: CanvasRenderingContext2D | null = null;
const wide = (s: string, css: string) => { cx = cx ?? document.createElement('canvas').getContext('2d')!; cx.font = css; return cx.measureText(s).width; };

/** one line of type; every letter (or word) enters on its own. width = the most the line may take */
export const Line: React.FC<{ t: number; at: number; text: string; x?: number; y: number; size: number; width?: number; mode: Mode; ink: Ink; font?: string; weight?: number; italic?: boolean; gap?: number; align?: 'center' | 'left' | 'right'; space?: number }> =
  ({ t, at, text, x = W / 2, y, size, width = 960, mode, ink, font = SE, weight = 600, italic, gap = 0.045, align = 'center', space = 0 }) => {
    const css = `${italic ? 'italic ' : ''}${weight} 100px ${font}`, fs = Math.min(size, (width / (wide(text, css) + space * 100 * text.length)) * 100);
    const units = mode === 'word' ? text.split(' ') : [...text]; let seen = 0;
    return (
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'},-50%)`, display: 'flex', gap: mode === 'word' ? fs * 0.26 : 0, fontFamily: font, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontSize: fs, lineHeight: 1.25, letterSpacing: `${space}em`, whiteSpace: 'pre', fontVariantNumeric: 'lining-nums', perspective: 900 }}>
        {units.map((c, i) => {
          const u = (t - at - i * gap), pos = seen / text.length; seen += c.length + (mode === 'word' ? 1 : 0); let s: React.CSSProperties = {};
          if (mode === 'flip') { const k = out(u / 0.42); s = { opacity: clamp(u / 0.12), transform: `translateY(${(1 - k) * -0.62}em) rotateX(${(1 - k) * -82}deg)`, transformOrigin: '50% 0%' }; }
          if (mode === 'fade') s = { opacity: ease(u / 0.55) };
          if (mode === 'wave') { const k = out(u / 0.5); s = { opacity: clamp(u / 0.3), transform: `translateY(${(1 - k) * 0.42}em) rotate(${(1 - k) * 14}deg)` }; }
          if (mode === 'word') { const k = out(u / 0.5); s = { opacity: k, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined, transform: `translateY(${(1 - k) * 14}px)` }; }
          return <span key={i} style={{ display: 'inline-block', color: tint(ink, pos * 0.8 + 0.12 - t * 0.1), ...s }}>{c}</span>;
        })}
      </div>);
  };
/** hero: rises from below and keeps creeping up, never stops */
export const Hero: React.FC<{ t: number; at?: number; name: string; h: number; x: number; y: number; r?: number; from?: number; sway?: number; bright?: number }> = ({ t, at = 0, name, h, x, y, r = 0, from = 1100, sway = 3, bright }) => {
  const u = t - at, k = 1 - Math.exp(-3.1 * Math.max(0, u)); if (u < 0) return null;
  return <Obj name={name} h={h} x={x} y={y + (1 - k) * from - u * 13} r={r + (1 - k) * 7 + u * sway * 0.5} s={1 + u * 0.012} bright={bright} />;
};
export const Fog: React.FC = () => <AbsoluteFill style={{ background: 'radial-gradient(62% 42% at 50% 44%,#f7f6f8 0%,#dcdade 45%,#8f8b90 82%,#5e5a5f 100%)' }} />;
export const Brown: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(115deg,#080402 18%,#1f1003 52%,#4a2703 100%)' }}>
    <svg width={W} height={H} style={{ position: 'absolute', transform: `rotate(${-6 + t * 1.5}deg) scale(1.25)` }}><g fill="none" stroke="#a5650f">{Array.from({ length: 11 }, (_, i) => <path key={i} opacity={0.05 + (i % 3) * 0.03} strokeWidth={16 + (i % 4) * 16} d={`M${380 + i * 74} -80 C ${900 + i * 40} ${280 + i * 20} ${360 + i * 84} ${820 + i * 24} ${800 + i * 58} ${1230 + i * 14} S ${520 + i * 90} 1700 ${760 + i * 70} 2050`} />)}</g></svg>
    <Dust t={t} n={18} o={0.5} />
  </AbsoluteFill>);
export const Paper: React.FC<{ t: number; lines?: boolean }> = ({ t, lines = true }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(75% 60% at 48% 45%,#ffffff,#eeecf0 60%,#d6d3d9 100%)' }}>
    {lines ? <svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke="#5a5860" strokeWidth={1.7}>
      {[[1010, 380, 980, .75, 0], [80, 640, 1240, .5, 1], [1320, 1560, 900, .4, 2]].map(([a, b, r, o, i]) => { const L = 2 * Math.PI * r; return <circle key={i} cx={a} cy={b} r={r} opacity={o} strokeDasharray={L} strokeDashoffset={L * (1 - clamp(0.12 + out((t - i * 0.12) / 2.2)))} transform={`rotate(${150 + i * 70 + t * 5} ${a} ${b})`} />; })}
    </g></svg> : null}
  </AbsoluteFill>);

/** dark tiled room with a lamp and a light cone: the 'grid' set */
export const Room: React.FC<{ cam: number }> = ({ cam }) => <>
    <AbsoluteFill style={{ background: 'radial-gradient(60% 45% at 78% 0%,rgba(150,178,190,.62),rgba(60,74,82,.32) 45%,transparent 78%),linear-gradient(180deg,#14181b,#0c0a09 55%,#0a0807)' }} />
    <div style={{ position: 'absolute', left: 260, top: -100, width: 760, height: 1500, background: 'linear-gradient(180deg,rgba(255,240,215,.20),transparent 85%)', clipPath: 'polygon(42% 0,58% 0,100% 100%,0 100%)' }} />
    <svg width={W} height={H} style={{ position: 'absolute', opacity: 0.16 }}><g stroke="#c9a878" strokeWidth={1.6}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${((i * 190 - cam * 0.25) % 1520 + 1520) % 1520 - 200} 380V1500`} />)}{[470, 660, 850, 1040, 1230].map((y) => <path key={y} d={`M0 ${y}H1080`} />)}</g></svg>
  </>;
export const Rings: React.FC<{ t: number; dark: boolean; text: string; at: number }> = ({ t, dark, text, at }) => <AbsoluteFill style={{ background: dark ? '#030304' : '#fdfdfe' }}>
  <svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke={dark ? '#fff' : '#000'} strokeWidth={2} transform={`rotate(${-44 + t * 7} 540 960) scale(${1 + t * 0.03})`}>{Array.from({ length: 34 }, (_, i) => { const r = 350 + i * 17; return <path key={i} opacity={0.20 * (1 - i / 40)} d={`M${540 - r} 2700 V960 A${r} ${r} 0 0 1 ${540 + r} 960 M${540 + r} -900 V960 A${r} ${r} 0 0 1 ${540 - r} 960`} />; })}</g></svg>
  <Line t={t} at={at} text={text} y={960} size={330} width={900} mode="wave" gap={0.02} ink={dark ? 'white' : 'ink'} weight={700} /></AbsoluteFill>;
export type P = { t: number; d: number };
