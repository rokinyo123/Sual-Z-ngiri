---
name: nizami-kitab
description: Builds HORIZONTAL (1920x1080, 30fps) @esgarow documentary chapters in the "Canlanan Qədim Kitab" style — a 3D leather book on a lamp-lit wooden desk that opens and turns its pages like a real book (paper bends, no image blending, page-flip sound), each spread showing one picture/clip in a gold frame with narration-timed gold-ink accents. Use when the user says "kitab", "canlanan kitab", "Nizami fəsil" in book style, or sends cover_nizami / sehife_XX files + ses.mpeg.
---

# Canlanan Qədim Kitab (Nizami series)

Project: `esgarow_out/nizami_kitab/` (Remotion 4.0.242, React/TS). Reference render: chapter I (`out/nizami_kitab_fesil1_final.mp4`, not committed).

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

## v4: living book (Dec 2026) — current look
The user asked for more than still pictures: living pages, topic-matched sounds. **Show a board of real frames first, then render** (they want to SEE the animations before a long render).
- **Living pictures**: `tools/make_depth.py` (MiDaS small ONNX → `tools/depth/*.png`) then `tools/living.py <base> <seconds>` → `public/live/<base>.mp4` (1440x742, matches the 1340x690 frame). `media.ts` prefers the live clip. Scenes in `tools/living_scenes.py` (fractions of the source picture): regions `flags cloth gallop hammer write breathe walk stars flow fog`, plus `lights smoke rays birds`. Clip length = time the spread is visible (own turn start → end of next turn). Keep `flow` (two-phase cloud advection) off hard edges (castles, moon): it ghosts them.
- **Sketch → colour**: every living clip starts as an ink sketch on paper and is flooded with watercolour from its focus point (1.0–4.0 s after the turn starts, `reveal`). The user loves this kind of surprise.
- **Out of the frame**: `tools/cutout.py` cuts figures out (GrabCut + hand polygon); `pop` in pagesData = second they step onto the paper; `pop` in living_scenes hides them in the clip.
- **Təzhib** (`Tezhib.tsx`): `MarginVines` grow on both outer margins, `Headpiece` + vine on chapter pages.
- **Long pages must keep moving** (user, 22 Dec): never more than ~6 s without a new event. Fill gaps with `quill` (a phrase from the narration written by the feather), `birds`, `ship`, `caravan`, `icons`; each has `until` so the next one can take its place. In clips birds return every 11 s and `stars` scenes get shooting stars.
- **Living scenes** also know: `water foliage swing gold rain sand glows leaves` (all 42 pictures have scenes). `tools/live_all.sh` renders all clips, `tools/dump_pages.mjs` + `mix_sfx.py` build sounds from the page data, `tools/render_book.sh` does the whole book and can be resumed.
- **Text never crosses the gutter**: titles sit on the left page (`Plaque`, lapis/gold; `tone:'bronze'` = red), words on the right page. Keep ~64 px at the outer edge free: the lifted corner covers it.
- **New accents** (`InkArt.tsx`): `icons {at[],words,icons}` drawn on the spoken word, `caravan {at}`, `quill {at,text,dur}`; chapter spreads draw a girih rosette. Rows are laid out automatically, so `y` is ignored.
- **Living paper**: `LiveEdge` (free edge breathes, rises before a turn, swings after landing), 12-strip softer `PageTurn` with `peel`, blank leaves flutter at the cover opening and at chapter turns, lapis endpaper, page piles change thickness, ribbon. The camera floats a little but the book's size never changes.
- **Sound**: `tools/mix_sfx.py` + `tools/sfx_scenes.py` → `public/sfx_bed.wav` (replaces the single vereq.mp3 when present). Raw sounds are BigSoundBank (CC0, commercial use allowed). Bed sits ~20 dB under the voice and ducks under speech; page turns rotate through 5 real recordings.
- Render is slower than v3 (≈1 fps on 4 CPUs).

## Rules the user set
- Book never changes size (no zoom). Leather `#2C1A12`, gold `#D4AF37`, parchment `#F3E5AB`.
- **Page turn = like a real book:** the right leaf lifts and turns over; its front is the old right page, its back the new left page; the new right page is revealed underneath. Pictures that cross the gutter are split by the leaf. **Never cross-fade pictures.** Every turn plays `vereq.mp3`.
- Texts come from the narration only, appear when the word is spoken (no subtitles).
- No empty/quiet page: every spread animates (see Components).
- No falling gold particles; a lamp glow only. Page sound must stay under the voice.
- Font: EB Garamond first (Georgia lacks some Azerbaijani glyphs on some systems) — ə ö ü ğ ç ş ı İ must render.

## Components (src/components/) — reusable, all narration-timed
**Rule: no page may sit still.** Every spread has a picture motion (Ken Burns / zoom), a frame sheen, a corner watermark AND at least one narration-timed text accent.

