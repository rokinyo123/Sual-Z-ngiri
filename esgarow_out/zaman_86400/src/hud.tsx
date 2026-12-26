import React from 'react';
import { AGE_LINE, AGES, CARDS, COUNTER as K } from './timeline';
import { C, F, clamp, ease, mix, out, spr } from './kit';

export const counterValue = (t: number) => {
  if (t >= K.back) return Math.round(K.total - (K.total - K.backValue) * out((t - K.spend) / 0.8));
  if (t >= K.midnight && t < K.refill + 1.2) return Math.round(K.total * (t < K.refill ? 1 - out((t - K.midnight) / 0.6) : out((t - K.refill) / 1)));
  if (t >= K.zero) return 0;
  let v = K.total - Math.max(0, Math.floor(t - K.tick));
  for (const l of K.losses) v -= l.amount * out((t - l.at) / 0.9);
  return Math.round(v * (1 - ease((t - K.zero + 0.7) / 0.7)));
};
const fmt = (v: number) => { const s = String(v).padStart(5, '0'); return `${s.slice(0, -3)},${s.slice(-3)}`; };
export const Counter: React.FC<{ t: number }> = ({ t }) => {
  const live = t >= K.back; const o = live ? out((t - K.back - 0.2) / 0.6) : clamp((t - 0.25) / 0.4) * (1 - clamp((t - K.hide + 0.1) / 0.3)); if (o <= 0) return null;
  const hit = [...K.losses, { at: K.midnight }, { at: K.spend }].reduce((a, l) => { const u = t - l.at; return u > 0 && u < 1.5 ? Math.max(a, (1 - u / 1.5) * (0.55 + 0.45 * Math.cos(u * 22))) : a; }, 0);
  const zero = (t >= K.zero && !live) || (t > K.midnight + 0.6 && t < K.refill), sw = ease((t - K.toSeconds + 0.2) / 0.5), col = hit > 0.15 ? '#FF6A5C' : zero ? '#8d8574' : C.gold;
  return (
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateX(${Math.sin(t * 90) * 7 * hit}px) scale(${1 + 0.06 * hit + (live ? 0.08 * Math.max(0, 1 - (t - K.back)) : 0)})` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, padding: '16px 38px 18px', borderRadius: 60, background: `linear-gradient(180deg,rgba(${hit > 0.15 ? '120,18,12' : '38,32,22'},.9),rgba(12,10,8,.88))`, border: `1.5px solid ${hit > 0.15 ? C.red : 'rgba(229,193,48,.6)'}`,
        boxShadow: `0 14px 34px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.28)${live ? ',0 0 46px rgba(229,193,48,.5)' : ''}${hit > 0 ? `,0 0 ${60 * hit}px rgba(216,52,43,.8)` : ''}` }}>
        <span style={{ fontFamily: F.hud, fontWeight: 700, fontSize: 60, color: col, fontVariantNumeric: 'tabular-nums', letterSpacing: 1 }}>{fmt(counterValue(t))}</span>
        <span style={{ position: 'relative', fontFamily: F.hud, fontWeight: 600, fontSize: 28, letterSpacing: 5, color: '#F1E6C8', width: mix(72, 142, sw), height: 34, display: 'inline-block' }}>
          <span style={{ position: 'absolute', left: 0, bottom: 0, opacity: 1 - sw, filter: `blur(${sw * 8}px)` }}>AZN</span><span style={{ position: 'absolute', left: 0, bottom: 0, opacity: sw, filter: `blur(${(1 - sw) * 8}px)` }}>SANİYƏ</span></span>
      </div>
    </div>
  );
};
export const AgeLine: React.FC<{ t: number; dark: boolean }> = ({ t, dark }) => {
  const o = clamp((t - AGE_LINE.from - 0.2) / 0.5) * (1 - clamp((t - AGE_LINE.to + 0.3) / 0.3)); if (o <= 0) return null;
  const top = 620, gap = 215; let p = 0; AGES.forEach((a, i) => { if (i) p = mix(p, i, ease((t - a.at) / 0.8)); }); const base = dark ? 'rgba(255,255,255,.34)' : 'rgba(0,0,0,.36)', on = dark ? C.gold : '#8a6207';
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 44, top, width: 2, height: gap * 3, background: base }} /><div style={{ position: 'absolute', left: 43, top, width: 4, height: gap * p, background: on, boxShadow: `0 0 14px ${C.gold}` }} />
      {AGES.map((a, i) => { const k = clamp(1 - Math.abs(p - i)); return (
        <div key={a.age} style={{ position: 'absolute', left: 36, top: top + i * gap - 40, height: 80, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, transform: `scale(${1 + 0.5 * k})`, background: k > 0.5 || i < p ? on : dark ? '#3a352c' : '#b5b0a6', boxShadow: k > 0.5 ? `0 0 20px ${C.gold}` : undefined }} />
          <span style={{ fontFamily: F.big, fontWeight: 700, fontVariantNumeric: 'lining-nums', fontSize: mix(27, 54, k), color: k > 0.5 ? on : base, textShadow: k > 0.5 && dark ? '0 0 22px rgba(229,193,48,.6)' : undefined }}>{a.age}</span>
        </div>); })}
    </div>
  );
};
export const BankCards: React.FC<{ t: number }> = ({ t }) => <>{CARDS.map((c) => {
  const u = t - c.at; if (u <= 0 || u > c.dur) return null; const k = spr(u, 16, 120), x = ease((u - c.dur + 0.45) / 0.45);
  return (
    <div key={c.at} style={{ position: 'absolute', top: 285, left: 150, width: 780, height: 128, transform: `translateX(${(1 - k) * 1100 - x * 1100}px)`, borderRadius: 30, background: 'linear-gradient(100deg,rgba(34,9,8,.97),rgba(14,10,10,.97))', border: '1px solid rgba(216,52,43,.55)', boxShadow: '0 24px 50px rgba(0,0,0,.5),0 0 40px rgba(216,52,43,.22)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 24 }}>
      <div style={{ width: 72, height: 72, borderRadius: 20, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><svg width={40} height={40} viewBox="0 0 40 40" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6V33M9 22L20 33L31 22" /></svg></div>
      <div style={{ flex: 1 }}><div style={{ fontFamily: F.hud, fontWeight: 700, fontSize: 40, color: '#FF7466', fontVariantNumeric: 'tabular-nums' }}>{c.amount}</div><div style={{ fontFamily: F.hud, fontWeight: 500, fontSize: 28, color: '#E9DFD2' }}>{c.label}</div></div>
      <div style={{ fontFamily: F.hud, fontWeight: 500, fontSize: 22, color: 'rgba(255,255,255,.45)', alignSelf: 'flex-start', marginTop: 26 }}>indi</div>
    </div>);
})}</>;
