import '@fontsource/playfair-display/400.css'; import '@fontsource/playfair-display/400-italic.css'; import '@fontsource/playfair-display/700.css'; import '@fontsource/playfair-display/900.css';
import '@fontsource/cormorant-garamond/500.css'; import '@fontsource/cormorant-garamond/500-italic.css'; import '@fontsource/cormorant-garamond/600-italic.css'; import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/montserrat/500.css'; import '@fontsource/montserrat/600.css'; import '@fontsource/montserrat/700.css';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, spring, staticFile, continueRender, delayRender } from 'remotion';
import sizes from './assets.json';
import { FPS, H, W } from './timeline';

export const C = { gold: '#E5C130', deep: '#C5A059', ink: '#0B0A09', red: '#D8342B', cream: '#F7F1E1' };
export const F = { big: '"Playfair Display"', small: '"Cormorant Garamond"', hud: 'Montserrat' };
export const A = {
  coins: 'Gold_coins_falling_vertically_7961a5a6', suitcase: 'Leather_suitcase_opening_in_air_f2392fb8', watch: 'Gold_pocket_watch_spinning_f0e794a7',
  hourglass: 'Hourglass_flipping_and_pouring_sand_2a8a917b', polaroid: 'Polaroid_cards_sliding_on_string_8487ffcf', phone: 'Smartphone_floating_and_tilting_7a0dce74',
  cards: 'Vintage_paper_cards_sliding_into…_94ee1ef1', calendar: 'Calendar_paper_sheets_tearing_off_43c31ec2', gears: 'Clock_hand_and_gears_spinning_a9369bd1',
  pendulum: 'Brass_clock_pendulum_swinging_ra…_10b3f995', chains: 'Gold_chains_and_balance_scale_0c7a5051', mirror: 'Cracks_spreading_across_vintage_…_cf53d70d',
  candle: 'Candle_flame_extinguishes_with_s…_d001d55a', bust: 'Marble_statue_bust_rotating_bdeff934', book: 'Leather_book_opening_in_air_6349ad0a',
  crown: 'Royal_crown_rotating_and_descending_f0be0664', lantern: 'Antique_brass_lantern_swaying_3199a16c', key: 'Gold_key_rotating_on_green_a6df5f63',
  hand: 'Hand_sand', quran: 'Quran_rehal', rug: 'Prayer_rug',
};
export const SHADOW = 'drop-shadow(0px 25px 35px rgba(0,0,0,0.45))';
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** the house spring, on a clock in seconds */
export const spr = (t: number, damping = 14, stiffness = 110) => (t <= 0 ? 0 : spring({ frame: t * FPS, fps: FPS, config: { damping, stiffness } }));

/** Waits until every font (with the Azerbaijani letters) is loaded: measuring and rendering are then exact. */
export const useFonts = () => {
  const [ok, set] = useState(false); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const s = 'AƏəıİöÖüÜğĞçÇşŞ0123';
    Promise.all(['400', 'italic 400', '700', '900'].map((w) => `${w} 80px ${F.big}`).concat(['500', 'italic 500', 'italic 600', '700'].map((w) => `${w} 80px ${F.small}`), ['500', '600', '700'].map((w) => `${w} 80px ${F.hud}`)).map((f) => document.fonts.load(f, s)))
      .then(() => { set(true); continueRender(h); });
  }, [h]);
  return ok;
};
let ctx: CanvasRenderingContext2D | null = null;
export const fit = (text: string, width: number, max: number, font = F.big, weight = 900, spacing = -0.03) => {
  ctx = ctx ?? document.createElement('canvas').getContext('2d')!; ctx.font = `${weight} 100px ${font}`;
  return Math.min(max, (width / (ctx.measureText(text).width + spacing * 100 * text.length)) * 100);
};

