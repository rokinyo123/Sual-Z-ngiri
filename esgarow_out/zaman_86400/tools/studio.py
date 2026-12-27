"""out/s/*.mp4 (picture parts, tools/studio.sh) + voice + soft shot sounds -> out/zaman_studio.mp4"""
import subprocess,re
E='../engine/sfx';src=open('src/timeline.ts').read();END=float(re.search(r'STUDIO_END = ([\d.]+)',src)[1])
at={a:float(b) for a,b in re.findall(r"id: '(\w+)', at: ([\d.]+), dark",src)}
ev=[('whoosh',max(0,t-.08),.24) for k,t in at.items() if k not in('sual','geri','teqvim','yas70')]
ev+=[('click',8.2,.2),('whoosh',9.1,.18),('click',9.9,.2),('whoosh',11.65,.18),('click',12.45,.2),('reveal',14.05,.2),('hit',14.5,.25),('hit',14.92,.25),('hit',15.28,.3),('whoosh',18.35,.16),('chime',24.15,.2)]
A=lambda k,d:at[k]+d
ev+=[('cascade',A('verilir',.7),.16),('whoosh',A('bosuna',2.45),.14),('hit',A('geri',0),.25),('hit',A('geri',.75),.25),('hit',A('geri',1.35),.3),('click',A('yas20',.9),.2),('bubble',A('ekran',2.75),.45),('click',A('sabah',2.0),.2),('click',A('sabah',4.7),.2),
('hit',A('kecid',1.5),.28),('bubble',A('yas35',2.6),.45),('crack',A('yas50',4.4),.35),('hit',A('yas70',1.65),.3),('whoosh',A('sonsuz',2.15),.16),('hit',A('esr',6.7),.26),('chime',A('esr',6.75),.2),('hit',A('aye',4.45),.26)]
ev+=[('chime',A('dord',x),.17) for x in (3.3,4.9,6.9,9.4)]+[('hit',A('final',2.6),.26),('whoosh',A('final',8.95),.18),('hit',A('final',10.35),.26)]
i=['-f','concat','-i','out/s/list.txt','-i','public/audio/voice.mp3'];f=[f'[1]loudnorm=I=-15:TP=-2,aresample=48000,apad=whole_dur={END}[v]'];m='[v]'
for n,(s,t,g) in enumerate(ev,2):
    i+=['-i',f'{E}/{s}.mp3'];f.append(f'[{n}]aresample=48000,adelay={int(t*1000)}:all=1,volume={g}[a{n}]');m+=f'[a{n}]'
f.append(f'{m}amix={len(ev)+1}:normalize=0:duration=first,alimiter=limit=.84:level=0,afade=t=out:st={END-.6}:d=0.6[o]')
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',';'.join(f),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(END),'-movflags','+faststart','out/zaman_studio.mp4'],check=True)
