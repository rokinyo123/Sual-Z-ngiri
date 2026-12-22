import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { C, FONT, G, clamp, easeInOut } from './theme';
import { AUDIO, COVER, COVER_OPEN, FPS, PAGES, PAGE_SOUND, TURN } from './pagesData';
import { hasStatic } from './media';
import { LiveEdge, PageTurn, turnShadows } from './components/PageTurn';
import { PageFace, PaperFace } from './components/Spread';
import { CoverFront, Leather } from './components/Cover';
import { BlankLeaf } from './components/InkArt';
import { AmbientLampGlow } from './components/AmbientLampGlow';

const LEAD = 1.0;                       // a turn starts LEAD s before its sentence → lands ~0.2 s after
export const timeline = () => {
  const openStart = COVER.openAt, openEnd = openStart + COVER_OPEN;
  const turns = PAGES.slice(1).map((p) => p.at - LEAD);   // PAGES[0] is opened by the cover
  const closeStart = COVER.closeAt ?? Infinity;
  return { openStart, openEnd, turns, closeStart };
};

/** Page block: the pile gets thinner on the right and thicker on the left as the book is read. */
const Edges: React.FC<{ k: number }> = ({ k }) => (
  <>
    {([['L', 6 + 10 * k], ['R', 16 - 10 * k]] as const).map(([s, w]) => (
      <div key={s} style={{ position: 'absolute', left: s === 'L' ? 20 - w : G.bookW - 20, top: G.pageTop + 3, width: w, height: G.pageH, borderRadius: 3,
        background: 'repeating-linear-gradient(90deg,#efe0b4 0 1.5px,#b99b62 1.5px 2.6px)', boxShadow: 'inset 0 0 6px rgba(0,0,0,.35)' }} />
    ))}
    <div style={{ position: 'absolute', left: 20, top: G.pageTop + G.pageH - 1, width: G.pageW * 2, height: 13, background: 'repeating-linear-gradient(0deg,#efe0b4 0 1.5px,#b99b62 1.5px 2.6px)', borderRadius: '0 0 5px 5px' }} />
  </>
);
const FLUTTER = 0.17;                    // delay between leaves when several turn together (chapter change)
const Ribbon: React.FC<{ t: number }> = ({ t }) => {
  const a = 5 * Math.sin(t * 1.1), b = 4 * Math.sin(t * 1.7 + 1);
  return <svg width={60} height={130} style={{ position: 'absolute', left: G.spine - 12, top: G.pageTop + G.pageH - 4, overflow: 'visible' }}><path d={`M0 0Q${4 + a} 26 ${b} 58L${-4 + b} 78L${8 + b} 70L${18 + b} 80Q${22 + a} 34 18 0Z`} fill="#8c2416" stroke="#5a130a" strokeWidth={1.5} /></svg>;
};

