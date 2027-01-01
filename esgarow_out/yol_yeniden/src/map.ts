// Night map in plain canvas 2D: a procedural city on the ground plane, own perspective camera. Units: 1 = one city block / 10.
export const W = 1080, H = 1920;
export type V3 = [number, number, number]; export type V2 = [number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (i: number, k = 1) => { const a = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return a - Math.floor(a); };
/** streets are not a perfect grid */
export const warp = (x: number, z: number): V2 => [x + 2.6 * Math.sin(z * 0.06 + 1) + 1.2 * Math.sin(z * 0.17), z + 2.4 * Math.sin(x * 0.055) + 1.1 * Math.sin(x * 0.15 + 2)];
/** how much city there is: the wrong road leads out of it */
export const city = (x: number, z: number) => clamp(1.15 - Math.max(0, x - 42) / 62 - Math.max(0, -x - 90) / 60 - Math.max(0, Math.abs(z - 30) - 150) / 60);

export type Cam = { p: V3; look: V3; f: number; roll?: number };
export class View {
  private m: number[]; constructor(public ctx: CanvasRenderingContext2D, public cam: Cam, public far = 230, public cy = H * 0.5) {
    const [x, y, z] = cam.p, d = [cam.look[0] - x, cam.look[1] - y, cam.look[2] - z], l = Math.hypot(d[0], d[1], d[2]), fw = d.map((v) => v / l), h = Math.hypot(fw[0], fw[2]) || 1e-6;
    const rt = [fw[2] / h, 0, -fw[0] / h], up = [fw[1] * rt[2] - fw[2] * rt[1], fw[2] * rt[0] - fw[0] * rt[2], fw[0] * rt[1] - fw[1] * rt[0]]; this.m = [...rt, ...up, ...fw];
  }
  c(p: V3): V3 { const a = p[0] - this.cam.p[0], b = p[1] - this.cam.p[1], c = p[2] - this.cam.p[2], m = this.m; return [a * m[0] + b * m[1] + c * m[2], a * m[3] + b * m[4] + c * m[5], a * m[6] + b * m[7] + c * m[8]]; }
  s(q: V3): V2 { return [W / 2 + (q[0] / q[2]) * this.cam.f, this.cy - (q[1] / q[2]) * this.cam.f]; }
  pt(p: V3): [number, number, number] | null { const q = this.c(p); if (q[2] < 1) return null; const s = this.s(q); return [s[0], s[1], q[2]]; }
  /** polygon with near clipping */
  poly(ps: V3[]): V2[] { const c = ps.map((p) => this.c(p)), o: V3[] = [], n = 1; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; if (a[2] >= n) o.push(a); if (a[2] >= n !== b[2] >= n) { const k = (n - a[2]) / (b[2] - a[2]); o.push([mix(a[0], b[0], k), mix(a[1], b[1], k), n]); } } return o.map((q) => this.s(q)); }
  fill(ps: V3[], style: string | CanvasGradient) { const q = this.poly(ps); if (q.length < 3) return; const c = this.ctx; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = style; c.fill(); }
  fog(d: number) { return Math.pow(clamp(1 - d / this.far), 1.25); }
  /** ribbon on the ground: real width in world units */
  ribbon(pts: V2[], w: number, col: (i: number, fog: number) => string, y = 0) { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * w / 2, nz = (dx / l) * w / 2, e = 0.04 * w / l, q = this.c([(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]); if (q[2] < -l || q[2] > this.far) continue; const A: V2 = [a[0] - dx * e, a[1] - dz * e], B: V2 = [b[0] + dx * e, b[1] + dz * e];
    this.fill([[A[0] + nx, y, A[1] + nz], [B[0] + nx, y, B[1] + nz], [B[0] - nx, y, B[1] - nz], [A[0] - nx, y, A[1] - nz]], col(i, this.fog(q[2]))); } }
}
const G = 12;                                                   // block size
type B = { x0: number; z0: number; x1: number; z1: number; h: number; id: number };
const blocks: B[] = []; for (let i = -14; i < 16; i++) for (let j = -14; j < 22; j++) { const id = i * 100 + j, k = city(i * G + 6, j * G + 6); if (rnd(id, 9) > k) continue; const nx = rnd(id, 2) > 0.5 ? 2 : 3, nz = rnd(id, 3) > 0.5 ? 2 : 3, m = 1.25, sx = (G - 2 * m) / nx, sz = (G - 2 * m) / nz;
  for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const q = id * 13 + a * 5 + b; if (rnd(q, 4) > 0.55 + 0.4 * k) continue; blocks.push({ x0: i * G + m + a * sx + 0.25, z0: j * G + m + b * sz + 0.25, x1: i * G + m + (a + 1) * sx - 0.25, z1: j * G + m + (b + 1) * sz - 0.25, h: 0.8 + Math.pow(rnd(q, 5), 2.2) * 8 * k, id: q }); } }
