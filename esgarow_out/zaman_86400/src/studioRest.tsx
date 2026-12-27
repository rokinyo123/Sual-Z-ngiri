// 0:25.6 -> end of the "Studio" film. Every `at` inside a shot = seconds after the shot start (voice time - STUDIO_AT).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { A, Dust, Obj, clamp, ease, mix, out } from './kit';
import { Brown, Fog, Hero, Line, P, Paper, Rings, Room, SA, SE } from './studioKit';
import { H, W } from './timeline';

const rnd = (i: number, k = 1) => { const a = Math.sin(i * 12.9898 * k + k * 78.233) * 43758.5453; return a - Math.floor(a); };
const dots = (n: number) => String(Math.round(n)).padStart(5, '0').replace(/(\d{3})$/, '.$1');
/** gold lamp-lit black */
const Gold: React.FC<{ t: number; k?: number; y?: number }> = ({ t, k = 1, y = 62 }) => <AbsoluteFill style={{ background: '#050403' }}>
  <AbsoluteFill style={{ opacity: k, background: `radial-gradient(90% 50% at 50% ${y}%,#d2a550 0%,#8d6a2a 26%,#38280f 58%,#050403 100%)` }} /><Dust t={t} n={26} o={0.7 * k} /></AbsoluteFill>;
/** near-black with hairline arcs */
const Lux: React.FC<{ t: number }> = ({ t }) => <AbsoluteFill style={{ background: 'radial-gradient(75% 50% at 60% 55%,#1d160b,#070605 70%,#030303)' }}><svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke="#c5a059">{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={1010} cy={330} r={330 + i * 62 + t * 8} strokeWidth={1.6} opacity={0.26 * (1 - i / 17)} />)}</g></svg><Dust t={t} n={16} o={0.45} /></AbsoluteFill>;
/** red phone-style alert: drops in, sharpens, stays */
const Alert: React.FC<{ t: number; at: number; y: number; a: string; b: string; x?: number }> = ({ t, at, y, a, b, x = W / 2 }) => { const u = t - at; if (u < 0) return null; const k = out(u / 0.45), sh = Math.exp(-u * 5) * 9 * Math.sin(u * 42); return (
  <div style={{ position: 'absolute', left: x, top: y - (1 - k) * 190, transform: `translate(-50%,-50%) translateX(${sh}px) scale(${mix(0.86, 1, k)})`, opacity: clamp(u / 0.14), display: 'flex', alignItems: 'center', gap: 26, padding: '30px 44px', borderRadius: 34, whiteSpace: 'nowrap', background: 'linear-gradient(180deg,#d63a30,#a51d17)', boxShadow: '0 30px 60px rgba(0,0,0,.55),0 0 70px rgba(214,52,42,.35)', color: '#fff', fontFamily: SA, fontWeight: 600, fontSize: 60 }}>
    <span>{a}</span><span style={{ width: 3, height: 56, background: 'rgba(255,255,255,.5)' }} /><span style={{ fontWeight: 400 }}>{b}</span></div>); };
const Digits: React.FC<{ v: number; y: number; size: number; color: string; o?: number; glow?: string }> = ({ v, y, size, color, o = 1, glow }) => <div style={{ position: 'absolute', left: 0, width: W, top: y - size * 0.62, display: 'flex', justifyContent: 'center', opacity: o, fontFamily: SE, fontWeight: 700, fontSize: size, lineHeight: 1.25, color, fontVariantNumeric: 'lining-nums', textShadow: glow }}>{[...dots(v)].map((c, i) => <span key={i} style={{ width: c === '.' ? size * 0.27 : size * 0.58, textAlign: 'center' }}>{c}</span>)}</div>;
/** sheets of paper blown from right to left */
const Sheets: React.FC<{ t: number; n: number; y0: number; y1: number; size: number; seed?: number }> = ({ t, n, y0, y1, size, seed = 1 }) => <>{Array.from({ length: n }, (_, i) => { const p = (t * (0.2 + rnd(i, seed) * 0.12) + rnd(i, seed + 3)) % 1; return <Obj key={i} name={`sheet_${i % 3}`} w={size * (0.65 + rnd(i, seed + 5) * 0.6)} x={mix(W + 330, -330, p)} y={mix(y0, y1, rnd(i, seed + 7)) + 90 * Math.sin(t * 1.6 + i * 2)} r={rnd(i) * 360 + t * (40 + rnd(i, 2) * 50)} />; })}</>;

