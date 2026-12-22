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

export const AUDIO = { src: 'ses.mpeg', start: 0, end: 785.95, volume: 1 };   // whole book: chapters I–VII
export const PAGE_SOUND = { file: 'vereq.mp3', volume: 0.36 };   // 0.55 → −35 %
export const TAIL = 1.6;
export const TURN = 1.2;
export const COVER_OPEN = 1.5;

export type Accent =
  | { kind: 'gold3d'; at: number; text: string; y: number; size?: number; tone?: Tone; until?: number; side?: 'L' | 'R' }
  | { kind: 'divider'; at: number; y: number; width?: number }
  | { kind: 'keywords'; at: number | number[]; words: string[]; y: number; stagger?: number; size?: number; until?: number }
  | { kind: 'icons'; at: number[]; words: string[]; icons: string[]; until?: number }          // InkArt ICONS, drawn on the spoken word
  | { kind: 'caravan' | 'birds' | 'ship'; at: number; until?: number }            // ink drawings that keep long pages alive
  | { kind: 'quill'; at: number; text: string; dur?: number; size?: number; until?: number }
  | { kind: 'countdown'; at: number; from: number; to: number; dur?: number; place: 'badge' | 'margin'; y?: number; label?: string; tone?: Tone };

export type Page = {
  id: string;
  kind?: 'image' | 'chapter';                    // 'chapter' = title spread (roman numeral + title, no picture)
  roman?: string; title?: string[]; titleAt?: number;
  file?: string;
  at: number;                                    // spread fully open at this sentence start
  accents?: Accent[];
  watermark?: { kind: 'astrolabe' | 'compass' | 'quill'; corner: 'bl' | 'br' };
  zoom?: number;                                 // Ken Burns end scale (default 1.08)
  sheen?: number;                                // light pass over the picture (default 0.08)
  pop?: number;                                  // second when cut-out figures step out of the frame
  note?: string;
};

export const COVER: { file: string; title: string; titleAt: number; subtitle: string[]; subtitleAt: number; subtitleStagger: number; dividerAt: number; openAt: number; closeAt?: number } = {
  file: 'cover_nizami',
  title: 'NİZAMİ GƏNCƏVİ', titleAt: 0.25,
  subtitle: ['PADŞAHLARA BOYUN ƏYMƏYƏN', 'DAHİNİN GİZLİ DÜNYASI'], subtitleAt: 1.7, subtitleStagger: 0.22,
  dividerAt: 1.2,
  openAt: 4.2,
  closeAt: 778.2,        // the book closes as "Nizami Gəncəvi." is said (779.54) — last spread → cover
};

export const EX_LIBRIS = 'NİZAMİ GƏNCƏVİ';   // left page of every chapter spread

