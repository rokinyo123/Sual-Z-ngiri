// "Studio" format (reference: user's Burzaev-style clip): 1.2-3 s shots, one art-directed set each (grey fog, brown-black, white with hairlines,
// photo line, black/white flicks), a hero that rises slowly and overlaps the words, and type that is animated LETTER BY LETTER.
import '@fontsource/noto-serif-display/600.css'; import '@fontsource/noto-serif-display/600-italic.css'; import '@fontsource/noto-serif-display/300-italic.css'; import '@fontsource/noto-serif-display/700.css';
import '@fontsource/albert-sans/400.css'; import '@fontsource/albert-sans/600.css'; import '@fontsource/permanent-marker/400.css';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { A, Dust, Grain, Obj, clamp, ease, mix, out } from './kit';
import { FPS, H, W } from './timeline';

const SE = '"Noto Serif Display"', SA = '"Albert Sans"';
type Mode = 'flip' | 'fade' | 'wave' | 'word';
type Ink = 'gold' | 'lit' | 'silver' | 'ink' | 'white' | 'brown';
const RAMP: Record<Ink, [number, number, number][]> = {
  lit: [[150, 116, 22], [240, 205, 84], [255, 236, 160], [196, 154, 34]], gold: [[74, 57, 8], [176, 137, 18], [226, 189, 58], [120, 92, 12]], silver: [[128, 126, 130], [236, 236, 240], [255, 255, 255], [150, 148, 152]],
  ink: [[20, 20, 22], [44, 44, 48], [84, 84, 90], [20, 20, 22]], white: [[255, 255, 255], [255, 255, 255]], brown: [[58, 40, 30], [58, 40, 30]],
};
const tint = (ink: Ink, u: number) => { const r = RAMP[ink], v = (((u % 1) + 1) % 1) * r.length, i = Math.floor(v), a = r[i], b = r[(i + 1) % r.length], k = v - i; return `rgb(${a.map((x, j) => Math.round(mix(x, b[j], k))).join(',')})`; };
let cx: CanvasRenderingContext2D | null = null;
const wide = (s: string, css: string) => { cx = cx ?? document.createElement('canvas').getContext('2d')!; cx.font = css; return cx.measureText(s).width; };

/** one line of type; every letter (or word) enters on its own. width = the most the line may take */
const Line: React.FC<{ t: number; at: number; text: string; x?: number; y: number; size: number; width?: number; mode: Mode; ink: Ink; font?: string; weight?: number; italic?: boolean; gap?: number; align?: 'center' | 'left' | 'right'; space?: number }> =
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
const Hero: React.FC<{ t: number; at?: number; name: string; h: number; x: number; y: number; r?: number; from?: number; sway?: number; bright?: number }> = ({ t, at = 0, name, h, x, y, r = 0, from = 1100, sway = 3, bright }) => {
  const u = t - at, k = 1 - Math.exp(-3.1 * Math.max(0, u)); if (u < 0) return null;
  return <Obj name={name} h={h} x={x} y={y + (1 - k) * from - u * 13} r={r + (1 - k) * 7 + u * sway * 0.5} s={1 + u * 0.012} bright={bright} />;
};
const Fog: React.FC = () => <AbsoluteFill style={{ background: 'radial-gradient(62% 42% at 50% 44%,#f7f6f8 0%,#dcdade 45%,#8f8b90 82%,#5e5a5f 100%)' }} />;
const Brown: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(115deg,#080402 18%,#1f1003 52%,#4a2703 100%)' }}>
    <svg width={W} height={H} style={{ position: 'absolute', transform: `rotate(${-6 + t * 1.5}deg) scale(1.25)` }}><g fill="none" stroke="#a5650f">{Array.from({ length: 11 }, (_, i) => <path key={i} opacity={0.05 + (i % 3) * 0.03} strokeWidth={16 + (i % 4) * 16} d={`M${380 + i * 74} -80 C ${900 + i * 40} ${280 + i * 20} ${360 + i * 84} ${820 + i * 24} ${800 + i * 58} ${1230 + i * 14} S ${520 + i * 90} 1700 ${760 + i * 70} 2050`} />)}</g></svg>
    <Dust t={t} n={18} o={0.5} />
  </AbsoluteFill>);