// 25.6 "Hər səhər bizə 86.400 saniyə verilir"
const S9: React.FC<P> = ({ t }) => { const l = out((t - 0.2) / 0.8); return <AbsoluteFill><Fog />
  {Array.from({ length: 17 }, (_, i) => { const near = i % 3 === 0, sp = near ? 0.5 : 0.36, p = ((t + 0.6) * sp + rnd(i, 4)) % 1; return <Obj key={i} name={`coin_${i % 12}`} w={near ? 290 : 165} x={60 + ((i * 397) % 960)} y={mix(760, H + 240, p)} r={rnd(i) * 360 + t * (60 + 80 * rnd(i, 2))} o={ease(p / 0.14) * ease(t / 0.3)} />; })}
  {[[-1, 90], [1, 830]].map(([d, x]) => <div key={d} style={{ position: 'absolute', left: x, top: 297, width: 160, height: 7, background: '#3a281e', transform: `scaleX(${l})`, transformOrigin: d < 0 ? '100% 50%' : '0 50%' }} />)}
  <Line t={t} at={0.1} text="Hər səhər bizə" y={300} size={86} width={550} mode="word" gap={0.16} ink="brown" font={SA} />
  <Line t={t} at={0.75} text="86.400" y={490} size={300} width={900} mode="flip" ink="deep" weight={700} gap={0.08} />
  <Line t={t} at={2.0} text="saniyə verilir" y={705} size={150} width={900} mode="fade" ink="ink" italic gap={0.04} /></AbsoluteFill>; };
// 29.3 "Və hər gecə xərcləmədiyimiz, boşuna ötürdüyümüz saniyələr"
const S10: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-3 * t), hy = 1290 + (1 - k) * 900 - t * 10; return <AbsoluteFill><Brown t={t} />
  {t < 2.5 ? <><Line t={t} at={0.24} text="və hər gecə" x={60} align="left" y={300} size={150} mode="fade" ink="silver" weight={300} italic gap={0.04} /><Line t={t} at={1.3} text="XƏRCLƏMƏDİYİMİZ" x={56} align="left" y={455} size={260} width={968} mode="flip" ink="silver" font={SA} gap={0.045} /></>
    : <><Line t={t} at={2.55} text="boşuna ötürdüyümüz" x={60} align="left" y={300} size={150} width={960} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={3.45} text="SANİYƏLƏR" x={56} align="left" y={470} size={260} width={968} mode="flip" ink="lit" font={SA} gap={0.045} /></>}
  <svg width={W} height={H} style={{ position: 'absolute' }}>{Array.from({ length: 130 }, (_, i) => { const u = (t * (0.45 + rnd(i, 3) * 0.3) + rnd(i)) % 1, x = [250, 350, 415, 530][i % 4]; return <circle key={i} cx={x + (rnd(i, 5) - 0.5) * (26 + u * 150)} cy={hy + 60 + u * u * 700 + u * 60} r={1.6 + rnd(i, 6) * 3} fill={i % 3 ? '#E9C766' : '#FFF0B8'} opacity={(1 - u) * clamp(t - 0.3)} />; })}</svg>
  <Obj name={A.hand} w={960} x={610 + (1 - k) * 500} y={hy + 60} r={(1 - k) * 14 + 1.4 * Math.sin(t)} /></AbsoluteFill>; };
