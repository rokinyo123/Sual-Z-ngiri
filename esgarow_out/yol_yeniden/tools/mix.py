"""picture parts + voice + soft shot sounds + quiet synthesized air -> out/yol.mp4"""
import subprocess,json,re,numpy as np,wave
E='../engine/sfx';d=json.load(open('src/words.json'));END=d['end'];c=lambda s:re.sub(r'[^a-zəğıöüşç]','',s.replace('İ','i').lower());ws=[(c(w),a) for w,a,_ in d['words']]
def T(p,k=0):
    p=[c(x) for x in p.split()]
    for i in range(len(ws)):
        if [w for w,_ in ws[i:i+len(p)]]==p: return ws[i+k][1]
    raise SystemExit('no '+p[0])
ev=[('whip',T('dönəndə naviqator')-.1,.3),('hit',T('dönəndə naviqator'),.2),('click',T('Sən bacarmırsan demir',2),.25),('click',T('Artıq gecdir demir',2),.25),('chime',T('Yol yenidən')-.1,.2),('whoosh',T('Yol yenidən')-.3,.16),
('hit',T('İyirmi yaşında'),.22),('hit',T('Otuz beş'),.24),('whoosh',T('arxaya baxdı')-.5,.28),('hit',T('Əlli yaşında'),.28),('whoosh',T('Əlli yaşında')+.3,.2),('whoosh',T('O yolu')+.1,.16),('reveal',T('Qayıtmağın mümkün'),.14),('riser',T('Peyğəmbərimiz bir')-.9,.12),
('typing',T('doxsan doqquz'),.16),('stamp',T('Rahib yox',1),.4),('crack',T('Onu da')+.35,.3),('hit',T('Oldu yüz'),.3),('whoosh',T('Sonra bir')-.3,.2),('chime',T('Alim dedi Var',2),.22),('hit',T('Və yolda')+.5,.28),
('whoosh',T('yaxınlaş çıxdığı'),.26),('whoosh',T('uzaqlaş buyurdu'),.26),('click',T('bir qarış'),.25),('reveal',T('Və bağışlandı'),.26),('chime',T('Və bağışlandı')+.1,.2),('whip',T('Sadəcə istiqamətini')+.35,.22),
('hit',T('qullarım Allahın'),.2),('chime',T('qulum deyir'),.24),('hit',T('qulum deyir'),.2),('whoosh',T('Qayıdış yolu')-.3,.18)]
ev+=[('chime',T(p),.17) for p in ('Dayan Peşman','Peşman ol','Bir də dönməməyə','Kiminsə haqqı')]+[('bubble',T('ömür bitəndə')+.6,.14),('whoosh',T('Ona görə')-.3,.2),('click',T('soruşma Soruş'),.25),('whip',T('Üzüm hansı')-.1,.22),('reveal',T('Üzüm hansı')+1.0,.2)]
# air: filtered noise, wide and very quiet; darker on the empty road
R=48000;n=int(END*R);g=np.random.default_rng(3);F=np.fft.rfftfreq(n,1/R);ch=[]
for k in range(2):
    X=np.fft.rfft(g.standard_normal(n))*np.where(F<40,0,1/np.maximum(F,60)**.9)*np.exp(-F/900);x=np.fft.irfft(X,n);ch.append(x/np.abs(x).max())
t=np.arange(n)/R;env=.05*(1+.35*np.sin(t*.37))*np.clip(t/1.5,0,1);a=(np.stack(ch,1)*env[:,None]*32767).astype('<i2')
w=wave.open('out/air.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(a.tobytes());w.close()
i=['-f','concat','-i','out/s/list.txt','-i','public/audio/voice.mp3','-i','out/air.wav'];f=[f'[1]loudnorm=I=-15:TP=-2,aresample=48000,apad=whole_dur={END}[v]','[2]anull[air]'];m='[v][air]'
for k,(s,at,v) in enumerate(ev,3):
    i+=['-i',f'{E}/{s}.mp3'];cut=',atrim=0:1.5,afade=t=out:st=1.2:d=0.3' if s=='typing' else '';f.append(f'[{k}]aresample=48000{cut},adelay={int(max(0,at)*1000)}:all=1,volume={v}[a{k}]');m+=f'[a{k}]'
f.append(f'{m}amix={len(ev)+2}:normalize=0:duration=first,volume=1.8dB,alimiter=limit=.84:level=0,afade=t=out:st={END-.6}:d=0.6[o]')
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',';'.join(f),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(END),'-movflags','+faststart','out/yol.mp4'],check=True)
