import React from 'react';
import { clamp, easeInOut, easeOut } from '../theme';
// Təzhib: islimi vines that GROW along the page margins, headpiece (sərlövhə) for chapter pages.
const G1 = '#b8871f', G2 = '#e7c767', LAP = '#1d467f', RED = '#97291a', GRN = '#3f6b4f', INK = '#5a3a14';
const Leaf: React.FC<{ x: number; y: number; a: number; s: number; c: string }> = ({ x, y, a, s, c }) => s <= 0 ? null : (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}><path d="M0 0Q5 -10 20 -8Q15 5 0 0Z" fill={c} stroke={INK} strokeWidth={0.8} /><path d="M1 -1Q9 -6 17 -7" stroke={G2} strokeWidth={0.9} fill="none" /></g>
);
const Flower: React.FC<{ x: number; y: number; r: number; s: number; rot: number; c: string }> = ({ x, y, r, s, rot, c }) => s <= 0 ? null : (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(s * r / 10).toFixed(3)})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0Q-5 -6 0 -11Q5 -6 0 0Z" fill={c} stroke={G2} strokeWidth={0.9} />)}<circle r={2.8} fill={G2} stroke={INK} strokeWidth={0.6} />
  </g>
);
/** A straight run of vine of length `len` growing left→right (rotate it for vertical margins). */
export const Vine: React.FC<{ t: number; at: number; len: number; amp?: number; step?: number; dur?: number; seed?: number }> = ({ t, at, len, amp = 13, step = 92, dur = 3, seed = 0 }) => {
  const k = easeInOut(clamp((t - at) / dur)); if (k <= 0) return null;
  const n = Math.max(2, Math.round(len / step)), st = len / n; let d = `M0 0`;
  for (let i = 0; i < n; i++) d += `Q${(i + 0.5) * st} ${(i % 2 ? 1 : -1) * amp * 2} ${(i + 1) * st} 0`;
  return (
    <g>
      <path d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="1 1" strokeDashoffset={1 - k} strokeLinecap="round" opacity={0.55} />
      <path d={d} pathLength={1} fill="none" stroke={G1} strokeWidth={2.6} strokeDasharray="1 1" strokeDashoffset={1 - k} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.35) / n, g = clamp((k - u) * 7), e = easeOut(g), sd = i % 2 ? 1 : -1, x = (i + 0.5) * st, sway = 5 * Math.sin(t * 1.1 + i * 0.9 + seed);
        const r = amp * 0.86, cy = sd * -amp * 0.12;
        return (
          <g key={i}>
            <path d={`M${x - st * 0.42} ${sd * amp * 0.35}Q${x - st * 0.12} ${-sd * r * 1.5} ${x + st * 0.12} ${-sd * r * 0.7}Q${x + st * 0.17} ${sd * r * 0.25} ${x} ${cy}`} pathLength={1} fill="none" stroke={G1} strokeWidth={1.9} strokeDasharray="1 1" strokeDashoffset={1 - e} opacity={g > 0 ? 1 : 0} />
            <Leaf x={x - st * 0.3} y={sd * amp * 0.75} a={(sd > 0 ? 60 : -40) + sway} s={0.95 * easeOut(clamp(g * 1.6 - 0.4))} c={i % 3 ? GRN : LAP} />
            <Leaf x={x + st * 0.3} y={sd * amp * 0.75} a={(sd > 0 ? 150 : -120) - sway} s={0.85 * easeOut(clamp(g * 1.6 - 0.55))} c={i % 3 === 1 ? LAP : GRN} />
            <Flower x={x} y={cy} r={amp * 0.86} s={easeOut(clamp(g * 1.8 - 0.8)) * (1 + 0.04 * Math.sin(t * 1.6 + i))} rot={sway * 2 + i * 20} c={(i + seed) % 2 ? RED : LAP} />
          </g>
        );
      })}
    </g>
  );
};
/** Margins of a picture spread: a vine climbs each outer edge. Spread coordinates 1600x960. */
export const MarginVines: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <svg width={1600} height={960} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    <g transform="translate(94 720) rotate(-90)"><Vine t={t} at={at} len={676} amp={12} seed={1} /></g>
    <g transform="translate(1506 720) rotate(-90)"><Vine t={t} at={at + 0.15} len={676} amp={12} /></g>
  </svg>
);
/** Illuminated headpiece above a chapter number (800 wide page box). */
export const Headpiece: React.FC<{ t: number; at: number; w?: number }> = ({ t, at, w = 640 }) => {
  const p = easeInOut(clamp((t - at) / 1.5)), q = easeOut(clamp((t - at - 0.6) / 0.9)); if (p <= 0) return null; const c = w / 2;
  const dome = `M0 150V96Q${c * 0.42} 92 ${c * 0.62} 58Q${c * 0.8} 40 ${c} 4Q${c * 1.2} 40 ${c * 1.38} 58Q${c * 1.58} 92 ${w} 96V150Z`;
  return (
    <svg width={w} height={156} style={{ overflow: 'visible' }}>
      <defs><linearGradient id="hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a5a9c" /><stop offset="1" stopColor="#12305c" /></linearGradient><clipPath id="hc"><path d={dome} /></clipPath></defs>
      <path d={dome} fill="url(#hp)" opacity={q} />
      <g clipPath="url(#hc)">
        <g transform={`translate(${c} 74)`}><Flower x={0} y={0} r={30 * q} s={1} rot={(t - at) * 4} c={RED} /></g>
        <g transform={`translate(${c + 44} 112)`}><Vine t={t} at={at + 0.7} len={c - 66} amp={15} step={84} dur={1.5} /></g><g transform={`translate(${c - 44} 112) scale(-1 1)`}><Vine t={t} at={at + 0.7} len={c - 66} amp={15} step={84} dur={1.5} /></g>
      </g>
      <path d={dome} pathLength={1} fill="none" stroke={INK} strokeWidth={7} strokeDasharray="1 1" strokeDashoffset={1 - p} /><path d={dome} pathLength={1} fill="none" stroke={G2} strokeWidth={4} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {Array.from({ length: 13 }, (_, i) => { const u = (i - 6) / 6, x = c + u * c * 0.93, a = Math.abs(u), y = a < 0.38 ? 4 + a * 140 : a < 0.62 ? 58 + (a - 0.38) * 150 : 95; const h = (30 - a * 14) * easeOut(clamp((t - at - 1 - a * 0.6) / 0.5)); return <g key={i}><path d={`M${x} ${y - 5}V${y - 5 - h}`} stroke={LAP} strokeWidth={2} /><circle cx={x} cy={y - 7 - h} r={h > 2 ? 3.2 : 0} fill={i % 2 ? RED : G1} /></g>; })}
    </svg>
  );
};
