/** ALL TIMES LIVE HERE (seconds). Move a border and the whole scene follows. */
export const FPS = 60;
export const W = 1080;
export const H = 1920;
/** scene starts; every scene ends where the next one starts */
export const SCENES = [
  { id: 'hesab', at: 0 },
  { id: 'silinir', at: 4 },
  { id: 'zamandir', at: 8 },
  { id: 'qayitmir', at: 13 },
  { id: 'yas20', at: 18 },
  { id: 'izledi', at: 24 },
  { id: 'sabah', at: 30 },
  { id: 'teqvim', at: 37 },
  { id: 'kecid', at: 42 },
  { id: 'telas', at: 45 },
  { id: 'guzgu', at: 54 },
  { id: 'kaski', at: 62 },
  { id: 'qeflet', at: 68 },
  { id: 'esr', at: 74 },
  { id: 'aye', at: 80 },
  { id: 'dord', at: 85 },
  { id: 'final', at: 100 },
] as const;
export const END = 108;
export type SceneId = (typeof SCENES)[number]['id'];
export const start = (id: SceneId) => SCENES.find((s) => s.id === id)!.at;
export const endOf = (id: SceneId): number => { const i = SCENES.findIndex((s) => s.id === id); return i + 1 < SCENES.length ? SCENES[i + 1].at : END; };

/** The crown picture carries Christian crosses. false = scales of justice in the corners of the Əsr 1-2 panel. */
export const CROWN_IN_VERSE = false;

/** HUD */
export const COUNTER = {
  total: 86400,
  toSeconds: start('zamandir'),                          // "AZN" -> "SANİYƏ", the countdown starts
  losses: [{ at: start('izledi') + 0.9, amount: 14400 }, { at: start('telas') + 0.9, amount: 28800 }],
  zero: start('kaski'),
  hide: start('dord'),
  back: start('final'),
  backValue: 86300,
};
export const AGES = [
  { age: 20, at: start('yas20') },
  { age: 35, at: start('telas') },
  { age: 50, at: start('guzgu') },
  { age: 70, at: start('kaski') },
];
export const AGE_LINE = { from: start('yas20'), to: start('qeflet') };
export const CARDS = [
  { at: start('izledi') + 0.7, dur: 4.2, amount: '-14,400 san', label: 'Boş ekran vaxtı' },
  { at: start('telas') + 0.7, dur: 5, amount: '-28,800 san', label: 'Bitməyən təlaş' },
];
