import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, G, clamp, easeOut } from '../theme';
import { CHAPTER, FPS, PAGES, Page, Accent } from '../pagesData';
import { resolveMedia } from '../media';
import { StaggeredText } from './StaggeredText';
import { YearCountdown } from './YearCountdown';

// One "spread" = two facing pages drawn as ONE 1600x960 picture. A page face shows its half of it,
// so a picture that crosses the gutter is split exactly like in a printed book.
const SW = G.pageW * 2, SH = G.pageH;
export const FRAME = { x: 120, y: 46, w: 1360, h: 765 };   // 16:9 gold frame across the spread
const MARGIN_Y = 836;                                       // accent line (bottom margin)

const GoldLine: React.FC<{ t: number; at: number; width?: number }> = ({ t, at, width = 620 }) => {
  const p = easeOut(clamp((t - at) / 1.1));
  const half = width / 2 - 20;
  return (
    <svg width={width} height={28} style={{ overflow: 'visible' }}>
      <path d={`M${width / 2 - 20} 14 H${width / 2 - 20 - half * p}`} stroke={C.gold} strokeWidth={2.5} />
      <path d={`M${width / 2 + 20} 14 H${width / 2 + 20 + half * p}`} stroke={C.gold} strokeWidth={2.5} />
      <path d={`M${width / 2} 2 L${width / 2 + 12} 14 L${width / 2} 26 L${width / 2 - 12} 14Z`} fill={C.gold} opacity={clamp((t - at) / 0.4)} transform={`rotate(${(1 - p) * 90} ${width / 2} 14)`} />
    </svg>
  );
};

const AccentView: React.FC<{ a: Accent; t: number }> = ({ a, t }) => {
  const center: React.CSSProperties = { position: 'absolute', left: 0, width: SW, top: MARGIN_Y, display: 'flex', flexDirection: 'column', alignItems: 'center' };
  if (a.kind === 'countdown') {
    if (a.place === 'badge') {
      const o = clamp((t - a.at + 0.3) / 0.3);
      return (
        <div style={{ position: 'absolute', right: SW - (FRAME.x + FRAME.w) + 26, top: FRAME.y + 24, padding: '6px 20px', background: 'rgba(18,10,4,.74)', border: `2px solid ${C.gold}`, borderRadius: 6, opacity: o, boxShadow: '0 6px 20px rgba(0,0,0,.5)' }}>
          <YearCountdown t={t} at={a.at} from={a.from} to={a.to} dur={a.dur} size={64} />
        </div>
      );
    }
    const o = clamp((t - a.at + 0.2) / 0.3);
    return (
      <div style={{ ...center, top: MARGIN_Y - 18, opacity: o }}>
        {a.label ? <div style={{ fontFamily: FONT, fontSize: 24, letterSpacing: 10, color: C.ink, opacity: 0.75 }}>{a.label}</div> : null}
        <YearCountdown t={t} at={a.at} from={a.from} to={a.to} dur={a.dur} size={78} color={C.ink} glow={false} />
      </div>
    );
  }
  if (a.kind === 'words') {
    const ats = Array.isArray(a.at) ? a.at : undefined;
    return (
      <div style={center}>
        <StaggeredText t={t} words={a.words} ats={ats} at={Array.isArray(a.at) ? 0 : a.at} stagger={a.stagger ?? 0.4} size={a.size ?? 56} gold={a.gold} />
      </div>
    );
  }
  if (a.kind === 'name') {
    return (
      <div style={{ ...center }}>
        {a.top ? <div style={{ position: 'absolute', top: 0, opacity: 1 - clamp((t - a.at + 0.5) / 0.4), filter: `blur(${4 * clamp((t - a.at + 0.5) / 0.4)}px)` }}>
          <StaggeredText t={t} words={[a.top]} at={a.topAt ?? a.at} size={60} letterSpacing={18} color={'#8a6514'} gold /></div> : null}
        <StaggeredText t={t} words={a.name.split(' ')} at={a.at} stagger={0.28} sep="" size={56} />
      </div>
    );
  }
  return <div style={{ ...center, top: MARGIN_Y + 30 }}><GoldLine t={t} at={a.at} /></div>;
};

const Media: React.FC<{ page: Page; t: number; from: number; to: number; idx: number }> = ({ page, t, from, to, idx }) => {
  const m = resolveMedia(page.file);
  if (!m) return null;
  const k = clamp((t - from) / Math.max(1, to - from));
  const s = 1 + 0.08 * k;                                            // Ken Burns 1.00 → 1.08
  const origins = ['50% 50%', '30% 40%', '70% 45%', '45% 65%', '60% 30%'];
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: origins[idx % origins.length], filter: 'sepia(.12) saturate(.95) contrast(1.03)' };
  return m.video ? (
    <Sequence from={Math.round(from * FPS)} layout="none">
      <OffthreadVideo src={m.src} muted style={{ ...style, transform: 'none' }} />
    </Sequence>
  ) : (
    <Img src={m.src} style={style} />
  );
};