export const Obj: React.FC<{ name: string; w?: number; h?: number; x: number; y: number; r?: number; s?: number; sx?: number; o?: number; blur?: number; origin?: string; shadow?: boolean; bright?: number; fade?: number; children?: React.ReactNode }> =
  ({ name, w, h, x, y, r = 0, s = 1, sx = 1, o = 1, blur = 0, origin = '50% 50%', shadow = true, bright = 1, fade, children }) => {
    const [aw, ah] = (sizes as unknown as Record<string, [number, number]>)[name]; const ww = w ?? (h! * aw) / ah, hh = (ww * ah) / aw;     // x,y = centre
    return (
      <div style={{ position: 'absolute', left: x - ww / 2, top: y - hh / 2, width: ww, height: hh, opacity: o, transformOrigin: origin, transform: `rotate(${r}deg) scale(${s * sx},${s})`, filter: `${blur ? `blur(${blur}px) ` : ''}${bright !== 1 ? `brightness(${bright}) ` : ''}${shadow ? SHADOW : ''}` || undefined }}>
        <Img src={staticFile(`assets/${name}.png`)} style={{ width: '100%', height: '100%', display: 'block', ...(fade ? { WebkitMaskImage: `linear-gradient(180deg,transparent 0%,#000 ${fade}%)` } : {}) }} />{children}
      </div>
    );
  };
/** Front layer: springs up from the bottom (+650 -> 0), then floats. */
export const Rise: React.FC<React.ComponentProps<typeof Obj> & { t: number; at?: number; from?: number }> = ({ t, at = 0.1, from = 650, y, r = 0, ...p }) => {
  const k = spr(t - at); if (t < at) return null;
  return <Obj {...p} y={y + (1 - k) * from * 1.6 + Math.sin(t * 1.5) * 9} r={r + (1 - k) * 9 + Math.sin(t * 1.1) * 1.1} />;
};

const focus = (p: number, px = 12): React.CSSProperties => ({ opacity: clamp(p * 1.4), filter: p < 1 ? `blur(${(1 - p) * px}px)` : undefined });
/** Small line above the big word. */
export const Intro: React.FC<{ t: number; at?: number; text: string; y: number; color?: string; size?: number; italic?: boolean; lines?: boolean; width?: number; dx?: number; until?: number }> = ({ until = 1e9, dx = 0, t, at = 0.1, text, y, color = C.gold, size = 66, italic = true, lines, width = 900 }) => {
  const p = out((t - at) / 0.65) * (1 - ease((t - until) / 0.35)); if (p <= 0) return null; const l = lines ? out((t - at - 0.2) / 0.8) : 0;
  const fs = fit(text, lines ? width - 240 : width, size, F.small, 600, 0);
  const spike = (d: 1 | -1) => <svg width={105} height={8} style={{ transform: `scaleX(${l * d})`, transformOrigin: d > 0 ? '100% 50%' : '100% 50%', flex: 'none' }}><path d="M0 4L95 2.4L105 4L95 5.6Z" fill={color} /></svg>;
  return (
    <div style={{ position: 'absolute', left: dx, width: W, top: y - fs * 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `translateY(${(1 - p) * 26}px)`, ...focus(p) }}>
      {lines ? <div style={{ transformOrigin: '100% 50%' }}>{spike(1)}</div> : null}
      <span style={{ fontFamily: F.small, fontStyle: italic ? 'italic' : 'normal', fontWeight: 600, fontSize: fs, color, whiteSpace: 'nowrap', lineHeight: 1.4, fontVariantNumeric: 'lining-nums' }}>{text}</span>
      {lines ? <div style={{ transform: 'scaleX(-1)' }}>{spike(1)}</div> : null}
    </div>
  );
};
/** Middle layer: the huge word drops in from the top, tilted, and lands straight. */
export const Big: React.FC<{ t: number; at?: number; text: string; y: number; color?: string; max?: number; width?: number; stretch?: number; o?: number; drop?: boolean; glow?: boolean; dx?: number; until?: number }> =
  ({ until = 1e9, dx = 0, t, at = 0.1, text, y, color = C.gold, max = 400, width = 960, stretch = 1.3, o = 1, drop = true, glow }) => {
    if (t < at || t > until + 0.35) return null; const k = drop ? spr(t - at, 15, 105) : 1, p = out((t - at) / 0.5) * (1 - ease((t - until) / 0.35)), fs = fit(text, width, max);
    const grad = color === C.gold;
    return (
      <div style={{ position: 'absolute', left: dx, width: W, top: y - fs * 0.67, fontVariantNumeric: 'lining-nums', textAlign: 'center', opacity: o, transform: `translateY(${(1 - k) * -350}px) rotate(${(1 - k) * -7}deg)` }}>
        <div style={{ ...focus(p) }}>
          <div style={{ fontFamily: F.big, fontWeight: 900, fontSize: fs, lineHeight: 1.34, letterSpacing: '-0.03em', whiteSpace: 'nowrap', transform: `scaleY(${stretch})`, color,
            ...(grad ? { background: `linear-gradient(180deg,#FFF0A8 12%,${C.gold} 42%,#B98A17 82%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 8px 14px rgba(0,0,0,.45))${glow ? ' drop-shadow(0 0 34px rgba(229,193,48,.38))' : ''}` } : {}) }}>{text}</div>
        </div>
      </div>
    );
  };