const Paper: React.FC<{ t: number; lines?: boolean }> = ({ t, lines = true }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(75% 60% at 48% 45%,#ffffff,#eeecf0 60%,#d6d3d9 100%)' }}>
    {lines ? <svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke="#5a5860" strokeWidth={1.7}>
      {[[1010, 380, 980, .75, 0], [80, 640, 1240, .5, 1], [1320, 1560, 900, .4, 2]].map(([a, b, r, o, i]) => { const L = 2 * Math.PI * r; return <circle key={i} cx={a} cy={b} r={r} opacity={o} strokeDasharray={L} strokeDashoffset={L * (1 - clamp(0.12 + out((t - i * 0.12) / 2.2)))} transform={`rotate(${150 + i * 70 + t * 5} ${a} ${b})`} />; })}
    </g></svg> : null}
  </AbsoluteFill>);

// ── shots ──────────────────────────────────────────────────────
type P = { t: number; d: number };
const S1: React.FC<P> = ({ t }) => { const bar = out((t - 0.25) / 0.75), l = out((t - 0.3) / 0.8); return <AbsoluteFill><Fog />
  <Hero t={t} name={A.watch} h={1850} x={575} y={1230} r={9} sway={-3} from={1250} />
  {[[-1, 90], [1, 830]].map(([d, x]) => <div key={d} style={{ position: 'absolute', left: x, top: 297, width: 160, height: 7, background: '#3a281e', transform: `scaleX(${l})`, transformOrigin: d < 0 ? '100% 50%' : '0 50%' }} />)}
  <Line t={t} at={0.02} text="Təsəvvür et ki" y={300} size={86} width={530} mode="word" gap={0.16} ink="brown" font={SA} />
  <div style={{ position: 'absolute', left: 40, top: 370, width: 1000, height: 260, background: 'linear-gradient(100deg,#1c110c,#3a2418 60%,#1f130d)', clipPath: `inset(0 ${(1 - bar) * 100}% 0 0)`, boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(14% 60% at 88% 30%,rgba(255,170,90,.5),transparent)' }} /></div>
  <Line t={t} at={0.5} text="HƏR SƏHƏR" y={502} size={215} width={900} mode="flip" ink="lit" weight={700} />
</AbsoluteFill>; };
const S2: React.FC<P> = ({ t }) => <AbsoluteFill><Brown t={t} />
  <Line t={t} at={0.05} text="bank hesabına" x={60} align="left" y={330} size={170} width={800} mode="fade" ink="silver" weight={300} italic gap={0.035} />
  <Line t={t} at={0.32} text="86.400 MANAT" x={56} align="left" y={495} size={260} width={968} mode="flip" ink="silver" font={SA} gap={0.055} />
  <Hero t={t} at={0.25} name={A.suitcase} h={1060} x={545} y={1240} r={-4} from={1200} /></AbsoluteFill>;
const S3: React.FC<P> = ({ t }) => <AbsoluteFill><Paper t={t} />
  <Line t={t} at={0.08} text="amma bir" x={64} align="left" y={330} size={150} mode="fade" ink="ink" italic gap={0.04} />
  <Line t={t} at={0.25} text="şərt var" y={540} size={360} width={960} mode="fade" ink="ink" italic gap={0.06} />
  <Obj name={A.key} h={1330} x={545 - t * 8} y={1265 + (1 - out(t / 0.7)) * 260} r={-2 + t * 9} s={0.94 + 0.05 * out(t / 1.4)} o={clamp(t / 0.15)} /></AbsoluteFill>;
const CARDS = [{ x: 540, r: -15, n: '12', a: 'Axşam saat', b: 'on ikidə', at: 0 }, { x: 1470, r: 5, n: '0', a: 'xərcləmədiyin', b: 'hər qəpik silinir', at: 1.62 }, { x: 2400, r: 12, n: 'X', a: 'növbəti günə', b: '1 manat da keçmir', at: 4.16 }];
const S4: React.FC<P> = ({ t, d }) => {
  const cam = mix(0, 930, ease((t - 1.05) / 1.1)) + mix(0, 930, ease((t - 3.6) / 1.1)) + t * 7, fl = clamp((t - d + 0.42) / 0.42), lx = 1090, ly = 700;
  return <AbsoluteFill style={{ background: '#0b0c0e' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(60% 45% at 78% 0%,rgba(150,178,190,.62),rgba(60,74,82,.32) 45%,transparent 78%),linear-gradient(180deg,#14181b,#0c0a09 55%,#0a0807)' }} />
    <div style={{ position: 'absolute', left: 260, top: -100, width: 760, height: 1500, background: 'linear-gradient(180deg,rgba(255,240,215,.20),transparent 85%)', clipPath: 'polygon(42% 0,58% 0,100% 100%,0 100%)' }} />
    <svg width={W} height={H} style={{ position: 'absolute', opacity: 0.16 }}><g stroke="#c9a878" strokeWidth={1.6}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${((i * 190 - cam * 0.25) % 1520 + 1520) % 1520 - 200} 380V1500`} />)}{[470, 660, 850, 1040, 1230].map((y) => <path key={y} d={`M0 ${y}H1080`} />)}</g></svg>
    <div style={{ position: 'absolute', left: -cam * 0.72 + 300, top: 0 }}>
      <div style={{ position: 'absolute', left: -60, top: 296, width: 330, height: 11, borderRadius: 6, background: '#e9e7e2', transform: `scaleX(${out(t / 0.8)})`, transformOrigin: '0 50%', boxShadow: '0 0 18px rgba(255,255,255,.5)' }} />
      <Line t={t} at={0.15} text="Gecə yarısı hər şey silinir" x={330} align="left" y={290} size={235} width={5000} mode="fade" ink="silver" italic gap={0.13} /></div>
    <svg width={W} height={H} style={{ position: 'absolute' }}><path d={`M${-600 - cam} 830 Q ${200 - cam} 890 ${1000 - cam} 872 T ${2100 - cam} 880 T ${3400 - cam} 760`} fill="none" stroke="#a88552" strokeWidth={5} /></svg>
    {CARDS.map((c, i) => { const u = t - c.at - 0.15, rv = ease(u / 0.6), y = [862, 876, 868][i]; return (
      <div key={i} style={{ position: 'absolute', left: c.x - cam - 280, top: y, width: 560, height: 700, transformOrigin: '280px 0px', transform: `rotate(${c.r + 2.4 * Math.sin(t * 1.5 + i * 2)}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(150deg,#fbfaf8,#cfccc8)', boxShadow: '0 45px 70px rgba(0,0,0,.6)' }} />
        <div style={{ position: 'absolute', left: 42, right: 42, top: 42, bottom: 62, background: 'linear-gradient(160deg,#fff,#eceaee)', boxShadow: 'inset 0 0 26px rgba(0,0,0,.10)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: '"Permanent Marker"', fontSize: 270, lineHeight: 1.05, color: '#1d1c1e', clipPath: `inset(-5% ${(1 - rv) * 70}% ${(1 - rv) * 90}% 0)` }}>{c.n}</div>
        <Line t={u} at={0.3} text={c.a} x={280} y={435} size={82} width={440} mode="word" ink="ink" italic /><Line t={u} at={0.5} text={c.b} x={280} y={530} size={82} width={450} mode="word" gap={0.14} ink="ink" italic />
        <div style={{ position: 'absolute', left: 258, top: -62, width: 42, height: 152, borderRadius: 7, background: 'linear-gradient(90deg,#a97a38,#f0cf90 45%,#b98a45)', boxShadow: '0 10px 14px rgba(0,0,0,.35)', transform: 'rotate(-4deg)' }}><div style={{ position: 'absolute', left: -3, right: -3, top: 66, height: 13, background: '#8b8b8d' }} /></div>
      </div>); })}
    <div style={{ position: 'absolute', left: 520 - cam * 1.7 + 700, top: 1080, width: 150, height: 560, borderRadius: 80, background: 'radial-gradient(closest-side,rgba(236,186,110,.55),transparent)', transform: 'rotate(8deg)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(75% 24% at 30% 103%,rgba(236,234,238,.72),transparent),radial-gradient(60% 18% at 100% 100%,rgba(236,234,238,.4),transparent)' }} />
    {fl > 0 ? <AbsoluteFill style={{ background: `radial-gradient(circle at ${mix(lx - 400, 540, fl)}px ${mix(ly, 900, fl)}px,#fff ${fl * fl * 1500}px,rgba(190,225,255,.9) ${fl * fl * 1560 + 20}px,rgba(150,200,255,0) ${fl * fl * 1700 + 260}px)`, opacity: clamp(fl * 4) }} /> : null}
  </AbsoluteFill>; };
const Rings: React.FC<{ t: number; dark: boolean; text: string; at: number }> = ({ t, dark, text, at }) => <AbsoluteFill style={{ background: dark ? '#030304' : '#fdfdfe' }}>
  <svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke={dark ? '#fff' : '#000'} strokeWidth={2} transform={`rotate(${-44 + t * 7} 540 960) scale(${1 + t * 0.03})`}>{Array.from({ length: 34 }, (_, i) => { const r = 350 + i * 17; return <path key={i} opacity={0.20 * (1 - i / 40)} d={`M${540 - r} 2700 V960 A${r} ${r} 0 0 1 ${540 + r} 960 M${540 + r} -900 V960 A${r} ${r} 0 0 1 ${540 - r} 960`} />; })}</g></svg>
  <Line t={t} at={at} text={text} y={960} size={330} width={900} mode="wave" gap={0.02} ink={dark ? 'white' : 'ink'} weight={700} /></AbsoluteFill>;
const S5: React.FC<P> = ({ t }) => t < 0.42 ? <Rings t={t} dark text="SƏN" at={-0.3} /> : t < 0.78 ? <Rings t={t} dark={false} text="NƏ" at={0.12} /> : <Rings t={t} dark text="EDƏRDİN?" at={0.6} />;
const S6: React.FC<P> = ({ t }) => <AbsoluteFill><Brown t={t} />
  {t < 2.35 ? <><Line t={t} at={0.05} text="son qəpiyinə qədər" x={60} align="left" y={300} size={150} width={900} mode="fade" ink="silver" weight={300} italic gap={0.03} />
    <Line t={t} at={0.3} text="ƏN DƏYƏRLİ" x={56} align="left" y={455} size={260} width={968} mode="flip" ink="silver" font={SA} gap={0.05} /></>
    : <><Line t={t} at={2.4} text="şeylərə" x={60} align="left" y={300} size={150} mode="fade" ink="silver" weight={300} italic gap={0.03} />
    <Line t={t} at={2.6} text="XƏRCLƏYƏRDİN" x={56} align="left" y={455} size={260} width={968} mode="flip" ink="lit" font={SA} gap={0.045} /></>}
  <Hero t={t} at={0.2} name={A.bust} h={1780} x={600} y={1535} r={-3} from={1300} sway={1.6} bright={1.08} /></AbsoluteFill>;
const S7: React.FC<P> = ({ t }) => <AbsoluteFill><Paper t={t} />
  <Line t={t} at={0.3} text="Əslində" x={1030} align="right" y={690} size={108} mode="fade" ink="ink" italic /><Line t={t} at={0.55} text="o hesab" x={1030} align="right" y={806} size={108} mode="fade" ink="ink" italic />
  <Line t={t} at={0.75} text="hamımızda" y={990} size={330} width={1000} mode="fade" ink="ink" italic gap={0.07} />
  <Obj name={A.hourglass} h={1240} x={470 - 120 * ease(t / 1.3)} y={960 + (1 - out(t / 0.8)) * 120} r={2 - 13 * ease(t / 1.6) - t} s={0.92 + 0.06 * out(t / 2)} o={clamp(t / 0.2)} />
  <AbsoluteFill style={{ opacity: 0.62 }}><Line t={t} at={0.75} text="hamımızda" y={990} size={330} width={1000} mode="fade" ink="ink" italic gap={0.07} /></AbsoluteFill></AbsoluteFill>;
const S8: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-2.4 * t), l = out((t - 0.2) / 0.9); return <AbsoluteFill><Paper t={t} lines={false} />
  <Obj name={A.lantern} h={1500} x={885 + (1 - k) * 420} y={-10 - (1 - k) * 320 + t * 9} r={14 + t * 1.5 + (1 - k) * 12} /><Obj name={A.gears} h={1080} x={150 - (1 - k) * 420} y={1620 + (1 - k) * 320 - t * 9} r={24 - t * 3} fade={16} />
  {[[-1, 60], [1, 690]].map(([d, x]) => <svg key={d} width={330} height={40} style={{ position: 'absolute', left: x, top: 762, transform: `scaleX(${l})`, transformOrigin: d < 0 ? '100% 50%' : '0 50%' }}><path d="M4 16 C 100 2 190 34 326 19" fill="none" stroke="#a88414" strokeWidth={6} strokeLinecap="round" /></svg>)}
  <Line t={t} at={0.08} text="adı isə" y={775} size={118} width={280} mode="word" ink="gold" />
  <Line t={t} at={0.55} text="Zamandır" y={985} size={300} width={960} mode="wave" ink="gold" italic gap={0.06} /></AbsoluteFill>; };
export const STUDIO: { at: number; c: React.FC<P> }[] = [{ at: 0, c: S1 }, { at: 2.6, c: S2 }, { at: 6.2, c: S3 }, { at: 8.0, c: S4 }, { at: 14.5, c: S5 }, { at: 16.0, c: S6 }, { at: 20.9, c: S7 }, { at: 23.6, c: S8 }];
export const STUDIO_END = 26.2;
export const Studio: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS; const [ok, set] = useState(false); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([`600 80px ${SE}`, `italic 600 80px ${SE}`, `italic 300 80px ${SE}`, `700 80px ${SE}`, `400 80px ${SA}`, `600 80px ${SA}`, '400 80px "Permanent Marker"'].map((x) => document.fonts.load(x, 'AƏəıİşŞ0'))).then(() => { set(true); continueRender(h); }); }, [h]); if (!ok) return null;
  const i = STUDIO.filter((x) => t >= x.at).length - 1, { at, c: Shot } = STUDIO[i], d = (STUDIO[i + 1]?.at ?? STUDIO_END) - at, dark = [1, 3, 4, 5].includes(i), wf = i === 4 ? 1 - (t - at) / 0.12 : 0;
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><Shot key={i} t={t - at} d={d} />
    {wf > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: wf }} /> : null}<Grain f={f} o={0.05} />
    <div style={{ position: 'absolute', bottom: 120, width: W, textAlign: 'center', fontFamily: SA, fontWeight: 600, fontSize: 27, letterSpacing: 2, color: dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.42)' }}>@esgarow</div>
    {getStaticFiles().some((q) => q.name === 'audio/voice.mp3') ? <Audio src={staticFile('audio/voice.mp3')} /> : null}</AbsoluteFill>;
};
