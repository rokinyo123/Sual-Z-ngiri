import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing, continueRender, delayRender } from "remotion";
import TL from "./timeline.json";

// ---------------- design tokens ----------------
const INK = "#2B1B12", GOLD = "#E3B256", GOLD_L = "#F6DFA4", CREAM = "#F7ECD2";
const SERIF = "Georgia, 'EBGaramond', serif", SANS = "'Inter', sans-serif";
const GLOW = "0 0 16px rgba(214,165,70,0.55), 0 0 2px rgba(120,80,20,0.6)";
const SH = "0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)";
const XF = 0.8;
type O = any;
const T = TL as unknown as { fps: number; duration: number; clips: { at: number; end: number; file: string }[]; parchment: { at: number; end: number }[]; overlays: O[] };
const FPS = T.fps;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.sin), outE = Easing.bezier(0.22, 1, 0.36, 1), back = Easing.out(Easing.back(1.8));
const L = (x: number, a: number, b: number, p: number, q: number, e = io) => interpolate(x, [a, b], [p, q], { ...C, easing: e });
const env = (t: number, a: number, b: number, fi = 0.5, fo = 0.6) => Math.min(L(t, a, a + fi, 0, 1), L(t, b - fo, b, 1, 0));

const _fh = delayRender("fonts");
Promise.all([["EBGaramond", "fonts/EBGaramond.ttf", "400 800"], ["Inter", "fonts/Inter.ttf", "100 900"]].map(([n, f, w]) =>
  new FontFace(n, `url(${staticFile(f)})`, { weight: w }).load().then((ff) => (document.fonts as any).add(ff))))
  .then(() => continueRender(_fh)).catch(() => continueRender(_fh));

// ---------------- helpers ----------------
const inkMask = (t: number, a: number, d: number) => { const p = L(t, a, a + d, -25, 125, Easing.inOut(Easing.quad)); return `linear-gradient(90deg,#000 ${p}%,transparent ${p + 25}%)`; };
const Ink: React.FC<{ t: number; a: number; d?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, a, d = 1.1, style, children }) => {
  const m = inkMask(t, a, d); const bleed = L(t, a, a + d + 0.6, 6, 0);
  return <div style={{ WebkitMaskImage: m, maskImage: m, filter: `blur(${bleed * 0.12}px)`, ...style }}>{children}</div>;
};
const Draw: React.FC<{ t: number; a: number; d?: number; w: number; color?: string; h?: number }> = ({ t, a, d = 0.9, w, color = GOLD, h = 3 }) => (
  <div style={{ width: w * L(t, a, a + d, 0, 1, outE), height: h, background: `linear-gradient(90deg, transparent, ${color}, transparent)`, margin: "0 auto" }} />
);
const Ornament: React.FC<{ t: number; a: number; color?: string }> = ({ t, a, color = INK }) => {
  const k = L(t, a, a + 1.0, 0, 1, outE);
  return (<svg width={520} height={30} viewBox="0 0 520 30" style={{ display: "block", margin: "14px auto" }}>
    <path d="M10 15 H220 M300 15 H510" stroke={color} strokeWidth={2} strokeDasharray="500" strokeDashoffset={500 * (1 - k)} opacity={0.75} />
    <path d="M260 3 L272 15 L260 27 L248 15 Z" fill={color} opacity={k * 0.8} />
    <circle cx={232} cy={15} r={3} fill={color} opacity={k * 0.7} /><circle cx={288} cy={15} r={3} fill={color} opacity={k * 0.7} /></svg>);
};
const out = (t: number, b: number, d = 0.7) => { const k = L(t, b - d, b, 0, 1); return { opacity: 1 - k, filter: `blur(${k * 9}px)`, transform: `scale(${1 + k * 0.03})` }; };

