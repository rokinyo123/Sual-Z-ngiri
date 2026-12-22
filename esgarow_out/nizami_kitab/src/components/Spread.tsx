import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, G, clamp, easeOut } from '../theme';
import { EX_LIBRIS, FPS, PAGES, Page, Accent } from '../pagesData';
import { resolveMedia } from '../media';
import { StaggeredKeywords } from './StaggeredKeywords';
import { YearCountdown } from './YearCountdown';
import { Gold3DText } from './Gold3DText';
import { InkDividerSVG } from './InkDividerSVG';
import { Headpiece, MarginVines, Vine } from './Tezhib';
import POPS from '../pops.json';
import { Caravan, Girih, IconWord, InkBirds, InkShip, Plaque, QuillText } from './InkArt';
import { frameBorder, PictureSheen, Watermark } from './FrameMotion';

// One "spread" = two facing pages drawn as ONE 1600x960 picture; a PageFace shows its half,
// so a picture crossing the gutter is split exactly like in a printed book.
const SW = G.pageW * 2, SH = G.pageH;
export const FRAME = { x: 130, y: 34, w: 1340, h: 690 };   // wide gold frame across the spread

// keep a margin line inside the spread: shrink the font if the text would be wider than ~1450px
const fit = (size: number, chars: number, k = 0.72) => Math.min(size, Math.floor(1450 / Math.max(1, chars * k)));
const fitWords = (size: number, words: string[]) => fit(size, words.join('').length + words.length * 2.2);

