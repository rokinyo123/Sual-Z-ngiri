import React from 'react';
import { clamp, easeInOut } from '../theme';

/** A real book leaf turning right → left around the spine.
 *  - front = what is printed on the right page now; back = the next left page.
 *  - The leaf is cut into `strips` hinged to each other, so it BENDS like paper
 *    (free edge leads while lifting, trails while landing). `curl=0` → rigid board (cover).
 *  - Nothing is blended: each side is opaque (backface hidden) — like a real page.
 *  - Light: the face darkens as it turns away from the lamp; a soft specular sheen moves across.
 *  `progress` 0 → 1 (eased inside). `x` = spine position, size = leaf size. */
export const PageTurn: React.FC<{
  progress: number; x: number; top: number; w: number; h: number;
  front: React.ReactNode; back: React.ReactNode; strips?: number; curl?: number; radius?: number; peel?: number; z?: number;
}> = ({ progress, x, top, w, h, front, back, strips = 14, curl = 4, radius = 6, peel = 0, z = 1.5 }) => {
  const p = clamp(progress);
  const e = 0.55 * easeInOut(p) + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * p));   // softer than a pure cubic
  const base = -180 * e;
  const bend = -curl * Math.sin(2 * Math.PI * p) - curl * 0.35 * Math.sin(Math.PI * p);
  const sw = w / strips;
  const build = (i: number): React.ReactNode => {
    if (i >= strips) return null;
    const pl = (j: number) => (j >= strips - 3 ? -peel * Math.max(0, 1 - p * 5) : 0);   // the lifted corner carries on into the turn
    const extra = (j: number) => { let q = 0; for (let k = strips - 3; k <= j; k++) if (k > 0) q += pl(k); return q; };
    const ang = base + bend * i + extra(i);     // absolute angle of this strip
    const rel = (i === 0 ? base : bend) + (i > 0 ? pl(i) : 0);
    const a = (ang * Math.PI) / 180;
    const a2 = ((ang + bend) * Math.PI) / 180;
    const fs = (x: number) => 0.55 * (1 - Math.cos(x)) / 2 + 0.12 * Math.abs(Math.sin(x));
    const bs = (x: number) => 0.5 * (1 + Math.cos(x)) / 2 + 0.1 * Math.abs(Math.sin(x));
    const frontShade = `linear-gradient(90deg,rgba(30,15,4,${fs(a)}),rgba(30,15,4,${fs(a2)}))`;
    const backShade = `linear-gradient(270deg,rgba(30,15,4,${bs(a)}),rgba(30,15,4,${bs(a2)}))`;
    const sheen = Math.max(0, Math.sin(a * 2)) * 0.12;
    const last = i === strips - 1;
    const r = last ? `0 ${radius}px ${radius}px 0` : '0';
    const rb = last ? `${radius}px 0 0 ${radius}px` : '0';
    return (
      <div style={{ position: 'absolute', left: i === 0 ? 0 : sw - 0.75, top: 0, width: sw + 1.5, height: h, transformStyle: 'preserve-3d', transformOrigin: '0 50%', transform: `rotateY(${rel}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', borderRadius: r }}>
          <div style={{ position: 'absolute', left: -i * sw, top: 0, width: w, height: h }}>{front}</div>
          <div style={{ position: 'absolute', inset: 0, background: frontShade }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg,rgba(255,240,200,0),rgba(255,240,200,${sheen}),rgba(255,240,200,0))` }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: rb }}>
          <div style={{ position: 'absolute', left: -(w - (i + 1) * sw), top: 0, width: w, height: h }}>{back}</div>
          <div style={{ position: 'absolute', inset: 0, background: backShade }} />
        </div>
        {build(i + 1)}
      </div>
    );
  };
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top, width: w, height: h, transformStyle: 'preserve-3d', transform: `translateZ(${z}px)` }}>
      {build(0)}
    </div>
  );
};

/** Shadow the turning leaf throws on the page under it (right) and on the page it falls onto (left). */
export const turnShadows = (progress: number) => {
  const p = clamp(progress);
  const ang = 180 * easeInOut(p);
  const s = Math.sin((ang * Math.PI) / 180);
  const reachR = Math.max(0, Math.cos((ang * Math.PI) / 180)); // 1 → 0 while lifting
  const reachL = Math.max(0, -Math.cos((ang * Math.PI) / 180));
  return {
    right: ang < 90 ? `linear-gradient(90deg,rgba(20,10,2,${0.55 * s}) 0%,rgba(20,10,2,${0.35 * s}) ${reachR * 85}%,rgba(20,10,2,0) ${reachR * 100 + 12}%)` : `linear-gradient(90deg,rgba(20,10,2,${0.3 * s}) 0%,rgba(20,10,2,0) 18%)`,
    left: ang > 90 ? `linear-gradient(270deg,rgba(20,10,2,${0.6 * s}) 0%,rgba(20,10,2,${0.35 * s}) ${reachL * 85}%,rgba(20,10,2,0) ${reachL * 100 + 12}%)` : `linear-gradient(270deg,rgba(20,10,2,${0.25 * s}) 0%,rgba(20,10,2,0) 18%)`,
  };
};

/** The free edge of a resting page: 3 hinged strips that breathe, rise before the turn (the reader's
 *  finger) and swing after a landing. `w` px wide; content = the page face. */
export const LiveEdge: React.FC<{ side: 'L' | 'R'; angle: number; pageW: number; h: number; w?: number; face: React.ReactNode }> = ({ side, angle, pageW, h, w = 63, face }) => {
  const n = 3, sw = w / n, R = side === 'R';
  const build = (i: number): React.ReactNode => i >= n ? null : (
    <div style={{ position: 'absolute', left: R ? (i ? sw - 0.6 : 0) : undefined, right: R ? undefined : (i ? sw - 0.6 : 0), top: 0, width: sw + 1, height: h, transformStyle: 'preserve-3d', transformOrigin: R ? '0 50%' : '100% 50%', transform: `rotateY(${R ? -angle : angle}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: i === n - 1 ? (R ? '0 6px 6px 0' : '6px 0 0 6px') : 0 }}>
        <div style={{ position: 'absolute', left: R ? -(pageW - w + i * sw) : -(w - (i + 1) * sw), top: 0 }}>{face}</div>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${R ? 90 : 270}deg,rgba(255,244,214,${0.012 * angle * i}),rgba(255,244,214,${0.02 * angle * (i + 1)}))` }} />
      </div>
      {build(i + 1)}
    </div>
  );
  const sh = Math.min(0.55, 0.07 * angle);
  return (
    <div style={{ position: 'absolute', left: R ? pageW - w : 0, top: 0, width: w, height: h, transformStyle: 'preserve-3d' }}>
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${R ? 90 : 270}deg,rgba(35,18,4,${sh}),rgba(35,18,4,${sh * 0.35}))` }} />
      <div style={{ position: 'absolute', left: R ? 0 : undefined, right: R ? undefined : 0, top: 0, width: w, height: h, transformStyle: 'preserve-3d', transform: 'translateZ(.6px)' }}><div style={{ position: 'absolute', left: R ? 0 : undefined, right: R ? undefined : 0, width: sw, height: h, transformStyle: 'preserve-3d' }}>{build(0)}</div></div>
    </div>
  );
};