- **PageTurn**: the leaf is cut into `strips` (14) hinged with nested `preserve-3d` divs. The base angle is `-180·easeInOut(p)` and each strip adds a bend `-curl·sin(2πp) − 0.35·curl·sin(πp)`, so the free edge leads while lifting and trails while landing. Front and back slices are opaque with `backface-visibility:hidden`; the back slice is offset by `-(w-(i+1)·sw)`. Shading inside each strip is a gradient from this strip's angle to the next, so no seams show, and slices overlap 1.5px. `curl=0, strips=1` gives the rigid cover board. `turnShadows(p)` casts the leaf's shadow on the page below and on the page it falls onto. The leaf sits at `translateZ(1.5px)`.
- **Gold3DText**: embossed antique-gold or dark-bronze lettering, not plastic.
  - Layers: an extruded base (one `text-shadow` per pixel of depth, ≈ size/12 layers, colours darkening down to deep bronze) plus a soft shadow cast on the parchment that grows as the letters stand up. On top sits a separate metallic gradient face (`background-clip:text`). The layers must be separate because a clipped face shows its own shadow through itself.
  - Motion: `perspective:1000px`; it rises from the page with `rotateX 45°→0°` hinged at the baseline, then sways slowly with parallax `rotateY ±3°`.
  - Tones: `gold` (on parchment, with a thin dark `-webkit-text-stroke` for legibility), `bronze` (dark ink-bronze; the final sentence must read sharply), `cover` (bright gold on leather). `until` fades it out.
- **InkDividerSVG**: a gold stroke plus a thin ink hairline that draw themselves from the centre outwards (`stroke-dashoffset`) and end in curled flourishes. Gold dots pop in along the line and a diamond spins into the middle.
- **YearCountdown**: counts fast from 2026 down to the target year as an odometer.
  - Each digit is a 0–9 drum. Lower drums roll continuously; higher ones roll only while the lower drums pass 9→0. Blur grows with drum speed.
  - On arrival the number settles in 3D: `rotateX 18°→0`, scale 1.12→1 with a small bounce, and the extruded emboss grows in.
  - Two placements: `badge`, a dark plate with a gold border on the picture; `margin`, big bronze digits with a label.
- **StaggeredKeywords**: word-by-word ink reveal (feathered left→right mask, blur 5→0, 10px rise, glow pulse on landing), separated by gold "•".
  - Timing: always give **`ats[]` = the second each word is spoken**. Find them with `ffmpeg -af silencedetect=n=-34dB:d=0.1` on the sentence. Fall back to `at` + `stagger` 0.4 s only when you have no word times.
  - An empty `sep` leaves a real word gap.
- **FrameMotion & Watermark** (`FrameMotion.tsx`):
  - `frameBorder(t)` is a 5px gold border made from a moving 300% gradient, so a highlight travels slowly around the frame.
  - `PictureSheen` sends a faint diagonal light band across the picture every 7 s (`screen` blend, strength 0.08; 0.14 on "Əsl böyüklük").
  - `Watermark` is an animated line drawing at opacity 0.12 in an empty margin corner: `astrolabe` (rete rotates), `compass` (rose turns slowly), or `quill` (quill sways, ink wave writes itself).
- **AmbientLampGlow**: a very faint warm amber oil-lamp light falling on the book from its upper-right corner (radial gradient, `screen` blend). Its opacity breathes between 0.08 and 0.14 using two incommensurate sines, so the loop never shows.
  - It **replaces GoldParticles**, which was removed: the user disliked "something shiny pouring from the sky". Do not bring falling particles back.
- **Spread / PageFace**: a spread is drawn once at 1600x960.
  - Gold 16:9 frame: x 200, y 40, 1200x675. The text margin runs from y≈725 to 940; set each accent's `y`.
  - A PageFace shows one half of the spread plus gutter shading. The same PageFace is used for static pages and leaf faces, so the hand-over is pixel-identical.
- **Cover**: CoverFront (leather, double gold frame, corner diamonds, portrait) + `Gold3DText` title (`cover` tone) + `InkDividerSVG` + subtitle as StaggeredKeywords. The cover opens as a rigid board while the book slides from centred-closed to centred-open.

## Accent kinds in pagesData.ts
`gold3d {at,text,y,size,tone,until}` · `divider {at,y,width}` · `keywords {at|ats[],words,y,size,until}` · `countdown {at,from,to,dur,place:'badge'|'margin',y,label,tone}`.
Per page: `watermark {kind,corner:'bl'|'br'}`, `zoom` (Ken Burns end scale, default 1.08; final page 1.22 = slow dramatic push-in), `sheen`.

