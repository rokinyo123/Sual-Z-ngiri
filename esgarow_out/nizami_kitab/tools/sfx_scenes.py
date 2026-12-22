import json, os
# Which sound belongs to which moment (seconds of the narration). ids = BigSoundBank CC0.
PAGES = ['0362', '2215', '0363', '2212', '2214']                     # different real page turns, rotated
def turn(one, t, i, chapter=False):
    one('2210', t - .45, -31, hi=7000, pan=.3)                         # corner lifted by a finger
    one(PAGES[i % 5], t + .05, -15 - (i % 3), lo=90, pan=.12)
    if chapter: one(PAGES[(i + 2) % 5], t + .25, -18, lo=90)
    one('1411', t + .72, -29, rate=1.25, hi=1500, pan=-.25)            # soft landing
def W(one, a, b):                                                        # wing beats of a passing flock
    n = 0
    while a + n * .19 < min(b, a + 3.4): one('0785', a + n * .19, -39 + 3 * (n % 2), src=1 + .1 * (n % 7), dur=.13, rate=1.5, lo=300, hi=3800, fade=.05, pan=-.4 + n * .05); n += 1
def build(one, amb, ticks):
    # cover
    amb('1278', 0, 9, -47, lo=200, fi=.5)
    one('0306', 4.15, -31, src=.3, dur=1.3, rate=.55, hi=1300, fade=.25)
    one('1411', 5.15, -17, rate=.75, hi=2500)
    one('2212', 4.9, -17, lo=90); one('2215', 5.25, -18, lo=90)
    one('3233', 5.6, -30, src=1, dur=2.4, lo=500, fade=.3)              # rosette draws itself
    P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pages.json')))
    for i, p in enumerate(P[1:]): turn(one, round(p['at'] - 1.0, 2), i, p.get('kind') == 'chapter')
    for i, p in enumerate(P):                                             # sounds that belong to the drawings themselves
        t = p['at']
        if p.get('kind') == 'chapter':
            if i: one('3233', t - .1, -30, src=1 + i % 7, dur=2.4, lo=500, fade=.3)
            continue
        one('3234', t - .4, -29, src=1 + 2 * (i % 5), dur=1.3, lo=500, fade=.25); one('0785', t + .5, -31, src=1, dur=1.6, rate=.62 + .04 * (i % 5), hi=2200, fade=.5)
        for a in p.get('accents', []):
            if a['kind'] == 'icons' and i > 4:
                for k, q in enumerate(a['at']): one('3233', q - .1, -25, src=1 + (2 * k + i) % 8, dur=.6, lo=400, fade=.08)
            if a['kind'] == 'quill' and a['at'] != 36.6: one('3235', a['at'], -23, src=.5 + (i * 1.3) % 4.5, dur=a.get('dur', 2.4), lo=600, fade=.1, pan=.2)
            if a['kind'] == 'caravan' and i > 4:
                e = a.get('until', a['at'] + 6); k = 0; q = a['at'] + .3
                while q < min(e, a['at'] + 9): one('2703', q, -29 + 2 * (k % 2), dur=1.2, rate=[1.7, 2.05, 1.9][k % 3], hi=5200, pan=.5 - k * .05, fade=.02); q += .42; k += 1
            if a['kind'] == 'birds': W(one, a['at'], a.get('until', a['at'] + 5))
        if p.get('pop') and p['file'] in ('p_03', 'p_10'): one('0859', p['pop'] + .1, -27, hi=5000, pan=.3 if p['file'] == 'p_03' else -.3, fade=.05)
    A = {p['file']: p['at'] for p in P if p.get('file')}; E = {p['file']: (P[k + 1]['at'] if k + 1 < len(P) else 778.2) for k, p in enumerate(P) if p.get('file')}
    def bed(f, i, rms, **k):
        if f in A: amb(i, A[f] - .7, E[f] - .4, rms, **k)
    # p2 night city
    amb('0110', 8.7, 19.0, -37, src=4); amb('0155', 8.7, 19.0, -42, src=3, hi=900)
    ticks(9.45, 1.15)
    for k, (t, r) in enumerate([(15.5, 1.7), (15.85, 2.05), (16.3, 1.7), (16.62, 1.9), (17.05, 2.05), (17.45, 1.7), (17.8, 1.9), (18.2, 2.05), (18.55, 1.7)]): one('2703', t, -25 + 2 * (k % 2), dur=1.2, rate=r, hi=5200, pan=.5 - k * .06, fade=.02)
    # p3 bazaar
    amb('3379', 18.7, 25.6, -36, src=8, lo=150, hi=1500); amb('3589', 18.9, 25.6, -41, src=2, hi=2600)
    for t, s in [(20.5, 1), (21.2, 3), (21.9, 5), (22.8, 7)]: one('3233', t, -25, src=s, dur=.6, lo=400, fade=.08)
    # p4 the poet writes
    amb('1278', 25.3, 39.2, -42, src=6, lo=150)
    for t, s, d in [(26.6, .5, 2.2), (29.6, 3, 1.8), (32.0, 5.2, 1.2)]: one('3235', t, -28, src=s, dur=d, lo=700, fade=.2)
    one('3235', 36.6, -21, src=4.5, dur=2.3, lo=600, fade=.1, pan=.2)
    # p5 the army
    ticks(39.75, .95)
    amb('1850', 38.9, 52.2, -33, src=2, fi=1.6); amb('0979', 38.9, 52.2, -37, src=30, fi=2); amb('1633', 39.2, 52.0, -42, src=5)
    one('0859', 43.75, -24, hi=5000, pan=.35, fade=.05)                 # riders step out of the frame
    for t, s in [(47.3, 1), (48.06, 3)]: one('3233', t, -24, src=s, dur=.6, lo=400, fade=.08)
    one('0129', 49.42, -15, lo=200, pan=.2)
    # ── the rest of the book: every picture has its own air
    bed('sehife_06', '1278', -44, src=3, lo=150); one('0355', 55.0, -33, hi=4000, fade=.05)
    bed('sehife_07', '0110', -42, src=20); bed('sehife_07', '1278', -47, src=9, lo=200)
    bed('sehife_08', '3379', -38, src=40, lo=150, hi=1400); bed('sehife_08', '0097', -43, src=20)
    bed('sehife_09', '1278', -42, src=12, lo=150); one('3235', 98.0, -27, src=1, dur=2, lo=600, fade=.2)
    # II
    bed('p_01', '2857', -41, src=4, lo=120); bed('p_01', '2969', -45, src=20, lo=150, hi=800); one('0606', 111.6, -31, src=2, dur=3, hi=3000, fade=.3)
    bed('p_02', '0097', -37, src=4); bed('p_02', '0904', -43, src=10)
    bed('p_03', '1854', -34, src=4, rate=1.35); bed('p_03', '0155', -46, src=3, hi=900)
    bed('p_04', '1278', -40, src=2, lo=150)
    bed('p_05', '3379', -41, src=60, lo=150, hi=1200); bed('p_05', '0785', -47, src=1, lo=2500, rate=1.4)
    bed('p_06', '0155', -46, src=8, hi=700); one('0355', 175.2, -31, hi=4500, fade=.05)
    # III
    bed('p_07', '0110', -40, src=30); bed('p_07', '0155', -45, src=6, hi=900)
    bed('p_08', '0155', -44, src=2, hi=800)
    for k, t in enumerate([221.6, 222.3, 223.1, 224.2, 225.3]): one('3211', t, -28, rate=.62 + .05 * k, hi=2600, pan=-.6 + .3 * k, fade=.06)
    bed('p_09', '1278', -43, src=5, lo=150); one('3205', 232.3, -23, rate=.6, hi=2600, pan=.35, fade=.05)
    bed('p_10', '0904', -40, src=30); bed('p_10', '1854', -39, src=10)
    bed('p_22', '0155', -39, src=5, hi=1400); bed('p_22', '1020', -47, src=4)
    bed('p_23', '1020', -42, src=8); bed('p_23', '0913', -41, src=3); one('1764', 303.4, -33, hi=3500, pan=-.5)
    bed('p_24', '0266', -34, src=5, hi=5000); one('2573', 320.0, -33, src=4, dur=6, fade=1, pan=.4)
    bed('p_25', '1278', -42, src=14, lo=150)
    # IV
    bed('p_27', '1019', -37, src=5, hi=6000); one('3115', 362.6, -27, hi=900, fade=.3)
    bed('p_28', '2969', -42, src=50, lo=150, hi=900); bed('p_28', '0110', -43, src=40)
    bed('p_29', '0913', -39, src=10); bed('p_29', '0097', -41, src=30)
    bed('p_31', '1278', -41, src=20, lo=150)
    bed('p_30', '0155', -41, src=8, hi=1300); bed('p_30', '0904', -44, src=50)
    # V
    bed('p_33', '0155', -46, src=12, hi=700)
    bed('p_34', '1278', -42, src=8, lo=150); one('0355', 512.6, -31, hi=4500, fade=.05)
    bed('p_35', '2969', -43, src=80, lo=150, hi=900); bed('p_35', '0097', -44, src=50); one('0863', 540.6, -31, hi=4000, pan=.5, fade=.05)
    bed('p_36', '0908', -37, src=6); one('0137', 556.0, -34, src=2, dur=4, fade=.6); one('0193', 558.7, -29, src=1, dur=1.2, lo=400, fade=.1)
    # VI
    bed('p_37', '1354', -38, src=6); bed('p_37', '1854', -43, src=20)
    bed('p_39', '0155', -45, src=3, hi=900)
    bed('p_40', '2210', -47, src=0); bed('p_40', '1278', -46, src=3, lo=200)
    for k, t in enumerate([594.6, 597.3, 602.0]): one(PAGES[k], t, -31, lo=200, hi=5000, pan=[-.5, .4, .1][k])
    bed('p_41', '0097', -45, src=70); one('0785', 609.8, -28, src=1, dur=1.4, rate=.7, hi=2600, fade=.4); one('0785', 616.0, -29, src=2, dur=1.4, rate=.75, hi=2600, fade=.4)
    bed('p_42', '1278', -44, src=6, lo=150); one('0606', 624.0, -32, src=5, dur=4, hi=2500, fade=.5, pan=.3); one(PAGES[1], 639.5, -31, lo=200, hi=5000, pan=-.4)
    bed('p_43', '2857', -42, src=10, lo=120)
    # VII
    ticks(678.05, 1.0)
    bed('p_45', '1020', -44, src=2); bed('p_45', '0155', -42, src=4, hi=1000); one('1764', 684.6, -34, hi=3500, pan=.5)
    one('0129', 711.2, -20, lo=200, pan=-.3); bed('p_46', '0155', -43, src=9, hi=900)
    bed('p_47', '0155', -36, src=5, hi=1500); one('1022', 728.4, -27, src=1, dur=3, hi=1800, fade=.3, pan=.3); one('3115', 731.0, -29, hi=900, fade=.3)
    bed('p_49', '1278', -41, src=16, lo=150); one('0129', 743.0, -31, lo=300, pan=.3)
    bed('p_48', '0097', -36, src=10); bed('p_48', '0913', -42, src=5); bed('p_48', '0904', -44, src=70)
    # the book closes
    one('2214', 778.1, -19, lo=90); one('1411', 779.0, -13, rate=.65, hi=2200)