// ---------------- overlay kinds ----------------
const K: Record<string, React.FC<{ o: O; t: number }>> = {
  inkTitle: ({ o, t }) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...out(t, o.end) }}>
      <Ink t={t} a={o.at} d={1.4}><div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 132, letterSpacing: 8, color: INK, textShadow: GLOW }}>{o.text}</div></Ink>
      <Ornament t={t} a={o.at + 1.0} />
      <Ink t={t} a={o.subAt} d={1.6}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: INK, opacity: 0.88 }}>{o.sub}</div></Ink>
    </AbsoluteFill>),
  chapter: ({ o, t }) => {
    const k = L(t, o.at, o.at + 1.2, 0, 1, outE);
    return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...out(t, o.end + 0.1, 0.8) }}>
      <svg width={210} height={210} viewBox="0 0 210 210"><circle cx={105} cy={105} r={92} fill="none" stroke={INK} strokeWidth={3} strokeDasharray={580} strokeDashoffset={580 * (1 - k)} opacity={0.8} />
        <text x={105} y={140} textAnchor="middle" fontFamily="EBGaramond, Georgia, serif" fontWeight={700} fontSize={110} fill={INK} opacity={L(t, o.at + 0.4, o.at + 1.1, 0, 1)}>{o.num}</text></svg>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 18, color: INK, opacity: L(t, o.at + 0.6, o.at + 1.2, 0, 0.8), marginTop: 10 }}>FƏSİL</div>
      <Ink t={t} a={o.at + 0.9} d={1.3}><div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 76, color: INK, textShadow: GLOW, marginTop: 18 }}>{o.text}</div></Ink>
    </AbsoluteFill>);
  },
  location: ({ o, t }) => {
    const e = env(t, o.at, o.end, 0.6, 0.7); const n = Math.floor(L(t, o.at + 1.2, o.at + 2.6, 0, o.coords.length, Easing.linear));
    return (<div style={{ position: "absolute", left: 110, bottom: 150, opacity: e }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width={34} height={46} viewBox="0 0 34 46" style={{ transform: `translateY(${(1 - L(t, o.at, o.at + 0.7, 0, 1, back)) * -30}px)` }}><path d="M17 1C8 1 1 8 1 17c0 12 16 28 16 28s16-16 16-28C33 8 26 1 17 1z" fill={GOLD} /><circle cx={17} cy={17} r={6} fill="#1a1208" /></svg>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 96, letterSpacing: L(t, o.at, o.at + 1.4, 40, 14, outE), color: CREAM, textShadow: SH }}>{o.text}</div>
      </div>
      <div style={{ width: 460 * L(t, o.at + 0.4, o.at + 1.3, 0, 1, outE), height: 2, background: GOLD, margin: "6px 0 12px" }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: GOLD_L, textShadow: SH, opacity: L(t, o.at + 0.8, o.at + 1.4, 0, 1) }}>{o.sub}</div>
      <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 4, color: "rgba(255,255,255,.75)", marginTop: 8, textShadow: SH }}>{o.coords.slice(0, n)}<span style={{ opacity: n < o.coords.length ? 1 : 0 }}>▍</span></div>
    </div>);
  },
  caption: ({ o, t }) => {
    const e = env(t, o.at, o.end, 0.5, 0.6);
    return (<div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", opacity: e, transform: `translateY(${(1 - L(t, o.at, o.at + 0.6, 0, 1, outE)) * 16}px)` }}>
      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: CREAM, textShadow: SH }}>{o.text} </span>
      {o.hi && <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: GOLD_L, textShadow: SH + ", 0 0 22px rgba(227,178,86,.6)", opacity: L(t, o.hiAt, o.hiAt + 0.5, 0, 1) }}>{o.hi}</span>}
    </div>);
  },
  chips: ({ o, t }) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: env(t, o.at, o.end, 0.3, 0.6) }}>
      {o.words.map((w: string, i: number) => { const k = L(t, o.times[i], o.times[i] + 0.5, 0, 1, back); return (<React.Fragment key={i}>
        {i > 0 && <span style={{ color: GOLD, fontSize: 30, opacity: k }}>◆</span>}
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, letterSpacing: 6, color: CREAM, textShadow: SH + `, 0 0 ${24 * (1 - L(t, o.times[i] + 0.3, o.times[i] + 1.2, 0, 1))}px rgba(227,178,86,.9)`, opacity: k, transform: `scale(${0.6 + 0.4 * k})`, display: "inline-block" }}>{w}</span>
      </React.Fragment>); })}
    </div>),
  quote: ({ o, t }) => {
    const e = env(t, o.at, o.end, 0.6, 0.7); const [pre, post] = o.text.split(o.hi);
    return (<div style={{ position: "absolute", left: 160, right: 160, top: 120, textAlign: "center", opacity: e }}>
      <div style={{ fontFamily: SERIF, fontSize: 150, color: GOLD, lineHeight: 0.6, opacity: 0.8 }}>“</div>
      <Ink t={t} a={o.at} d={1.8}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 62, color: CREAM, textShadow: SH }}>{pre}<span style={{ color: GOLD_L, fontWeight: 700 }}>{o.hi}</span>{post}</div></Ink>
      <div style={{ marginTop: 10 }}><Draw t={t} a={o.at + 2.0} w={620} /></div>
    </div>);
  },
  nameCard: ({ o, t }) => {
    const e = env(t, o.at, o.end, 0.3, 0.7);
    return (<div style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center", opacity: e }}>
      <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 150, letterSpacing: 26, filter: "drop-shadow(0 4px 18px rgba(0,0,0,.85))" }}>
        {o.text.split("").map((ch: string, i: number) => <span key={i} style={{ opacity: L(t, o.at + i * 0.09, o.at + i * 0.09 + 0.4, 0, 1), display: "inline-block",
          background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD} 60%, #9C6B23)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          transform: `translateY(${(1 - L(t, o.at + i * 0.09, o.at + i * 0.09 + 0.5, 0, 1, outE)) * 30}px)` }}>{ch}</span>)}</div>
      <Draw t={t} a={o.at + 0.8} w={700} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: CREAM, textShadow: SH, marginTop: 12, opacity: L(t, o.subAt, o.subAt + 0.6, 0, 1), letterSpacing: L(t, o.subAt, o.subAt + 1.5, 8, 2, outE) }}>{o.sub}</div>
    </div>);
  },
  bigNumber: ({ o, t }) => {
    const v = Math.round(L(t, o.at + 0.2, o.at + 1.6, o.num - 41, o.num, Easing.out(Easing.cubic))); const k = L(t, o.at, o.at + 1.4, 0, 1, outE);
    return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...out(t, o.end, 0.7) }}>
      <div style={{ fontFamily: SANS, fontSize: 34, letterSpacing: 14, color: INK, opacity: L(t, o.at, o.at + 0.6, 0, 0.75) }}>{o.pre.toUpperCase()}</div>
      <div style={{ position: "relative" }}>
        <svg width={620} height={300} viewBox="0 0 620 300" style={{ position: "absolute", left: -60, top: -20 }}><ellipse cx={310} cy={150} rx={290} ry={128} fill="none" stroke={INK} strokeWidth={3} strokeDasharray={1400} strokeDashoffset={1400 * (1 - k)} opacity={0.55} /></svg>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 230, color: INK, textShadow: GLOW, letterSpacing: 6 }}>{v}</div>
      </div>
      <Ink t={t} a={o.at + 1.5} d={1.0}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: INK }}>{o.post}</div></Ink>
    </AbsoluteFill>);
  },
  engraved: ({ o, t }) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", opacity: env(t, o.at, o.end, 0.5, 0.6) }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 14, color: "rgba(255,255,255,.85)", textShadow: SH }}>{o.lead.toUpperCase()}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 60, marginTop: 22 }}>
        {o.words.map((w: string, i: number) => { const k = L(t, o.times[i], o.times[i] + 0.35, 0, 1, outE); return (
          <div key={i} style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 96, letterSpacing: 8, background: "linear-gradient(180deg,#fff7e0,#c9c3b5 45%,#6f6a60 55%,#e8e2d2)", WebkitBackgroundClip: "text", color: "transparent",
            filter: "drop-shadow(0 3px 2px rgba(0,0,0,.9)) drop-shadow(0 0 14px rgba(0,0,0,.6))", opacity: k, transform: `scale(${1.5 - 0.5 * k})` }}>{w}</div>); })}
      </div>
    </div>),
  strike: ({ o, t }) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 70, opacity: env(t, o.at, o.end, 0.5, 0.6) }}>
      {o.words.map((w: string, i: number) => { const s = L(t, o.times[i] + 0.25, o.times[i] + 0.75, 0, 1, outE); const a = L(t, o.times[i] - 0.4, o.times[i], 0, 1); return (
        <div key={i} style={{ position: "relative", opacity: a }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 88, color: CREAM, textShadow: SH, opacity: 1 - 0.45 * s }}>{w}</div>
          <svg width="110%" height={40} viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", left: "-5%", top: "38%" }}>
            <path d="M0 24 Q50 10 100 18" stroke="#B3261E" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - s)} /></svg>
        </div>); })}
    </div>),
  values: ({ o, t }) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", opacity: env(t, o.at, o.end, 0.5, 0.6) }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 14, color: CREAM, textShadow: SH }}>{o.lead.toUpperCase()}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 46, marginTop: 20 }}>
        {o.words.map((w: string, i: number) => { const k = L(t, o.times[i], o.times[i] + 0.6, 0, 1, outE); const g = 1 - L(t, o.times[i] + 0.4, o.times[i] + 1.6, 0, 1); return (
          <div key={i} style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 80, color: GOLD_L, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: SH + `, 0 0 ${10 + 30 * g}px rgba(240,190,90,${0.5 + 0.4 * g})` }}>{w}</div>); })}
      </div>
    </div>),
  list: ({ o, t }) => (
    <div style={{ position: "absolute", left: 120, top: 170, opacity: env(t, o.at - 0.3, o.end, 0.5, 0.7), background: "linear-gradient(90deg, rgba(10,6,2,.72), rgba(10,6,2,0))", padding: "28px 120px 28px 40px", borderLeft: `3px solid ${GOLD}` }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 12, color: GOLD, marginBottom: 18 }}>{o.lead.toUpperCase()}</div>
      {o.words.map((w: string, i: number) => { const k = L(t, o.times[i], o.times[i] + 0.5, 0, 1, outE); return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, margin: "10px 0", opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
          <span style={{ width: 52, height: 52, borderRadius: 26, border: `2px solid ${GOLD}`, color: GOLD_L, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{o.icons[i]}</span>
          <span style={{ fontFamily: SERIF, fontSize: 58, color: CREAM, textShadow: SH }}>{w}</span></div>); })}
    </div>),
  inkLine: ({ o, t }) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 200px", ...out(t, o.end, 0.6) }}>
      <Ink t={t} a={o.at} d={1.6}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: INK, textAlign: "center", textShadow: GLOW }}>{o.text}</div></Ink>
    </AbsoluteFill>),
  triad: ({ o, t }) => {
    const s = L(t, o.stampAt, o.stampAt + 0.35, 0, 1, Easing.out(Easing.quad));
    return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...out(t, o.end, 0.6) }}>
      {o.words.map((w: string, i: number) => (<Ink key={i} t={t} a={o.times[i]} d={1.1}><div style={{ fontFamily: SERIF, fontSize: 84, color: INK, margin: "6px 0", textShadow: GLOW }}>{w}</div></Ink>))}
      <div style={{ marginTop: 36, opacity: s, transform: `rotate(-6deg) scale(${2.2 - 1.2 * s})`, border: "6px solid #9E2A1E", borderRadius: 14, padding: "8px 34px",
        fontFamily: SERIF, fontWeight: 800, fontSize: 82, letterSpacing: 10, color: "#9E2A1E", mixBlendMode: "multiply", filter: "url(#rough)" }}>{o.stamp}</div>
    </AbsoluteFill>);
  },
  question: ({ o, t }) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 190px", ...out(t, o.end, 0.6) }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 260, color: INK, opacity: 0.12 * L(t, o.at, o.at + 1, 0, 1), position: "absolute", transform: `scale(${L(t, o.at, o.at + 5, 0.9, 1.1)})` }}>?</div>
      <Ink t={t} a={o.at + 0.1} d={2.6}><div style={{ fontFamily: SERIF, fontSize: 84, lineHeight: 1.3, color: INK, textAlign: "center", textShadow: GLOW }}>{o.text}</div></Ink>
    </AbsoluteFill>),
  finale: ({ o, t }) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...out(t, o.end, 1.0) }}>
      <Ink t={t} a={o.at} d={1.4}><div style={{ fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 104, color: INK, textShadow: GLOW }}>{o.text}</div></Ink>
      <div style={{ marginTop: 20 }}><Draw t={t} a={o.at + 1.3} d={1.0} w={760} color={INK} h={3} /></div>
    </AbsoluteFill>),
};

