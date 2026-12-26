import React from 'react';
import { AbsoluteFill } from 'remotion';
import sizes from './assets.json';
import { A, Big, Black, C, Drift, Dust, F, GoldBlack, Grid, Intro, Obj, Rise, White, clamp, ease, mix, out, spr } from './kit';
import { CROWN_IN_VERSE, SceneId, W } from './timeline';
type S = React.FC<{ t: number; d: number }>;            // t = seconds inside the scene, d = its length
const INK = C.ink;
const SHEETS = Object.keys(sizes).filter((k) => k.startsWith('sheet_')).length, COINS = Object.keys(sizes).filter((k) => k.startsWith('coin_')).length;

const Hesab: S = ({ t }) => {
  const coin = (i: number, front: boolean) => { const a = Math.sin(i * 57.3) * 9341, q = a - Math.floor(a), sp = front ? 780 + q * 420 : 430 + q * 260, y = ((i * 397 + t * sp) % 2500) - 300;
    return <Obj key={i} name={`coin_${i % COINS}`} w={front ? 130 + q * 120 : 60 + q * 60} x={(i * 211 + q * 160) % 1080} y={y} r={q * 360 + t * (120 + q * 160)} sx={0.35 + 0.65 * Math.abs(Math.cos(t * (2.2 + q * 2) + i))} blur={front && i % 4 === 0 ? 5 : front ? 0 : 2} />; };
  return <><White t={t} />{Array.from({ length: 16 }, (_, i) => coin(i, false))}<Big t={t} text="86,400" y={840} color={INK} max={330} /><Big t={t} at={0.35} text="AZN" y={1185} max={250} color={INK} />{Array.from({ length: 11 }, (_, i) => coin(i + 20, true))}<Intro t={t} text="Hər səhər hesabına" y={590} color={INK} size={86} /></>;
};
const Silinir: S = ({ t }) => <><Black t={t} seed={0} /><Drift t={t} items={['coin_0', 'coin_3', 'coin_5']} /><Intro t={t} text="Saat 12-də hər qəpik" y={455} size={80} /><Big t={t} text="SİLİNİR" y={740} max={290} glow /><Rise t={t} name={A.suitcase} w={960} x={550} y={1225} r={-2} /></>;
const Zamandir: S = ({ t }) => { const k = spr(t - 0.1, 16, 70); return <><White t={t} seed={1} /><Intro t={t} text="O hesabın adı" y={460} color={INK} size={92} /><Big t={t} text="ZAMANDIR" y={680} color={INK} /><Obj name={A.watch} h={1290} x={mix(1500, 575, k)} y={1165 + 8 * Math.sin(t * 1.4)} r={(1 - k) * 60 - 6 + t * 2.4} origin="50% 60%" /></>; };
const Qayitmir: S = ({ t }) => { const turn = ease((t - 1.1) / 1.5) * 180; return <><White t={t} seed={2} /><Intro t={t} text="Boşuna gedən saniyələr" y={450} color={INK} size={84} /><Big t={t} text="QAYITMIR" y={670} color={INK} /><Rise t={t} name={A.hourglass} h={1060} x={545} y={1240} r={-14 + turn} /></>; };
const Yas20: S = ({ t }) => { const x = mix(1500, 0, spr(t - 0.15, 17, 60)) - t * 16; return (
  <><Grid t={t} word="20 YAŞ" /><Dust t={t} o={0.45} />
    <Obj name={A.polaroid} w={1560} x={600 + x} y={1150} r={1.6 * Math.sin(t * 1.9)} origin="50% 0%">
      <div style={{ position: 'absolute', left: '27.5%', top: '35%', width: '46%', height: '47%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transform: 'rotate(1.5deg)', fontFamily: F.small, color: '#221a10', opacity: out((t - 0.9) / 0.7), filter: `blur(${(1 - out((t - 0.9) / 0.7)) * 12}px)` }}>
        <span style={{ fontStyle: 'italic', fontWeight: 600, fontSize: 84, lineHeight: 1.05 }}>“Hələ vaxtım</span><span style={{ fontFamily: F.big, fontWeight: 900, fontSize: 142, lineHeight: 1.45, letterSpacing: '-.03em', transform: 'scaleY(1.25)', color: '#96690a' }}>çoxdur”</span></div>
    </Obj></>); };
const Feed: React.FC<{ t: number }> = ({ t }) => (                       // other people's lives on the screen
  <div style={{ position: 'absolute', left: '20.5%', top: '1.5%', width: '58.5%', height: '96%', transform: 'rotate(-10.6deg)', overflow: 'hidden', borderRadius: 46, opacity: 0.9 * out((t - 0.7) / 0.6) }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: -((t * 210) % 420) }}>{Array.from({ length: 7 }, (_, i) => { const g = [['#c9973a', '#5b2f17'], ['#4f7488', '#1d2b36'], ['#a8574a', '#371713'], ['#7b8f5c', '#24301b']][i % 4]; return (
      <div key={i} style={{ height: 396, margin: '0 20px 24px', borderRadius: 24, background: 'rgba(255,255,255,.08)', padding: 16, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div style={{ width: 42, height: 42, borderRadius: 21, background: g[0] }} /><div style={{ width: 130, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.45)' }} /></div>
        <div style={{ height: 255, marginTop: 14, borderRadius: 16, background: `radial-gradient(circle at 70% 28%,rgba(255,236,190,.85) 0 9%,rgba(0,0,0,0) 10%),linear-gradient(165deg,${g[0]},${g[1]})` }} />
        <div style={{ display: 'flex', gap: 14, marginTop: 14 }}><div style={{ width: 26, height: 26, borderRadius: 13, background: C.red }} /><div style={{ width: 170, height: 12, marginTop: 7, borderRadius: 6, background: 'rgba(255,255,255,.3)' }} /></div>
      </div>); })}</div>
  </div>);
const Izledi: S = ({ t }) => <><Black t={t} seed={1} /><Obj name={A.cards} w={1250} x={1650 - t * 190} y={1240} r={-5 + 2 * Math.sin(t)} blur={3} bright={0.62} /><Intro t={t} dx={45} text="Başqalarının həyatını" y={472} size={80} width={840} /><Big t={t} dx={52} width={830} text="İZLƏDİ" y={745} max={320} glow /><Rise t={t} name={A.phone} h={1010} x={560} y={1290}><Feed t={t} /></Rise></>;
const Sabah: S = ({ t }) => { const L = ['NAMAZA', 'AİLƏMƏ', '...']; return <><White t={t} seed={3} />{L.map((w, i) => <React.Fragment key={i}><Intro t={t} at={0.15 + i * 1.25} text={i < 2 ? 'Sabah' : ''} y={425 + i * 380} dx={50} color={INK} size={86} /><Big t={t} at={0.25 + i * 1.25} dx={50} text={i < 2 ? w : 'SABAH...'} y={i < 2 ? 595 + i * 380 : 1330} color={INK} max={205} width={790} /></React.Fragment>)}
  <Obj name={A.calendar} w={1000} x={1750 - out(t / 7) * 900 - Math.max(0, t - 4.6) * 520} y={1230 - t * 26} r={-6 + 5 * Math.sin(t * 1.1)} />
  {[0, 1, 2, 3].map((i) => <Obj key={i} name={`sheet_${i % SHEETS}`} w={150 + i * 34} x={1300 - ((t * (270 + i * 60) + i * 430) % 1700)} y={520 + i * 270 + 40 * Math.sin(t * 2 + i)} r={t * 50 + i * 80} blur={i % 2 ? 5 : 1} />)}</>; };
const Teqvim: S = ({ t }) => (
  <AbsoluteFill style={{ background: '#050505' }}>
    <svg width={W} height={1920} style={{ position: 'absolute' }}>{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={540} cy={930} r={((i * 95 + t * 22) % 1235) + 20} fill="none" stroke="#C5A059" strokeWidth={1.2} opacity={0.3 * (1 - ((i * 95 + t * 22) % 1235) / 1235)} />)}</svg>
    <Intro t={t} at={0.2} text="Amma" y={620} color={C.cream} size={90} /><Big t={t} at={0.55} text="‘sabah’" y={810} max={250} drop={false} glow stretch={1.2} />
    <Intro t={t} at={1.3} dx={45} text="heç vaxt təqvimdəki gün" y={1050} color={C.cream} width={820} size={92} italic={false} /><Intro t={t} at={2.2} text="olmur..." y={1180} size={110} />
  </AbsoluteFill>);
const Kecid: S = ({ t, d }) => { const k = t / d; return <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 50%,#2c2110,#050505)` }}><Dust t={t * 2} />{[0.10, 0.05, 0].map((g) => { const q = Math.max(0, k - g * 0.4); return <Obj key={g} name={A.gears} h={1500} x={540} y={960} r={-20 + ease(q) * 720} s={0.55 + ease(q * 1.25) * 0.75 + Math.max(0, q - 0.75) * 9} o={g ? 0.3 : 1} blur={g ? 6 : 0} />; })}</AbsoluteFill>; };
const Telas: S = ({ t }) => { const e = out(t / 0.7); return <><Black t={t} seed={2} /><Obj name={A.chains} h={1500} x={905} y={1090 + (1 - e) * 500} r={3 * Math.sin(t * 1.1)} blur={2.5} bright={0.6} />
  <Obj name={A.pendulum} h={1640} x={480} y={mix(-1000, 790, e)} r={-9 + 15 * Math.sin(t * 5.2)} origin="78% 0%" /><Intro t={t} dx={45} width={840} text="35 yaş • Bəhanə dəyişdi" y={520} size={78} color="#FFE9A6" /><Big t={t} dx={52} width={830} text="TƏLAŞ" y={745} max={350} glow /></>; };
const Guzgu: S = ({ t, d }) => { const sh = t > 1 ? 1 : 0; return <><White t={t} seed={4} grey /><Intro t={t} text="50 yaş • Güzgüdə reallıq" y={375} color={INK} size={80} /><Big t={t} dx={45} text="NƏ TEZ" y={535} color={INK} max={215} width={790} /><Big t={t} at={0.35} dx={45} text="KEÇDİ?" y={825} color={INK} max={235} width={810} /><Rise t={t} name={A.mirror} h={920} x={560 + sh * 3 * Math.sin(t * 47)} y={1370 + sh * 2 * Math.cos(t * 53)} s={1 + 0.13 * ease(t / d)} /></>; };
const Kaski: S = ({ t, d }) => <><AbsoluteFill style={{ background: 'radial-gradient(42% 26% at 50% 58%,#2b1d0b,#030303 80%)' }} /><Dust t={t} n={14} o={0.4} /><Intro t={t} dx={40} width={850} text="70 yaş • Əlində qalan tək söz" y={465} color={C.deep} size={76} /><Big t={t} dx={52} width={830} text="KAŞ Kİ..." y={740} max={290} glow /><Obj name={A.candle} h={1130} x={550} y={1215} o={1 - 0.55 * ease((t - d + 2.2) / 2)} bright={1 - 0.3 * ease(t / d)} /></>;
const Qeflet: S = ({ t }) => <><Black t={t} seed={0} blurWatch={5} /><Drift t={t} items={['coin_1', 'coin_4', 'coin_7']} seed={3} /><Intro t={t} text="İnsan zamanı sonsuz sanır" y={470} size={78} /><Big t={t} text="QƏFLƏT" y={690} max={320} glow /><Rise t={t} name={A.bust} h={1080} x={545} y={1330} /></>;
const Esr: S = ({ t }) => <><GoldBlack t={t} k={ease(t / 1.8)} y={62} /><Dust t={t} /><Intro t={t} text="1400 il əvvəl nazil olan" y={450} size={80} color={C.cream} /><Big t={t} text="ƏSR" y={615} max={230} glow /><Big t={t} at={0.3} text="SURƏSİ" y={905} max={260} glow /><div style={{ position: 'absolute', left: 90, top: 900, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle,rgba(255,226,150,${0.75 * ease((t - 0.6) / 1.4)}),rgba(255,210,110,0) 66%)` }} /><Rise t={t} name={A.book} w={860} x={545} y={1330} bright={1 + 0.14 * ease((t - 0.8) / 1.5)} /></>;
const Aye: S = ({ t }) => { const p = out((t - 0.1) / 0.7), z = out((t - 1.9) / 0.6), line = (at: number): React.CSSProperties => { const q = out((t - at) / 0.7); return { opacity: q, filter: `blur(${(1 - q) * 12}px)` }; }; return (
  <><GoldBlack t={t} y={50} /><Dust t={t} o={0.5} />
    {CROWN_IN_VERSE ? <><Obj name={A.crown} w={560} x={1010} y={300} r={38 + 5 * Math.sin(t * 0.8)} blur={1.5} bright={0.85} /><Obj name={A.crown} w={600} x={60} y={1690} r={-150 + 5 * Math.sin(t * 0.7)} blur={1.5} bright={0.75} /></> : <><Obj name={A.chains} h={1150} x={985} y={330} r={16 + 4 * Math.sin(t * 0.8)} blur={1.5} bright={0.85} /><Obj name={A.chains} h={1150} x={95} y={1660} r={-158 + 4 * Math.sin(t * 0.7)} blur={2} bright={0.7} /></>}
    <div style={{ position: 'absolute', left: 80, top: 560, width: 920, height: 860, transform: `scale(${mix(0.94, 1, p)})`, opacity: p, borderRadius: 26, background: 'linear-gradient(170deg,rgba(18,14,8,.95),rgba(6,5,4,.96))', border: `1.5px solid ${C.gold}`, boxShadow: '0 40px 90px rgba(0,0,0,.6),0 0 70px rgba(229,193,48,.2)' }}><div style={{ position: 'absolute', inset: 16, border: '1px solid rgba(229,193,48,.35)', borderRadius: 16 }} /></div>
    <Intro t={t} at={0.3} text="Əsr Surəsi (1-2)" y={672} size={60} lines width={800} />
    <div style={{ position: 'absolute', left: 130, width: 820, top: 755, textAlign: 'center', fontFamily: F.small, fontWeight: 600, color: C.cream }}>
      <div style={{ fontSize: 88, fontStyle: 'italic', lineHeight: 1.2, ...line(0.6) }}>“And olsun zamana!</div><div style={{ fontSize: 72, lineHeight: 1.2, marginTop: 26, ...line(1.3) }}>Həqiqətən, insan</div></div>
    <Big t={t} at={1.9} text="ZİYAN" y={1145} max={205} drop={false} glow o={z} /><Intro t={t} at={2.3} text="içindədir.”" y={1330} size={80} color={C.cream} italic={false} /></>); };
const Dord: S = ({ t, d }) => { const it = ['İMAN', 'SALEH ƏMƏL', 'HAQQ', 'SƏBR'], step = 2.9; return (
  <><White t={t} seed={5} /><Obj name={A.key} h={620} x={1500 - t * 105} y={1660 + 30 * Math.sin(t)} r={30 + t * 5} blur={1} o={0.92} />
    <Obj name={A.lantern} h={900} x={860} y={mix(-600, 330, out(t / 1))} r={5 * Math.sin(t * 1.5)} origin="50% -20%" />
    {it.map((w, i) => { const at = 0.6 + i * step, y = 580 + i * 290, u = out((t - at) / 0.9); return <React.Fragment key={w}>
      <div style={{ position: 'absolute', left: 90, top: y - 150, opacity: u, filter: `blur(${(1 - u) * 12}px)`, display: 'flex', alignItems: 'center', gap: 18 }}><span style={{ fontFamily: F.small, fontStyle: 'italic', fontWeight: 600, fontSize: 74, color: '#96690a' }}>{i + 1}.</span><svg width={300 * u} height={8} viewBox="0 0 300 8" preserveAspectRatio="none"><path d="M0 4L20 2L300 4L20 6Z" fill="#B98A17" /></svg></div>
      <div style={{ position: 'absolute', left: 90, top: y - 62, opacity: u, filter: `blur(${(1 - u) * 14}px)`, fontFamily: F.big, fontWeight: 900, fontSize: 122, lineHeight: 1.3, letterSpacing: '-.03em', transform: 'scaleY(1.3)', color: INK, whiteSpace: 'nowrap', textShadow: '0 0 22px #f3f3f3' }}>{w}</div></React.Fragment>; })}</>); };
const Final: S = ({ t }) => <><GoldBlack t={t} y={64} /><Dust t={t} /><Obj name={A.hourglass} h={880} x={760 + 10 * Math.sin(t * 0.6)} y={1470 + 16 * Math.sin(t * 0.9)} r={-6 + 4 * Math.sin(t * 0.5)} /><Intro t={t} at={0.3} text="Qalan 86.300 saniyəni" y={440} lines size={70} width={1000} color={C.cream} />
  <Big t={t} at={0.9} text="KİMİN VƏ NƏYİN" y={600} max={150} drop={false} glow /><Big t={t} at={1.5} text="YOLUNDA" y={800} max={190} drop={false} glow /><Big t={t} at={2.1} text="XƏRCLƏYƏCƏKSƏN?" y={985} max={150} width={980} drop={false} glow /></>;

export const VIEW: Record<SceneId, { c: S; dark: boolean }> = {
  hesab: { c: Hesab, dark: false }, silinir: { c: Silinir, dark: true }, zamandir: { c: Zamandir, dark: false }, qayitmir: { c: Qayitmir, dark: false }, yas20: { c: Yas20, dark: true }, izledi: { c: Izledi, dark: true }, sabah: { c: Sabah, dark: false },
  teqvim: { c: Teqvim, dark: true }, kecid: { c: Kecid, dark: true }, telas: { c: Telas, dark: true }, guzgu: { c: Guzgu, dark: false }, kaski: { c: Kaski, dark: true }, qeflet: { c: Qeflet, dark: true }, esr: { c: Esr, dark: true }, aye: { c: Aye, dark: true }, dord: { c: Dord, dark: false }, final: { c: Final, dark: true },
};
