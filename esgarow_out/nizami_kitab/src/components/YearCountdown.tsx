import React from 'react';
import { C, FONT, clamp } from '../theme';

/** Mechanical odometer: every digit is a rolling 0-9 drum. Counts from `from` to `to`
 *  in `dur` seconds (fast start, soft stop), with motion blur on the fast-moving drums. */
export const YearCountdown: React.FC<{ t: number; at: number; from: number; to: number; dur?: number; size?: number; color?: string; glow?: boolean }> = ({ t, at, from, to, dur = 1.3, size = 66, color = C.goldLight, glow = true }) => {
  const p = clamp((t - at) / dur);
  const e = 1 - Math.pow(1 - p, 4);
  const v = from + (to - from) * e;
  const speed = Math.abs((to - from) * 4 * Math.pow(1 - p, 3) / dur) / 30; // units per frame
  const digits = Math.max(String(Math.round(from)).length, String(Math.round(to)).length);
  const h = size * 1.12;
  const landed = p >= 1;
  const flash = landed ? Math.exp(-(t - at - dur) * 3) : 0;
  return (
    <div style={{ display: 'flex', gap: size * 0.06, fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: `${h}px`, color }}>
      {Array.from({ length: digits }, (_, idx) => {
        const k = digits - 1 - idx;
        const pow = Math.pow(10, k);
        let pos: number;
        if (k === 0) pos = ((v % 10) + 10) % 10;
        else {
          const lower = ((v % pow) + pow) % pow;
          pos = Math.floor(v / pow) % 10 + Math.max(0, lower - (pow - 1));
        }
        const colSpeed = speed / pow;
        return (
          <div key={idx} style={{ height: h, overflow: 'hidden', width: size * 0.6, position: 'relative' }}>
            <div style={{ transform: `translateY(${-pos * h}px)`, filter: `blur(${Math.min(4, colSpeed * 3)}px)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => (
                <div key={j} style={{ height: h, textAlign: 'center', textShadow: glow ? `0 0 ${8 + 20 * flash}px rgba(246,223,164,${0.35 + 0.5 * flash})` : `0 0 ${6 + 16 * flash}px rgba(200,150,60,${0.3 + 0.5 * flash})` }}>{d}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
