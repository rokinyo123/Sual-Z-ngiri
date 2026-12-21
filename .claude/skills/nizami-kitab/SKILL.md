---
name: nizami-kitab
description: Builds HORIZONTAL (1920x1080, 30fps) @esgarow documentary chapters in the "Canlanan Qədim Kitab" style — a 3D leather book on a lamp-lit wooden desk that opens and turns its pages like a real book (paper bends, no image blending, page-flip sound), each spread showing one picture/clip in a gold frame with narration-timed gold-ink accents. Use when the user says "kitab", "canlanan kitab", "Nizami fəsil" in book style, or sends cover_nizami / sehife_XX files + ses.mpeg.
---

# Canlanan Qədim Kitab (Nizami series)

Project: `esgarow_out/nizami_kitab/` (Remotion 4.0.242, React/TS). Reference render: chapter I (`out/nizami_kitab_fesil1.mp4`, not committed).

## Assets (public/)
| file | what |
|---|---|
| `cover_nizami.*` | portrait on the leather cover |
| `sehife_02.*` … `sehife_09.*` | one picture **or** video per spread — extension auto-detected (`src/media.ts`, `getStaticFiles()`); videos play muted |
| `ses.mpeg` | the user's narration (main audio, chapter = `AUDIO.start…end`) |
| `vereq.mp3` | page-flip sound; if missing `python3 tools/make_vereq.py` synthesises one (`npm run assets` checks everything) |
| `masa.jpg`, `perqament.jpg`, `fonts/EBGaramond.ttf` | desk, paper, font (generated / OFL, committed) |

**PUBLIC repo:** the user's voice and pictures are git-ignored. Never commit them or renders.

## Workflow for a new chapter
1. Copy files into `public/`, run `npm run assets`.
2. Find sentence starts in the narration: `ffmpeg -ss A -t D -i ses.mpeg -af silencedetect=n=-34dB:d=0.12` (word level) or `esgarow_out/flow_engine/tools/align.py` (sentence level).
3. Edit ONLY `src/pagesData.ts`: `AUDIO`, `COVER`, `CHAPTER`, `PAGES[]` (`at` = sentence start where the spread must be open; accents with their own spoken-word times).
4. Stills: `OUTDIR=chk node stills.mjs 1.5 8.7 12 …` (uses /opt/pw-browsers/chromium) → look at them → render:
   `npx remotion render src/index.ts NizamiKitab out/x.mp4 --codec=h264 --crf=18 --audio-codec=aac --browser-executable=/opt/pw-browsers/chromium --concurrency=4`
5. Studio: `npm start` (Remotion Studio). In a cloud session the user CANNOT open it — send renders/stills, or tell them to clone the branch, `npm i`, put their files in `public/`, `npm start` on their PC.

## Rules the user set
- Book never changes size (no zoom). Leather `#2C1A12`, gold `#D4AF37`, parchment `#F3E5AB`.
- **Page turn = like a real book:** the right leaf lifts and turns over; its front is the old right page, its back the new left page; the new right page is revealed underneath. Pictures that cross the gutter are split by the leaf. **Never cross-fade pictures.** Every turn plays `vereq.mp3`.
- Texts come from the narration only, appear when the word is spoken (no subtitles).
- Font must render ə ö ü ğ ç ş ı İ → EB Garamond ('KitabSerif') first, Georgia fallback.

## Components
- **PageTurn** (`src/components/PageTurn.tsx`): leaf cut into `strips` (14) hinged with nested `preserve-3d` divs; base angle `-180·easeInOut(p)` + per-strip bend `-curl·sin(2πp) − 0.35·curl·sin(πp)` (edge leads while lifting, trails while landing). Front/back slices are opaque with `backface-visibility:hidden`; back slice offset `-(w-(i+1)·sw)`. Per-strip shading is a gradient from this strip's angle to the next (no seams); slices overlap 1.5px. `curl=0, strips=1` = rigid cover board. `turnShadows(p)` gives the shadow on the page below and the page it falls onto. The leaf sits at `translateZ(1.5px)` to avoid z-fighting.
- **YearCountdown**: odometer — each digit a 0-9 drum; lower digit rolls continuously, higher digits roll only while the lower ones pass 9→0; blur ∝ drum speed; glow flash when it lands. Badge (on the picture) or margin (big ink) variants.
- **StaggeredText**: per-word ink reveal — feathered left→right mask, blur 5→0, 10px rise, glow pulse on landing; `ats[]` per-word times (preferred, from silencedetect) or `at`+`stagger`; `sep` "•" in gold, or empty → real word gap.
- **GoldParticles**: `<canvas>` redrawn in `useLayoutEffect` per frame; seeded `random()`, depth-based size/speed, brighter near the lamp, additive blending.
- **Spread / PageFace**: a spread is drawn once as 1600x960 (gold 16:9 frame 1360x765 + bottom-margin accents); a PageFace shows its half + gutter shading. Same PageFace is used for static pages and leaf faces → pixel-identical hand-over.
- **Cover**: CoverFront (leather, double gold frame, corner diamonds, portrait, title written word by word). Cover opens as a rigid board while the book slides from centred-closed to centred-open.

## Timing (chapter I)
Cover 0–4.2 (title 0.25, subtitle 1.7) → opens 4.2–5.7 → chapter page ("Birinci fəsil" 5.71) → a turn starts 1.0 s before each spread's sentence and lands ~0.2 s after it starts.

## Changelog
- v1 (Dec 2026): chapter I built. User asked explicitly: pictures must not mix during a turn, real-book behaviour, page sound on every turn.