// 33.7 "bir daha geri qayıtmamaq üzrə silinir"
const S11: React.FC<P> = ({ t }) => t < 0.75 ? <Rings t={t} dark text="BİR DAHA" at={-0.15} /> : t < 1.35 ? <Rings t={t} dark={false} text="GERİ" at={0.55} /> : <Rings t={t} dark text="QAYITMIR" at={1.15} />;
// 36.55 İyirmi yaşlı gənc: "Hələ vaxtım çoxdur"
const S12: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-2.6 * t), x = mix(2250, 560, k) - t * 14, cam = (1 - k) * -1300 + t * 14; return <AbsoluteFill style={{ background: '#0b0c0e' }}><Room cam={cam + 2000} />
  <div style={{ position: 'absolute', left: x - 1000, top: 625, width: 2000, height: 2004, transformOrigin: '50% 0%', transform: `scale(.66) rotate(${2.6 * Math.sin(t * 1.9) + (1 - k) * 9}deg)`, filter: 'drop-shadow(0 35px 45px rgba(0,0,0,.5))' }}>
    <Img src={staticFile(`assets/${A.polaroid}.png`)} style={{ width: '100%', height: '100%', WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)' }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 2000, height: 2004, transform: 'rotate(-2.5deg)', transformOrigin: '1007px 1190px' }}><Line t={t} at={2.65} text="Hələ" x={1007} y={980} size={185} mode="fade" ink="ink" italic /><Line t={t} at={2.85} text="vaxtım" x={1007} y={1170} size={210} width={820} mode="fade" ink="ink" italic /><Line t={t} at={3.1} text="çoxdur" x={1007} y={1370} size={210} width={820} mode="fade" ink="deep" italic /></div></div>
  <Line t={t} at={0.28} text="İyirmi yaşlı gənc" x={60} align="left" y={300} size={135} width={900} mode="fade" ink="silver" weight={300} italic gap={0.03} />
  <Line t={t} at={0.5} text="20 YAŞ" x={56} align="left" y={470} size={270} width={968} mode="flip" ink="lit" font={SA} gap={0.06} /></AbsoluteFill>; };
// 40.55 "Bir gününü telefon ekranında başqalarının həyatını izləməklə bitirdi"
const S13: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-2.8 * t); return <AbsoluteFill style={{ background: 'radial-gradient(60% 40% at 55% 66%,#14202c,#06070a 62%,#020202)' }}>
  <div style={{ position: 'absolute', left: -190 - t * 34, top: 640 + (1 - k) * 500, width: 1500, height: 1396, opacity: 0.62, transform: `rotate(${-5 + t * 1.6}deg)`, filter: 'blur(3px) brightness(.62)' }}><Img src={staticFile(`assets/${A.cards}.png`)} style={{ width: '100%', height: '100%', WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)' }} /></div>
  <Hero t={t} at={0.15} name={A.phone} h={1430} x={550} y={1425} r={4} from={1400} sway={-2} bright={1.25} />
  {t < 1.95 ? <><Line t={t} at={0.28} text="bir gününü" x={60} align="left" y={300} size={150} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={0.8} text="EKRANDA" x={56} align="left" y={465} size={260} width={968} mode="flip" ink="silver" font={SA} gap={0.05} /></>
    : <><Line t={t} at={2.0} text="başqalarının həyatını" x={60} align="left" y={275} size={150} width={960} mode="fade" ink="silver" weight={300} italic gap={0.025} /><Line t={t} at={2.95} text="İZLƏDİ" x={56} align="left" y={485} size={300} width={968} mode="flip" ink="lit" font={SA} gap={0.05} /></>}
  <Alert t={t} at={2.75} y={1130} a="−14.400 san" b="Ekran" /></AbsoluteFill>; };