const street = (fix: number, vert: boolean): V2[] => Array.from({ length: 73 }, (_, i) => { const u = -168 + i * 6; return vert ? warp(fix, u) : warp(u, fix); });
const streets: { p: V2[]; big: boolean; vert: boolean; fix: number }[] = []; for (let i = -14; i <= 16; i++) streets.push({ p: street(i * G, true), big: i % 4 === 0, vert: true, fix: i * G }); for (let j = -14; j <= 22; j++) streets.push({ p: street(j * G, false), big: j % 4 === 0, vert: false, fix: j * G });

export const drawCity = (v: View, o: { light?: number; tint?: [number, number, number] } = {}) => {
  const c = v.ctx, L = o.light ?? 1;
  for (const s of streets) v.ribbon(s.p, s.big ? 2.0 : 1.1, (i, f) => { const [x, z] = s.p[i], k = city(x, z); return `rgba(${s.big ? '62,92,142' : '40,62,100'},${(f * k * (s.big ? 0.75 : 0.6) * L).toFixed(3)})`; });
  const bs = blocks.map((b) => ({ b, d: v.c([...[(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2]] as V3)[2] })).filter((q) => q.d > -6 && q.d < v.far).sort((a, b) => b.d - a.d);
  const [px, , pz] = v.cam.p;
  for (const { b, d } of bs) { const f = v.fog(d) * L; if (f < 0.02) continue; const g = [warp(b.x0, b.z0), warp(b.x1, b.z0), warp(b.x1, b.z1), warp(b.x0, b.z1)], lit = rnd(b.id, 6);
    for (const [i, n] of [[0, -1], [1, 1], [2, 1], [3, -1]] as const) { const a = g[i], e = g[(i + 1) % 4], vis = i % 2 === 0 ? (pz - a[1]) * n > 0 : (px - a[0]) * n > 0; if (!vis) continue;
      v.fill([[a[0], 0, a[1]], [e[0], 0, e[1]], [e[0], b.h, e[1]], [a[0], b.h, a[1]]], i % 2 ? `rgba(20,33,58,${f})` : `rgba(14,24,44,${f})`);
      if (d < 120 && lit > 0.25) { const rows = Math.floor(b.h / 0.95), L2 = Math.hypot(e[0] - a[0], e[1] - a[1]), cols = Math.floor(L2 / 0.8); for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { if (rnd(b.id * 7 + r * 11 + q, i + 1) < 0.66) continue; const u0 = (q + 0.3) / cols, u1 = (q + 0.72) / cols, y0 = 0.35 + r * 0.95, X = (u: number) => mix(a[0], e[0], u), Z = (u: number) => mix(a[1], e[1], u); v.fill([[X(u0), y0, Z(u0)], [X(u1), y0, Z(u1)], [X(u1), y0 + 0.45, Z(u1)], [X(u0), y0 + 0.45, Z(u0)]], `rgba(255,${190 + Math.floor(40 * rnd(b.id + q))},120,${(f * (0.5 + 0.5 * rnd(b.id + r))).toFixed(3)})`); } } }
    v.fill(g.map((p) => [p[0], b.h, p[1]] as V3), `rgba(30,47,80,${f})`); const q = v.poly(g.map((p) => [p[0], b.h, p[1]] as V3)); if (q.length > 2) { c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.strokeStyle = `rgba(110,150,215,${0.35 * f})`; c.lineWidth = 1.2; c.stroke(); } }
};
/** grid points -> smooth polyline through the warped streets */
export const route = (g: V2[]): V2[] => { let p: V2[] = []; g.forEach((a, i) => { const b = g[i + 1]; if (!b) { p.push(a); return; } const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4); for (let k = 0; k < n; k++) p.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); }); p = p.map(([x, z]) => warp(x * G, z * G)); for (let r = 0; r < 3; r++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q)); return p; };
export const at = (p: V2[], u: number): V2 => { const x = clamp(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), k = x - i; return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]; };
export const cutLine = (p: V2[], a: number, b: number): V2[] => { const n = p.length - 1, o: V2[] = [at(p, a)]; for (let i = Math.ceil(a * n + 1e-6); i < b * n; i++) o.push(p[i]); o.push(at(p, b)); return o; };
/** glowing navigation line */
/** soft light: drawn once at 1/4 size, blurred once, added on top */
let A: HTMLCanvasElement | null = null, B2: HTMLCanvasElement | null = null;
const halo = (v: View, draw: (q: View) => void, blur = 6) => { const q = 4, w = W / q, h = H / q; if (!A || !B2) { A = document.createElement('canvas'); B2 = document.createElement('canvas'); A.width = B2.width = w; A.height = B2.height = h; } const a = A.getContext('2d')!, b = B2.getContext('2d')!; a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, w, h); a.setTransform(1 / q, 0, 0, 1 / q, 0, 0); draw(new View(a, v.cam, v.far, v.cy)); b.clearRect(0, 0, w, h); b.filter = `blur(${blur}px)`; b.drawImage(A, 0, 0); b.filter = 'none'; const c = v.ctx; c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(B2, 0, 0, W, H); c.restore(); };
const over = (rgb: string, k: number, dim = 0) => { if (dim) return `rgb(${rgb.split(',').map((x) => Math.round(+x * dim)).join(',')})`; const q = rgb.split(',').map(Number), b = [11, 20, 38]; return `rgb(${q.map((v, i) => Math.round(mix(b[i], v, k))).join(',')})`; };
export const glow = (v: View, p: V2[], rgb: string, w = 1.5, o = 1) => { const c = v.ctx; if (p.length < 2 || o < 0.02) return; halo(v, (q) => q.ribbon(p, w * 2.6, (_, f) => over(rgb, 1, 0.55 * o * Math.sqrt(f)), 0.05)); const wh = rgb.split(',').map((x) => Math.round(mix(+x, 255, 0.55))).join(','); v.ribbon(p, w, (_, f) => over(rgb, o * Math.pow(f, 0.4)), 0.05); v.ribbon(p, w * 0.34, (_, f) => over(wh, o * Math.pow(f, 0.4)), 0.06); };
/** the traveller = a navigation arrow */
export const arrow = (v: View, p: V2, dir: number, s = 2.4, rgb = '255,255,255') => { const k = Math.cos(dir), n = Math.sin(dir), q = (a: number, b: number, y = 0.5): V3 => [p[0] + (a * k - b * n) * s, y, p[1] + (a * n + b * k) * s]; halo(v, (g) => g.fill([q(1.6, 0), q(-1.2, 1.3), q(-1.2, -1.3)], over(rgb, 1, 0.7)), 5); v.fill([q(1.3, 0), q(-1, 0.95), q(-0.5, 0)], 'rgb(255,255,255)'); v.fill([q(1.3, 0), q(-0.5, 0), q(-1, -0.95)], 'rgb(196,210,232)'); };
/** far light = the destination */
export const beacon = (v: View, p: V2, k = 1, r = 420) => { const s = v.pt([p[0], 1, p[1]]); if (!s) return; const c = v.ctx; c.save(); c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); g.addColorStop(0, `rgba(255,226,160,${0.85 * k})`); g.addColorStop(0.12, `rgba(255,196,104,${0.45 * k})`); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(s[0] - r, s[1] - r, 2 * r, 2 * r); g = c.createLinearGradient(0, s[1] - r * 2.4, 0, s[1]); g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(1, `rgba(255,226,170,${0.75 * k})`); c.fillStyle = g; c.fillRect(s[0] - 5, s[1] - r * 2.4, 10, r * 2.4); c.restore(); };
/** sky/ground base + horizon haze */
export const base = (v: View, haze = '60,92,150', o = 0.35) => { const c = v.ctx; c.fillStyle = '#05080f'; c.fillRect(0, 0, W, H); const d = v.cam, hz = v.pt([d.p[0] + (d.look[0] - d.p[0]) * 1e4, 0, d.p[2] + (d.look[2] - d.p[2]) * 1e4]); const y = hz ? hz[1] : -400, g = c.createLinearGradient(0, y - 620, 0, y + 420); g.addColorStop(0, `rgba(${haze},0)`); g.addColorStop(0.58, `rgba(${haze},${o})`); g.addColorStop(1, `rgba(${haze},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
