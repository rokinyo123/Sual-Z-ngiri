"""Prepare one chapter (v2).  python3 tools/prepare.py fesiller/fesilN.json
- narration: cut + cleaned (denoise, EQ, compression, -16 LUFS) -> public/voice.wav
- clips: src[in:out] retimed to fill [at,end] + 0.8 s overlap; speed kept 0.75–1.15x, extra time = held last frame;
  NO clip audio (Veo audio is unreliable) -> public/scenes/N.mp4
- sound design (tools/sound.py) + voice -> public/mix.m4a
- src/timeline.json for the composition"""
import json, subprocess, sys, os
FPS, XF = 30, 0.8
cfg = json.load(open(sys.argv[1])); os.makedirs('public/scenes', exist_ok=True)
run = lambda *c: subprocess.run(list(c), check=True)
a = cfg['audio']; dur = round(a['end'] - a['start'] + cfg.get('tail', 1.0), 3)
run('ffmpeg', '-v', 'error', '-y', '-ss', str(a['start']), '-to', str(a['end']), '-i', a['src'], '-af',
    'highpass=f=70,afftdn=nf=-30:nr=10,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3300:t=q:w=1.2:g=2,'
    'deesser=i=0.25,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9',
    '-ar', '48000', '-ac', '1', 'public/voice.wav')
clips = []
SKIP = '--skip-clips' in sys.argv
for n, c in enumerate(cfg['clips'], 1):
    need = c['end'] - c['at'] + XF; L = c['out'] - c['in']
    sp = min(1.15, max(0.75, L / need)); hold = max(0.0, need - L / sp)
    vf = (f"trim={c['in']}:{c['out']},setpts=(PTS-STARTPTS)/{sp:.5f},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
          f"scale=1920:1080:flags=lanczos,unsharp=5:5:0.4:5:5:0,tpad=stop_mode=clone:stop_duration={hold + 0.2:.3f},format=yuv420p")
    f = f'public/scenes/{n}.mp4'
    if not SKIP: run('ffmpeg', '-v', 'error', '-y', '-i', c['src'], '-vf', vf, '-an', '-t', f'{need:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', f)
    clips.append({'at': c['at'], 'end': c['end'], 'file': f'scenes/{n}.mp4', 'speed': round(sp, 3), 'hold': round(hold, 2), 'note': c.get('note', '')})
    print(f"clip {n}: {c.get('note','')}  {need:.1f}s  speed {sp:.2f}x  hold {hold:.1f}s")
run('python3', 'tools/sound.py', sys.argv[1], str(dur))
json.dump({'fps': FPS, 'duration': dur, 'clips': clips, 'parchment': cfg['parchment'], 'overlays': cfg['overlays']},
          open('src/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('src/timeline.json', dur, 's')