// 45.2 three "tomorrow"s
const SAB = [{ at: 0.2, u: 0.75, c: 'namaza başlayaram' }, { at: 2.0, u: 2.7, c: 'ailəmə vaxt ayıraram' }, { at: 4.7, u: 5.15, c: 'özümü inkişaf etdirərəm' }];
const S14: React.FC<P> = ({ t }) => <AbsoluteFill><Paper t={t} /><Sheets t={t} n={6} y0={250} y1={1700} size={230} seed={2} />
  {SAB.map((s, i) => <React.Fragment key={i}><Line t={t} at={s.at} text="SABAH" x={60} align="left" y={375 + i * 400} size={290} width={960} mode="flip" ink={i === 2 ? 'deep' : 'ink'} weight={700} gap={0.05} /><Line t={t} at={s.u} text={s.c} x={72} align="left" y={545 + i * 400} size={96} width={920} mode="fade" ink="ink" italic gap={0.025} /></React.Fragment>)}
  <Obj name={A.calendar} h={1000} x={mix(1650, -620, clamp(t / 6.9))} y={1610 + 40 * Math.sin(t * 1.3)} r={-10 + t * 5} /></AbsoluteFill>;
// 52.1 a breath: type only
const S15: React.FC<P> = ({ t }) => <AbsoluteFill style={{ background: '#040404' }}><AbsoluteFill style={{ transform: `scale(${1 + t * 0.012})` }}>
  <Line t={t} at={0.25} text="Amma" y={640} size={150} mode="word" ink="silver" weight={300} italic /><Line t={t} at={0.55} text="“sabah”" y={830} size={330} width={940} mode="wave" ink="lit" italic gap={0.05} />
  <Line t={t} at={1.75} text="heç vaxt təqvimdəki" y={1060} size={110} width={900} mode="word" gap={0.2} ink="silver" weight={300} italic /><Line t={t} at={2.75} text="GÜN OLMUR" y={1220} size={230} width={940} mode="flip" ink="lit" weight={700} gap={0.05} /></AbsoluteFill></AbsoluteFill>;
// 56.1 one full turn of the gears = fifteen years
const S16: React.FC<P> = ({ t, d }) => { const k = ease(t / 1.5), z = Math.pow(clamp((t - d + 0.4) / 0.4), 2); return <AbsoluteFill><Lux t={t} />
  <Line t={t} at={0.35} text="bir də gözünü açdı ki," y={300} size={130} width={940} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={1.5} text="35 YAŞ" y={480} size={300} width={960} mode="flip" ink="lit" font={SA} gap={0.06} />
  <Obj name={A.gears} h={1500} x={540} y={mix(960, 1290, k) - z * 330} r={-20 + k * 360 + t * 6 + z * 90} s={mix(3.2, 0.92, k) + z * 7} o={clamp(t / 0.1)} /><AbsoluteFill style={{ background: '#050403', opacity: clamp((z - 0.6) / 0.4) }} /></AbsoluteFill>; };
// 59.25 "İndi bəhanə dəyişmişdi: İşim çoxdur, çatdıra bilmirəm"
const S17: React.FC<P> = ({ t }) => { const e = out(t / 0.6); return <AbsoluteFill style={{ background: '#0b0c0e' }}><Room cam={300 + t * 40} />
  <Obj name={A.chains} h={1560} x={880} y={690 - (1 - e) * 900} r={2 * Math.sin(t * 1.1)} blur={2} bright={0.55} />
  <Obj name={A.pendulum} h={1300} x={400} y={mix(-900, 560, e)} r={-8 + 17 * Math.sin(t * 5)} origin="78% -12%" />
  <Line t={t} at={0.3} text="indi bəhanə dəyişmişdi" x={60} align="left" y={1265} size={100} width={930} mode="fade" ink="silver" weight={300} italic gap={0.025} />
  <Line t={t} at={2.4} text="İŞİM ÇOXDUR" x={56} align="left" y={1440} size={250} width={968} mode="flip" ink="lit" font={SA} gap={0.04} /><Line t={t} at={3.2} text="çatdıra bilmirəm" x={60} align="left" y={1590} size={140} width={960} mode="fade" ink="silver" weight={300} italic gap={0.03} />
  <Alert t={t} at={2.6} y={270} a="−28.800 san" b="Təlaş" /></AbsoluteFill>; };