// ---------------- layers ----------------
const TRANS = ["blot", "wipe", "blot", "dissolve"];
const Clip: React.FC<{ c: { at: number; end: number; file: string }; i: number; t: number }> = ({ c, i, t }) => {
  const a0 = c.at - XF; if (t < a0 || t > c.end + XF) return null;
  const p = L(t, a0, c.at, 0, 1, Easing.inOut(Easing.quad)); const kind = TRANS[i % TRANS.length];
  const mask = kind === "blot" ? `radial-gradient(circle at ${45 + (i * 13) % 20}% ${45 + (i * 7) % 15}%, #000 ${p * 120 - 20}%, transparent ${p * 120 + 5}%)`
    : kind === "wipe" ? `linear-gradient(110deg, #000 ${p * 140 - 30}%, transparent ${p * 140 - 5}%)` : "none";
  const z = interpolate(t, [a0, c.end + XF], [1.08, 1.0], C) * 1.0; const px = interpolate(t, [a0, c.end + XF], [i % 2 ? -14 : 14, i % 2 ? 14 : -14], C);
  return (
    <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask, opacity: kind === "dissolve" ? p : 1 }}>
      <Sequence from={Math.round(a0 * FPS)} durationInFrames={Math.round((c.end + XF - a0) * FPS) + 1} layout="none">
        <OffthreadVideo src={staticFile(c.file)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translateX(${px}px)`, filter: "sepia(0.12) contrast(1.06) saturate(1.04)" }} />
      </Sequence>
    </AbsoluteFill>);
};
const Parchment: React.FC<{ t: number }> = ({ t }) => {
  const r = T.parchment.find((x) => t >= x.at - XF && t < x.end + XF); if (!r) return null;
  const p = r.at < 0.05 ? 1 : L(t, r.at - XF, r.at, 0, 1);
  const q = L(t, r.end - 0.05, r.end + XF, 1, 0);
  const mask = `radial-gradient(circle at 50% 50%, #000 ${p * 130 - 25}%, transparent ${p * 130}%)`;
  return (<AbsoluteFill style={{ WebkitMaskImage: p < 1 ? mask : "none", maskImage: p < 1 ? mask : "none", opacity: q }}>
    <Img src={staticFile("perqament.jpg")} style={{ width: "100%", height: "100%", transform: `scale(${interpolate(t, [r.at, r.end], [1.0, 1.05], C)})` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(60,35,10,0.45) 100%)" }} />
  </AbsoluteFill>);
};
const P = Array.from({ length: 90 }, (_, i) => { const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 1920, y: r(2) * 1080, vx: (r(3) - 0.5) * 16, vy: -5 - r(4) * 15, s: 0.7 + r(5) * 2.6, ph: r(6) * 6.28, tw: 0.6 + r(7) * 1.6 }; });
const Dust: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext("2d")!; c.clearRect(0, 0, 1920, 1080);
    for (const p of P) { const x = ((p.x + p.vx * t) % 1920 + 1920) % 1920, y = ((p.y + p.vy * t) % 1080 + 1080) % 1080; const a = 0.15 + 0.32 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph));
      const g = c.createRadialGradient(x, y, 0, x, y, p.s * 3); g.addColorStop(0, `rgba(255,214,130,${a})`); g.addColorStop(1, "rgba(255,214,130,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, p.s * 3, 0, 6.29); c.fill(); } }, [t]);
  return <canvas ref={ref} width={1920} height={1080} style={{ position: "absolute", inset: 0 }} />;
};
const Grain: React.FC<{ t: number }> = ({ t }) => (
  <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * FPS) % 50} /></filter>
    <rect width="100%" height="100%" filter="url(#g)" />
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter>
  </svg>);