// Text NEVER crosses the gutter: titles live on the left page, words on the right page (x = page centre).
const Cell: React.FC<{ x: number; y: number; h?: number; children: React.ReactNode }> = ({ x, y, h = 0, children }) => (
  <div style={{ position: 'absolute', left: x - 370, width: 740, top: y - h / 2, height: h || undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);
const MID = 842;                                // vertical middle of the text margin
const LX = 412, RX = SW - 412;                  // ~64px at the outer edge belongs to the lifted corner
/** pack words into lines that fit one page */
const pack = (words: string[], size: number) => {
  const lines: number[][] = [[]]; let w = 0;
  words.forEach((wd, i) => { const ww = wd.length * size * 0.76 + size; if (w && w + ww > 660) { lines.push([]); w = 0; } lines[lines.length - 1].push(i); w += ww; });
  return lines;
};
const Words: React.FC<{ t: number; words: string[]; ats: number[]; size: number; x: number }> = ({ t, words, ats, size, x }) => {
  const longest = Math.max(...words.map((w) => w.length)); let sz = Math.min(size, Math.floor(640 / (longest * 0.78))); let L = pack(words, sz);
  if (L.length > 2) { sz = Math.floor(sz * 0.8); L = pack(words, sz); }
  return <Cell x={x} y={MID} h={190}>{L.map((ix, i) => <StaggeredKeywords key={i} t={t} words={ix.map((j) => words[j])} ats={ix.map((j) => ats[j])} size={sz} color={i % 2 ? '#8c2416' : undefined} style={{ margin: '7px 0' }} />)}</Cell>;
};

/** wipes an ink drawing away when the next one takes its place */
const Fade: React.FC<{ t: number; until?: number; children: React.ReactNode }> = ({ t, until, children }) => {
  const o = until === undefined ? 0 : clamp((t - until) / 0.45); if (o >= 1) return null;
  return <div style={o ? { opacity: 1 - o, filter: `blur(${4 * o}px)` } : undefined}>{children}</div>;
};
const AccentView: React.FC<{ a: Accent; t: number; page: Page }> = ({ a, t, page }) => {
  const list = page.accents ?? [], hasTitle = list.some((b) => b.kind === 'gold3d' || (b.kind === 'countdown' && b.place === 'margin'));
  switch (a.kind) {
    case 'gold3d':
      return <Cell x={a.side === 'R' ? RX : LX} y={MID} h={190}><Plaque t={t} at={a.at} text={a.text} until={a.until} red={a.tone === 'bronze'} /></Cell>;
    case 'divider': {
      const alone = !list.some((b) => ['keywords', 'icons', 'caravan', 'quill', 'birds', 'ship'].includes(b.kind));
      return <>{alone ? <Cell x={RX} y={MID} h={40}><InkDividerSVG t={t} at={a.at} width={560} /></Cell> : null}</>;
    }
    case 'icons': {
      const half = hasTitle ? 0 : Math.ceil(a.words.length / 2);
const grp = (from: number, to: number, x: number) => {
        const n = to - from, ws = a.words.slice(from, to), grid = n > 3, len = Math.max(...ws.flatMap((w) => w.split(' ').map((q) => q.length)));
        const font = Math.min(32, Math.floor(((grid ? 232 : 650 / n) - 16) / (len * (grid ? 0.8 : 0.78))));      // one size for the whole group
        return <Cell x={x} y={MID} h={190}><div style={{ display: 'flex', justifyContent: 'center', flexWrap: grid ? 'wrap' : 'nowrap', width: 660, rowGap: 14 }}>{ws.map((w, i) => <div key={i} style={{ width: grid ? 326 : 650 / n, display: 'flex', justifyContent: 'center' }}><IconWord t={t} at={a.at[from + i]} icon={a.icons[from + i]} word={w} w={grid ? 326 : 650 / n} size={grid ? 80 : ws.some((q) => q.includes(' ')) ? 92 : 104} font={font} row={grid} /></div>)}</div></Cell>;
      };
      return <Fade t={t} until={a.until}>{half ? grp(0, half, LX) : null}{grp(half, a.words.length, RX)}</Fade>;
    }
    case 'caravan': return <Fade t={t} until={a.until}><Cell x={RX} y={MID} h={190}><Caravan t={t} at={a.at} /></Cell></Fade>;
    case 'birds': return <Fade t={t} until={a.until}><Cell x={RX} y={MID} h={190}><InkBirds t={t} at={a.at} /></Cell></Fade>;
    case 'ship': return <Fade t={t} until={a.until}><Cell x={RX} y={MID} h={190}><InkShip t={t} at={a.at} /></Cell></Fade>;
    case 'quill': return <Fade t={t} until={a.until}><Cell x={RX} y={MID + 8} h={190}><QuillText t={t} at={a.at} text={a.text} dur={a.dur} size={a.size} /></Cell></Fade>;
    case 'keywords': {
      const ats = Array.isArray(a.at) ? a.at : a.words.map((_, i) => (a.at as number) + i * (a.stagger ?? 0.4));
      const out = a.until !== undefined ? clamp((t - a.until) / 0.45) : 0; const half = hasTitle || a.words.length < 2 ? 0 : Math.ceil(a.words.length / 2);
      return (
        <div style={{ opacity: 1 - out, filter: out ? `blur(${4 * out}px)` : undefined }}>
          {half ? <Words t={t} words={a.words.slice(0, half)} ats={ats.slice(0, half)} size={56} x={LX} /> : null}
          <Words t={t} words={a.words.slice(half)} ats={ats.slice(half)} size={half ? 56 : 48} x={RX} />
        </div>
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
        <Cell x={LX} y={MID - 6} h={190}>
          {a.label ? <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 600, letterSpacing: 10, color: '#8c2416', opacity: clamp((t - a.at) / 0.4), marginBottom: -4 }}>{a.label}</div> : null}
          {t >= a.at - 0.2 ? <YearCountdown t={t} at={a.at} from={a.from} to={a.to} dur={a.dur} size={108} tone={a.tone ?? 'bronze'} /> : null}
        </Cell>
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
    <Sequence from={Math.round(from * FPS)} layout="none"><OffthreadVideo src={m.src} muted style={{ ...style, transform: 'none', filter: undefined }} /></Sequence>
  ) : <Img src={m.src} style={style} />;
};

const ChapterArt: React.FC<{ t: number; page: Page }> = ({ t, page }) => {
  const title = page.title ?? [];
  const tAt = page.titleAt ?? page.at + 1;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* left: girih rosette that draws itself */}
      <div style={{ position: 'absolute', left: 92, top: 170 }}><Girih t={t} at={page.at - 0.5} size={620} /></div>
      <div style={{ position: 'absolute', left: 280, top: 360, width: 240, height: 240, borderRadius: 120, background: 'radial-gradient(circle,#ecd4a8 70%,rgba(236,212,168,0) 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: clamp((t - page.at - 0.7) / 0.7), fontFamily: FONT, fontWeight: 700, color: '#3a1d0e', letterSpacing: 4, fontSize: 40, lineHeight: 1.15 }}>{EX_LIBRIS.split(' ').map((w) => <div key={w}>{w}</div>)}</div>
      {/* right: chapter number + title */}
      <div style={{ position: 'absolute', left: 868, top: 60 }}><Headpiece t={t} at={page.at - 0.6} /></div>
      <svg width={800} height={960} style={{ position: 'absolute', left: 800, top: 0, overflow: 'visible' }}><g transform={`translate(78 ${title.filter((q) => q.length > 17).length > 1 ? 912 : 868})`}><Vine t={t} at={page.at + 0.8} len={620} amp={20} step={104} dur={2.2} /></g></svg>
      <div style={{ position: 'absolute', left: 800, width: 776, top: 232, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Gold3DText t={t} at={page.at} text={page.roman ?? ''} size={170} letterSpacing={0} />
        <Gold3DText t={t} at={page.at + 0.35} text="FƏSİL" size={42} letterSpacing={18} tone="bronze" style={{ marginTop: -6 }} />
        <div style={{ margin: '14px 0 20px' }}><InkDividerSVG t={t} at={page.at + 0.6} width={560} /></div>
        {title.map((ln, i) => <div key={i} style={{ marginTop: i ? 14 : 6 }}><Plaque t={t} at={tAt + i * 0.55} text={ln} width={650} height={112} /></div>)}
      </div>
    </div>
  );
};

/** Figures that step out of the gold frame onto the paper (cut out by tools/cutout.py). */
const RIDERS = ['sehife_05', 'p_03', 'p_10'];
const Pop: React.FC<{ t: number; at: number; base: string }> = ({ t, at, base }) => {
  const k = t - at; const box = (POPS as Record<string, { x: number; y: number; w: number; h: number }>)[base]; if (k <= 0 || !box) return null;
  const ride = RIDERS.includes(base), e = easeOut(clamp(k / 1.3)), g = ride ? Math.sin(t * 11) : 0.8 * Math.sin(t * 1.6), dir = base === 'p_03' ? -1 : 1, H = 1340 * 1125 / 2000, y0 = FRAME.y - (H - FRAME.h) / 2;
  return (
    <div style={{ position: 'absolute', left: FRAME.x + box.x * 1340, top: y0 + box.y * H, width: box.w * 1340, height: box.h * H, opacity: clamp(k / 0.3), transformOrigin: '50% 70%', transform: `translate(${base === 'p_30' ? -78 * e : dir * (8 + 16 * e)}px,${6 + (base === 'p_30' ? 10 : 22) * e + 2.4 * g}px) scale(${1.06 + (base === 'p_30' ? 0.05 : 0.13) * e}) rotate(${(ride ? 0.35 * Math.sin(t * 11 + 1) : 0.4 * Math.sin(t * 0.9)).toFixed(3)}deg)` }}>
      <Img src={staticFile(`live/${base}_pop.png`)} style={{ position: 'absolute', width: '100%', height: '100%', filter: `drop-shadow(${4 + 10 * e}px ${4 + 12 * e}px ${4 + 5 * e}px rgba(40,18,2,.55))` }} />
      {ride ? Array.from({ length: 9 }, (_, i) => { const u = ((t * 0.55 + i * 0.37) % 1), r = 26 + 52 * u; return <div key={i} style={{ position: 'absolute', left: `${8 + ((i * 47) % 84) - 9 * u * dir}%`, top: `${92 - (i % 3) * 5 - 7 * u}%`, width: r * 2.4, height: r, marginLeft: -r * 1.2, marginTop: -r / 2, borderRadius: '50%', opacity: 0.5 * Math.sin(Math.PI * u) * e, background: 'radial-gradient(closest-side,rgba(205,170,120,1),rgba(205,170,120,0))' }} />; }) : null}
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
      <MarginVines t={t} at={page.at + 1.0} />
      {page.pop ? <Pop t={t} at={page.pop} base={page.file!} /> : null}
      {false && wm && !(page.accents ?? []).some((a) => ['icons', 'caravan', 'quill'].includes(a.kind)) ? <div style={{ position: 'absolute', top: 760, left: wm.corner === 'bl' ? 40 : SW - 40 - 160 }}><Watermark t={t} kind={wm.kind} size={160} /></div> : null}
      {(page.accents ?? []).map((a, i) => <AccentView key={i} a={a} t={t} page={page} />)}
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
    <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(1500px 1150px at ${side === 'L' ? 1180 : 380}px 120px,rgba(255,236,190,.10) 0%,rgba(120,70,20,0) 42%,rgba(70,34,6,.34) 100%)` }} />
  </div>
);

/** Blank/ornamental leaf face used by fluttering leaves and the lifted page corner. */
export const PaperFace: React.FC<{ side: 'L' | 'R'; children?: React.ReactNode }> = ({ side, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: G.pageW, height: G.pageH, overflow: 'hidden', background: `${C.parchment} url(${staticFile('perqament.jpg')}) ${side === 'L' ? '0%' : '100%'} 50% / ${SW}px ${SH}px` }}>
    {children}
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${side === 'L' ? 270 : 90}deg,rgba(70,40,10,.5) 0,rgba(70,40,10,.15) 40px,rgba(70,40,10,0) 110px)${side === 'L' ? ', linear-gradient(90deg,rgba(255,245,220,.10),rgba(0,0,0,0) 30%)' : ', linear-gradient(270deg,rgba(0,0,0,.08),rgba(0,0,0,0) 30%)'}` }} />
    <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(1500px 1150px at ${side === 'L' ? 1180 : 380}px 120px,rgba(255,236,190,.10) 0%,rgba(120,70,20,0) 42%,rgba(70,34,6,.34) 100%)` }} />
  </div>
);
