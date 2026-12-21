import React from 'react';
import { Img } from 'remotion';
import { C, FONT } from '../theme';
import { COVER } from '../pagesData';
import { resolveMedia } from '../media';
import { StaggeredKeywords } from './StaggeredKeywords';
import { Gold3DText } from './Gold3DText';
import { InkDividerSVG } from './InkDividerSVG';

export const Leather: React.FC<{ w: number; h: number; radius?: string; style?: React.CSSProperties }> = ({ w, h, radius = '14px', style }) => (
  <div style={{ position: 'absolute', width: w, height: h, borderRadius: radius, background: C.leather, boxShadow: 'inset 0 0 70px rgba(0,0,0,.65)', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', inset: 0, opacity: 0.4, background: 'repeating-radial-gradient(circle at 30% 40%,rgba(255,255,255,.045) 0 2px,rgba(0,0,0,.09) 2px 5px)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(80% 60% at 30% 20%,rgba(255,200,140,.10),rgba(0,0,0,0) 60%)' }} />
  </div>
);

const Corner: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-24 0 L0 -24 L24 0 L0 24Z" fill="none" stroke={C.gold} strokeWidth={3} />
    <path d="M-12 0 L0 -12 L12 0 L0 12Z" fill={C.gold} opacity={0.5} />
    <circle r={4} fill={C.gold} />
  </g>
);

/** Front of the closed book (820x1000): leather, double gold frame, portrait, title written in ink-gold. */
export const CoverFront: React.FC<{ t: number }> = ({ t }) => {
  const m = resolveMedia(COVER.file);
  const W = 820, H = 1000;
  return (
    <div style={{ position: 'absolute', inset: 0, width: W, height: H }}>
      <Leather w={W} h={H} radius="4px 14px 14px 4px" />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 26, height: H, background: 'linear-gradient(90deg,rgba(0,0,0,.55),rgba(255,220,170,.06) 60%,rgba(0,0,0,.25))' }} />
      <div style={{ position: 'absolute', inset: 34, border: `3px solid ${C.gold}`, borderRadius: 6, boxShadow: `inset 0 0 0 9px ${C.leather}, inset 0 0 0 11px ${C.gold}` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]].map(([x, y], i) => <Corner key={i} x={x} y={y} />)}
      </svg>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 620, height: 349, border: `4px solid ${C.gold}`, boxShadow: `0 0 0 2px #6d4f10, 0 0 0 8px rgba(212,175,55,.2), 0 10px 30px rgba(0,0,0,.6)`, overflow: 'hidden', background: '#000' }}>
        {m ? <Img src={m.src} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.02 * Math.min(t, 5) / 5})` }} /> : null}
      </div>
      <div style={{ position: 'absolute', left: 30, width: W - 60, top: 505, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Gold3DText t={t} at={COVER.titleAt} text={COVER.title} size={76} letterSpacing={6} tone="cover" />
        <div style={{ margin: '14px 0 10px' }}><InkDividerSVG t={t} at={COVER.dividerAt} width={440} color="#D4AF37" ink="#120a04" /></div>
        {COVER.subtitle.map((line, li) => (
          <StaggeredKeywords key={li} t={t} words={line.split(' ')} at={COVER.subtitleAt + li * 3 * COVER.subtitleStagger} stagger={COVER.subtitleStagger} sep="" size={38} letterSpacing={3} weight={600} color="#E9D27E" style={{ marginTop: 6 }} />
        ))}
      </div>
    </div>
  );
};
