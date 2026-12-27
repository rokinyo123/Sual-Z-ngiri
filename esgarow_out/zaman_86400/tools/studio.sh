#!/bin/bash
# full render of the Studio film, resumable: CHROME=... bash tools/studio.sh  (after code changes delete out/sb and the touched out/s/*.mp4)
cd "$(dirname "$0")/.."; mkdir -p out/s; N=$(node -p "Math.round(+require('fs').readFileSync('src/timeline.ts','utf8').match(/STUDIO_END = ([\d.]+)/)[1]*60)"); : > out/s/list.txt
[ -d out/sb ] || npx remotion bundle src/index.ts --out-dir out/sb >/dev/null 2>&1
export N; one() { a=$1; b=$((a+399<N?a+399:N-1)); f=$(printf out/s/%05d.mp4 $a); [ -s $f ] || { npx remotion render out/sb Studio $f.tmp.mp4 --frames=$a-$b --muted --concurrency=2 --crf=17 --browser-executable=$CHROME >/dev/null 2>&1 && mv $f.tmp.mp4 $f; }; echo "$f $(date +%T)"; }; export -f one
for ((a=0;a<N;a+=400)); do printf "file '%05d.mp4'\n" $a >> out/s/list.txt; done
seq 0 400 $((N-1)) | xargs -P2 -I{} bash -c 'one {}'
python3 tools/studio.py && echo DONE
