// "Studio" format, first 26 s (approved by the user) + the player. The rest of the film: studioRest.tsx, sets and type: studioKit.tsx, times: timeline.ts
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { A, Grain, Obj, clamp, ease, mix, out } from './kit';
import { Brown, Fog, Hero, Line, P, Paper, Rings, Room, SA, SE } from './studioKit';
import { REST } from './studioRest';
import { FPS, STUDIO_AT, STUDIO_END, H, W } from './timeline';

// ── shots ──────────────────────────────────────────────────────
const S1: React.FC<P> = ({ t }) => { const l = out((t - 0.3) / 0.8); return <AbsoluteFill><Fog />
  <Hero t={t} name={A.watch} h={1850} x={575} y={1230} r={9} sway={-3} from={1250} />
  {[[-1, 90], [1, 830]].map(([d, x]) => <div key={d} style={{ position: 'absolute', left: x, top: 297, width: 160, height: 7, background: '#3a281e', transform: `scaleX(${l})`, transformOrigin: d < 0 ? '100% 50%' : '0 50%' }} />)}
  <Line t={t} at={0.02} text="Təsəvvür et ki" y={300} size={86} width={530} mode="word" gap={0.16} ink="brown" font={SA} />
  <Line t={t} at={0.5} text="HƏR SƏHƏR" y={490} size={250} width={950} mode="flip" ink="deep" weight={700} />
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
    <Room cam={cam} />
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
  <Obj name={A.hourglass} h={1240} x={440 - 135 * ease(t / 1.3)} y={960 + (1 - out(t / 0.8)) * 120} r={2 - 13 * ease(t / 1.6) - t} s={0.92 + 0.06 * out(t / 2)} o={clamp(t / 0.2)} /></AbsoluteFill>;
const S8: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-2.4 * t), l = out((t - 0.2) / 0.9); return <AbsoluteFill><Paper t={t} lines={false} />
  <Obj name={A.lantern} h={1500} x={885 + (1 - k) * 420} y={-10 - (1 - k) * 320 + t * 9} r={14 + t * 1.5 + (1 - k) * 12} /><Obj name={A.gears} h={1080} x={150 - (1 - k) * 420} y={1620 + (1 - k) * 320 - t * 9} r={24 - t * 3} fade={16} />
  {[[-1, 60], [1, 690]].map(([d, x]) => <svg key={d} width={330} height={40} style={{ position: 'absolute', left: x, top: 762, transform: `scaleX(${l})`, transformOrigin: d < 0 ? '100% 50%' : '0 50%' }}><path d="M4 16 C 100 2 190 34 326 19" fill="none" stroke="#a88414" strokeWidth={6} strokeLinecap="round" /></svg>)}
  <Line t={t} at={0.08} text="adı isə" y={775} size={118} width={280} mode="word" ink="gold" />
  <Line t={t} at={0.55} text="Zamandır" y={985} size={300} width={960} mode="wave" ink="gold" italic gap={0.06} /></AbsoluteFill>; };
/** order = STUDIO_AT in timeline.ts */
const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, ...REST];
export const Studio: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS; const [ok, set] = useState(false); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([`600 80px ${SE}`, `italic 600 80px ${SE}`, `italic 300 80px ${SE}`, `700 80px ${SE}`, `400 80px ${SA}`, `600 80px ${SA}`, '400 80px "Permanent Marker"'].map((x) => document.fonts.load(x, 'AƏəıİşŞ0'))).then(() => { set(true); continueRender(h); }); }, [h]); if (!ok) return null;
  const i = STUDIO_AT.filter((x) => t >= x.at).length - 1, { at, dark } = STUDIO_AT[i], Shot = SHOTS[i], d = (STUDIO_AT[i + 1]?.at ?? STUDIO_END) - at, wf = i === 4 ? 1 - (t - at) / 0.12 : 0;
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><Shot key={i} t={t - at} d={d} />
    {wf > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: wf }} /> : null}<Grain f={f} o={0.05} />
    <div style={{ position: 'absolute', bottom: 120, width: W, textAlign: 'center', fontFamily: SA, fontWeight: 600, fontSize: 27, letterSpacing: 2, color: dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.42)' }}>@esgarow</div>
    {getStaticFiles().some((q) => q.name === 'audio/voice.mp3') ? <Audio src={staticFile('audio/voice.mp3')} /> : null}</AbsoluteFill>;
};