export const Kitab: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / FPS;
  const { openStart, openEnd, turns, closeStart } = timeline();
  const end = durationInFrames / FPS;
  const span = (s: number) => ({ from: s === 0 ? openStart : turns[s - 1], to: s < turns.length ? turns[s] + TURN : end });

  // which spread / which turn
  const pOpen = clamp((t - openStart) / COVER_OPEN);
  let cur = 0, turnK = -1, pTurn = 0;
  for (let k = 0; k < turns.length; k++) {
    if (t >= turns[k]) { cur = k + 1; if (t < turns[k] + TURN) { turnK = k + 1; pTurn = (t - turns[k]) / TURN; } }
  }
  const turning = turnK > 0;
  const leftS = turning ? turnK - 1 : cur;
  const rightS = cur;
  const sh = turning ? turnShadows(pTurn) : null;

  const pClose = clamp((t - closeStart) / COVER_OPEN);
  const closed = pOpen <= 0 || pClose >= 1;
  const openBook = pOpen >= 1 && pClose <= 0;
  const shift = -G.spine / 2 * (1 - easeInOut(pOpen)) - G.spine / 2 * easeInOut(pClose);
  const flicker = 1 + 0.025 * Math.sin(t * 7.3) + 0.02 * (random(`fl-${Math.floor(t * 8)}`) - 0.5);
  const footprint = G.bookW - (G.bookW / 2) * (1 - easeInOut(pOpen)) - (G.bookW / 2) * easeInOut(pClose);
  const fade = clamp(t / 0.7) * clamp((end - t) / 1.0);

  // ── life of the paper ──
  const nextTurn = turning ? 99 : (turns.find((x) => x > t) ?? 99) - t;
  const landed = cur === 0 ? t - openEnd - 0.5 : t - turns[cur - 1] - TURN;
  const breathe = 1.7 + 0.9 * Math.sin(t * 1.25) + 0.5 * Math.sin(t * 2.3 + 1);
  const peel = breathe + 12 * easeInOut(clamp(1 - nextTurn / 0.75));             // the corner is lifted before the turn
  const settle = landed > 0 ? 9 * Math.exp(-landed * 2.6) * Math.abs(Math.cos(landed * 6.5)) : 9;
  const chapterTurn = turning && PAGES[turnK].kind === 'chapter';
  const blank = (side: 'L' | 'R', blue = false) => <PaperFace side={side}><BlankLeaf side={side} blue={blue} /></PaperFace>;
  // leaves that follow the cover when it opens
  const intro = [openStart + 0.75, openStart + 0.95].map((s0) => (t - s0) / 1.15);
  const introOn = pOpen > 0 && intro[1] < 1;
  const cam = { x: 7 * Math.sin(t * 0.21), y: 4 * Math.sin(t * 0.27 + 1), ry: 1.5 * Math.sin(t * 0.19), rx: 10.5 + 0.9 * Math.sin(t * 0.16 + 2) };   // floating camera, size never changes
  const page = (side: 'L' | 'R', s: number) => <PageFace side={side} s={s} t={t} times={span(s)} />;

  return (
    <AbsoluteFill style={{ background: '#0c0704', fontFamily: FONT }}>
      <Img src={staticFile('masa.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <AbsoluteFill style={{ background: `radial-gradient(55% 65% at 80% 8%,rgba(255,176,90,${0.18 * flicker}),rgba(0,0,0,0) 62%)` }} />
      {/* soft shadow of the book on the desk */}
      <div style={{ position: 'absolute', left: 960 - footprint / 2 + 30, top: 120, width: footprint, height: 900, borderRadius: 40, background: 'rgba(0,0,0,.6)', filter: 'blur(40px)' }} />

      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '50% 28%' }}>
        <div style={{ position: 'absolute', left: (1920 - G.bookW) / 2, top: (1080 - G.bookH) / 2 + 6, width: G.bookW, height: G.bookH,
          transformStyle: 'preserve-3d', transform: `translate(${cam.x}px,${cam.y}px) scale(0.945) translateX(${shift}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg)` }}>
          {/* boards */}
          <Leather w={G.spine} h={G.bookH} radius="4px 14px 14px 4px" style={{ left: G.spine }} />
          {openBook ? <Leather w={G.spine} h={G.bookH} radius="14px 4px 4px 14px" style={{ left: 0 }} /> : null}
          {openBook ? <Ribbon t={t} /> : null}
          {openBook ? <Edges k={cur / PAGES.length} /> : <div style={{ position: 'absolute', left: G.bookW - 20, top: G.pageTop + 4, width: 14, height: G.pageH - 8, background: 'repeating-linear-gradient(90deg,#eadba2 0 2px,#c9b374 2px 3px)' }} />}

          {/* static pages */}
          {pOpen > 0 && pClose < 1 ? (
            <div style={{ position: 'absolute', left: G.spine, top: G.pageTop }}>
              {introOn ? blank('R') : page('R', rightS)}
              {sh ? <div style={{ position: 'absolute', left: 0, top: 0, width: G.pageW, height: G.pageH, background: sh.right }} /> : null}
            </div>
          ) : null}
          {openBook ? (
            <div style={{ position: 'absolute', left: 20, top: G.pageTop }}>
              {introOn ? blank('L', intro[0] < 1) : chapterTurn && pTurn > 0.93 ? blank('L') : page('L', leftS)}
              {sh ? <div style={{ position: 'absolute', left: 0, top: 0, width: G.pageW, height: G.pageH, background: sh.left }} /> : null}
            </div>
          ) : null}
          {openBook && !introOn ? (
            <>
              {!turning ? <div style={{ position: 'absolute', left: G.spine, top: G.pageTop, transformStyle: 'preserve-3d' }}><LiveEdge side="R" angle={peel} pageW={G.pageW} h={G.pageH} face={<PaperFace side="R" />} /></div> : null}
              {!turning ? <div style={{ position: 'absolute', left: 20, top: G.pageTop, transformStyle: 'preserve-3d' }}><LiveEdge side="L" angle={breathe * 0.8 + settle} pageW={G.pageW} h={G.pageH} face={<PaperFace side="L" />} /></div> : null}
            </>
          ) : null}
          {/* spine shadow */}
          {openBook ? <div style={{ position: 'absolute', left: G.spine - 26, top: G.pageTop, width: 52, height: G.pageH, background: 'linear-gradient(90deg,rgba(40,20,5,0),rgba(40,20,5,.35),rgba(40,20,5,0))' }} /> : null}

          {/* closed cover */}
          {closed ? <div style={{ position: 'absolute', left: G.spine, top: 0, width: G.spine, height: G.bookH, transform: 'translateZ(2px)' }}><CoverFront t={t} /></div> : null}
          {/* cover opening (rigid board) */}
          <PageTurn progress={pOpen >= 1 ? 1 : pOpen} x={G.spine} top={0} w={G.spine} h={G.bookH} strips={1} curl={0} radius={14}
            front={<CoverFront t={t} />}
            back={<div style={{ position: 'absolute', inset: 0 }}><Leather w={G.spine} h={G.bookH} radius="14px 4px 4px 14px" /><div style={{ position: 'absolute', left: 20, top: G.pageTop }}>{blank('L', true)}</div></div>} />
          {intro.map((p, i) => p > 0 && p < 1 ? <PageTurn key={i} progress={p} x={G.spine} top={G.pageTop} w={G.pageW} h={G.pageH} strips={10} curl={7} z={3 - i} front={blank('R')} back={i === 0 ? blank('L') : page('L', 0)} /> : null)}
          {/* closing at the end: the left board (with the last left page) swings back over the book */}
          {pClose > 0 && pClose < 1 ? (
            <PageTurn progress={1 - pClose} x={G.spine} top={0} w={G.spine} h={G.bookH} strips={1} curl={0} radius={14}
              front={<CoverFront t={t} />}
              back={<div style={{ position: 'absolute', inset: 0 }}><Leather w={G.spine} h={G.bookH} radius="14px 4px 4px 14px" /><div style={{ position: 'absolute', left: 20, top: G.pageTop }}>{page('L', cur)}</div></div>} />
          ) : null}
          {/* page turn (paper) */}
          {turning ? (chapterTurn ? [0, 1].map((i) => {
            const q = (t - turns[turnK - 1] - i * FLUTTER) / (TURN - FLUTTER);
            return q > 0 && q < 1 ? <PageTurn key={i} progress={q} x={G.spine} top={G.pageTop} w={G.pageW} h={G.pageH} strips={12} curl={6} z={3 - i} peel={peel}
              front={i ? blank('R') : page('R', turnK - 1)} back={i ? page('L', turnK) : blank('L')} /> : null;
          }) : (
            <PageTurn progress={pTurn} x={G.spine} top={G.pageTop} w={G.pageW} h={G.pageH} strips={12} curl={6} peel={breathe + 12}
              front={page('R', turnK - 1)} back={page('L', turnK)} />
          )) : null}
        </div>
      </AbsoluteFill>

      <AmbientLampGlow t={t} />
      <AbsoluteFill style={{ background: 'radial-gradient(120% 95% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)' }} />
      <div style={{ position: 'absolute', right: 36, bottom: 22, fontFamily: FONT, fontSize: 24, letterSpacing: 2, color: 'rgba(233,210,126,.55)' }}>@esgarow</div>
      <AbsoluteFill style={{ background: '#000', opacity: 1 - fade }} />

      <Audio src={staticFile(AUDIO.src)} startFrom={Math.round(AUDIO.start * FPS)} endAt={Math.round(AUDIO.end * FPS)} volume={AUDIO.volume} />
      {hasStatic('sfx_bed.wav') ? <Audio src={staticFile('sfx_bed.wav')} /> : hasStatic(PAGE_SOUND.file) ? (
        <>
          <Sequence from={Math.round(openStart * FPS)} durationInFrames={50}><Audio src={staticFile(PAGE_SOUND.file)} volume={PAGE_SOUND.volume * 0.9} playbackRate={0.8} /></Sequence>
          {isFinite(closeStart) ? <Sequence from={Math.round(closeStart * FPS)} durationInFrames={50}><Audio src={staticFile(PAGE_SOUND.file)} volume={PAGE_SOUND.volume * 0.9} playbackRate={0.8} /></Sequence> : null}
          {turns.map((ts, i) => (
            <Sequence key={i} from={Math.round(ts * FPS)} durationInFrames={45}><Audio src={staticFile(PAGE_SOUND.file)} volume={PAGE_SOUND.volume} /></Sequence>
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
