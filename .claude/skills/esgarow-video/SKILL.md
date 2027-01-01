---
name: esgarow-video
description: Makes videos for the @esgarow channel (Azerbaijani Islamic explainer shorts and long videos, "Ayənin sirri" series) in the house standard set by episode 5 (İhdinəs-sıratəl-mustəqim). Use whenever the user wants a new @esgarow video, a script/hook, image prompts, voice processing, montage, ASMR, or titles for TikTok/YouTube/Instagram.
---

# @esgarow video standard

Episode 5 ("İhdinəs-sıratəl-mustəqim", `esgarow_out/ep5/ihdina_final.mp4`) is the user's favourite.
Every new video must be **at least this good**. When something new works, add it to this file (section "Changelog").

Talk to the user in Azerbaijani, "sən" form. Discuss first, then produce: **text → approval → voice → image prompts → montage**.

## 1. Content rules
- Audience: Azerbaijani Muslims; tone: təbliğ + nəsihət + "vay" fact. Facts exact, never exaggerated; hadith numbers checked.
- Sources are shown **only on screen**, never read aloud. No parentheses with sources in the voice text.
- Write "ədəb" not "adəb"; avoid grammar terms ("fel") in narration.
- Sensitive topics (e.g. pir, ağaca lent, qəbirdən istəmək) without insulting viewers: "bilmədən", plus the balancing truth (qəbir ziyarəti sünnədir).

## 2. Script template (short: 1:45–1:55, ~240–255 words)
1. **Hook (0–3 s)**: self-contained, starts with a concrete, checkable place + number: "Quranın … ayəsi cəmi N sözdür…". Then a question ("…amma mənasını bilirsənmi?"). Never start "from the middle" (as an answer to the last teaser). The number must belong to the topic (114 surə, 17 rükət).
2. Ayah in Arabic + one-line meaning.
3. **Birinci sir / İkinci sir / Üçüncü sir** — numbered. At least one is a visual proof (hadith drawing, table, count).
4. **Söz-söz məna** of the ayah's words (viewers ask for it) — short in video, full in the pinned comment.
5. Hadis-qüdsi / Quranic payoff.
6. **Comment question** answerable in one word, personal ("Səni ən çox yoldan çıxaran nədir? Şərhdə bir sözlə yaz.").
7. Teaser for the next ayah + "Abunə olmağı unutma."
- Never longer than ~2:00 for shorts (2:42 episode underperformed).
- Long videos (16:9 or 9:16, 8–10 min): chapters, a mini re-hook every 45–60 s, 2–3 signature effects per chapter, voice recorded per chapter.

## 3. Voice
- Preferred: user records in ElevenLabs — "Seyfullah Kartal – Deep and Muffled", Eleven v4. Give them the tagged text (`[serious]`, `[pause]`, `[softly]`) in one copyable block plus a clean version.
- Fallback: Gemini TTS via Zapier (`GoogleMakerSuiteCLIAPI` → `generate_audio`, model `gemini-2.5-flash-preview-tts`, voice **Charon**). Instruction line (do not quote the script in it): "Speak as a native speaker of Azerbaijani from Baku… no Turkish/Russian accent… a little faster". Free tier = 10 requests/day; split text into ~3 parts (Zapier 60 s timeout); download from the returned S3 URL.
- Processing: `tighten.py` (pauses ≤0.40 s) → `silencedetect -36dB d=0.12` → `align.py` (sentence DP; every sentence 3–7 syllables/s) → fine gaps (`-30dB d=0.06`) for word-level key times → `timeline.js` `KT`.

## 4. Images (user makes them in Nano Banana; ask for a ZIP of files, not pasted images)
Give **all prompts in one copyable block**, each headed with its file name.
- ~5 backgrounds, 768×1376 (9:16), empty top 35–40 % for text, photoreal, film grain, no text, faces not shown.
- 3–4 elements, 1024×1024 on **solid green #00FF00**: single objects or **icon sheets (5 icons in one row, not touching)**. `key.py` keys the green and splits sheets automatically.
- Everything else (Arabic calligraphy, numbers, cards, lines, stamps, ✓/✗) is drawn in code — list these too so the user knows nothing is missing.
- Never depict prophets; symbolize shayatin (red embers), not draw them.

## 5. Montage (code in `esgarow_out/engine/` + `esgarow_out/ref_ep5_ihdina/`)
Copy `engine/*` into a build dir, add `timeline.js` + `part_main.js` (start from `ref_ep5_ihdina/part_main.js`), images in `img/`, SFX in `sfx/`.
`python3 -m http.server <PORT>` in the build dir, then `PORT=<PORT> node engine/render.mjs stills <dir> t1 t2…` / `video <out.mp4> <dur>` (1080×1920, 30 fps).
- **No subtitles.** Only key words on screen: `fly3d` + "gup" + light shake (`IMPACTS`).
- Signature effects (keep using, rotate per scene): `fracture` (hook assembles from 25 shards), `drawStroke` (line drawn in sand/xətt), `lens` (Liquid Glass magnifier over a word), `glitchTx`, `frameBreak` (scene shatters into the next), `stamp`, `sprite/popSprite` (green-screen props), counters (rükət 1→17), `bgImage` (slow camera + readability gradients), `wipe`, `sirrCard`, `cardFlip`, `endCard`.
- ~10–12 s per background image; motion comes from effects. Images can repeat with mirror/filter/different crop.
- Ideas library: `rokinyo123/video-shotcraft` (145 shot recipes) and `rokinyo123/video-effects-skill` (21 effects) — Remotion; port the idea to our Canvas engine, don't switch engines.
- Always render check stills (contact sheets) and look at them before the full render; fix overlaps, unreadable red-on-red, emoji typed letter by letter, text below y≈1650 (platform UI).