// ── I FƏSİL ───────────────────────────────────────────────
const CHAPTER_I: Page[] = [
  { id: 'I', kind: 'chapter', at: 5.71, roman: 'I', title: ['GƏNCƏDƏ DOĞULAN', 'BİR DAHİ'], titleAt: 6.9 },
  { id: 'p2', file: 'sehife_02', at: 9.41, note: 'XII əsr. Gəncə. Gecə yarısı…', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'countdown', at: 9.45, from: 2026, to: 1141, dur: 1.15, place: 'badge' },
      { kind: 'gold3d', at: 10.6, text: 'XII ƏSR • GƏNCƏ', y: 738, size: 66 },
      { kind: 'quill', at: 11.1, text: 'Gecə yarısıdır…', dur: 1.5, until: 14.8 },
      { kind: 'caravan', at: 15.4 },
    ] },
  { id: 'p3', file: 'sehife_03', at: 19.36, note: 'elm, ticarət, sənət, mədəniyyət', watermark: { kind: 'astrolabe', corner: 'br' },
    accents: [
      { kind: 'icons', at: [20.6, 21.31, 21.99, 22.89], words: ['ELM', 'TİCARƏT', 'SƏNƏT', 'MƏDƏNİYYƏT'], icons: ['astrolabe', 'scales', 'vase', 'book'] },
      { kind: 'divider', at: 23.6, y: 846, width: 760 },
    ] },
  { id: 'p4', file: 'sehife_04', at: 26.02, note: 'Onun adı Nizami… Tam adı İlyas ibn Yusif', watermark: { kind: 'quill', corner: 'br' },
    accents: [
      { kind: 'quill', at: 30.4, text: 'ən böyük şairlərindən biri', dur: 2.2, until: 35.6 },
      { kind: 'gold3d', at: 34.5, text: 'NİZAMİ', y: 748 },
      { kind: 'quill', at: 36.6, text: 'İlyas ibn Yusif Gəncəvi', dur: 2.3, size: 58 },
    ] },
  { id: 'p5', file: 'sehife_05', at: 39.64, pop: 43.64, note: 'Təxminən 1141… torpaq, ordu, qılınc', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'countdown', at: 39.75, from: 2026, to: 1141, dur: 0.95, place: 'margin', y: 724, label: 'TƏXMİNƏN', tone: 'bronze' },
      { kind: 'quill', at: 41.6, text: 'doğulduğu qəbul edilir', dur: 1.9, until: 46.8 },
      { kind: 'icons', at: [47.4, 48.16, 49.5], words: ['TORPAQ', 'ORDU', 'QILINC'], icons: ['land', 'army', 'sword'] },
    ] },
  { id: 'p6', file: 'sehife_06', at: 52.56, note: 'taxt-tac, sərvət… əsl böyüklük: ağıl, ədalət, mərhəmət, mənəviyyat', sheen: 0.14, watermark: { kind: 'astrolabe', corner: 'bl' },
    accents: [
      { kind: 'icons', at: [61.3, 62.5, 64.7], words: ['TAXT-TAC', 'SƏRVƏT', 'ORDU'], icons: ['crown', 'coins', 'army'], until: 65.7 },
      { kind: 'birds', at: 53.4, until: 60.6 },
      { kind: 'gold3d', at: 66.15, text: 'ƏSL BÖYÜKLÜK', y: 732, size: 62 },
      { kind: 'icons', at: [67.45, 68.26, 69.19, 70.07], words: ['AĞIL', 'ƏDALƏT', 'MƏRHƏMƏT', 'MƏNƏVİYYAT'], icons: ['lamp', 'scales', 'heart', 'star'] },
    ] },
  { id: 'p7', file: 'sehife_07', at: 72.35, note: 'elmlər', watermark: { kind: 'astrolabe', corner: 'br' },
    accents: [
      { kind: 'icons', at: [75.83, 76.77, 77.58, 78.55], words: ['ƏDƏBİYYAT', 'TARİX', 'FƏLSƏFƏ', 'ASTRONOMİYA'], icons: ['quill', 'hourglass', 'lamp', 'astrolabe'], until: 80.4 },
      { kind: 'quill', at: 81.0, text: 'dünyagörüşünün formalaşması', dur: 2.2 },
      { kind: 'birds', at: 72.8, until: 75.5 },
    ] },
  { id: 'p8', file: 'sehife_08', at: 85.28, note: 'şair deyil — böyük mütəfəkkir', watermark: { kind: 'compass', corner: 'bl' },
    accents: [
      { kind: 'quill', at: 85.7, text: 'yalnız şeir yazan deyildi', dur: 2, until: 88.3 },
      { kind: 'keywords', at: [88.73, 90.16, 93.2], words: ['İNSAN', 'CƏMİYYƏT', 'MƏSULİYYƏT'], y: 868, size: 44 },
      { kind: 'gold3d', at: 94.9, text: 'BÖYÜK MÜTƏFƏKKİR', y: 734, size: 64 },
    ] },
  { id: 'p9', file: 'sehife_09', at: 96.71, note: 'Bəs necə oldu ki… Cavab onun qələmində idi.', zoom: 1.22, watermark: { kind: 'quill', corner: 'bl' },
    accents: [
      { kind: 'gold3d', at: 103.28, text: 'CAVAB ONUN QƏLƏMİNDƏ İDİ.', y: 740, size: 64, tone: 'bronze' },
      { kind: 'quill', at: 96.9, text: 'Bəs necə oldu ki…', dur: 1.5, until: 100.0 },
      { kind: 'quill', at: 100.5, text: 'əsrləri aşaraq…', dur: 1.4, until: 103.0 },
    ] },
];