// 63.85 the mirror at fifty
const S18: React.FC<P> = ({ t }) => { const sh = t > 4.5 ? Math.exp(-(t - 4.5) * 1.1) * 5 + 1 : 0.7, st = ease((t - 3.55) / 0.4); return <AbsoluteFill><Fog />
  <AbsoluteFill style={{ transform: `translate(${sh * 2 * Math.sin(t * 47)}px,${sh * 1.6 * Math.cos(t * 53)}px)` }}><Hero t={t} name={A.mirror} h={1330} x={545} y={1400} r={-2} from={1300} sway={0.6} /></AbsoluteFill>
  {t < 2.85 ? <><Line t={t} at={0.25} text="50 YAŞ" y={330} size={270} width={960} mode="flip" ink="deep" weight={700} gap={0.05} /><Line t={t} at={0.9} text="güzgüyə baxanda" y={530} size={140} width={940} mode="fade" ink="ink" italic gap={0.04} /></>
    : t < 4.4 ? <><Line t={t} at={2.9} text="“hələ tezdir”" y={420} size={210} width={940} mode="fade" ink="ink" italic gap={0.03} /><svg width={W} height={200} style={{ position: 'absolute', top: 340 }}><path d="M80 96 C 320 70 700 122 1000 84" fill="none" stroke="#b3261e" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - st} opacity={st > 0 ? 1 : 0} /></svg></>
      : <><Line t={t} at={4.45} text="nə tez" y={255} size={170} mode="fade" ink="ink" italic gap={0.05} /><Line t={t} at={4.75} text="KEÇDİ?" y={490} size={320} width={960} mode="flip" ink="deep" weight={700} gap={0.06} /></>}</AbsoluteFill>; };
// 70.25 seventy: the account is empty
const S19: React.FC<P> = ({ t, d }) => { const c = 43200 * (1 - ease(t / 1.65)), dead = ease((t - 4.3) / 0.5); return <AbsoluteFill style={{ background: `radial-gradient(46% 28% at 50% 62%,rgba(74,45,16,${1 - dead * 0.8}),#020202 85%)`, backgroundColor: '#020202' }}><Dust t={t} n={12} o={0.35} />
  <Line t={t} at={0.25} text="70 YAŞ" x={W / 2} y={270} size={130} mode="flip" ink="silver" font={SA} gap={0.05} />
  <Digits v={c} y={430} size={230} color={c < 1 ? '#d8d2c4' : '#efc95a'} glow={c < 1 ? undefined : '0 0 40px rgba(239,201,90,.35)'} o={ease(t / 0.3) * (1 - 0.72 * ease((t - 4.1) / 0.4))} />
  {t < 4.25 ? <Line t={t} at={1.85} text="əlində yalnız bir şey qalmışdı" y={620} size={110} width={940} mode="word" gap={0.2} ink="silver" weight={300} italic /> : <Line t={t} at={4.3} text="“Kaş ki...”" y={650} size={290} width={940} mode="wave" ink="lit" italic gap={0.07} />}
  <Obj name={A.candle} h={1130} x={540} y={1330 + (1 - out(t / 1.1)) * 700 - t * 5} bright={1 - 0.62 * dead} o={1 - 0.5 * ease((t - d + 0.7) / 0.7)} /></AbsoluteFill>; };
// 76.2 "İnsan niyə uduzur, bilirsən? Çünki zamanı sonsuz sanır"
const S20: React.FC<P> = ({ t }) => <AbsoluteFill><Lux t={t} />
  {t < 2.2 ? <><Line t={t} at={0.25} text="insan niyə" x={60} align="left" y={330} size={150} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={0.75} text="UDUZUR?" x={56} align="left" y={505} size={290} width={968} mode="flip" ink="silver" font={SA} gap={0.05} /></>
    : <><Line t={t} at={2.25} text="çünki zamanı" x={60} align="left" y={330} size={150} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={2.95} text="SONSUZ SANIR" x={56} align="left" y={490} size={290} width={968} mode="flip" ink="lit" font={SA} gap={0.05} /></>}
  <Hero t={t} at={0.15} name={A.bust} h={1820} x={530} y={1545} r={2} from={1400} sway={-1.4} bright={1.12} /></AbsoluteFill>;
