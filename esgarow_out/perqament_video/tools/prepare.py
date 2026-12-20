"""Prepare one chapter: cut the narration, retime/upscale scene clips, write src/timeline.json.
usage: python3 tools/prepare.py fesiller/fesil1.json
Rules: clip speed is kept between 0.75x and 1.15x (never faster); if a scene is longer than the
slowed clip, its last frame is held (the composition keeps a slow zoom on it)."""
import json, subprocess, sys, os
FPS, XF = 30, 0.8                     # output fps, cross-fade overlap (s)
cfg = json.load(open(sys.argv[1]))
os.makedirs('public/scenes', exist_ok=True)
a = cfg['audio']; dur = a['end'] - a['start'] + cfg.get('tail', 0.8)
run = lambda *c: subprocess.run(list(c), check=True)
probe = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
run('ffmpeg', '-v', 'error', '-y', '-ss', str(a['start']), '-to', str(a['end']), '-i', a['src'],
    '-af', f"afade=t=out:st={a['end'] - a['start'] - 0.4}:d=0.4,apad=pad_dur={cfg.get('tail', 0.8)}", '-ar', '48000', '-b:a', '192k', 'public/ses.mp3')
items = cfg['items']; out = []; n = 0
for i, it in enumerate(items):
    end = items[i + 1]['at'] if i + 1 < len(items) else dur
    o = dict(it, end=round(end, 3)); o.pop('clip', None)
    if it['type'] == 'scene':
        n += 1; need = end - it['at'] + XF          # extra overlap for the next cross-fade
        L = probe(it['clip']); sp = min(1.15, max(0.75, L / need))
        play = L / sp                                # seconds the slowed clip lasts
        hold = max(0.0, need - play)
        vf = (f"setpts=PTS/{sp:.5f},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
              f"scale=1920:1080:flags=lanczos,unsharp=5:5:0.4:5:5:0,tpad=stop_mode=clone:stop_duration={hold:.3f},format=yuv420p")
        af = f"atempo={sp:.5f},apad=pad_dur={hold + 0.1:.3f}"
        f = f'public/scenes/{n}.mp4'
        run('ffmpeg', '-v', 'error', '-y', '-i', it['clip'], '-vf', vf, '-af', af, '-t', f'{need:.3f}', '-r', str(FPS),
            '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-c:a', 'aac', '-b:a', '128k', f)
        o.update(file=f'scenes/{n}.mp4', speed=round(sp, 3), hold=round(hold, 2))
        print(f'scene {n}: {it.get("note", "")}  {need:.1f}s  speed {sp:.2f}x  hold {hold:.1f}s')
    out.append(o)
json.dump({'fps': FPS, 'duration': round(dur, 3), 'items': out}, open('src/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('src/timeline.json', round(dur, 2), 's')
