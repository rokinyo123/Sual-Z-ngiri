---
name: perqament-video
description: Builds long-form, HORIZONTAL (1920x1080, 30fps) @esgarow documentary chapters in the "parchment → living scene" style (Nizami Gəncəvi series) — ink text written on parchment, then dissolving into the scene video, with golden dust and vignette, the user's own narration. Use when the user sends a chapter's narration + scene clips (or says "perqament", "fəsil", "Nizami", "növbəti fəsil").
---

# Perqament video (Remotion) — one chapter per run

Project: `esgarow_out/perqament_video/` (Remotion 4.0.242, React + TS). Talk Azerbaijani, "sən".
**Always horizontal 1920x1080, 30fps** (long-form for YouTube watch hours). Never vertical here.

## The look (src/Perqament.tsx — all tunables at the top)
1. Card: `public/perqament.jpg` fills the frame with a slow zoom 1.00 → 1.05 over the card.
2. Text in ink `#2B1B12` with a golden glow, written by an **ink reveal** (soft 20% feathered mask moving left → right, `REVEAL`=1.1 s). Font: `Georgia, 'EBGaramond', serif` (EB Garamond is bundled: all Azerbaijani letters ə ö ü ğ ç ş ı İ).
3. Text stays at least `HOLD`=1.5 s, then **blurs + fades like ink/dust** (`OUT`=0.8 s) while the next scene video cross-dissolves in with a zoom 1.12 → 1.0. Two cards in a row: the parchment stays, only the text changes.
4. Scene → scene without a card: 0.8 s cross-dissolve, slow push 1.00 → 1.06.
5. Always on top: deterministic canvas golden dust (80 particles) + soft vignette; `@esgarow` bottom-right.
6. Audio: `public/ses.mp3` (the chapter's narration) at 1.0; scene clips' own sound at 15% (`CLIP_VOL`).

## One command per chapter
1. Write `fesiller/fesilN.json`:
   - `audio`: `{src, start, end}` of the chapter inside the full narration. Find chapter borders with `silencedetect=n=-38dB:d=1.0` — chapters are separated by the longest pauses (Nizami narration: I 0–105.3, II 105.3–~195, III ~195–349.1, IV 349.1–475.8, V 475.8–572.3, VI 572.3–672.2, VII 672.2–end).
   - `items`: `{type:"card", at, text, sub?}` / `{type:"scene", at, clip, note}`; each item lasts until the next `at`.
   - Put every `at` on a sentence start: align sentences with `esgarow_out/flow_engine/tools/align.py` against `silencedetect=n=-38dB:d=0.45` (chapter I matched 21/21 sentences to pauses).
2. `python3 tools/prepare.py fesiller/fesilN.json` — cuts the narration → `public/ses.mp3`, retimes clips → `public/scenes/N.mp4` (speed kept 0.75–1.15×, minterpolate to 30 fps, lanczos to 1080p; if the scene is longer, the last frame is held and the composition keeps zooming), writes `src/timeline.json`.
3. Check stills: `COMP=Perqament OUTDIR=chk node stills.mjs <t…>` + `python3 sheet.py chk sheet.jpg`.
4. Render: `npx remotion render src/index.ts Perqament out/fesilN.mp4 --browser-executable=/opt/pw-browsers/chromium --concurrency=4 --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=192k`.

## Rules
- Monetization (`esgarow_out/KANAL_QAYDALARI.md`): the user's own voice, his own clips; no third-party footage/music.
- Map each clip to the sentences it illustrates (look at contact sheets first). Never reuse a clip in another scene.
- Card texts must agree with the narration (e.g. narration says "XII əsr… 1141" — a card "1174" contradicts it; ask).
- Media (`public/ses.mp3`, `public/scenes/`, `out/`) is git-ignored: the repo is public and the voice is the user's.
