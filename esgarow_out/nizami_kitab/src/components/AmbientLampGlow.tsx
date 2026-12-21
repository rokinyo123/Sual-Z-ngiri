import React from 'react';
import { AbsoluteFill } from 'remotion';

/** A very faint warm amber oil-lamp light falling onto the book from its upper-right corner.
 *  Breathes slowly between opacity 0.08 and 0.14 (two incommensurate sines → never looks looped). */
export const AmbientLampGlow: React.FC<{ t: number; x?: string; y?: string }> = ({ t, x = '84%', y = '4%' }) => {
  const b = 0.5 + 0.35 * Math.sin(t * 1.1) + 0.15 * Math.sin(t * 2.9 + 1.3);  // 0..1
  const op = 0.08 + 0.06 * Math.max(0, Math.min(1, b));
  return <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: op,
    background: `radial-gradient(70% 80% at ${x} ${y},rgba(255,176,82,1) 0%,rgba(255,150,60,.55) 30%,rgba(255,140,50,0) 65%)` }} />;
};
