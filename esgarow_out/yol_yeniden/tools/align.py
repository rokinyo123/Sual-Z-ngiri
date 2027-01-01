"""voice pauses + script -> src/words.json : [[word, start, end], ...]  (no speech model needed)"""
import re,subprocess,json
A='public/audio/voice_raw.mp3'
o=subprocess.run(['ffmpeg','-hide_banner','-i',A,'-af','silencedetect=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
D=108.04;E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)];L=[float(x) for x in re.findall(r'silence_duration: ([\d.]+)',o)]
seg=[];p=0.0;gap=[]
for e,l in zip(E,L):
    if e-l-p>.05: seg.append((p,e-l));gap.append(l)
    p=e
if D-p>.1: seg.append((p,D))
W=open('METN.txt').read().split();syl=lambda w:max(1,len(re.findall(r'[aeıioöuüə]',w.lower())))+.035*len(w)
S=[0]
for w in W:S.append(S[-1]+syl(w))
total=sum(b-a for a,b in seg);r=total/S[-1];n=len(W);INF=1e9
def brk(i):   # cost of a pause after word i-1
    w=W[i-1]; return 0 if re.search(r'[.?!:]["”]*$',w) else .25 if re.search(r'[,"]+$',w) else 1.6
f=[[INF]*(n+1) for _ in range(len(seg)+1)];bk=[[0]*(n+1) for _ in range(len(seg)+1)];f[0][0]=0
for k,(a,b) in enumerate(seg,1):
    d=b-a
    for j in range(k,n+1):
        for i in range(max(0,j-22),j):
            if f[k-1][i]>=INF: continue
            inner=sum(.8 for q in range(i+1,j) if brk(q)==0)
            e=(S[j]-S[i])*r; c=f[k-1][i]+((e-d)/(.25+.22*d))**2+brk(j)+inner
            if c<f[k][j]: f[k][j]=c;bk[k][j]=i
j=n;cut=[]
for k in range(len(seg),0,-1): i=bk[k][j];cut.append((i,j));j=i
cut.reverse();out=[]
for (a,b),(i,j) in zip(seg,cut):
    k=(b-a)/(S[j]-S[i])
    for q in range(i,j): out.append([W[q],round(a+(S[q]-S[i])*k,2),round(a+(S[q+1]-S[i])*k,2)])
    print(f"{a:6.2f}-{b:6.2f} x{k/r:.2f}  {' '.join(W[i:j])}")
# longer silences where the story needs them: (raw time inside a pause, extra seconds)
PAD=[(0,.15),(62.85,.6),(73.75,.6),(77.9,.5),(88.6,.3)];TAIL=2.6
sh=lambda t:round(t+sum(x for a,x in PAD if t>=a),2)
out=[[w,sh(a),sh(b-.001)] for w,a,b in out];end=round(sh(D)+TAIL,2)
json.dump({'end':end,'words':out},open('src/words.json','w'),ensure_ascii=False)
c=[a for a,_ in PAD]+[D];f=[];m=''
for i,(a,x) in enumerate(PAD): f.append(f"[0]atrim={c[i]}:{c[i+1]},asetpts=N/SR/TB,adelay={int(x*1000)}:all=1[p{i}]");m+=f'[p{i}]'
subprocess.run(['ffmpeg','-v','error','-y','-i',A,'-filter_complex',';'.join(f)+f";{m}concat=n={len(PAD)}:v=0:a=1,apad=whole_dur={end}[o]",'-map','[o]','-b:a','192k','public/audio/voice.mp3'],check=True);print('END',end)

