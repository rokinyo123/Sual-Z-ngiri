import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { loadFont as loadSerif } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";

export const FPS = 30;
const AUDIO = staticFile("3456.mp4");

const { fontFamily: SERIF } = loadSerif("normal", {
  weights: ["300", "400"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: SANS } = loadSans("normal", {
  weights: ["300", "400"],
  subsets: ["latin", "latin-ext"],
});

// ── Söz vaxtları (saniyə) — 3456.mp4 üzərində silencedetect ilə tapılıb ──
// "Təsəvvür edin" 1.10 · "işıq hələ yaradılmayıb" 2.43 · "səs yoxdur" 4.92
// "Zaman sayılmır" 7.33 · "Çünki keçmiş və ya gələcək…" 9.62 · "Hər şeyin xaricində…" 14.37
// "sonsuz qaranlıq bir səssizlik…" 17.74 · "Bəs bu sonsuzluqdan əvvəl…" 22.00
// "İnsan ağlı… başlanğıc axtarır" 25.20 · "Amma başlanğıcın özünün də…" 28.67
// "o zaman hər şey haradan başladı?" 32.79
type Cue = {
  text: string;
  from: number; // görünmə anı
  to: number; // itmə anı
  size?: number;
  strikeAt?: number; // söz xətlə silinir ("yoxdur")
  serif?: boolean;
  small?: boolean;
};

const CUES: Cue[] = [
  { text: "TƏSƏVVÜR EDİN", from: 1.1, to: 2.3, small: true },
  { text: "İşıq", from: 2.43, to: 4.7, strikeAt: 3.4, serif: true },
  { text: "Səs", from: 4.92, to: 7.0, strikeAt: 5.7, serif: true },
  { text: "Zaman", from: 7.33, to: 9.4, strikeAt: 8.2, serif: true },
  { text: "keçmiş  ·  gələcək", from: 10.3, to: 13.1, strikeAt: 12.2, serif: true, size: 92 },
  { text: "HƏR ŞEYDƏN ƏVVƏL", from: 15.9, to: 17.5, small: true },
  { text: "sonsuz səssizlik", from: 18.75, to: 21.6, serif: true, size: 104 },
  { text: "Bəs ondan əvvəl?", from: 22.0, to: 24.6, serif: true, size: 110 },
  { text: "başlanğıc", from: 26.0, to: 28.3, serif: true },
  { text: "başlanğıcın başlanğıcı?", from: 29.6, to: 32.4, serif: true, size: 92 },
  { text: "Hər şey haradan başladı?", from: 33.6, to: 37, serif: true, size: 82 },
];

const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ── Ulduz tozu: deterministik, 3 dərinlik qatı ──
const Stars: React.FC<{ t: number; reveal: number }> = ({ t, reveal }) => {
  const stars = useMemo(
    () =>
      new Array(260).fill(0).map((_, i) => ({
        x: random(`x${i}`) * 1080,
        y: random(`y${i}`) * 1920,
        r: 0.4 + random(`r${i}`) ** 3 * 1.8,
        depth: 0.3 + random(`d${i}`) * 0.7,
        phase: random(`p${i}`) * Math.PI * 2,
        speed: 0.4 + random(`s${i}`) * 1.6,
      })),
    []
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {stars.map((s, i) => {
        // yavaş "kamera" sürüşməsi mərkəzə doğru (dərinlik paralaksı)
        const k = 1 + t * 0.004 * s.depth;
        const x = 540 + (s.x - 540) * k;
        const y = 960 + (s.y - 960) * k;
        const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        return (
          <circle key={i} cx={x} cy={y} r={s.r} fill="#cfd8ff" opacity={tw * s.depth * 0.75 * reveal} />
        );
      })}
    </svg>
  );
};

// ── Mərkəzdəki tək nöqtə: zəif titrəyir, səsə (voice) cavab verir ──
const Singularity: React.FC<{ t: number; amp: number; dur: number }> = ({ t, amp, dur }) => {
  // titrəmə: bir neçə sinusun cəmi + kiçik təsadüfi "flicker"
  const flicker =
    0.82 +
    0.08 * Math.sin(t * 7.3) +
    0.05 * Math.sin(t * 13.1 + 1.2) +
    0.05 * (random(`f${Math.floor(t * 20)}`) - 0.5);
  const born = interpolate(t, [0.2, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  // sona doğru nöqtə güclənir — "haradan başladı?"
  const swell = interpolate(t, [dur - 4.5, dur - 0.3], [1, 1.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const voice = 1 + amp * 0.9;
  const jx = Math.sin(t * 23.7) * 0.6;
  const jy = Math.cos(t * 19.3) * 0.6;
  const core = 5 * swell;
  const glow = 70 * swell * voice;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 + jx,
        top: 900 + jy,
        transform: "translate(-50%, -50%)",
        opacity: born * flicker,
      }}
    >
      {/* geniş halo */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: glow * 6,
          height: glow * 6,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(170,190,255,0.16) 0%, rgba(120,140,255,0.05) 35%, rgba(0,0,0,0) 70%)",
        }}
      />
      {/* yaxın parıltı */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: glow,
          height: glow,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(200,215,255,0.18) 30%, rgba(0,0,0,0) 70%)",
        }}
      />
      {/* nüvə */}
      <div
        style={{
          width: core,
          height: core,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: `0 0 ${12 * voice}px ${3 * swell}px rgba(255,255,255,0.9)`,
        }}
      />
    </div>
  );
};

