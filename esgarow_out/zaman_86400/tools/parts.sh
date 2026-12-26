#!/bin/bash
# resumable render: bash tools/parts.sh  -> out/video.mp4 (picture only), then the mix is added
cd "$(dirname "$0")/.."; N=$(node -p "const s=require('fs').readFileSync('src/timeline.ts','utf8');Math.round(+s.match(/END = ([\d.]+)/)[1]*60)"); mkdir -p out/p; : > out/p/list.txt
[ -d out/b ] || npx remotion bundle src/index.ts --out-dir out/b >/dev/null 2>&1
for ((a=0;a<N;a+=600)); do b=$((a+599<N?a+599:N-1)); f=$(printf out/p/%05d.mp4 $a); echo "file '$(basename $f)'" >> out/p/list.txt
[ -s $f ] || { npx remotion render out/b Zaman $f.tmp.mp4 --frames=$a-$b --muted --concurrency=4 --crf=17 --browser-executable=$CHROME 2>&1 | tail -1 && mv $f.tmp.mp4 $f; }; echo "$f $(date +%T)"; done
ffmpeg -v error -y -f concat -i out/p/list.txt -i out/mix.m4a -map 0:v -map 1:a -c copy -movflags +faststart out/zaman_86400.mp4 && echo DONE
