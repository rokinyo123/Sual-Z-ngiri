"""picture out/luks_v.mp4 + voice + cut sounds -> out/numune_yeni_format.mp4"""
import subprocess,re
E='../engine/sfx';src=open('src/luks.tsx').read();END=float(re.search(r'LUKS_END = ([\d.]+)',src)[1]);cuts=[float(x) for x in re.findall(r'\{ at: ([\d.]+), intro',src)]
i=['-i','out/luks_v.mp4','-i','public/audio/voice.mp3'];f=[f'[1]atrim=0:{END},loudnorm=I=-15:TP=-2,aresample=48000[v]'];m='[v]';n=2
for t in cuts:
    for s,d,g in(('whip.mp3',-.08,.28),('hit.mp3',.16,.3)):
        i+=['-i',f'{E}/{s}'];f.append(f'[{n}]aresample=48000,adelay={max(0,int((t+d)*1000))}:all=1,volume={g}[a{n}]');m+=f'[a{n}]';n+=1
f.append(f'{m}amix={n-1}:normalize=0:duration=first,alimiter=limit=.84:level=0,afade=t=out:st={END-.5}:d=0.5[o]')
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',';'.join(f),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(END),'-movflags','+faststart','out/numune_yeni_format.mp4'],check=True)
