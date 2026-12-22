import React from 'react';
import { FONT, clamp, easeInOut, easeOut } from '../theme';
// Line art that DRAWS ITSELF on the paper (pathLength=1 + dashoffset). All motion is a pure function of t.
const INK = '#3a1d0e', RED = '#8c2416', GOLD = '#b8871f';
const Stroke: React.FC<{ d: string; p: number; w?: number; c?: string; fill?: string }> = ({ d, p, w = 3, c = INK, fill }) => (
  <path d={d} pathLength={1} fill={fill ?? 'none'} fillOpacity={fill ? clamp((p - 0.6) / 0.4) : undefined} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
);

/** Girih rosette: interlaced star polygons draw one after another, then the rings turn very slowly. */
export const Girih: React.FC<{ t: number; at: number; size?: number }> = ({ t, at, size = 620 }) => {
  const star = (n: number, k: number, r: number, off = 0) => {
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a); const c = g(n, k); let d = '';
    for (let s = 0; s < c; s++) { for (let i = 0; i <= n / c; i++) { const a = ((s + i * k) / n) * 2 * Math.PI + off; d += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; } d += 'Z'; }
    return d;
  };
  const circ = (r: number) => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0`;
  const L: [string, number, string, number, number][] = [
    [circ(296), 0, GOLD, 3, 0], [circ(284), 0.15, INK, 1.4, 0], [star(12, 5, 284), 0.3, INK, 2.2, 1], [star(12, 4, 284, Math.PI / 12), 0.7, GOLD, 3, -1],
    [star(12, 3, 206), 1.0, RED, 2.2, 1.6], [circ(146), 1.2, GOLD, 2.6, 0], [circ(138), 1.3, INK, 1.3, 0], [star(24, 7, 282), 0.9, INK, 0.9, 0.6]];
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg width={size} height={size} viewBox="-305 -305 610 610" style={{ overflow: 'visible' }}>
      {L.map(([d, dl, c, w, rot], i) => <g key={i} transform={`rotate(${rot * Math.max(0, t - at) * 1.6})`}><Stroke d={d} p={easeInOut(clamp((t - at - dl) / 1.7))} c={c} w={w} /></g>)}
      {petals.map((a, i) => { const s = easeOut(clamp((t - at - 1.5 - i * 0.05) / 0.5)); return <path key={i} transform={`rotate(${a}) translate(246 0) scale(${s})`} d="M-20 0Q0 -15 20 0Q0 15 -20 0Z" fill={i % 2 ? '#1c3f73' : RED} fillOpacity={0.82} stroke={GOLD} strokeWidth={2} />; })}
    </svg>
  );
};

/** Lapis-and-gold cartouche (like a manuscript title panel): unrolls from its centre, the gold text lights up letter by letter. */
export const Plaque: React.FC<{ t: number; at: number; text: string; width?: number; height?: number; until?: number; red?: boolean }> = ({ t, at, text, width = 640, height = 118, until, red }) => {
  const p = easeOut(clamp((t - at + 0.25) / 0.75)); if (p <= 0) return null;
  const out = until !== undefined ? easeInOut(clamp((t - until) / 0.45)) : 0; const o = p * (1 - out);
  const w = width, h = height, m = h / 2, e = 46;
  const shape = (i: number) => `M${e + i} ${i}H${w - e - i}Q${w - e - i + 4} ${m * 0.55} ${w - i} ${m}Q${w - e - i + 4} ${h - m * 0.55} ${w - e - i} ${h - i}H${e + i}Q${e + i - 4} ${h - m * 0.55} ${i} ${m}Q${e + i - 4} ${m * 0.55} ${e + i} ${i}Z`;
  const size = Math.min(60, Math.floor((w - 150) / (text.length * 0.74))); const id = `pl${Math.round(at * 100)}`;
  const chars = [...text], sheen = ((t - at - 0.8) % 6) / 1.4;
  return (
    <div style={{ position: 'relative', width: w, height: h, transform: `scaleX(${0.05 + 0.95 * o}) scaleY(${0.7 + 0.3 * o})`, opacity: clamp(o * 3), filter: 'drop-shadow(0 7px 9px rgba(50,25,5,.5))' }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{(red ? ['#8c2b1b', '#64180f', '#4a0f09'] : ['#24508c', '#173868', '#0d2347']).map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient>
          <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a6418" /><stop offset=".35" stopColor="#f5dc93" /><stop offset=".6" stopColor="#c79a35" /><stop offset="1" stopColor="#f0d081" /></linearGradient>
        </defs>
        <path d={shape(2)} fill={`url(#${id})`} stroke={`url(#${id}g)`} strokeWidth={4} /><path d={shape(11)} fill="none" stroke={`url(#${id}g)`} strokeWidth={1.6} />
        {[-1, 1].map((d) => <g key={d} transform={`translate(${d < 0 ? 40 : w - 40} ${m}) rotate(${(t - at) * 14 * d})`}><path d="M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z" fill={`url(#${id}g)`} /></g>)}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: size, fontWeight: 700, letterSpacing: 2, whiteSpace: 'pre' }}>
        {chars.map((c, i) => { const q = clamp((t - at - i * (0.7 / chars.length)) / 0.35); const s = Math.exp(-Math.pow((sheen * 1.3 - i / chars.length) * 7, 2));
          return <span key={i} style={{ opacity: q, transform: `translateY(${(1 - easeOut(q)) * 14}px)`, display: 'inline-block', color: s > 0.05 ? `rgb(255,${Math.round(222 + 28 * s)},${Math.round(142 + 90 * s)})` : '#f6de8e', textShadow: `0 2px 0 #6b4a10,0 3px 5px rgba(0,0,0,.6),0 0 ${18 * (1 - q) + 14 * s}px rgba(255,214,120,.9)` }}>{c}</span>; })}
      </div>
    </div>
  );
};

