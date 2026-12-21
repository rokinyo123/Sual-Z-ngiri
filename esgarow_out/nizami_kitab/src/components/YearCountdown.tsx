import React from 'react';
import { FONT, clamp } from '../theme';
import { Tone } from './Gold3DText';

/** Mechanical odometer counting FAST from `from` (2026) back to `to` (1141): every digit is a
 *  rolling 0-9 drum (lower drums roll continuously, higher ones only while the lower pass 9→0),
 *  motion blur ∝ drum speed. On arrival the number SETTLES in 3D: it drops from a slight
 *  rotateX tilt and 1.12 scale to rest, and the gold emboss (extruded text-shadow) appears. */
const EXT: Record<Tone, string[]> = {
  gold: ['#9c7420', '#86621a', '#704f14', '#5c3f0f', '#48300b'],
  bronze: ['#3a2410', '#2e1c0c', '#231509', '#1a0f06', '#120a04'],
  cover: ['#8a6418', '#735214', '#5e4210', '#4a330c', '#372508'],
};
const FACE: Record<Tone, string> = { gold: '#E9C766', bronze: '#4a3014', cover: '#F6DFA4' };

export const YearCountdown: React.FC<{ t: number; at: number; from: number; to: number; dur?: number; size?: number; tone?: Tone }> = ({ t, at, from, to, dur = 1.3, size = 66, tone = 'gold' }) => {
  const p = clamp((t - at) / dur);
  const e = 1 - Math.pow(1 - p, 4);
  const v = from + (to - from) * e;
  const speed = Math.abs((to - from) * 4 * Math.pow(1 - p, 3) / dur) / 30;
  const digits = Math.max(String(Math.round(from)).length, String(Math.round(to)).length);
  const h = size * 1.14;
  const s = clamp((t - at - dur) / 0.45);                    // settle 0 → 1
  const settle = s <= 0 ? 0 : 1 - Math.pow(1 - s, 3);
  const bounce = s > 0 ? Math.sin(s * Math.PI) * 0.06 : 0;
  const depth = Math.round((size / 14) * settle);
  const ext = Array.from({ length: depth }, (_, i) => `0 ${i + 1}px 0 ${EXT[tone][Math.min(4, i)]}`).join(',');
  const shadow = [ext, settle > 0 ? `0 ${depth + 5}px ${10}px rgba(30,15,3,${0.45 * settle})` : ''].filter(Boolean).join(',') || 'none';
  return (
    <div style={{ perspective: 900 }}>
      <div style={{ display: 'flex', gap: size * 0.05, fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: `${h}px`, color: FACE[tone],
        transformOrigin: '50% 100%', transform: p < 1 ? 'rotateX(18deg) scale(1.12)' : `rotateX(${18 * (1 - settle)}deg) scale(${1.12 - 0.12 * settle + bounce})` }}>
        {Array.from({ length: digits }, (_, idx) => {
          const k = digits - 1 - idx, pow = Math.pow(10, k);
          const pos = k === 0 ? ((v % 10) + 10) % 10 : Math.floor(v / pow) % 10 + Math.max(0, (((v % pow) + pow) % pow) - (pow - 1));
          return (
            <div key={idx} style={{ height: h + depth + 14, overflow: 'hidden', width: size * 0.6, position: 'relative', paddingBottom: depth + 14 }}>
              <div style={{ transform: `translateY(${-pos * h}px)`, filter: `blur(${Math.min(4, (speed / pow) * 3)}px)` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => <div key={j} style={{ height: h, textAlign: 'center', textShadow: shadow }}>{d}</div>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
