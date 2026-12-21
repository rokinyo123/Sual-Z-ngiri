import React from 'react';
import { C, FONT, clamp, easeOut } from '../theme';

/** Kinetic "ink" reveal: each word is written left→right (feathered mask), comes out of a blur
 *  and flashes a warm glow when it lands. `ats` = the second each word appears (narration-timed),
 *  or give `at` + `stagger`. */
export const StaggeredKeywords: React.FC<{
  t: number; words: string[]; ats?: number[]; at?: number; stagger?: number; size?: number;
  sep?: string; gold?: boolean; color?: string; letterSpacing?: number; weight?: number; dur?: number; style?: React.CSSProperties;
}> = ({ t, words, ats, at = 0, stagger = 0.4, size = 56, sep = '•', gold, color, letterSpacing = 4, weight = 700, dur = 0.7, style }) => {
  const times = ats ?? words.map((_, i) => at + i * stagger);
  const ink = color ?? (gold ? '#B8891A' : C.ink);
  return (
    <div style={{ fontFamily: FONT, fontSize: size, fontWeight: weight, letterSpacing, lineHeight: 1.1, whiteSpace: 'nowrap', textAlign: 'center', ...style }}>
      {words.map((w, i) => {
        const p = clamp((t - times[i]) / dur);
        const e = easeOut(p);
        const glow = Math.exp(-Math.pow((t - times[i] - dur * 0.8) / 0.45, 2));
        const mask = `linear-gradient(90deg,#000 ${e * 130 - 30}%,transparent ${e * 130}%)`;
        const sepOn = i > 0 ? clamp((t - times[i]) / 0.4) : 0;
        return (
          <React.Fragment key={i}>
            {i > 0 && sep ? (
              <span style={{ color: C.gold, margin: `0 ${size * 0.32}px`, opacity: sepOn, display: 'inline-block', transform: `scale(${0.4 + 0.6 * sepOn})`, textShadow: '0 1px 0 rgba(60,35,5,.6)' }}>{sep}</span>
            ) : null}
            {i > 0 && !sep ? <span style={{ display: 'inline-block', width: size * 0.3 }} /> : null}
            <span style={{
              display: 'inline-block', color: ink, opacity: p > 0 ? 1 : 0,
              WebkitMaskImage: mask, maskImage: mask,
              filter: `blur(${(1 - e) * 5}px)`, transform: `translateY(${(1 - e) * 10}px)`,
              textShadow: gold
                ? `0 1px 0 #3a2208, 0 0 ${10 + 22 * glow}px rgba(212,175,55,${0.45 + 0.5 * glow})`
                : `0 0 ${6 + 18 * glow}px rgba(200,150,60,${0.25 + 0.55 * glow})`,
            }}>{w}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