// ── II–VII FƏSİL ─ generated from the narration alignment (sentence starts; word times ∝ syllables),
//    hand-editable like the rest. Pictures: public/p_NN.jpg (user's numbering).
const CHAPTERS_II_VII: Page[] = [
 {
  "id": "II",
  "kind": "chapter",
  "at": 105.33,
  "roman": "II",
  "title": [
   "SARAYLARDAN UZAQ",
   "BİR HƏYAT"
  ],
  "titleAt": 107.8
 },
 {
  "id": "ii1",
  "file": "p_01",
  "at": 110.54,
  "accents": [
   {
    "kind": "gold3d",
    "at": 112.61,
    "text": "HÖKMDAR SARAYLARI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [126.63, 127.43], "words": ["SARAY ŞAİRİ KİMİ", "YAŞAMADI"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 118.82,
    "text": "müxtəlif hakim dairələri",
    "dur": 2.3,
    "until": 125.8
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  }
 },
 {
  "id": "ii2",
  "file": "p_02",
  "at": 130.72,
  "accents": [
   {
    "kind": "gold3d",
    "at": 132.52,
    "text": "GƏNCƏ",
    "y": 738,
    "size": 70
   },
   {
    "kind": "birds",
    "at": 134.4
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "ii3",
  "file": "p_03",
  "at": 139.44,
  "accents": [
   {
    "kind": "gold3d",
    "at": 141.89,
    "text": "İTHAF",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [144.13, 144.93], "words": ["SARAY HƏYATINA", "BAĞLI DEYİLDİ"
    ],
    "y": 868,
    "size": 44
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  },
  "pop": 144.6
 },
 {
  "id": "ii4",
  "file": "p_04",
  "at": 151.04,
  "accents": [
   {
    "kind": "gold3d",
    "at": 151.88,
    "text": "QƏLƏM",
    "y": 738,
    "size": 70
   },
   {
    "kind": "icons",
    "at": [
     155.66,
     156.83
    ],
    "words": [
     "SÖZ",
     "MƏSULİYYƏT"
    ],
    "icons": [
     "quill",
     "scales"
    ]
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "ii5",
  "file": "p_05",
  "at": 158.97,
  "accents": [
   {
    "kind": "gold3d",
    "at": 160.81,
    "text": "TƏRİF KİFAYƏT DEYİL",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     163.75,
     164.78,
     167.18
    ],
    "words": [
     "ƏDALƏT",
     "XALQIN HAQQI",
     "MÜVƏQQƏTİ HAKİMİYYƏT"
    ],
    "icons": [
     "scales",
     "people",
     "hourglass"
    ],
    "until": 170.3
   },
   {
    "kind": "quill",
    "at": 171.41,
    "text": "Nizami belə səslənirdi…",
    "dur": 2.4
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "bl"
  }
 },
 {
  "id": "ii6",
  "file": "p_06",
  "at": 174.59,
  "accents": [
   {
    "kind": "gold3d",
    "at": 176.0,
    "text": "TAXT DEYİL — ƏDALƏT",
    "y": 738,
    "size": 60,
    "until": 194.8
   },
   {
    "kind": "keywords",
    "at": [
     179.79,
     183.04
    ],
    "words": [
     "ƏBƏDİ MÜLK DEYİL",
     "TAPŞIRILMIŞ MƏSULİYYƏT"
    ],
    "y": 868,
    "size": 44,
    "until": 184.5
   },
   {
    "kind": "gold3d",
    "at": 195.85,
    "text": "BÜTÜN İNSANLARA",
    "y": 738,
    "size": 60
   },
   {
    "kind": "quill",
    "at": 187.12,
    "text": "əsas xəttinə çevrildi",
    "dur": 2.08,
    "until": 188.8
   },
   {
    "kind": "birds",
    "at": 189.6
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "br"
  },
  "sheen": 0.14
 },
 {
  "id": "III",
  "kind": "chapter",
  "at": 198.81,
  "roman": "III",
  "title": [
   "XƏMSƏ:",
   "BEŞ ƏSƏR, BİR BÖYÜK DÜNYA"
  ],
  "titleAt": 199.92
 },
 {
  "id": "iii7",
  "file": "p_07",
  "at": 202.88,
  "accents": [
   {
    "kind": "gold3d",
    "at": 209.15,
    "text": "XƏMSƏ",
    "y": 738,
    "size": 74
   },
   {
    "kind": "keywords",
    "at": [
     211.06
    ],
    "words": [
     "BEŞ POEMA"
    ],
    "y": 868,
    "size": 46
   },
   {
    "kind": "quill",
    "at": 204.11,
    "text": "dünya ədəbiyyatındakı",
    "dur": 2.08,
    "until": 210.6
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "br"
  }
 },
 {
  "id": "iii8",
  "file": "p_08",
  "at": 213.34,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     221.77,
     222.42,
     223.29,
     224.37,
     225.45
    ],
    "words": [
     "SEVGİ",
     "ƏDALƏT",
     "HAKİMİYYƏT",
     "MÜDRİKLİK",
     "HƏYATIN MƏNASI"
    ],
    "y": 868,
    "size": 40
   },
   {
    "kind": "gold3d",
    "at": 227.61,
    "text": "BEŞ AYRI QAPI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "quill",
    "at": 217.2,
    "text": "şeirlər toplusu deyil",
    "dur": 2.08,
    "until": 221.2
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  }
 },
 {
  "id": "iii9",
  "file": "p_09",
  "at": 229.5,
  "accents": [
   {
    "kind": "gold3d",
    "at": 230.76,
    "text": "MƏXZƏNÜL-ƏSRAR",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     232.59
    ],
    "words": [
     "SİRLƏR XƏZİNƏSİ"
    ],
    "y": 868,
    "size": 44,
    "until": 235.0
   },
   {
    "kind": "keywords",
    "at": [
     238.92,
     239.31,
     240.09,
     241.45
    ],
    "words": [
     "ƏXLAQ",
     "MƏNƏVİYYAT",
     "ƏDALƏT",
     "ÖZÜNÜ TANIMAQ"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 236.16,
    "text": "insanın daxili aləminə",
    "dur": 2.15,
    "until": 238.5
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "br"
  }
 },
 {
  "id": "iii10",
  "file": "p_10",
  "at": 246.8,
  "accents": [
   {
    "kind": "gold3d",
    "at": 247.95,
    "text": "XOSROV VƏ ŞİRİN",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     250.58,
     251.38,
     252.38,
     253.18
    ],
    "words": [
     "SEVGİ",
     "HAKİMİYYƏT",
     "EHTİRAS",
     "MƏSULİYYƏT"
    ],
    "until": 257.0,
    "icons": [
     "heart",
     "crown",
     "flame",
     "scales"
    ]
   },
   {
    "kind": "keywords",
    "at": [
     261.59,
     262.49,
     265.2
    ],
    "words": [
     "SƏDAQƏT",
     "SEÇİM",
     "MƏNƏVİ YETKİNLİK"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 257.36,
    "text": "Xosrov və Şirinin",
    "dur": 1.77,
    "until": 261.1
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "bl"
  },
  "pop": 253.6
 },
 {
  "id": "iii22",
  "file": "p_22",
  "at": 267.37,
  "accents": [
   {
    "kind": "gold3d",
    "at": 268.51,
    "text": "LEYLİ VƏ MƏCNUN",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     283.11
    ],
    "words": [
     "BÖYÜK MƏNƏVİ SINAQ"
    ],
    "y": 868,
    "size": 44,
    "until": 288.9
   },
   {
    "kind": "icons",
    "at": [
     289.74,
     292.06,
     294.39
    ],
    "words": [
     "CƏMİYYƏT",
     "AZADLIQ",
     "İNSAN RUHU"
    ],
    "icons": [
     "people",
     "bird",
     "star"
    ]
   },
   {
    "kind": "caravan",
    "at": 270.6,
    "until": 277.7
   },
   {
    "kind": "quill",
    "at": 278.13,
    "text": "Məcnunun Leyliyə olan məhəbbəti",
    "dur": 2.4,
    "until": 282.7
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "br"
  }
 },
 {
  "id": "iii23",
  "file": "p_23",
  "at": 298.53,
  "accents": [
   {
    "kind": "gold3d",
    "at": 299.48,
    "text": "HƏFT PEYKƏR",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     300.48
    ],
    "words": [
     "YEDDİ GÖZƏL"
    ],
    "y": 868,
    "size": 44,
    "until": 301.6
   },
   {
    "kind": "keywords",
    "at": [
     309.49,
     310.28,
     310.88
    ],
    "words": [
     "İNSAN XARAKTERİ",
     "HÖKMDARLIQ",
     "ƏDALƏT"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 302.59,
    "text": "Bəhram Gurun həyatı",
    "dur": 2.22,
    "until": 305.4
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  }
 },
 {
  "id": "iii24",
  "file": "p_24",
  "at": 315.31,
  "accents": [
   {
    "kind": "gold3d",
    "at": 316.43,
    "text": "İSGƏNDƏRNAMƏ",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     327.64,
     328.76,
     331.96
    ],
    "words": [
     "FATEH",
     "BİLİK AXTARAN",
     "ƏDALƏTLİ HÖKMDAR"
    ],
    "icons": [
     "sword",
     "astrolabe",
     "crown"
    ]
   },
   {
    "kind": "ship",
    "at": 318.6,
    "until": 327.2
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "br"
  }
 },
 {
  "id": "iii25",
  "file": "p_25",
  "at": 338.03,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     342.96
    ],
    "words": [
     "EYNİ SUAL"
    ],
    "y": 756,
    "size": 46,
    "until": 344.7
   },
   {
    "kind": "gold3d",
    "at": 345.15000000000003,
    "text": "İNSAN NECƏ YAŞAMALIDIR?",
    "y": 738,
    "size": 58,
    "tone": "bronze"
   },
   {
    "kind": "keywords",
    "at": [
     347.53
    ],
    "words": [
     "HƏQİQİ MƏNA"
    ],
    "y": 868,
    "size": 44
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  },
  "sheen": 0.14
 },
 {
  "id": "IV",
  "kind": "chapter",
  "at": 349.13,
  "roman": "IV",
  "title": [
   "NİZAMİNİN GİZLİ DÜNYASI",
   "SEVGİ, AĞRI VƏ İNSANLIQ"
  ],
  "titleAt": 351.74
 },
 {
  "id": "iv27",
  "file": "p_27",
  "at": 354.96,
  "accents": [
   {
    "kind": "gold3d",
    "at": 361.19,
    "text": "İNSAN QƏLBİ",
    "y": 738,
    "size": 66
   },
   {
    "kind": "keywords",
    "at": [
     368.4,
     369.22,
     370.05,
     370.87
    ],
    "words": [
     "AĞRI",
     "GÖZLƏMƏK",
     "SƏDAQƏT",
     "AYRILIQ"
    ],
    "y": 868,
    "size": 44,
    "until": 376.5
   },
   {
    "kind": "quill",
    "at": 358.06,
    "text": "dilinin gözəlliyi",
    "dur": 1.77,
    "until": 361
   },
   {
    "kind": "birds",
    "at": 364.4,
    "until": 367.9
   },
   {
    "kind": "quill",
    "at": 376.94,
    "text": "“Leyli və Məcnun”",
    "dur": 1.77
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "bl"
  }
 },
 {
  "id": "iv28",
  "file": "p_28",
  "at": 381.17,
  "accents": [
   {
    "kind": "icons",
    "at": [
     381.59,
     384.65
    ],
    "words": [
     "CƏMİYYƏT",
     "QƏLB"
    ],
    "until": 387.5,
    "icons": [
     "people",
     "heart"
    ]
   },
   {
    "kind": "gold3d",
    "at": 401.68,
    "text": "DAXİLİ DÜNYA",
    "y": 738,
    "size": 66
   },
   {
    "kind": "keywords",
    "at": [403.53, 404.33], "words": ["XARİCİ ALƏMDƏN", "DAHA BÖYÜK"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 390.42,
    "text": "anlaşılmaz görünür",
    "dur": 1.85,
    "until": 391.7
   },
   {
    "kind": "birds",
    "at": 392.2,
    "until": 400.4
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "br"
  },
  "sheen": 0.14
 },
 {
  "id": "iv29",
  "file": "p_29",
  "at": 406.5,
  "accents": [
   {
    "kind": "gold3d",
    "at": 412.69,
    "text": "AFAQ",
    "y": 738,
    "size": 70,
    "until": 427.5
   },
   {
    "kind": "keywords",
    "at": [
     423.19
    ],
    "words": [
     "RƏVAYƏT FAKT DEYİL"
    ],
    "y": 868,
    "size": 44,
    "until": 427.5
   },
   {
    "kind": "gold3d",
    "at": 428.27,
    "text": "OĞLU MƏHƏMMƏD",
    "y": 738,
    "size": 62
   },
   {
    "kind": "quill",
    "at": 407.14,
    "text": "şəxsi həyatı",
    "dur": 1.4,
    "until": 416.6
   },
   {
    "kind": "quill",
    "at": 420.23,
    "text": "müxtəlif rəvayətlər",
    "dur": 1.93,
    "until": 422.8
   },
   {
    "kind": "birds",
    "at": 429.4
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  }
 },
 {
  "id": "iv31",
  "file": "p_31",
  "at": 432.49,
  "accents": [
   {
    "kind": "icons",
    "at": [
     433.14,
     434.02,
     434.73
    ],
    "words": [
     "AİLƏ",
     "SEVGİ",
     "İTKİ"
    ],
    "icons": [
     "people",
     "heart",
     "hourglass"
    ],
    "until": 439.6
   },
   {
    "kind": "keywords",
    "at": [
     445.44
    ],
    "words": [
     "MƏNBƏ — ÖZ QƏLƏMİ"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 441.03,
    "text": "şairin duyğuları",
    "dur": 1.85,
    "until": 445.0
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "iv30",
  "file": "p_30",
  "at": 447.07,
  "accents": [
   {
    "kind": "gold3d",
    "at": 448.18,
    "text": "QADIN OBRAZLARI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     457.3,
     458.25,
     459.39
    ],
    "words": [
     "DÜŞÜNCƏ",
     "İRADƏ",
     "SEÇİM"
    ],
    "until": 461.8,
    "icons": [
     "book",
     "flame",
     "star"
    ]
   },
   {
    "kind": "keywords",
    "at": [467.43, 468.23], "words": ["ÖZ QƏRARI VƏ", "MƏNƏVİ DÜNYASI"
    ],
    "y": 868,
    "size": 40
   },
   {
    "kind": "quill",
    "at": 452.85,
    "text": "Şirin, Leyli",
    "dur": 1.4,
    "until": 456.9
   },
   {
    "kind": "birds",
    "at": 462.5,
    "until": 467.0
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  },
  "pop": 467.4
 },
 {
  "id": "V",
  "kind": "chapter",
  "at": 475.78,
  "roman": "V",
  "title": [
   "ALLAH, ƏDALƏT",
   "VƏ HAKİMİYYƏT"
  ],
  "titleAt": 479.08
 },
 {
  "id": "v33",
  "file": "p_33",
  "at": 482.75,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     485.06,
     485.4
    ],
    "words": [
     "DİN",
     "MƏNƏVİYYAT"
    ],
    "y": 750,
    "size": 50,
    "until": 487.7
   },
   {
    "kind": "gold3d",
    "at": 499.62,
    "text": "ALLAHIN ADI İLƏ",
    "y": 738,
    "size": 64
   },
   {
    "kind": "keywords",
    "at": [
     506.53
    ],
    "words": [
     "MƏNƏVİ ƏSAS"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "keywords",
    "at": [
     489.08,
     490.05,
     492.37,
     494.62
    ],
    "words": [
     "ALLAHIN ADI",
     "PEYĞƏMBƏRLƏRƏ EHTİRAM",
     "MƏNƏVİ MƏSULİYYƏT",
     "İLAHİ NİZAM"
    ],
    "y": 860,
    "size": 44,
    "until": 497.9
   },
   {
    "kind": "quill",
    "at": 503.51,
    "text": "ənənəvi giriş deyildi",
    "dur": 2.08,
    "until": 506.2
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  },
  "sheen": 0.14
 },
 {
  "id": "v34",
  "file": "p_34",
  "at": 510.33,
  "accents": [
   {
    "kind": "icons",
    "at": [
     511.05,
     511.82,
     516.58
    ],
    "words": [
     "AĞIL",
     "BİLİK",
     "ƏXLAQ"
    ],
    "until": 520.5,
    "icons": [
     "lamp",
     "book",
     "heart"
    ]
   },
   {
    "kind": "gold3d",
    "at": 522.1,
    "text": "BİLİK İNSANI YÜKSƏLTMƏLİDİR",
    "y": 738,
    "size": 54
   },
   {
    "kind": "keywords",
    "at": [
     526.04,
     526.42
    ],
    "words": [
     "ZÜLM",
     "HAQSIZLIQ"
    ],
    "y": 868,
    "size": 44
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "br"
  }
 },
 {
  "id": "v35",
  "file": "p_35",
  "at": 532.16,
  "accents": [
   {
    "kind": "gold3d",
    "at": 537.25,
    "text": "ƏDALƏTLİ HÖKMDAR",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     542.09,
     543.95,
     546.19
    ],
    "words": [
     "ZƏİFİN HAQQI",
     "XALQIN RİFAHI",
     "NƏFSİNƏ HAKİMLİK"
    ],
    "icons": [
     "scales",
     "people",
     "heart"
    ]
   },
   {
    "kind": "birds",
    "at": 533.6,
    "until": 541.6
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  }
 },
 {
  "id": "v36",
  "file": "p_36",
  "at": 549.46,
  "accents": [
   {
    "kind": "gold3d",
    "at": 551.61,
    "text": "HAKİMİYYƏT MÜVƏQQƏTİDİR",
    "y": 738,
    "size": 56
   },
   {
    "kind": "icons",
    "at": [
     554.77,
     558.59,
     559.58
    ],
    "words": [
     "TAXT",
     "SƏRVƏT",
     "ŞÖHRƏT"
    ],
    "until": 561.4,
    "icons": [
     "crown",
     "coins",
     "star"
    ]
   },
   {
    "kind": "keywords",
    "at": [
     563.21,
     565.53
    ],
    "words": [
     "YAXŞILIQ",
     "TARİXDƏ YAŞAYAN AD"
    ],
    "y": 868,
    "size": 44
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  },
  "sheen": 0.12
 },
 {
  "id": "VI",
  "kind": "chapter",
  "at": 572.28,
  "roman": "VI",
  "title": [
   "ƏSRLƏRİ AŞAN",
   "TƏSİR"
  ],
  "titleAt": 575.33
 },
 {
  "id": "vi37",
  "file": "p_37",
  "at": 577.95,
  "accents": [
   {
    "kind": "gold3d",
    "at": 583.35,
    "text": "COĞRAFİYAYA SIĞMADI",
    "y": 738,
    "size": 58
   },
   {
    "kind": "caravan",
    "at": 578.6
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "br"
  }
 },
 {
  "id": "vi39",
  "file": "p_39",
  "at": 586.88,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     588.91,
     589.75,
     591.55
    ],
    "words": [
     "MÜXTƏLİF DİLLƏR",
     "YENİDƏN İŞLƏNDİ",
     "İLHAM"
    ],
    "y": 752,
    "size": 46
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  }
 },
 {
  "id": "vi40",
  "file": "p_40",
  "at": 592.51,
  "accents": [
   {
    "kind": "gold3d",
    "at": 595.58,
    "text": "XƏMSƏ ƏNƏNƏSİ",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     598.64,
     599.77
    ],
    "words": [
     "ƏMİR XOSROV DƏHLƏVİ",
     "ƏBDÜRRƏHMAN CAMİ"
    ],
    "y": 868,
    "size": 44
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "vi41",
  "file": "p_41",
  "at": 607.04,
  "accents": [
   {
    "kind": "gold3d",
    "at": 608.39,
    "text": "MİNİATÜR SƏNƏTİ",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     612.26,
     613.19,
     614.13
    ],
    "words": [
     "LEYLİ VƏ MƏCNUN",
     "XOSROV VƏ ŞİRİN",
     "BƏHRAM GUR"
    ],
    "y": 868,
    "size": 40
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  }
 },
 {
  "id": "vi42",
  "file": "p_42",
  "at": 619.84,
  "accents": [
   {
    "kind": "gold3d",
    "at": 622.09,
    "text": "DÜNYA ƏDƏBİYYATI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     627.08,
     629.44,
     631.12
    ],
    "words": [
     "YEDDİ GÖZƏL",
     "TURANDOT",
     "AVROPA"
    ],
    "y": 868,
    "size": 44,
    "until": 634.8
   },
   {
    "kind": "keywords",
    "at": [642.26, 643.06], "words": ["OXŞARLIQ HƏMİŞƏ", "TƏSİR DEYİL"
    ],
    "y": 868,
    "size": 40,
    "until": 647.4
   },
   {
    "kind": "quill",
    "at": 638.98,
    "text": "ehtiyatlı olmaq lazımdır",
    "dur": 2.3,
    "until": 641.8
   },
   {
    "kind": "quill",
    "at": 648.75,
    "text": "bir həqiqət danılmazdır",
    "dur": 2.22
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "vi43",
  "file": "p_43",
  "at": 650.79,
  "accents": [
   {
    "kind": "gold3d",
    "at": 654.86,
    "text": "ƏSRLƏRƏ TƏSİR",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     665.57,
     666.02,
     666.47,
     666.92,
     667.83
    ],
    "words": [
     "SEVGİ",
     "QORXU",
     "ÜMİD",
     "PEŞMANLIQ",
     "ƏDALƏT"
    ],
    "y": 868,
    "size": 40
   },
   {
    "kind": "caravan",
    "at": 659.6,
    "until": 665.1
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  },
  "sheen": 0.12
 },
 {
  "id": "VII",
  "kind": "chapter",
  "at": 672.18,
  "roman": "VII",
  "title": [
   "ÖLÜMSÜZLÜYƏ",
   "GEDƏN YOL"
  ],
  "titleAt": 675.51
 },
 {
  "id": "vii45",
  "file": "p_45",
  "at": 677.89,
  "accents": [
   {
    "kind": "countdown",
    "at": 677.99,
    "from": 2026,
    "to": 1209,
    "dur": 1.15,
    "place": "badge"
   },
   {
    "kind": "gold3d",
    "at": 680.6999999999999,
    "text": "1209 • GƏNCƏ",
    "y": 738,
    "size": 64,
    "until": 696.5
   },
   {
    "kind": "gold3d",
    "at": 700.92,
    "text": "DÜNYASI YOX OLMADI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "keywords",
    "at": [
     703.81,
     707.91
    ],
    "words": [
     "BEŞ POEMA",
     "DÜŞÜNCƏ MİRASI"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "quill",
    "at": 683.24,
    "text": "həyatının sonuna yaxın…",
    "dur": 2.4,
    "until": 690.4
   },
   {
    "kind": "quill",
    "at": 694.04,
    "text": "fərqli fikirlər",
    "dur": 1.7,
    "until": 696.4
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  }
 },
 {
  "id": "vii46",
  "file": "p_46",
  "at": 710.31,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     711.06,
     713.88
    ],
    "words": [
     "NƏ FATEH",
     "NƏ HÖKMDAR"
    ],
    "y": 868,
    "size": 44,
    "until": 715.0
   },
   {
    "kind": "icons",
    "at": [
     715.49,
     716.24,
     717.94
    ],
    "words": [
     "ORDU",
     "QALA",
     "TORPAQ"
    ],
    "icons": [
     "army",
     "castle",
     "land"
    ]
   },
   {
    "kind": "gold3d",
    "at": 722.3299999999999,
    "text": "SİLAHI: SÖZ",
    "y": 738,
    "size": 70
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  },
  "sheen": 0.14,
  "pop": 722.0
 },
 {
  "id": "vii47",
  "file": "p_47",
  "at": 723.61,
  "accents": [
   {
    "kind": "gold3d",
    "at": 724.67,
    "text": "ƏSRLƏRİN SINAĞI",
    "y": 738,
    "size": 60
   },
   {
    "kind": "icons",
    "at": [
     726.53,
     728.29,
     730.64
    ],
    "words": [
     "MÜHARİBƏLƏR",
     "SÜQUT",
     "ZAMAN"
    ],
    "icons": [
     "sword",
     "castle",
     "hourglass"
    ]
   }
  ],
  "watermark": {
   "kind": "compass",
   "corner": "bl"
  }
 },
 {
  "id": "vii49",
  "file": "p_49",
  "at": 736.79,
  "accents": [
   {
    "kind": "keywords",
    "at": [
     737.88,
     740.55,
     742.83,
     746.07
    ],
    "words": [
     "LEYLİ VƏ MƏCNUN",
     "ŞİRİN",
     "İSGƏNDƏR",
     "SİRLƏR XƏZİNƏSİ"
    ],
    "y": 868,
    "size": 38,
    "until": 751.2
   },
   {
    "kind": "gold3d",
    "at": 757.7,
    "text": "GÜC DEYİL — YARATDIĞI DƏYƏR",
    "y": 738,
    "size": 54
   },
   {
    "kind": "quill",
    "at": 754.72,
    "text": "insanın böyüklüyü",
    "dur": 1.77
   }
  ],
  "watermark": {
   "kind": "quill",
   "corner": "br"
  }
 },
 {
  "id": "vii48",
  "file": "p_48",
  "at": 760.34,
  "accents": [
   {
    "kind": "gold3d",
    "at": 761.16,
    "text": "ÖLÜMSÜZLÜYÜN SİRRİ",
    "y": 738,
    "size": 60,
    "until": 768.3
   },
   {
    "kind": "keywords",
    "at": [
     764.92,
     765.89,
     767.18
    ],
    "words": [
     "TAXTLAR DƏYİŞİR",
     "İMPERİYALAR DAĞILIR",
     "SƏRHƏDLƏR SİLİNİR"
    ],
    "y": 868,
    "size": 38,
    "until": 771.6
   },
   {
    "kind": "gold3d",
    "at": 768.95,
    "text": "HƏQİQİ SƏNƏT YAŞAYIR",
    "y": 738,
    "size": 60,
    "tone": "bronze"
   },
   {
    "kind": "keywords",
    "at": [
     776.08
    ],
    "words": [
     "ƏSRLƏRİN O TAYINDAN"
    ],
    "y": 868,
    "size": 44
   },
   {
    "kind": "birds",
    "at": 772.2,
    "until": 775.8
   }
  ],
  "watermark": {
   "kind": "astrolabe",
   "corner": "bl"
  },
  "zoom": 1.15,
  "sheen": 0.14
 }
];

export const PAGES: Page[] = [...CHAPTER_I, ...CHAPTERS_II_VII];