// ── icons drawn on the spoken word (100x100 boxes) ─────────────────────────
export const ICONS: Record<string, [string, string?, string?][]> = {
  astrolabe: [['M50 14A38 38 0 1 1 49.9 14Z', INK, '#e3bd62'], ['M50 22A30 30 0 1 1 49.9 22Z'], ['M50 34A15 15 0 1 1 49.9 34Z', RED], ['M22 62L78 42M50 22V82M20 52H80'], ['M50 14V8M45 5A5 5 0 1 1 45 5.1M50 2A4 4 0 1 1 49.9 2']],
  scales: [['M50 10V84M32 90H68M38 84H62'], ['M16 26Q50 14 84 26', RED], ['M16 26L4 58H28ZM84 26L72 58H96Z'], ['M4 58Q16 74 28 58ZM72 58Q84 74 96 58Z', INK, '#e3bd62']],
  vase: [['M40 10H60M42 10Q44 24 36 32Q18 48 26 68Q32 84 40 88H60Q68 84 74 68Q82 48 64 32Q56 24 58 10', INK, '#5f86a8'], ['M25 52Q50 62 76 52M27 66Q50 76 74 66', RED], ['M34 34C14 28 14 54 25 56M66 34C86 28 86 54 75 56'], ['M50 40L54 47L50 54L46 47Z', GOLD, '#e3bd62']],
  book: [['M50 26Q32 14 8 20V76Q32 70 50 82Q68 70 92 76V20Q68 14 50 26Z', INK, '#f7ecd0'], ['M50 26V82', RED], ['M17 34Q32 31 42 37M17 46Q32 43 42 49M17 58Q32 55 42 61M83 34Q68 31 58 37M83 46Q68 43 58 49M83 58Q68 55 58 61'], ['M4 26V84Q32 78 50 90Q68 78 96 84V26', GOLD]],
  land: [['M4 80L32 28L48 56L62 36L96 80Z', INK, '#a98d52'], ['M24 43L32 50L40 42M55 46L62 52L69 45', RED], ['M2 88Q26 80 50 88T98 88'], ['M78 10A9 9 0 1 1 77.9 10Z', GOLD, '#e3bd62']],
  army: [['M50 8L86 20V48Q84 76 50 92Q16 76 14 48V20Z', INK, '#8c2f22'], ['M50 18L77 27V48Q75 70 50 82Q25 70 23 48V27Z', GOLD], ['M50 30L55 44L70 45L58 54L62 69L50 60L38 69L42 54L30 45L45 44Z', GOLD, '#e3bd62']],
  sword: [['M22 84Q68 66 88 8Q92 58 30 92Z', INK, '#c9d0d2'], ['M10 76L34 98', RED], ['M22 86L8 98', RED], ['M34 78Q70 58 86 24']],
};
/** One icon + its word under it; the icon draws itself while the word is spoken, then breathes. */
export const IconWord: React.FC<{ t: number; at: number; icon: string; word: string; size?: number; font?: number }> = ({ t, at, icon, word, size = 104, font = 30 }) => {
  const parts = ICONS[icon] ?? []; const q = clamp((t - at) / 0.4); const pop = 1 + 0.16 * Math.exp(-Math.pow((t - at - 0.55) / 0.2, 2));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 210 }}>
      <svg width={size} height={size} viewBox="-2 -2 104 104" style={{ overflow: 'visible', transform: `scale(${pop}) rotate(${1.6 * Math.sin((t - at) * 1.3)}deg)`, filter: 'drop-shadow(0 3px 2px rgba(60,30,5,.3))' }}>
        {parts.map(([d, c, f], i) => <Stroke key={i} d={d} p={easeInOut(clamp((t - at + 0.15 - i * 0.11) / 0.55))} c={c ?? INK} fill={f} w={2.8} />)}
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: font, letterSpacing: word.length > 8 ? 1 : 3, color: INK, marginTop: 6, whiteSpace: 'nowrap', opacity: q, transform: `translateY(${(1 - easeOut(q)) * 10}px)`, filter: `blur(${(1 - q) * 4}px)` }}>{word}</div>
    </div>
  );
};