## Whole book in one video (I–VII, Dec 2026)
The user wants ALL chapters as ONE long video (≈13 min). `AUDIO.end = 785.95`, `COVER.closeAt` = the book closes when "Nizami Gəncəvi." is said at the end and the cover stays to the last word.
- `PAGES` holds every spread in order. `kind:'chapter'` spreads have `roman`, `title[]` (2 lines, auto-sized to the page) and `titleAt`, and use the ex-libris left page. `PAGES[0]` (chapter I) is opened by the cover; every later spread is reached by a page turn.
- Pictures for chapters II–VII are `public/p_NN.jpg`, in the user's own numbering (1–10, 22–49); the missing numbers are the chapter title pages. Resize them to 1600px wide before use, which makes rendering cheaper.
- How the plan was made: `flow_engine/tools/align.py` per chapter block, run with fine silences (`silencedetect=n=-36dB:d=0.3`; the coarse d=0.45 failed on chapter VI). Chapter blocks are the long pauses at 105.3 / 349.1 / 475.8 / 572.3 / 672.2; the II/III boundary at 198.8 came from the alignment. Word times inside a sentence ∝ syllables before the word (± 0.3 s), good enough for keywords. The generator lives in the scratchpad (`plan.py`), and its output is pasted into pagesData.ts as `CHAPTERS_II_VII`.
- Margin text auto-shrinks to stay within ~1450px (`fit()` in Spread.tsx). Use `until` to swap a row when the narration moves on.
- Render time on 4 CPUs is ≈1.15 fps, so ~6 h for 13 min. Run it detached: `setsid nohup npx remotion render … &`. The Bash tool's background limit is 2 h.

## Chapter I plan (as built, all times = spoken words)
| spread | picture | accents |
|---|---|---|
| cover 0–4.2 | portrait | Gold3D "NİZAMİ GƏNCƏVİ" 0.25, divider 1.2, subtitle words from 1.7 |
| 1 (5.71) | — | Gold3D "I", "FƏSİL" (bronze), divider, title in 2 lines 6.9; astrolabe watermark on the left page |
| 2 (9.41) | Gəncə night | badge countdown 2026→1141 · Gold3D "XII ƏSR • GƏNCƏ" 10.6 · divider · compass |
| 3 (19.36) | bazaar | keywords ELM 20.6 · TİCARƏT 21.31 · SƏNƏT 21.99 · MƏDƏNİYYƏT 22.89 · divider · astrolabe |
| 4 (26.02) | poet | divider · "NİZAMİ" 34.6 (fades) → Gold3D "İLYAS İBN YUSİF GƏNCƏVİ" 36.9 · quill |
| 5 (39.64) | cavalry | margin countdown 2026→1141 (bronze, settles) · TORPAQ 47.4 · ORDU 48.16 · QILINC 49.5 · compass |
| 6 (52.56) | scales & crown | divider · Gold3D "ƏSL BÖYÜKLÜK" 66.15 · AĞIL 67.45 · ƏDALƏT 68.26 · MƏRHƏMƏT 69.19 · MƏNƏVİYYAT 70.07 · strong sheen |
| 7 (72.35) | astronomy | ƏDƏBİYYAT 75.83 · TARİX 76.77 · FƏLSƏFƏ 77.58 · ASTRONOMİYA 78.55 · divider · astrolabe |
| 8 (85.28) | city gate | divider · İNSAN 88.73 · CƏMİYYƏT 90.16 · MƏSULİYYƏT 93.2 · Gold3D "BÖYÜK MÜTƏFƏKKİR" 94.9 |
| 9 (96.71) | reed pen | slow zoom to 1.22 · Gold3D bronze "CAVAB ONUN QƏLƏMİNDƏ İDİ." 103.28 · divider · quill |

Page-flip sound volume 0.36 (it was 0.55; the user asked for −35 % so it never covers the voice).

## Timing (chapter I)
Cover 0–4.2 (title 0.25, subtitle 1.7) → opens 4.2–5.7 → chapter page ("Birinci fəsil" 5.71) → a turn starts 1.0 s before each spread's sentence and lands ~0.2 s after it starts.

## Changelog
- v4 (Dec 2026): living pictures, living paper, ink animations, story sound bed (see the v4 section).
- v3 (Dec 2026): whole book (I–VII) in one video; chapter title spreads generalised; book closes at the end; 34 pictures for II–VII mapped to narration sentences.
- v2 (Dec 2026): GoldParticles → AmbientLampGlow; Gold3DText, InkDividerSVG, FrameMotion/Watermark, 3D-settling YearCountdown, StaggeredKeywords (renamed from StaggeredText); every spread animated; page sound −35 %; frame shrunk to 1200x675 to give the margin room for two text rows.
- v1 (Dec 2026): chapter I built. User asked explicitly: pictures must not mix during a turn, real-book behaviour, page sound on every turn.