// 81.0 Surah al-Asr
const S21: React.FC<P> = ({ t }) => { const k = ease(t / 2.6); return <AbsoluteFill><Gold t={t} k={k} y={72} />
  {t < 4.15 ? <><Line t={t} at={0.3} text="1400 İL" y={330} size={290} width={940} mode="flip" ink="lit" weight={700} gap={0.06} /><Line t={t} at={1.25} text="əvvəl nazil olan" y={530} size={140} width={940} mode="fade" ink="silver" weight={300} italic gap={0.04} /></>
    : t < 6.65 ? <><Line t={t} at={4.2} text="ən qısa, amma" y={300} size={140} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={5.0} text="ƏN AĞIR" y={470} size={270} width={940} mode="flip" ink="lit" weight={700} gap={0.05} /><Line t={t} at={5.55} text="surələrindən biri" y={650} size={130} width={940} mode="fade" ink="silver" weight={300} italic gap={0.03} /></>
      : <><Line t={t} at={6.7} text="ƏSR" y={360} size={360} mode="flip" ink="lit" weight={700} gap={0.07} /><Line t={t} at={6.95} text="surəsi" y={590} size={210} mode="fade" ink="silver" italic gap={0.04} /><Line t={t} at={8.0} text="üçcə ayə ilə deyir" y={745} size={96} mode="word" gap={0.18} ink="silver" weight={300} italic /></>}
  <div style={{ position: 'absolute', left: 40, top: 850, width: 1000, height: 1000, background: `radial-gradient(circle,rgba(255,232,170,${0.75 * k}),transparent 66%)` }} />
  <Hero t={t} at={0.2} name={A.book} h={960} x={545} y={1500} r={-2} from={1100} sway={0.5} bright={1 + 0.12 * k} /></AbsoluteFill>; };
// 91.6 the verse. Nothing but the words, the frame and two jewelled edges (crown cropped: the full picture carries crosses)
const S22: React.FC<P> = ({ t }) => { const p = out((t - 0.05) / 0.8), cr = 1 - Math.exp(-2.2 * t); return <AbsoluteFill><Gold t={t} y={50} />
  <Obj name="crown_clean" h={760} x={1080 - 190 + (1 - cr) * 500} y={270 - (1 - cr) * 300} sx={-1} r={0} bright={0.92} /><Obj name="crown_clean" h={760} x={190 - (1 - cr) * 500} y={1590 + (1 - cr) * 300} bright={0.92} />
  <div style={{ position: 'absolute', left: 70, top: 480, width: 940, height: 960, opacity: p, transform: `scale(${mix(0.94, 1, p)})`, borderRadius: 24, background: 'linear-gradient(165deg,#17110a,#080604)', border: '2px solid #d8b24c', boxShadow: '0 50px 100px rgba(0,0,0,.6),0 0 80px rgba(229,193,90,.22)' }}><div style={{ position: 'absolute', inset: 16, border: '1px solid rgba(229,193,90,.4)', borderRadius: 14 }} /></div>
  <Line t={t} at={0.2} text="Əsr surəsi, 1–2" y={580} size={62} mode="word" ink="lit" font={SA} weight={400} />
  <Line t={t} at={0.35} text="“And olsun zamana!" y={735} size={150} width={820} mode="word" gap={0.35} ink="white" italic />
  <Line t={t} at={3.35} text="Həqiqətən, insan" y={895} size={130} width={760} mode="word" gap={0.45} ink="white" weight={300} italic />
  <Line t={t} at={4.45} text="ZİYAN" y={1115} size={270} width={800} mode="flip" ink="lit" weight={700} gap={0.05} /><Line t={t} at={4.95} text="içindədir.”" y={1300} size={130} mode="word" ink="white" weight={300} italic /></AbsoluteFill>; };