/** The whole spread (1600x960) for spread index `s` (0 = chapter page, 1.. = PAGES). */
const SpreadArt: React.FC<{ s: number; t: number; times: { from: number; to: number } }> = ({ s, t, times }) => {
  if (s === 0) {
    const roman = easeOut(clamp((t - CHAPTER.at) / 0.9));
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        {/* left: inside-cover leaf */}
        <div style={{ position: 'absolute', left: 70, top: 70, width: 660, height: 820, border: `2px solid rgba(43,27,18,.35)`, boxShadow: `inset 0 0 0 8px rgba(0,0,0,0), inset 0 0 0 10px rgba(168,128,28,.35)` }} />
        <div style={{ position: 'absolute', left: 0, width: 800, top: 400, textAlign: 'center', fontFamily: FONT, fontSize: 30, letterSpacing: 12, color: C.ink, opacity: 0.55 }}>{CHAPTER.ex}</div>
        <div style={{ position: 'absolute', left: 90, top: 460 }}><GoldLine t={99} at={0} width={620} /></div>
        {/* right: chapter title */}
        <div style={{ position: 'absolute', left: 800, width: 800, top: 250, textAlign: 'center', fontFamily: FONT, color: C.ink }}>
          <div style={{ fontSize: 170, fontWeight: 700, opacity: roman, transform: `scale(${1.25 - 0.25 * roman})`, filter: `blur(${(1 - roman) * 6}px)`, textShadow: '0 0 16px rgba(212,165,70,.5)' }}>{CHAPTER.roman}</div>
          <div style={{ fontSize: 36, letterSpacing: 18, margin: '0 0 16px', opacity: clamp((t - CHAPTER.at - 0.4) / 0.6) }}>{CHAPTER.word}</div>
          <GoldLine t={t} at={CHAPTER.at + 0.6} width={560} />
          <div style={{ marginTop: 26 }}>
            {[CHAPTER.title.split(' ').slice(0, 2), CHAPTER.title.split(' ').slice(2)].map((ln, li) => (
              <StaggeredText key={li} t={t} words={ln} at={CHAPTER.titleAt + li * 0.6} stagger={0.3} sep="" size={60} letterSpacing={2} weight={600} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  const page = PAGES[s - 1];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: FRAME.x, top: FRAME.y, width: FRAME.w, height: FRAME.h, border: `4px solid ${C.gold}`, boxShadow: `0 0 0 2px #7a5a14, 0 0 0 9px rgba(212,175,55,.22), 0 10px 30px rgba(40,20,0,.45)`, overflow: 'hidden', background: '#1a1008' }}>
        <Media page={page} t={t} from={times.from} to={times.to} idx={s} />
        <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(30,15,0,.45)' }} />
      </div>
      {(page.accents ?? []).map((a, i) => <AccentView key={i} a={a} t={t} />)}
    </div>
  );
};

/** One printed page: parchment + its half of the spread + gutter shading near the spine. */
export const PageFace: React.FC<{ side: 'L' | 'R'; s: number; t: number; times: { from: number; to: number } }> = ({ side, s, t, times }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: G.pageW, height: G.pageH, overflow: 'hidden', borderRadius: side === 'L' ? '6px 0 0 6px' : '0 6px 6px 0',
    background: `${C.parchment} url(${staticFile('perqament.jpg')}) ${side === 'L' ? '0%' : '100%'} 50% / ${SW}px ${SH}px` }}>
    <div style={{ position: 'absolute', left: side === 'L' ? 0 : -G.pageW, top: 0, width: SW, height: SH }}>
      <SpreadArt s={s} t={t} times={times} />
    </div>
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: side === 'L'
      ? 'linear-gradient(270deg,rgba(70,40,10,.55) 0,rgba(70,40,10,.18) 40px,rgba(70,40,10,0) 110px), linear-gradient(90deg,rgba(255,245,220,.10),rgba(0,0,0,0) 30%)'
      : 'linear-gradient(90deg,rgba(70,40,10,.55) 0,rgba(70,40,10,.18) 40px,rgba(70,40,10,0) 110px), linear-gradient(270deg,rgba(0,0,0,.08),rgba(0,0,0,0) 30%)' }} />
  </div>
);
