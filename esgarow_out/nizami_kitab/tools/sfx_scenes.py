# Which sound belongs to which moment (seconds of the narration). ids = BigSoundBank CC0.
PAGES = ['0362', '2215', '0363', '2212', '2214']                     # different real page turns, rotated
def turn(one, t, i, chapter=False):
    one('2210', t - .45, -31, hi=7000, pan=.3)                         # corner lifted by a finger
    one(PAGES[i % 5], t + .05, -15 - (i % 3), lo=90, pan=.12)
    if chapter: one(PAGES[(i + 2) % 5], t + .25, -18, lo=90)
    one('1411', t + .72, -29, rate=1.25, hi=1500, pan=-.25)            # soft landing
def build(one, amb, ticks):
    # cover
    amb('1278', 0, 9, -47, lo=200, fi=.5)
    one('0306', 4.15, -31, src=.3, dur=1.3, rate=.55, hi=1300, fade=.25)
    one('1411', 5.15, -17, rate=.75, hi=2500)
    one('2212', 4.9, -17, lo=90); one('2215', 5.25, -18, lo=90)
    one('3233', 5.6, -30, src=1, dur=2.4, lo=500, fade=.3)              # rosette draws itself
    for i, t in enumerate([8.41, 18.36, 25.02, 38.64, 51.56]): turn(one, t, i)
    # picture wakes up: pen strokes of the sketch, then a wet brush
    for k, t in enumerate([9.0, 18.95, 25.6, 39.25]): one('3234', t, -29, src=1 + 2 * k, dur=1.3, lo=500, fade=.25); one('0785', t + .9, -31, src=1, dur=1.6, rate=.7, hi=2200, fade=.5)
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