const Leak: React.FC<{ t: number }> = ({ t }) => {
  const ts = [...T.clips.map((c) => c.at), ...T.parchment.map((p) => p.at)]; let k = 0;
  for (const a of ts) k = Math.max(k, Math.max(0, 1 - Math.abs(t - a) / 0.9));
  return <AbsoluteFill style={{ opacity: k * 0.35, mixBlendMode: "screen", background: `radial-gradient(60% 80% at ${20 + k * 50}% 30%, rgba(255,180,90,.9), rgba(255,120,40,0) 70%)` }} />;
};

export const Perqament: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const fade = Math.min(L(t, 0, 0.6, 0, 1), L(t, T.duration - 1.0, T.duration, 1, 0));
  return (
    <AbsoluteFill style={{ background: "#120c06" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {T.clips.map((c, i) => <Clip key={i} c={c} i={i} t={t} />)}
        <Parchment t={t} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)" }} />
        <Leak t={t} />
        {T.overlays.map((o, i) => { const Cmp = K[o.kind]; return t >= o.at - 0.05 && t <= o.end + 1.1 && Cmp ? <Cmp key={i} o={o} t={t} /> : null; })}
        <Dust t={t} />
        <Grain t={t} />
        <div style={{ position: "absolute", right: 48, bottom: 36, fontFamily: SERIF, fontSize: 28, color: "rgba(255,240,210,0.7)", textShadow: "0 1px 4px rgba(0,0,0,.6)" }}>@esgarow</div>
      </AbsoluteFill>
      <Audio src={staticFile("mix.m4a")} />
    </AbsoluteFill>
  );
};
