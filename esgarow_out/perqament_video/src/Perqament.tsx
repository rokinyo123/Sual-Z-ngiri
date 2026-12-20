import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing, continueRender, delayRender } from "remotion";
import TL from "./timeline.json";

// ---------- settings (one place to tune the look) ----------
const INK = "#2B1B12";
const GOLD_GLOW = "0 0 14px rgba(214,165,70,0.55), 0 0 2px rgba(120,80,20,0.6)";
const FONT = "Georgia, 'EBGaramond', serif";
const REVEAL = 1.1;      // ink reveal duration (s)
const HOLD = 1.5;        // text stays fully visible at least this long
const OUT = 0.8;         // blur/fade out of the text = cross-dissolve into the scene
const CLIP_VOL = 0.15;   // scene clips' own sound as ambience

type Item = { type: "card" | "scene"; at: number; end: number; text?: string; sub?: string; file?: string };
const T = TL as unknown as { fps: number; duration: number; items: Item[] };
const FPS = T.fps;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.sin);
const lin = (x: number, a: number, b: number, p: number, q: number) => interpolate(x, [a, b], [p, q], { ...clamp, easing: io });

const _fh = delayRender("font");
new FontFace("EBGaramond", `url(${staticFile("fonts/EBGaramond.ttf")})`, { weight: "400 800" }).load()
  .then((f) => { (document.fonts as any).add(f); continueRender(_fh); }).catch(() => continueRender(_fh));

// parchment is visible whenever a card (or a run of cards) is on screen
const cardRuns = (() => {
  const runs: { a: number; b: number }[] = [];
  for (const it of T.items) if (it.type === "card") {
    const last = runs[runs.length - 1];
    if (last && Math.abs(last.b - it.at) < 0.01) last.b = it.end; else runs.push({ a: it.at, b: it.end });
  }
  return runs;
})();

const Parchment: React.FC<{ t: number }> = ({ t }) => {
  const r = cardRuns.find((x) => t >= x.a - 0.01 && t < x.b + OUT);
  if (!r) return null;
  const o = Math.min(r.a < 0.05 ? 1 : lin(t, r.a - 0.3, r.a + 0.3, 0, 1), lin(t, r.b - OUT, r.b, 1, 0));
  const z = interpolate(t, [r.a, r.b], [1.0, 1.05], clamp);
  return <AbsoluteFill style={{ opacity: o }}><Img src={staticFile("perqament.jpg")} style={{ width: "100%", height: "100%", transform: `scale(${z})` }} /></AbsoluteFill>;
};

const CardText: React.FC<{ it: Item; t: number }> = ({ it, t }) => {
  if (t < it.at || t > it.end + 0.05) return null;
  const s = it.at + 0.25;                                   // reveal start
  const p = lin(t, s, s + REVEAL, -20, 120);                // mask edge (%), soft 20% feather
  const outS = Math.max(it.end - OUT, s + REVEAL + HOLD);
  const k = lin(t, outS, outS + OUT, 0, 1);                 // dissolve progress
  const mask = `linear-gradient(90deg, #000 ${p}%, transparent ${p + 20}%)`;
  const big = (it.text || "").length > 18 ? 96 : 120;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - k, filter: `blur(${k * 10}px)`,
      transform: `scale(${1 + k * 0.04})`, letterSpacing: k * 6 }}>
      <div style={{ WebkitMaskImage: mask, maskImage: mask, textAlign: "center", padding: "0 120px" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: big, color: INK, textShadow: GOLD_GLOW, letterSpacing: 3 }}>{it.text}</div>
        {it.sub && <div style={{ fontFamily: FONT, fontStyle: "italic", fontWeight: 500, fontSize: 46, color: INK, opacity: 0.85, marginTop: 18, textShadow: GOLD_GLOW }}>{it.sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ it: Item; t: number; afterCard: boolean }> = ({ it, t, afterCard }) => {
  const a0 = afterCard ? it.at - OUT : it.at - OUT;          // fade in during the previous item's last OUT seconds
  if (t < a0 || t > it.end + OUT) return null;
  const o = lin(t, a0, it.at, 0, 1);
  const len = it.end + OUT - a0;
  const z = (afterCard ? lin(t, a0, it.at + 0.6, 1.12, 1.0) : 1.0) * interpolate(t, [it.at, it.end + OUT], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Sequence from={Math.round(a0 * FPS)} durationInFrames={Math.round(len * FPS)} layout="none">
        <OffthreadVideo src={staticFile(it.file!)} volume={CLIP_VOL} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      </Sequence>
    </AbsoluteFill>
  );
};

// golden dust: deterministic canvas particles
const P = Array.from({ length: 80 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 1920, y: r(2) * 1080, vx: (r(3) - 0.5) * 14, vy: -6 - r(4) * 16, s: 0.8 + r(5) * 2.6, ph: r(6) * 6.28, tw: 0.6 + r(7) * 1.6 };
});
const Dust: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!; c.clearRect(0, 0, 1920, 1080);
    for (const p of P) {
      const x = ((p.x + p.vx * t) % 1920 + 1920) % 1920, y = ((p.y + p.vy * t) % 1080 + 1080) % 1080;
      const a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph));
      const g = c.createRadialGradient(x, y, 0, x, y, p.s * 3);
      g.addColorStop(0, `rgba(255,214,130,${a})`); g.addColorStop(1, "rgba(255,214,130,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, p.s * 3, 0, Math.PI * 2); c.fill();
    }
  }, [t]);
  return <canvas ref={ref} width={1920} height={1080} style={{ position: "absolute", inset: 0 }} />;
};

export const Perqament: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const fade = Math.min(lin(t, 0, 0.6, 0, 1), lin(t, T.duration - 0.9, T.duration, 1, 0));
  return (
    <AbsoluteFill style={{ background: "#120c06" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {T.items.map((it, i) => it.type === "scene" ? <Scene key={i} it={it} t={t} afterCard={i > 0 && T.items[i - 1].type === "card"} /> : null)}
        <Parchment t={t} />
        {T.items.map((it, i) => it.type === "card" ? <CardText key={"c" + i} it={it} t={t} /> : null)}
        <Dust t={t} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
        <div style={{ position: "absolute", right: 48, bottom: 36, fontFamily: FONT, fontSize: 28, color: "rgba(255,240,210,0.75)", textShadow: "0 1px 4px rgba(0,0,0,.6)" }}>@esgarow</div>
      </AbsoluteFill>
      <Audio src={staticFile("ses.mp3")} volume={1} />
    </AbsoluteFill>
  );
};