// ── backgrounds ────────────────────────────────────────────────
export const Grain: React.FC<{ f: number; o?: number }> = ({ f, o = 0.07 }) => <AbsoluteFill style={{ backgroundImage: `url(${staticFile('assets/grain.png')})`, backgroundPosition: `${(Math.floor(f / 4) * 97) % 256}px ${(Math.floor(f / 4) * 61) % 256}px`, opacity: o, mixBlendMode: 'overlay' }} />;
export const White: React.FC<{ t: number; seed?: number; grey?: boolean }> = ({ t, seed = 0, grey }) => (
  <AbsoluteFill style={{ background: grey ? 'radial-gradient(75% 60% at 50% 42%,#EFEFEF,#C6C6C6 100%)' : 'radial-gradient(75% 60% at 50% 42%,#F6F6F6 20%,#D9D9D9 100%)' }}>
    <svg width={W} height={H} style={{ position: 'absolute' }}><g fill="none" stroke="#000" strokeWidth={1} opacity={0.15} transform={`rotate(${seed * 47 + t * 1.6} 540 900)`}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={i} cx={540 + 120 * Math.cos(i + seed)} cy={900 + 160 * Math.sin(i * 1.7)} rx={430 + i * 105} ry={260 + i * 118} transform={`rotate(${i * 24 + t * (i % 2 ? 1.5 : -1.1)} 540 900)`} />)}
      <circle cx={970} cy={900} r={5} fill="#000" /><circle cx={110} cy={1180} r={4} fill="#000" />
    </g></svg>
  </AbsoluteFill>
);
export const Black: React.FC<{ t: number; seed?: number; watch?: boolean; blurWatch?: number }> = ({ t, seed = 0, watch = true, blurWatch }) => {
  const d = ['M-60 420 C 380 250 1180 520 930 880 C 700 1210 60 1050 130 1420 C 190 1720 820 1640 1160 1810', 'M1140 300 C 640 330 -120 560 140 930 C 380 1270 1060 1130 960 1480 C 890 1720 340 1700 -60 1840', 'M-60 1560 C 330 1760 1010 1530 900 1180 C 800 860 120 960 110 640 C 100 330 760 240 1140 380'][seed % 3];
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(70% 45% at 50% 45%,#15110a,#050505 75%)' }}>
      {watch ? <Obj name={A.watch} h={1000} x={95 + 8 * Math.sin(t * 0.7)} y={330} r={-18 + 5 * Math.sin(t * 0.5) + t * 1.2} s={1 + 0.02 * Math.sin(t * 1.3)} o={0.5} blur={blurWatch ?? 2.5 + 2.5 * Math.sin(t * 0.6 + seed)} shadow={false} bright={0.75} /> : null}
      <svg width={W} height={H} style={{ position: 'absolute' }}><path d={d} fill="none" stroke={C.gold} strokeWidth={14} opacity={0.06} /><path d={d} fill="none" stroke={C.gold} strokeWidth={2.6} strokeDasharray="12 10" strokeDashoffset={-t * 46} opacity={0.72} /></svg>
    </AbsoluteFill>
  );
};
export const Grid: React.FC<{ t: number; word: string }> = ({ t, word }) => (
  <AbsoluteFill style={{ background: '#0E0C0A', overflow: 'hidden' }}>
    <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${(t * 8) % 90}px` }} />
    <div style={{ position: 'absolute', top: 215, left: -260 + t * 62, fontFamily: F.big, fontWeight: 900, fontVariantNumeric: 'lining-nums', fontSize: 330, letterSpacing: '-0.02em', color: 'rgba(255,255,255,.15)', whiteSpace: 'nowrap' }}>{word}</div>
    <AbsoluteFill style={{ background: `radial-gradient(48% 30% at 92% 6%,rgba(255,244,214,${0.75 + 0.06 * Math.sin(t * 2)}),rgba(229,180,80,.34) 34%,rgba(0,0,0,0) 74%)` }} />
    {[[760, 330, 70, .2], [610, 500, 34, .16], [420, 720, 120, .07]].map(([x, y, r, o], i) => <div key={i} style={{ position: 'absolute', left: x - r + t * 5 * (i + 1), top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle,rgba(255,220,150,${o}) 55%,rgba(255,220,150,0) 72%)` }} />)}
  </AbsoluteFill>
);
export const GoldBlack: React.FC<{ t: number; k?: number; y?: number }> = ({ t, k = 1, y = 52 }) => (
  <AbsoluteFill style={{ background: '#050505' }}>
    <AbsoluteFill style={{ opacity: k * (0.86 + 0.06 * Math.sin(t * 1.4)), background: `radial-gradient(85% 52% at 50% ${y}%,#C5A059 0%,#7a5f2c 28%,#2b210f 58%,#050505 100%)` }} />
    <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible', opacity: 0.13 * k, transform: `rotate(${t * 2}deg)`, transformOrigin: `540px ${y * 19.2}px` }}>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M540 ${y * 19.2}L${540 + 2600 * Math.cos(i * 0.2618)} ${y * 19.2 + 2600 * Math.sin(i * 0.2618)}L${540 + 2600 * Math.cos(i * 0.2618 + 0.07)} ${y * 19.2 + 2600 * Math.sin(i * 0.2618 + 0.07)}Z`} fill="#FFE7A8" />)}</svg>
  </AbsoluteFill>
);
/** small things drifting in from the right edge on black scenes */
export const Drift: React.FC<{ t: number; items: string[]; seed?: number; n?: number; size?: number }> = ({ t, items, seed = 1, n = 5, size = 90 }) => <>{Array.from({ length: n }, (_, i) => {
  const a = Math.sin(i * 12.9 + seed * 78.2) * 43758.5, q = a - Math.floor(a), deep = i % 2;
  return <Obj key={i} name={items[i % items.length]} w={size * (0.55 + q * 0.9)} x={1120 - ((t * (26 + q * 30) + i * 97) % 420)} y={380 + ((i * 283 + q * 120) % 1240) + 14 * Math.sin(t + i)} r={q * 360 + t * (18 + q * 25)} o={0.75} blur={deep ? 5 : 1} />;
})}</>;
export const Dust: React.FC<{ t: number; n?: number; o?: number }> = ({ t, n = 34, o = 0.7 }) => <svg width={W} height={H} style={{ position: 'absolute', opacity: o }}>{Array.from({ length: n }, (_, i) => {
  const a = Math.sin(i * 91.7) * 9973, q = a - Math.floor(a), b = Math.sin(i * 37.1) * 7919, v = b - Math.floor(b);
  return <circle key={i} cx={q * W + 26 * Math.sin(t * 0.6 + i)} cy={H - ((v * H + t * (22 + q * 40)) % H)} r={1.2 + v * 3} fill="#FFDF8A" opacity={0.25 + 0.45 * Math.abs(Math.sin(t * 1.3 + i))} />;
})}</svg>;