// 98.8 the four who are saved
const FOUR = [{ at: 3.3, w: 'İman' }, { at: 4.9, w: 'Saleh əməl' }, { at: 6.9, w: 'Haqq' }, { at: 9.4, w: 'Səbr' }];
const S23: React.FC<P> = ({ t }) => { const k = 1 - Math.exp(-2.2 * t); return <AbsoluteFill><Paper t={t} lines={false} />
  <Obj name={A.lantern} h={1120} x={925} y={300 - (1 - k) * 900} r={4 * Math.sin(t * 1.3)} origin="50% -20%" />
  <Obj name={A.key} h={700} x={720 + (1 - out((t - 3) / 1.4)) * 900} y={1690 - t * 3} r={48 + t * 1.2} />
  <Line t={t} at={0.25} text="Yalnız dörd şeydən" x={64} align="left" y={270} size={100} width={600} mode="word" gap={0.18} ink="ink" italic /><Line t={t} at={1.2} text="yapışanlardan başqa" x={64} align="left" y={385} size={100} width={600} mode="word" gap={0.2} ink="ink" italic />
  {FOUR.map((s, i) => { const y = 640 + i * 268, l = out((t - s.at + 0.15) / 0.9); return <React.Fragment key={i}>
    <div style={{ position: 'absolute', left: 64, top: y - 132, width: 560, height: 5, borderRadius: 3, background: 'linear-gradient(90deg,#8a6a12,#e2bd3a,rgba(226,189,58,0))', transform: `scaleX(${l})`, transformOrigin: '0 50%' }} />
    <Line t={t} at={s.at - 0.1} text={`${i + 1}`} x={66} align="left" y={y} size={110} mode="fade" ink="gold" italic /><Line t={t} at={s.at} text={s.w} x={170} align="left" y={y} size={190} width={i === 1 ? 640 : 520} mode="wave" ink="deep" gap={0.045} weight={700} /></React.Fragment>; })}</AbsoluteFill>; };
// 111.1 the question
const S24: React.FC<P> = ({ t }) => { const v = 86400 - 100 * ease((t - 2.6) / 1.9), q = ease((t - 9.0) / 0.6); return <AbsoluteFill><Gold t={t} y={70} />
  <Hero t={t} at={0.1} name={A.hourglass} h={1040} x={540} y={1590} r={-5} from={1200} sway={0.5} />
  {t < 4.85 ? <><Line t={t} at={0.3} text="bu videonu bağlayanda" y={270} size={120} width={940} mode="fade" ink="silver" weight={300} italic gap={0.03} /><Line t={t} at={2.6} text="−100 SANİYƏ" y={730} size={170} width={900} mode="flip" ink="silver" font={SA} gap={0.045} /></>
    : t < 6.25 ? <Line t={t} at={5.1} text="Sual budur:" y={270} size={170} width={940} mode="word" gap={0.2} ink="white" italic />
      : <><Line t={t} at={6.3} text="qalan" y={mix(270, 235, q)} size={120} mode="fade" ink="silver" weight={300} italic gap={0.03} />{t < 9 ? <Line t={t} at={7.6} text="saniyəni" y={690} size={170} mode="fade" ink="silver" weight={300} italic gap={0.04} /> : <>
        <Line t={t} at={9.03} text="kimin və nəyin yolunda" y={590} size={120} width={960} mode="word" gap={0.24} ink="white" italic /><Line t={t} at={10.35} text="XƏRCLƏYƏCƏKSƏN?" y={765} size={200} width={960} mode="flip" ink="lit" font={SA} gap={0.045} /></>}</>}
  <Digits v={v} y={mix(490, 415, q)} size={mix(300, 230, q)} color="#ffdf7e" glow="0 0 50px rgba(255,214,110,.45)" o={ease((t - 0.7) / 0.4)} />
  <AbsoluteFill style={{ background: '#050403', opacity: ease((t - 12.75) / 0.55) }} /></AbsoluteFill>; };
export const REST: React.FC<P>[] = [S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24];