// ── Minimal yazı: hərf-hərf duman içindən çıxır, lazım olsa xətlə silinir ──
const Word: React.FC<{ cue: Cue; t: number }> = ({ cue, t }) => {
  if (t < cue.from - 0.1 || t > cue.to + 0.1) return null;
  const inP = interpolate(t, [cue.from, cue.from + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const outP = interpolate(t, [cue.to - 0.6, cue.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strike = cue.strikeAt
    ? interpolate(t, [cue.strikeAt, cue.strikeAt + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease })
    : 0;
  const size = cue.size ?? (cue.small ? 30 : 128);
  const letters = Array.from(cue.text);
  return (
    <div
      style={{
        position: "absolute",
        top: cue.small ? 1240 : 1180,
        width: "100%",
        textAlign: "center",
        opacity: outP,
      }}
    >
      <div style={{ position: "relative", display: "inline-block" }}>
        <div
          style={{
            fontFamily: cue.serif ? SERIF : SANS,
            fontWeight: 300,
            fontStyle: cue.serif ? "italic" : "normal",
            fontSize: size,
            letterSpacing: cue.small ? 14 : 2,
            color: `rgba(235,238,255,${0.92 - strike * 0.6})`,
            whiteSpace: "pre",
          }}
        >
          {letters.map((ch, i) => {
            const d = i / Math.max(1, letters.length);
            const p = interpolate(inP, [d * 0.6, d * 0.6 + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: p,
                  filter: `blur(${(1 - p) * 10}px)`,
                  transform: `translateY(${(1 - p) * 14}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        {cue.strikeAt && (
          <div
            style={{
              position: "absolute",
              left: -10,
              top: "54%",
              height: 2,
              width: `calc(${strike * 100}% + ${strike * 20}px)`,
              background: "rgba(255,255,255,0.75)",
              boxShadow: "0 0 10px rgba(255,255,255,0.6)",
            }}
          />
        )}
      </div>
    </div>
  );
};

export const FirstScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;

  // səsin gücü → nöqtənin parıltısı
  const audioData = useAudioData(AUDIO);
  let amp = 0;
  if (audioData) {
    const bins = visualizeAudio({ fps, frame, audioData, numberOfSamples: 32, smoothing: true });
    amp = Math.min(1, (bins.slice(0, 12).reduce((a, b) => a + b, 0) / 12) * 6);
  }

  const reveal = interpolate(t, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const nebula = 0.5 + 0.5 * Math.sin(t * 0.25);
  const fadeOut = interpolate(t, [dur - 0.4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020206", opacity: fadeOut }}>
      <Audio src={AUDIO} />

      {/* çox zəif dumanlıq (nebula) */}
      <AbsoluteFill
        style={{
          opacity: reveal * (0.55 + nebula * 0.25),
          background:
            "radial-gradient(ellipse 60% 35% at 30% 38%, rgba(60,50,120,0.22), transparent 70%)," +
            "radial-gradient(ellipse 55% 30% at 72% 62%, rgba(30,60,110,0.20), transparent 70%)," +
            "radial-gradient(circle at 50% 47%, rgba(40,40,80,0.25), transparent 45%)",
          transform: `scale(${1 + t * 0.003}) rotate(${t * 0.15}deg)`,
        }}
      />

      <Stars t={t} reveal={reveal} />
      <Singularity t={t} amp={amp} dur={dur} />

      {CUES.map((c, i) => (
        <Word key={i} cue={c} t={t} />
      ))}

      {/* vinyetka */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 47%, transparent 45%, rgba(0,0,0,0.85) 100%)" }} />

      {/* imza */}
      <div
        style={{
          position: "absolute",
          top: 1585,
          width: "100%",
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 300,
          fontSize: 30,
          letterSpacing: 4,
          color: "rgba(255,255,255,0.45)",
          opacity: reveal,
        }}
      >
        @esgarow
      </div>
    </AbsoluteFill>
  );
};