## 6. Audio
- **No background music.** Voice + ASMR only.
- SFX: `engine/sfx/*.mp3` (whoosh, hit, crack, shatter, stamp, riser, reveal, chime, typing, click, bubble, whip, cascade) via `ref_ep5_ihdina/sfx5.py`, plus synthesized textures from `sfx_lib.py` (scratch, tones). Every visual event gets a sound.
- Mix: `mix5.py voice.wav silence.wav sfx.wav out.m4a .` → −14 LUFS, voice ≥12 dB above SFX while speaking (heavy samples scaled by `HEAVY`).

## 7. Delivery
- Final MP4 to the user (SendUserFile) + commit to `esgarow_out/epN/`. Files >100 MB: send, don't commit.
- Then titles: YouTube (title + description with sources and hashtags), TikTok (short caption + on-screen text tip + cover frame), Instagram (caption + cover), and the **pinned comment** with word-by-word meaning + a bonus fact.

## 8. Series status
1 Bismillah · 2 Əlhəmdülillah · 3 Maliki yəvmiddin · 4 İyyakə nəbudu · 5 İhdinəs-sıratəl-mustəqim (best).
**Next: Fatihə 1:7** — teaser promised "Üç qrup insan… sən hansındasan?" (Nisa 4:69; close the Fatihə series with "Amin", Buxari 780). Separate episode, not merged.

## 9. Environment notes
Blocked: Openverse, TikTok, Pexels, HuggingFace. Open: Google Fonts, GitHub, PyPI, npm, Zapier S3. Chromium + Playwright preinstalled.

## Changelog
- Ep5: fracture hook, "Quranın … ayəsi cəmi N sözdür" hook, word-meaning cards with glass lens, real SFX samples, no music, green-screen props.
- "Təsvif və Zaman Qanunu" (`esgarow_out/tesvif_zaman/`): user-requested Remotion build (1080×1920, 60 fps), editorial style (cream #F7F5F0 grid paper / pure black, Playfair Display + Inter, red #E62E2D / #FF2A2A). Object cutouts: `cut.py` (rembg isnet-general-use mask + luminance edge check + white de-contamination) → no white rims on cream or black. Mechanics: object cause→effect chains and edge-crop (object pushed to 25 % at a frame edge). Audio per user: voice 1.0, SFX 0.95 (`sfx.py` synthesizes boom/clock/lock), music pad 0.14; final `alimiter level=0`. Remotion renders with `--browser-executable=/opt/pw-browsers/chromium`; needs `typescript` + tsconfig. Alignment: `align.py` with silencedetect -33dB d=0.13 (26 phrases matched).
- Təsvif v4 (`final4.mp4`): **AI one-shot chain** (user liked Pinterest "seamless 3D object transition" style). 10 Google Flow (Veo 3.1) clips made with Extend, each object born from the previous one (`flow/promptlar.txt`). Montage: clip audio removed; `flow/mkseg.py` retimes each clip piecewise so key moments land on words (book = "Təsvif", stopwatch stop = "5 dəqiqə", padlock burst = "elə indi"), minterpolate → 60 fps, 1080×1920; Remotion `Flow.tsx` cross-fades segments (0.25 s pads), only key words in the top 12–28 % with a cue-timed scrim (cream on light footage, dark on warm/bright), `@esgarow` small at y≈1585.
- "86,400 saniyə" (`esgarow_out/zaman_86400/`): **Editorial Luxury** Remotion build (1080×1920, 60 fps) from the user's green-screen JPGs. `tools/chroma.py` keys them (soft alpha, no green rim; green objects keep their own colour inside); huge serif word drops from the top, the object rises and covers its lower quarter; HUD second counter + age line + red "bank" cards. All times in `src/timeline.ts`, fitted to the voice. **Show stills first** (`tools/stills.mjs`, `tools/board.py`), render only afterwards (`tools/sfx.py`, `tools/parts.sh`, resumable, about 14 min). No objects with crosses next to a verse.
- "Studio" format (`esgarow_out/zaman_86400/`, composition `Studio`, the user approved it: "stili, ritmi və vizual keyfiyyəti əla"): 1–4 s shots with one art-directed set each (grey fog, brown-black, white with hairlines, tiled lamp room, black/white flicks, gold-black), type animated LETTER BY LETTER (`Line` modes flip / fade / wave / word in `src/studioKit.tsx`, Noto Serif Display + Albert Sans, all with Ə), a hero object that rises and never stops creeping. Light sets need the `deep` gold ink, dark sets `lit`. Shot times only in `src/timeline.ts` (`STUDIO_AT`), render with `tools/studio.sh` (resumable parts). User rules: no box behind a headline; words may pass behind an object for depth, but the key word must stay readable; stills or a short sample first.
- "Yol yenidən hesablanır" (`esgarow_out/yol_yeniden/`, no pictures needed from the user): **Night map** format. Everything is drawn in code: `src/map.ts` (procedural night city, own perspective camera, glowing route, arrow, far beacon), one camera that never cuts (`C` keyframes: azimuth/back/up/ahead, smoothed by `keys`), a long hand-drawn parchment for the hadith, one verse page with Arabic, compass ending. `src/time.ts` `T('phrase')` returns when a phrase is spoken, so no hand-typed times. `tools/align.py` matches script and pauses without a speech model and adds silences (`PAD`). Lessons: never set `ctx.filter = blur` around many fills (one blur per fill, 10x slower; draw to a small canvas and blur once); a drawn page must keep moving (candle flicker, dust, slow push), check with freezedetect; a label must match the source exactly ("bir qarış" is the difference, not the whole distance).
