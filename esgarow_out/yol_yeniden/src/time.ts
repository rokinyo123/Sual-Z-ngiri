import data from './words.json';
const clean = (s: string) => s.toLowerCase().replace(/[^a-zəğıöüşç̇]/g, '').replace(/̇/g, ''); const ws = (data.words as [string, number, number][]).map(([w, a, b]) => ({ w: clean(w), a, b }));
/** start of a phrase in the voice (k: k-th word of it) */
export const T = (phrase: string, k = 0, end = false): number => { const p = phrase.split(' ').map(clean); for (let i = 0; i + p.length <= ws.length; i++) if (p.every((x, j) => ws[i + j].w === x)) return end ? ws[i + k].b : ws[i + k].a; throw new Error('not in script: ' + phrase); };
export const END = data.end as number;
export const clampT = (x: number) => Math.min(1, Math.max(0, x));
/** keyframes, linear then averaged over a window: smooth speed, no stops */
export const keys = (t: number, K: number[][], win = 0.7): number[] => { const at = (x: number) => { if (x <= K[0][0]) return K[0].slice(1); for (let i = 0; i + 1 < K.length; i++) if (x < K[i + 1][0]) { const k = (x - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i].slice(1).map((v, j) => v + (K[i + 1][j + 1] - v) * k); } return K[K.length - 1].slice(1); }; const n = 13, o = K[0].slice(1).map(() => 0); let s = 0; for (let i = 0; i < n; i++) { const q = (i / (n - 1)) * 2 - 1, g = 1 - q * q * 0.9; s += g; at(t + q * win).forEach((v, j) => (o[j] += v * g)); } return o.map((v) => v / s); };
