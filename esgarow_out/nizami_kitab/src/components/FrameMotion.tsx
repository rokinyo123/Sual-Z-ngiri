import React from 'react';
import { C } from '../theme';

/** FrameMotion: the gold frame border carries a slow travelling highlight (sheen), and every
 *  ~7 s a faint diagonal light pass crosses the picture itself. Pure overlays — the picture is untouched. */
export const frameBorder = (t: number, phase = 0): React.CSSProperties => ({
  padding: 5,
  background: `linear-gradient(115deg,#6d4f10 0%,${C.gold} 30%,#fff1bf 45%,${C.gold} 55%,#7a5a14 75%,${C.gold} 100%)`,
  backgroundSize: '300% 300%',
  backgroundPosition: `${(((t * 9 + phase) % 100) + 100) % 100}% 50%`,
  boxShadow: '0 0 0 2px #5e430d, 0 0 0 9px rgba(212,175,55,.18), 0 12px 30px rgba(40,20,0,.45)',
});
export const PictureSheen: React.FC<{ t: number; phase?: number; strength?: number }> = ({ t, phase = 0, strength = 0.1 }) => {
  const cyc = ((t + phase) % 7) / 7;            // 0..1 every 7 s
  const x = -40 + cyc * 180;                    // band position in %
  return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen',
    background: `linear-gradient(115deg,rgba(255,236,190,0) ${x - 12}%,rgba(255,236,190,${strength}) ${x}%,rgba(255,236,190,0) ${x + 12}%)` }} />;
};

/** Watermark: faint animated line drawings for empty page corners (opacity 0.12). */
export const Watermark: React.FC<{ t: number; kind: 'astrolabe' | 'compass' | 'quill'; size?: number; opacity?: number }> = ({ t, kind, size = 150, opacity = 0.12 }) => {
  const ink = '#2B1B12';
  const r = size / 2;
  if (kind === 'quill') {
    const sway = 4 * Math.sin(t * 0.7);
    const draw = (t * 40) % 260;
    return (
      <svg width={size} height={size} viewBox="0 0 150 150" style={{ opacity }}>
        <g transform={`rotate(${-35 + sway} 75 120)`} fill="none" stroke={ink} strokeWidth={1.6}>
          <path d="M75 125 C70 90 60 55 78 18 C96 50 92 90 75 125Z" />
          <path d="M75 125 L77 30" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M76 ${40 + i * 9} l${i % 2 ? 12 : -12} -7`} />)}
        </g>
        <path d="M10 138 q20 -10 40 0 t40 0 t40 0" fill="none" stroke={ink} strokeWidth={1.4} strokeDasharray={260} strokeDashoffset={260 - draw} />
      </svg>
    );
  }
  const rot = t * (kind === 'astrolabe' ? 6 : -4);
  return (
    <svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`} style={{ opacity }}>
      <g fill="none" stroke={ink} strokeWidth={1.3}>
        <circle r={r - 3} /><circle r={r - 12} /><circle r={r * 0.32} />
        {Array.from({ length: 72 }, (_, i) => { const a = (i * 5 * Math.PI) / 180, l = i % 6 ? 5 : 10; return <line key={i} x1={Math.cos(a) * (r - 12)} y1={Math.sin(a) * (r - 12)} x2={Math.cos(a) * (r - 12 - l)} y2={Math.sin(a) * (r - 12 - l)} />; })}
        <g transform={`rotate(${rot})`}>
          {kind === 'astrolabe' ? (
            <>
              <ellipse rx={r * 0.62} ry={r * 0.38} cy={-r * 0.12} />
              <circle r={r * 0.5} cy={r * 0.1} strokeDasharray="4 4" />
              <path d={`M${-r + 14} 0 H${r - 14}`} /><path d={`M0 ${-r + 14} V${r - 14}`} />
              <path d={`M0 0 L${r * 0.7} ${-r * 0.2} L${r * 0.55} 0Z`} />
            </>
          ) : (
            <>
              {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r + 16} L8 -8 L0 0 L-8 -8Z`} />)}
              {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.55} L5 -5 L0 0 L-5 -5Z`} />)}
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
