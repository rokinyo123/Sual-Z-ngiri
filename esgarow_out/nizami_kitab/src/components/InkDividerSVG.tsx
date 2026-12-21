import React from 'react';
import { clamp, easeOut } from '../theme';

/** A fine gold-and-ink ornament line that draws itself from the centre outwards
 *  (stroke-dashoffset), ending in curled flourishes; a diamond spins into the middle. */
export const InkDividerSVG: React.FC<{ t: number; at: number; width?: number; dur?: number; color?: string; ink?: string }> = ({ t, at, width = 640, dur = 1.2, color = '#C9A043', ink = '#3a2612' }) => {
  const p = easeOut(clamp((t - at) / dur));
  if (p <= 0) return <svg width={width} height={34} />;
  const c = width / 2, half = c - 30;
  const L = half + 40; // path length (approx, incl. curl)
  const side = (dir: 1 | -1) => {
    const x0 = c + dir * 22, x1 = c + dir * (22 + half - 26);
    const d = `M${x0} 17 H${x1} q${dir * 14} 0 ${dir * 14} -8 q0 -7 ${-dir * 8} -5 q-${dir * 5} 2 ${-dir * 1} 6`;
    return (
      <g key={dir}>
        <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
        <path d={`M${x0} 22 H${c + dir * (22 + (half - 60) * 0.85)}`} fill="none" stroke={ink} strokeOpacity={0.6} strokeWidth={1.4} strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
        {[0.33, 0.66].map((k) => (
          <circle key={k} cx={c + dir * (22 + (half - 26) * k)} cy={17} r={3.4} fill={color} opacity={clamp((p - k) * 5)} />
        ))}
      </g>
    );
  };
  const dm = clamp((t - at) / 0.5);
  return (
    <svg width={width} height={34} style={{ overflow: 'visible' }}>
      {side(-1)}{side(1)}
      <g transform={`translate(${c} 17) rotate(${(1 - dm) * 135}) scale(${dm})`}>
        <path d="M0 -11 L11 0 L0 11 L-11 0Z" fill={color} stroke={ink} strokeOpacity={0.4} />
        <circle r={3} fill={ink} opacity={0.55} />
      </g>
    </svg>
  );
};