/** Ink caravan walking along the page margin (legs, necks and bells move). */
const Camel: React.FC<{ t: number; ph: number; lead?: boolean }> = ({ t, ph, lead }) => {
  const s = t * 4.2 + ph, bob = Math.abs(Math.sin(s)) * 2.2, leg = (x: number, o: number) => { const a = 13 * Math.sin(s + o), k = Math.max(0, Math.cos(s + o)) * 9; const kx = x + Math.sin((a * Math.PI) / 180) * 22, fx = kx + Math.sin(((a - k * 1.6) * Math.PI) / 180) * 24; return `M${x} 50L${kx} 72L${fx} ${94 - k * 0.5 + bob}`; };
  const nod = 3 * Math.sin(s * 1 + 0.6);
  return (
    <g transform={`translate(0 ${-bob})`}>
      {[[30, 0], [36, Math.PI], [72, Math.PI * 1.35], [78, Math.PI * 0.35]].map(([x, o], i) => <path key={i} d={leg(x, o)} fill="none" stroke={INK} strokeWidth={i % 2 ? 4.4 : 5.4} strokeLinecap="round" strokeLinejoin="round" opacity={i % 2 ? 0.75 : 1} />)}
      <path d={`M22 46Q24 32 38 30Q48 6 60 28Q76 28 84 42Q86 54 76 56H32Q22 56 22 46Z`} fill={INK} />
      <path d={`M28 50Q10 54 ${8} ${30 + nod}L${7} ${20 + nod}Q${-2} ${22 + nod} ${-10} ${21 + nod}Q${-12} ${15 + nod} ${2} ${11 + nod}Q${12} ${7 + nod} ${15} ${18 + nod}Q16 38 32 36Z`} fill={INK} />
      <path d="M85 42Q91 50 88 60" stroke={INK} strokeWidth={2.4} fill="none" />
      <path d="M36 30Q50 20 66 29L70 48Q52 54 36 48Z" fill={RED} stroke={GOLD} strokeWidth={2} /><path d="M38 40H69" stroke={GOLD} strokeWidth={2} />
      <circle cx={13 + 1.5 * Math.sin(s * 2)} cy={46 + nod * 0.4} r={3.6} fill={GOLD} stroke={INK} />
      {lead ? <><path d="M47 22Q52 4 58 22Z" fill="#24508c" stroke={INK} strokeWidth={2} /><circle cx={52.5} cy={5} r={5} fill="#f0e2c0" stroke={INK} strokeWidth={2} /></> : null}
    </g>
  );
};
export const Caravan: React.FC<{ t: number; at: number; width?: number; dur?: number }> = ({ t, at, width = 660, dur = 5 }) => {
  const k = t - at; if (k <= -0.6) return null; const H = 150;
  return (
    <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} style={{ overflow: 'hidden', opacity: clamp((k + 0.6) / 0.6), WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)' }}>
      <path d={`M0 128Q${width * 0.2} 118 ${width * 0.42} 127T${width} 124`} pathLength={1} fill="none" stroke={INK} strokeWidth={2.4} strokeDasharray="1 1" strokeDashoffset={1 - clamp((k + 0.6) / 1.2)} />
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${width - 250 + i * 135 - (k + 0.6) * 62} 28) scale(1.04)`}><Camel t={t} ph={i * 1.1} lead={i === 0 || i === 2} /></g>)}
    </svg>
  );
};

/** Text written by a quill: the ink appears under the moving nib, the feather sways. */
export const QuillText: React.FC<{ t: number; at: number; text: string; dur?: number; size?: number }> = ({ t, at, text, dur = 2.4, size = 58 }) => {
  const p = clamp((t - at) / dur), w = text.length * size * 0.56; const x = p * w; const leave = easeInOut(clamp((t - at - dur) / 0.8));
  if (t < at - 0.5) return null; const come = easeOut(clamp((t - at + 0.5) / 0.5));
  return (
    <div style={{ position: 'relative', width: w, height: 110 }}>
      <div style={{ position: 'absolute', inset: 0, fontFamily: FONT, fontStyle: 'italic', fontWeight: 600, fontSize: size, color: '#2a130a', whiteSpace: 'nowrap', textAlign: 'center', lineHeight: '110px', WebkitMaskImage: `linear-gradient(90deg,#000 ${p * 100}%,transparent ${p * 100 + 1.5}%)` }}>{text}</div>
      <svg width={150} height={190} style={{ position: 'absolute', left: x - 6 + 160 * leave, top: 70 - 185 + 5 * Math.sin(t * 21) * (p < 1 ? 1 : 0) - 60 * leave - 40 * (1 - come), opacity: come * (1 - leave), overflow: 'visible', filter: 'drop-shadow(8px 14px 6px rgba(50,25,5,.4))', transformOrigin: '6px 185px', transform: `rotate(${3 * Math.sin(t * 8.5)}deg)` }}>
        <path d="M4 186L16 158Q40 96 118 10Q140 -4 138 22Q126 92 26 150Z" fill="#f4ead2" stroke={INK} strokeWidth={2} /><path d="M4 186Q44 104 132 12" fill="none" stroke="#8a6a3a" strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${46 + i * 14} ${108 - i * 15}l${26 - i} ${-2 - i}M${46 + i * 14} ${108 - i * 15}l-4 -${20 - i}`} stroke="#b9a273" strokeWidth={1.6} />)}
        <path d="M4 186L16 158L22 161Z" fill={INK} />
      </svg>
    </div>
  );
};
/** Marbled/ornamental endpaper and blank leaves that flutter by at a chapter change. */
export const BlankLeaf: React.FC<{ side: 'L' | 'R'; blue?: boolean }> = ({ side, blue }) => blue ? (
  <svg width={800} height={960}><defs><pattern id="ep" width={100} height={100} patternUnits="userSpaceOnUse"><rect width={100} height={100} fill="#173868" /><path d="M50 4L64 36L96 50L64 64L50 96L36 64L4 50L36 36Z" fill="none" stroke="#c9a043" strokeWidth={2.4} /><path d="M50 28L72 50L50 72L28 50Z" fill="#8c2b1b" stroke="#e8cc7c" strokeWidth={1.6} /><path d="M0 0L18 0L0 18ZM100 0L82 0L100 18ZM0 100L18 100L0 82ZM100 100L82 100L100 82Z" fill="#c9a043" /></pattern></defs>
    <rect width={800} height={960} fill="url(#ep)" /><rect x={26} y={26} width={748} height={908} fill="none" stroke="#e0bb62" strokeWidth={5} /></svg>
) : (
  <svg width={800} height={960}><rect x={90} y={80} width={620} height={800} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.6} /><rect x={102} y={92} width={596} height={776} fill="none" stroke={RED} strokeWidth={1.4} opacity={0.5} />
    {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M140 ${150 + i * 48}Q${240 + (i * 37) % 90} ${142 + i * 48} 370 ${150 + i * 48}M430 ${150 + i * 48}Q${520 + (i * 53) % 90} ${158 + i * 48} 660 ${150 + i * 48}`} stroke={INK} strokeWidth={5} strokeDasharray={`${22 + (i * 7) % 20} 9 ${12 + (i * 5) % 15} 7`} opacity={side === 'L' ? 0.2 : 0.24} fill="none" />)}</svg>
);
