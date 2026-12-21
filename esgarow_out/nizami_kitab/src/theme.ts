import { continueRender, delayRender, staticFile } from 'remotion';
export const C = {
  leather: '#2C1A12', gold: '#D4AF37', goldDeep: '#A8801C', goldLight: '#F6DFA4',
  parchment: '#F3E5AB', ink: '#2B1B12',
};
export const FONT = "'KitabSerif', Georgia, 'Times New Roman', serif"; // EB Garamond: full Azerbaijani glyphs (ə ö ü ğ ç ş ı İ)
// Book geometry (px, inside the 1640x1000 book box)
export const G = { bookW: 1640, bookH: 1000, pageW: 800, pageH: 960, pageTop: 20, spine: 820 };

const h = delayRender('font');
const f = new FontFace('KitabSerif', `url(${staticFile('fonts/EBGaramond.ttf')})`, { weight: '400 800' });
f.load().then((ff) => { (document.fonts as any).add(ff); return document.fonts.ready; })
  .then(() => continueRender(h)).catch(() => continueRender(h));

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
