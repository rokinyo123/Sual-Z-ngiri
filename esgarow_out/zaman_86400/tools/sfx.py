"""Sound effects on the cuts and key words -> public/audio/sfx.mp3, plus the finished mix out/mix.m4a (-14 LUFS). No music (house rule)."""
import numpy as np, subprocess, re, os
SR=48000; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); E=f'{R}/../engine/sfx'; T=f'{R}/../tesvif_zaman/public/sfx'
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
N={n:load(f'{E}/{n}.mp3') for n in 'whip hit reveal chime crack riser cascade typing whoosh shatter click'.split()}; N|={n:load(f'{T}/{n}.wav') for n in 'boom melt'.split()}; N['page']=load(f'{R}/../nizami_kitab/public/vereq.mp3')
N={k:v/np.abs(v).max() for k,v in N.items()}
src=open(f'{R}/src/timeline.ts').read(); S={a:float(b) for a,b in re.findall(r"id: '(\w+)', at: ([\d.]+)",src)}; END=float(re.search(r'END = ([\d.]+)',src)[1])
x=np.zeros(int((END+4)*SR),np.float32); rng=np.random.default_rng(5)
def put(n,t,g=.5,cut=None):
    y=N[n] if isinstance(n,str) else n
    if cut: y=y[:int(cut*SR)]*np.minimum(1,np.linspace(cut/.25,0,int(cut*SR))[:len(y[:int(cut*SR)])])
    i=max(0,int(t*SR)); x[i:i+len(y)]+=y*g
tt=np.arange(int(.05*SR))/SR
tick=[(np.sin(2*np.pi*f*tt)+.5*rng.standard_normal(len(tt)))*np.exp(-tt*150)*.5 for f in (3000,2300)]
def ticks(a,b,step,g):
    for k,t in enumerate(np.arange(a,b,step)): put(tick[k%2].astype(np.float32),t,g)
for k,t in S.items():
    if t: put('whip',t-.12,.42)
s=S.get
for t in (.05,1.1,2.3,3.6,5.0): put('cascade',t,.26)
put('hit',.25,.4)
for t in (s('silinir')+3.05,s('zamandir')+3.45,s('qayitmir')+2.5,s('izledi')+.3,s('telas')+.3,s('guzgu')+4.55,s('kaski')+4.35,s('qeflet')+2.65,s('esr')+6.7,s('final')+2.85,s('final')+10.7): put('boom',t,.42)
put('melt',s('silinir')+3.0,.3,2.6); put('chime',s('sual')+2.8,.25)
ticks(s('zamandir')+.4,s('qayitmir'),.5,.13); put('whoosh',s('qayitmir')+4.4,.4); put('page',s('yas20')+.2,.35); put('reveal',s('yas20')+2.55,.25)
put('click',43.0,.45); put('hit',43.3,.4); put('click',61.45,.45); put('hit',61.75,.45)
for t in (.45,2.9,4.85): put('hit',s('sabah')+t,.3)
for t in (3.2,4.9,5.7,6.3): put('page',s('sabah')+t,.34)
put('riser',s('telas')-2.95,.34); ticks(s('kecid'),s('telas'),.125,.12); ticks(s('telas'),s('guzgu'),.302,.2)
put('typing',s('guzgu')+3.55,.2,.35); put('crack',s('guzgu')+4.4,.55); put('shatter',s('guzgu')+4.45,.2)
ticks(s('qeflet'),s('esr'),1,.12); put('riser',s('esr')+3.75,.2); put('chime',s('esr')+6.7,.4); put('hit',s('aye')+4.8,.45)
for t in (3.3,4.9,6.9,9.4): put('chime',s('dord')+t,.3)
put('cascade',s('final')+2.9,.2); put('riser',s('final')+6.2,.2); put('hit',s('final')+9.1,.35); put('hit',s('final')+10.2,.35)
x=np.tanh(x*.9)[:int(END*SR)]; x[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',f'{R}/public/audio/sfx.mp3'],input=x.tobytes(),check=True)
os.makedirs(f'{R}/out',exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{R}/public/audio/voice.mp3','-i',f'{R}/public/audio/sfx.mp3','-filter_complex',
 f'[0]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={END},loudnorm=I=-15:TP=-2:LRA=9,aresample=48000,asplit[v][k];[1]aformat=channel_layouts=stereo,volume=.5[s];[s][k]sidechaincompress=threshold=.05:ratio=3:attack=15:release=250[d];[v][d]amix=2:normalize=0,alimiter=limit=.84:level=0[o]','-map','[o]','-t',str(END),'-c:a','aac','-b:a','256k',f'{R}/out/mix.m4a'],check=True)
