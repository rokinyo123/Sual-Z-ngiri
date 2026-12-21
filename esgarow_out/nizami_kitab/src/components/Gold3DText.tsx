import React from 'react';
import { FONT, clamp, easeOut } from '../theme';

/** Antique gold / dark bronze embossed lettering that RISES off the parchment:
 *  perspective 1000px, rotateX 45° → 0° (hinged at the baseline), then a very slow
 *  parallax sway rotateY −3° ↔ +3°. Two layers: an extruded base (multi-layer text-shadow
 *  + soft shadow cast on the paper) and a metallic gradient face on top
 *  (a gradient face cannot carry its own shadow, so the layers are separate). */
const TONES = {
  gold:   { face: 'linear-gradient(180deg,#f3d98b 0%,#d4af37 38%,#a87c22 62%,#e2c06a 80%,#8a6418 100%)', ext: ['#9c7420', '#86621a', '#704f14', '#5c3f0f', '#48300b', '#362308'], cast: 'rgba(45,25,5,.45)' },
  bronze: { face: 'linear-gradient(180deg,#7a5528 0%,#5a3b17 40%,#3e270e 70%,#5c3d18 100%)', ext: ['#3a2410', '#32200d', '#2a1a0a', '#221508', '#1b1006', '#140c04'], cast: 'rgba(30,15,3,.5)' },
  cover:  { face: 'linear-gradient(180deg,#fbe7a6 0%,#e0bb50 40%,#b8891f 65%,#f0d27a 85%,#9a7020 100%)', ext: ['#8a6418', '#735214', '#5e4210', '#4a330c', '#372508', '#251805'], cast: 'rgba(0,0,0,.7)' },
};
export type Tone = keyof typeof TONES;

export const Gold3DText: React.FC<{ t: number; at: number; text: string; size?: number; tone?: Tone; letterSpacing?: number; until?: number; rise?: number; style?: React.CSSProperties }> = ({ t, at, text, size = 60, tone = 'gold', letterSpacing = 4, until, rise = 0.9, style }) => {
  const p = clamp((t - at) / rise);
  if (p <= 0) return null;
  const e = easeOut(p);
  const out = until !== undefined ? clamp((t - until) / 0.45) : 0;
  const T = TONES[tone];
  const depth = Math.max(2, Math.round(size / 12));
  const ext = Array.from({ length: depth }, (_, i) => `0 ${i + 1}px 0 ${T.ext[Math.min(T.ext.length - 1, Math.floor((i / depth) * T.ext.length))]}`).join(',');
  const lift = 1 - e; // shadow grows as the letters stand up
  const shadow = `${ext}, 0 ${depth + 6 + 6 * e}px ${10 + 8 * e}px ${T.cast}, 0 0 1px rgba(0,0,0,.4)`;
  const sway = 3 * Math.sin((t - at) * 0.55);
  const common: React.CSSProperties = { fontFamily: FONT, fontSize: size, fontWeight: 700, letterSpacing, lineHeight: 1.15, whiteSpace: 'nowrap' };
  return (
    <div style={{ perspective: 1000, display: 'inline-block', opacity: e * (1 - out), filter: out ? `blur(${4 * out}px)` : undefined, ...style }}>
      <div style={{ position: 'relative', transformOrigin: '50% 100%', transform: `rotateX(${45 * lift}deg) rotateY(${sway * e}deg) translateY(${8 * lift}px)` }}>
        <div style={{ ...common, color: T.ext[0], textShadow: shadow }}>{text}</div>
        <div style={{ ...common, position: 'absolute', left: 0, top: 0, background: T.face, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: tone === 'gold' ? `${Math.max(0.6, size / 70)}px rgba(70,42,8,.55)` : undefined }}>{text}</div>
      </div>
    </div>
  );
};
