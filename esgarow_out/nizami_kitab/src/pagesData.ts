// ─────────────────────────────────────────────────────────────
//  "Canlanan Qədim Kitab" — chapter config. Change ONLY this file
//  for a new chapter: files, timings (seconds, from the narration), texts.
//  Files live in public/. `file` is a base name: the extension
//  (.jpg .jpeg .png .webp .mp4 .mov .webm) is detected automatically.
// ─────────────────────────────────────────────────────────────

export const FPS = 30;

export const AUDIO = {
  src: 'ses.mpeg',   // main narration (any ffmpeg/browser-readable audio)
  start: 0,          // where this chapter starts inside the file (s)
  end: 105.33,       // where it ends (s)
  volume: 1,
};
export const PAGE_SOUND = { file: 'vereq.mp3', volume: 0.55 };
export const TAIL = 1.6;          // seconds of silence/image after the voice
export const TURN = 1.2;          // page-turn length (s)
export const COVER_OPEN = 1.5;    // cover opening (s)

export type Accent =
  | { kind: 'countdown'; at: number; from: number; to: number; dur?: number; label?: string; place?: 'badge' | 'margin' }
  | { kind: 'words'; at: number | number[]; words: string[]; stagger?: number; sep?: string; size?: number; gold?: boolean }
  | { kind: 'name'; at: number; top?: string; topAt?: number; name: string }
  | { kind: 'line'; at: number };

export type Page = {
  id: string;
  file?: string;          // image/video base name in public/
  at: number;             // second at which this spread must be fully open (sentence start)
  accents?: Accent[];
  note?: string;
};

export const COVER = {
  file: 'cover_nizami',
  title: 'NİZAMİ GƏNCƏVİ',
  titleAt: 0.25,
  subtitle: 'PADŞAHLARA BOYUN ƏYMƏYƏN DAHİNİN GİZLİ DÜNYASI',
  subtitleAt: 1.7,
  subtitleStagger: 0.22,
  openAt: 4.2,           // cover starts opening
};

// Spread 1 = chapter page (opened from the cover). Then one spread per file.
export const CHAPTER = {
  at: 5.71,              // "Birinci fəsil"
  roman: 'I',
  word: 'FƏSİL',
  title: 'GƏNCƏDƏ DOĞULAN BİR DAHİ',
  titleAt: 6.9,
  ex: 'NİZAMİ GƏNCƏVİ',  // left page (inside cover)
};

export const PAGES: Page[] = [
  { id: 'p2', file: 'sehife_02', at: 9.41, note: 'XII əsr. Gəncə. Gecə yarısı…',
    accents: [
      { kind: 'countdown', at: 9.45, from: 2026, to: 1141, dur: 1.3, place: 'badge' },
      { kind: 'words', at: 10.75, words: ['XII ƏSR', 'GƏNCƏ'], stagger: 0.35, size: 64 },
    ] },
  { id: 'p3', file: 'sehife_03', at: 19.36, note: 'elm, ticarət, sənət, mədəniyyət',
    accents: [{ kind: 'line', at: 19.6 }] },
  { id: 'p4', file: 'sehife_04', at: 26.02, note: 'Elə bu şəhərdə… Onun adı Nizami… Tam adı',
    accents: [{ kind: 'name', topAt: 34.6, top: 'NİZAMİ', at: 36.9, name: 'İLYAS İBN YUSİF GƏNCƏVİ' }] },
  { id: 'p5', file: 'sehife_05', at: 39.64, note: 'Təxminən 1141… ordular, qılınclar',
    accents: [{ kind: 'countdown', at: 39.75, from: 1000, to: 1141, dur: 1.0, label: 'TƏXMİNƏN', place: 'margin' }] },
  { id: 'p6', file: 'sehife_06', at: 52.56, note: 'taxt-tac, sərvət… ağıl, ədalət, mərhəmət, mənəviyyat',
    accents: [{ kind: 'words', at: [67.45, 68.26, 69.19, 70.07], words: ['AĞIL', 'ƏDALƏT', 'MƏRHƏMƏT', 'MƏNƏVİYYAT'], size: 56 }] },
  { id: 'p7', file: 'sehife_07', at: 72.35, note: 'elmlər',
    accents: [{ kind: 'words', at: [75.83, 76.77, 77.58, 78.55], words: ['ƏDƏBİYYAT', 'TARİX', 'FƏLSƏFƏ', 'ASTRONOMİYA'], size: 52 }] },
  { id: 'p8', file: 'sehife_08', at: 85.28, note: 'şair deyil, mütəfəkkir',
    accents: [{ kind: 'line', at: 85.5 }] },
  { id: 'p9', file: 'sehife_09', at: 96.71, note: 'Bəs necə oldu ki… Cavab onun qələmində idi.',
    accents: [{ kind: 'words', at: 103.28, words: ['CAVAB ONUN QƏLƏMİNDƏ İDİ.'], size: 62, gold: true }] },
];
