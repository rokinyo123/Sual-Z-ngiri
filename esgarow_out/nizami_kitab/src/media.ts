import { getStaticFiles, staticFile } from 'remotion';
const IMG = ['jpg', 'jpeg', 'png', 'webp'];
const VID = ['mp4', 'mov', 'webm', 'm4v'];
export type Media = { src: string; video: boolean; found: boolean };
/** Finds public/<base>.<ext> whatever the extension is (image or video). */
export const resolveMedia = (base?: string): Media | null => {
  if (!base) return null;
  const files = getStaticFiles().map((f) => f.name);
  const live = files.find((n) => n === `live/${base}.mp4`);      // living clip made by tools/living.py wins
  if (live) return { src: staticFile(live), video: true, found: true };
  for (const e of [...IMG, ...VID]) {
    const hit = files.find((n) => n.toLowerCase() === `${base}.${e}`.toLowerCase());
    if (hit) return { src: staticFile(hit), video: VID.includes(e), found: true };
  }
  if (/\.\w+$/.test(base)) return { src: staticFile(base), video: VID.some((e) => base.toLowerCase().endsWith(e)), found: true };
  return { src: staticFile(base + '.jpg'), video: false, found: false };
};
export const hasStatic = (name: string) => getStaticFiles().some((f) => f.name === name);
