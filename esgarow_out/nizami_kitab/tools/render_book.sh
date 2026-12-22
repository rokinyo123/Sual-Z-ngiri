#!/bin/bash
# Whole book, resumable: living clips -> chunks of 1200 frames -> join + voice + story sounds -> 2-pass file under 390 MiB.
cd "$(dirname "$0")/.."; set -e; B=/tmp/kitab_bundle; O=out/parts; mkdir -p $O
while pgrep -f "tools/living.py" >/dev/null; do sleep 5; done
[ "$(ls public/live/*.mp4 | wc -l)" -ge 42 ] || { echo "clips missing"; exit 1; }
node tools/dump_pages.mjs; python3 tools/mix_sfx.py 787.6 > /dev/null
rm -rf $B; npx remotion bundle src/index.ts --out-dir=$B >/dev/null
N=$(npx remotion compositions $B --browser-executable=/opt/pw-browsers/chromium 2>/dev/null | awk '/NizamiKitab /{print $4}'); echo "frames $N"
for ((a=0; a<N; a+=1200)); do e=$((a+1199)); [ $e -ge $N ] && e=$((N-1)); f=$O/$(printf %05d $a).mp4; [ -f $f ] && continue
  for try in 1 2 3; do npx remotion render $B NizamiKitab $O/tmp.mp4 --frames=$a-$e --muted --codec=h264 --crf=16 --browser-executable=/opt/pw-browsers/chromium --concurrency=4 >$O/log.txt 2>&1 && mv $O/tmp.mp4 $f && break; echo "retry $a"; done
  [ -f $f ] || exit 1; echo "$(date +%H:%M) $a-$e"; done
ls $O/0*.mp4 $O/1*.mp4 $O/2*.mp4 2>/dev/null | sed "s#.*/#file '#;s#\$#'#" > $O/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/list.txt -c copy out/book_video.mp4
ffmpeg -v error -y -i public/ses.mpeg -i public/sfx_bed.wav -filter_complex "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad[v];[1:a]aformat=sample_rates=44100:channel_layouts=stereo[s];[v][s]amix=inputs=2:normalize=0:duration=shortest,alimiter=limit=0.9:level=0[a]" -map "[a]" -c:a aac -b:a 192k out/book_audio.m4a
for p in 1 2; do
  if [ $p = 1 ]; then ffmpeg -v error -y -i out/book_video.mp4 -c:v libx264 -preset slow -b:v 3850k -pass 1 -passlogfile /tmp/x2 -an -f null /dev/null; else ffmpeg -v error -y -i out/book_video.mp4 -i out/book_audio.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 3850k -maxrate 9000k -bufsize 14000k -pix_fmt yuv420p -pass 2 -passlogfile /tmp/x2 -c:a copy -movflags +faststart out/nizami_gencevi_v4.mp4; fi; done
echo DONE
