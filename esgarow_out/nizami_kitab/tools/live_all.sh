#!/bin/bash
# Render every living clip (length = time the page is visible). usage: live_all.sh [procs] [names…]
cd "$(dirname "$0")/.."; P=${1:-4}; shift
python3 - "$@" <<'PY' | xargs -P $P -L1 python3 tools/living.py
import re,sys
s=open('src/pagesData.ts').read(); n=[(m[1],float(m[2])) for m in re.finditer(r'''"?file"?: ["'](\w+)["'],\s*"?at"?: ([\d.]+)''',s)]; at=sorted({float(x) for x in re.findall(r'''"?at"?: ([\d.]+),\s*"?(?:roman|pop|note|accents|zoom|sheen|watermark)''',s)}|{a for _,a in n}|{778.2})
for f,a in n:
    if len(sys.argv)>1 and f not in sys.argv[1:]: continue
    print(f, round(min(x for x in at if x>a)-a+2.8,1))
PY
