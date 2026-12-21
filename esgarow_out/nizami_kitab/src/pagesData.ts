// ─────────────────────────────────────────────────────────────
//  "Canlanan Qədim Kitab" — chapter config. Change ONLY this file
//  for a new chapter: files, timings (seconds, from the narration), texts.
//  Files live in public/. `file` is a base name: the extension
//  (.jpg .jpeg .png .webp .mp4 .mov .webm) is detected automatically.
//  Accent `y` = vertical position in the spread (0..960). The picture frame
//  ends at y=715, so the text margin is y≈725…940.
// ─────────────────────────────────────────────────────────────
import type { Tone } from './components/Gold3DText';

export const FPS = 30;

export const AUDIO = { src: 'ses.mpeg', start: 0, end: 105.33, volume: 1 };
export const PAGE_SOUND = { file: 'vereq.mp3', volume: 0.36 };   // 0.55 → −35 %
export const TAIL = 1.6;
export const TURN = 1.2;
export const COVER_OPEN = 1.5;

export type Accent =
  | { kind: 'gold3d'; at: number; text: string; y: number; size?: number; tone?: Tone; until?: number }
  | { kind: 'divider'; at: number; y: number; width?: number }
  | { kind: 'keywords'; at: number | number[]; words: string[]; y: number; stagger?: number; size?: number; until?: number }
  | { kind: 'countdown'; at: number; from: number; to: number; dur?: number; place: 'badge' | 'margin'; y?: number; label?: string; tone?: Tone };

export type Page = {
  id: string;
  file?: string;
  at: number;                                    // spread fully open at this sentence start
  accents?: Accent[];
  watermark?: { kind: 'astrolabe' | 'compass' | 'quill'; corner: 'bl' | 'br' };
  zoom?: number;                                 // Ken Burns end scale (default 1.08)
  sheen?: number;                                // light pass over the picture (default 0.08)
  note?: string;
};

export const COVER = {
  file: 'cover_nizami',
  title: 'NİZAMİ GƏNCƏVİ', titleAt: 0.25,
  subtitle: ['PADŞAHLARA BOYUN ƏYMƏYƏN', 'DAHİNİN GİZLİ DÜNYASI'], subtitleAt: 1.7, subtitleStagger: 0.22,
  dividerAt: 1.2,
  openAt: 4.2,
};

export const CHAPTER = {
  at: 5.71, roman: 'I', word: 'FƏSİL',
  title: ['GƏNCƏDƏ DOĞULAN', 'BİR DAHİ'], titleAt: 6.9,
  ex: 'NİZAMİ GƏNCƏVİ',
};

export const PAGES: Page[] = [
  { id: 'p2', file: 'sehife_02', at: 9.41, note: 'XII əsr. Gəncə. Gecə yarısı…', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'countdown', at: 9.45, from: 2026, to: 1141, dur: 1.15, place: 'badge' },
      { kind: 'gold3d', at: 10.6, text: 'XII ƏSR • GƏNCƏ', y: 738, size: 66 },
      { kind: 'divider', at: 11.1, y: 838, width: 700 },
    ] },
  { id: 'p3', file: 'sehife_03', at: 19.36, note: 'elm, ticarət, sənət, mədəniyyət', watermark: { kind: 'astrolabe', corner: 'br' },
    accents: [
      { kind: 'keywords', at: [20.6, 21.31, 21.99, 22.89], words: ['ELM', 'TİCARƏT', 'SƏNƏT', 'MƏDƏNİYYƏT'], y: 752, size: 56 },
      { kind: 'divider', at: 23.6, y: 846, width: 760 },
    ] },
  { id: 'p4', file: 'sehife_04', at: 26.02, note: 'Onun adı Nizami… Tam adı İlyas ibn Yusif', watermark: { kind: 'quill', corner: 'br' },
    accents: [
      { kind: 'divider', at: 26.6, y: 850, width: 560 },
      { kind: 'keywords', at: 34.6, words: ['NİZAMİ'], y: 748, size: 60, until: 36.4 },
      { kind: 'gold3d', at: 36.9, text: 'İLYAS İBN YUSİF GƏNCƏVİ', y: 740, size: 60 },
    ] },
  { id: 'p5', file: 'sehife_05', at: 39.64, note: 'Təxminən 1141… torpaq, ordu, qılınc', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'countdown', at: 39.75, from: 2026, to: 1141, dur: 0.95, place: 'margin', y: 724, label: 'TƏXMİNƏN', tone: 'bronze' },
      { kind: 'keywords', at: [47.4, 48.16, 49.5], words: ['TORPAQ', 'ORDU', 'QILINC'], y: 868, size: 44 },
    ] },
  { id: 'p6', file: 'sehife_06', at: 52.56, note: 'taxt-tac, sərvət… əsl böyüklük: ağıl, ədalət, mərhəmət, mənəviyyat', sheen: 0.14, watermark: { kind: 'astrolabe', corner: 'bl' },
    accents: [
      { kind: 'divider', at: 53.2, y: 850, width: 560 },
      { kind: 'gold3d', at: 66.15, text: 'ƏSL BÖYÜKLÜK', y: 732, size: 62 },
      { kind: 'keywords', at: [67.45, 68.26, 69.19, 70.07], words: ['AĞIL', 'ƏDALƏT', 'MƏRHƏMƏT', 'MƏNƏVİYYAT'], y: 862, size: 46 },
    ] },
  { id: 'p7', file: 'sehife_07', at: 72.35, note: 'elmlər', watermark: { kind: 'astrolabe', corner: 'br' },
    accents: [
      { kind: 'keywords', at: [75.83, 76.77, 77.58, 78.55], words: ['ƏDƏBİYYAT', 'TARİX', 'FƏLSƏFƏ', 'ASTRONOMİYA'], y: 752, size: 52 },
      { kind: 'divider', at: 79.3, y: 846, width: 760 },
    ] },
  { id: 'p8', file: 'sehife_08', at: 85.28, note: 'şair deyil — böyük mütəfəkkir', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'divider', at: 85.7, y: 832, width: 700 },
      { kind: 'keywords', at: [88.73, 90.16, 93.2], words: ['İNSAN', 'CƏMİYYƏT', 'MƏSULİYYƏT'], y: 868, size: 44 },
      { kind: 'gold3d', at: 94.9, text: 'BÖYÜK MÜTƏFƏKKİR', y: 734, size: 64 },
    ] },
  { id: 'p9', file: 'sehife_09', at: 96.71, note: 'Bəs necə oldu ki… Cavab onun qələmində idi.', zoom: 1.22, watermark: { kind: 'quill', corner: 'bl' },
    accents: [
      { kind: 'gold3d', at: 103.28, text: 'CAVAB ONUN QƏLƏMİNDƏ İDİ.', y: 740, size: 64, tone: 'bronze' },
      { kind: 'divider', at: 103.9, y: 846, width: 760 },
    ] },
];
