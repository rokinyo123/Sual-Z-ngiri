"""out/studio_{a,b}.mp4 (picture) + voice + soft shot sounds -> out/numune_studio.mp4"""
import subprocess
E='../engine/sfx';END=26.2;ev=[('whoosh',0,.2),('whoosh',2.52,.26),('whoosh',6.12,.26),('whoosh',7.92,.26),('click',8.2,.2),('whoosh',9.1,.18),('click',9.9,.2),('whoosh',11.65,.18),('click',12.45,.2),('reveal',14.05,.2),('hit',14.5,.25),('hit',14.92,.25),('hit',15.28,.3),('whoosh',15.92,.26),('whoosh',18.35,.16),('whoosh',20.82,.26),('whoosh',23.5,.26),('chime',24.15,.2)]
open('out/st.txt','w').write("file 'studio_a.mp4'\nfile 'studio_b.mp4'\n")
i=['-f','concat','-i','out/st.txt','-i','public/audio/voice.mp3'];f=[f'[1]atrim=0:{END},loudnorm=I=-15:TP=-2,aresample=48000[v]'];m='[v]'
for n,(s,t,g) in enumerate(ev,2):
    i+=['-i',f'{E}/{s}.mp3'];f.append(f'[{n}]aresample=48000,adelay={int(t*1000)}:all=1,volume={g}[a{n}]');m+=f'[a{n}]'
f.append(f'{m}amix={len(ev)+1}:normalize=0:duration=first,alimiter=limit=.84:level=0,afade=t=out:st={END-.4}:d=0.4[o]')
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',';'.join(f),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(END),'-movflags','+faststart','out/numune_studio.mp4'],check=True)
