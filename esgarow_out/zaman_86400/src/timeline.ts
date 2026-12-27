/** ALL TIMES LIVE HERE (seconds). Move a border and the whole scene follows. */
export const FPS = 60;
export const W = 1080;
export const H = 1920;
/** Fitted to the voice (public/audio/voice.mp3, 122.8 s): every border sits in a pause of the narration. */
/** scene starts; every scene ends where the next one starts */
export const SCENES = [
  { id: 'hesab', at: 0 },
  { id: 'silinir', at: 8.0 },
  { id: 'sual', at: 14.52 },
  { id: 'zamandir', at: 20.85 },
  { id: 'qayitmir', at: 29.3 },
  { id: 'yas20', at: 36.5 },
  { id: 'izledi', at: 40.55 },
  { id: 'sabah', at: 45.15 },
  { id: 'teqvim', at: 52.02 },
  { id: 'kecid', at: 56.1 },
  { id: 'telas', at: 59.2 },
  { id: 'guzgu', at: 63.8 },
  { id: 'kaski', at: 70.18 },
  { id: 'qeflet', at: 76.15 },
  { id: 'esr', at: 80.98 },
  { id: 'aye', at: 91.55 },
  { id: 'dord', at: 98.77 },
  { id: 'final', at: 111.05 },
] as const;
export const END = 124.4;
export type SceneId = (typeof SCENES)[number]['id'];
export const start = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
export const endOf = (id: SceneId): number => { const i = SCENES.findIndex((s) => s.id === id); return i + 1 < SCENES.length ? SCENES[i + 1].at : END; };

/** The crown picture carries Christian crosses. false = scales of justice in the corners of the Əsr 1-2 panel. */
export const CROWN_IN_VERSE = false;

/** HUD */
export const COUNTER = {
  total: 86400,
  midnight: 11.15, refill: 25.75,                       // "silinir" empties the account, "hər səhər" fills it again
  toSeconds: 27.7,                                      // "AZN" -> "SANİYƏ"
  tick: start('qayitmir'),                              // the countdown starts
  losses: [{ at: 43.3, amount: 14400 }, { at: 61.75, amount: 28800 }],
  zero: 71.9,
  hide: start('dord'),
  back: start('final'), spend: 113.9,                   // "daha yüz saniyə": 86,400 -> 86,300
  backValue: 86300,
};
export const AGES = [{ age: 20, at: start('yas20') }, { age: 35, at: 57.7 }, { age: 50, at: start('guzgu') }, { age: 70, at: start('kaski') }];
export const AGE_LINE = { from: start('yas20'), to: start('qeflet') };
export const CARDS = [
  { at: 43.0, dur: 2.05, amount: '-14,400 san', label: 'Boş ekran vaxtı' },
  { at: 61.45, dur: 2.25, amount: '-28,800 san', label: 'Bitməyən təlaş' },
];

/** ── "Studio" film (composition Studio): shot starts, fitted to the pauses of voice.mp3. dark = light @esgarow signature ── */
export const STUDIO_AT = [
  { id: 'herSeher', at: 0, dark: false }, { id: 'bank', at: 2.6, dark: true }, { id: 'sert', at: 6.2, dark: false }, { id: 'gece', at: 8.0, dark: true }, { id: 'sual', at: 14.5, dark: true }, { id: 'deyerli', at: 16.0, dark: true }, { id: 'hamimiz', at: 20.9, dark: false }, { id: 'zaman', at: 23.6, dark: false },
  { id: 'verilir', at: 25.6, dark: false }, { id: 'bosuna', at: 29.3, dark: true }, { id: 'geri', at: 33.7, dark: true }, { id: 'yas20', at: 36.55, dark: true }, { id: 'ekran', at: 40.55, dark: true }, { id: 'sabah', at: 45.2, dark: false }, { id: 'teqvim', at: 52.1, dark: true },
  { id: 'kecid', at: 56.1, dark: true }, { id: 'yas35', at: 59.25, dark: true }, { id: 'yas50', at: 63.85, dark: false }, { id: 'yas70', at: 70.25, dark: true }, { id: 'sonsuz', at: 76.2, dark: true }, { id: 'esr', at: 81.0, dark: true }, { id: 'aye', at: 91.6, dark: true }, { id: 'dord', at: 98.8, dark: false }, { id: 'final', at: 111.1, dark: true },
] as const;
export const STUDIO_END = 124.4;
