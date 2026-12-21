import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, G, clamp, easeOut } from '../theme';
import { EX_LIBRIS, FPS, PAGES, Page, Accent } from '../pagesData';
import { resolveMedia } from '../media';
import { StaggeredKeywords } from './StaggeredKeywords';
import { YearCountdown } from './YearCountdown';
import { Gold3DText } from './Gold3DText';
import { InkDividerSVG } from './InkDividerSVG';
import { frameBorder, PictureSheen, Watermark } from './FrameMotion';

// One "spread" = two facing pages drawn as ONE 1600x960 picture; a PageFace shows its half,
// so a picture crossing the gutter is split exactly like in a printed book.
const SW = G.pageW * 2, SH = G.pageH;
export const FRAME = { x: 200, y: 40, w: 1200, h: 675 };   // 16:9 gold frame across the spread

// keep a margin line inside the spread: shrink the font if the text would be wider than ~1450px
const fit = (size: number, chars: number, k = 0.72) => Math.min(size, Math.floor(1450 / Math.max(1, chars * k)));
const fitWords = (size: number, words: string[]) => fit(size, words.join('').length + words.length * 2.2);

const Row: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 0, width: SW, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>{children}</div>
);

const AccentView: React.FC<{ a: Accent; t: number }> = ({ a, t }) => {
  switch (a.kind) {
    case 'gold3d':
      return <Row y={a.y}><Gold3DText t={t} at={a.at} text={a.text} size={fit(a.size ?? 60, a.text.length, 0.74)} tone={a.tone} until={a.until} /></Row>;
    case 'divider':
      return <Row y={a.y}><InkDividerSVG t={t} at={a.at} width={a.width} /></Row>;
    case 'keywords': {
      const ats = Array.isArray(a.at) ? a.at : undefined;
      const out = a.until !== undefined ? clamp((t - a.until) / 0.45) : 0;
      return (
        <Row y={a.y}>
          <div style={{ opacity: 1 - out, filter: out ? `blur(${4 * out}px)` : undefined }}>
            <StaggeredKeywords t={t} words={a.words} ats={ats} at={Array.isArray(a.at) ? 0 : a.at} stagger={a.stagger ?? 0.4} size={fitWords(a.size ?? 52, a.words)} />
          </div>
        </Row>
      );
    }
    case 'countdown':
      if (a.place === 'badge') {
        const o = clamp((t - a.at + 0.3) / 0.3);
        return (
          <div style={{ position: 'absolute', right: SW - (FRAME.x + FRAME.w) + 28, top: FRAME.y + 26, padding: '4px 18px 0', background: 'rgba(18,10,4,.72)', border: `2px solid ${C.gold}`, borderRadius: 6, opacity: o, boxShadow: '0 6px 20px rgba(0,0,0,.5)' }}>
            <YearCountdown t={t} at={a.at} from={a.from} to={a.to} dur={a.dur} size={60} tone="gold" />
          </div>
        );
      }
      return (
        <Row y={a.y ?? 730}>
          {a.label ? <div style={{ fontFamily: FONT, fontSize: 22, letterSpacing: 10, color: C.ink, opacity: 0.7 * clamp((t - a.at) / 0.4), marginBottom: -4 }}>{a.label}</div> : null}
          {t >= a.at - 0.2 ? <YearCountdown t={t} at={a.at} from={a.from} to={a.to} dur={a.dur} size={78} tone={a.tone ?? 'bronze'} /> : null}
        </Row>
      );
  }
};

const Media: React.FC<{ page: Page; t: number; from: number; to: number; idx: number }> = ({ page, t, from, to, idx }) => {
  const m = resolveMedia(page.file);
  if (!m) return null;
  const k = clamp((t - from) / Math.max(1, to - from));
  const zoom = page.zoom ?? 1.08;
  const kk = page.zoom ? k * k * (3 - 2 * k) : k;                 // dramatic zoom eases in/out
  const s = 1 + (zoom - 1) * kk;
  const origins = ['50% 50%', '30% 40%', '70% 45%', '45% 65%', '60% 30%', '55% 55%', '40% 50%', '65% 60%', '62% 58%'];
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: origins[idx % origins.length], filter: 'sepia(.12) saturate(.95) contrast(1.03)' };
  return m.video ? (
    <Sequence from={Math.round(from * FPS)} layout="none"><OffthreadVideo src={m.src} muted style={{ ...style, transform: 'none' }} /></Sequence>
  ) : <Img src={m.src} style={style} />;
};

const ChapterArt: React.FC<{ t: number; page: Page }> = ({ t, page }) => {
  const title = page.title ?? [];
  const tAt = page.titleAt ?? page.at + 1;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* left: ex-libris leaf */}
      <div style={{ position: 'absolute', left: 70, top: 70, width: 660, height: 820, border: '2px solid rgba(43,27,18,.35)', boxShadow: 'inset 0 0 0 10px rgba(0,0,0,0), inset 0 0 0 12px rgba(168,128,28,.3)' }} />
      <div style={{ position: 'absolute', left: 325, top: 210 }}><Watermark t={t} kind="astrolabe" size={150} opacity={0.12} /></div>
      <div style={{ position: 'absolute', left: 0, width: 800, top: 420, textAlign: 'center', fontFamily: FONT, fontSize: 30, letterSpacing: 12, color: C.ink, opacity: 0.55 }}>{EX_LIBRIS}</div>
      <div style={{ position: 'absolute', left: 90, top: 470 }}><InkDividerSVG t={t} at={page.at - 1.2} width={620} /></div>
      {/* right: chapter number + title */}
      <div style={{ position: 'absolute', left: 800, width: 800, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Gold3DText t={t} at={page.at} text={page.roman ?? ''} size={190} letterSpacing={0} />
        <Gold3DText t={t} at={page.at + 0.35} text="FƏSİL" size={42} letterSpacing={18} tone="bronze" style={{ marginTop: -6 }} />
        <div style={{ margin: '14px 0 20px' }}><InkDividerSVG t={t} at={page.at + 0.6} width={560} /></div>
        {title.map((ln, i) => <Gold3DText key={i} t={t} at={tAt + i * 0.55} text={ln} size={Math.min(58, Math.floor(690 / (ln.length * 0.7)))} letterSpacing={2} style={{ marginTop: i ? 4 : 0 }} />)}
      </div>
    </div>
  );
};

/** The whole spread (1600x960) for PAGES[s] (a chapter title spread or a picture spread). */
const SpreadArt: React.FC<{ s: number; t: number; times: { from: number; to: number } }> = ({ s, t, times }) => {
  const page = PAGES[s];
  if (page.kind === 'chapter') return <ChapterArt t={t} page={page} />;
  const wm = page.watermark;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: FRAME.x - 5, top: FRAME.y - 5, width: FRAME.w + 10, height: FRAME.h + 10, ...frameBorder(t, s * 17) }}>
        <div style={{ position: 'relative', width: FRAME.w, height: FRAME.h, overflow: 'hidden', background: '#1a1008' }}>
          <Media page={page} t={t} from={times.from} to={times.to} idx={s} />
          <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(30,15,0,.45)' }} />
          <PictureSheen t={t} phase={s * 2.3} strength={page.sheen ?? 0.08} />
        </div>
      </div>
      {wm ? <div style={{ position: 'absolute', top: 760, left: wm.corner === 'bl' ? 40 : SW - 40 - 160 }}><Watermark t={t} kind={wm.kind} size={160} /></div> : null}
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
