"""Checks public/ for the chapter assets and makes vereq.mp3 if it is missing."""
import os, subprocess, sys, glob
P = os.path.join(os.path.dirname(__file__), '..', 'public')
need = ['cover_nizami'] + [f'sehife_{i:02d}' for i in range(2, 10)]
ok = True
for b in need:
    hit = [f for f in glob.glob(os.path.join(P, b + '.*'))]
    print(('OK   ' if hit else 'YOX  ') + b + ('  -> ' + os.path.basename(hit[0]) if hit else ''))
    ok &= bool(hit)
if not glob.glob(os.path.join(P, 'ses.*')): print('YOX  ses.mpeg (səsləndirmə)'); ok = False
if not os.path.exists(os.path.join(P, 'vereq.mp3')):
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'make_vereq.py')], check=True)
print('hazırdır' if ok else 'çatışmayan fayl var')
