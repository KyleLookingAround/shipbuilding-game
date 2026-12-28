# The museum: five parts, each with walls (q_a..q_e; q_e is out of doors) and a roof that lifts off (q_ar..q_dr), and what's on show in it. Loaded by models.py.
# x goes east and y goes north from the middle of the hall. The front door is at the bottom, y = -22. Where people stand and what each thing is are in src/museum.js.
PLUM, CASE, WALL2 = (.2, .33, .36), (.36, .25, .19), (.95, .93, .88)
def qdone(a, ground=True, sub=2.4, reach=4): export(a, sub=sub, ground=ground, reach=reach)
def wall(a, m, x0, y0, x1, y1, h, c, holes=(), t=.32, z=0):
    """a wall from one corner to the other, with holes at (how far along, width, from, to)"""
    L = math.hypot(x1 - x0, y1 - y0); ax = abs(x1 - x0) > abs(y1 - y0); sg = 1 if (x1 - x0 if ax else y1 - y0) > 0 else -1; at = 0
    def bit(s, e, lo, hi):
        if e - s < .02 or hi - lo < .02: return
        m_ = (s + e) / 2 * sg; a.box(m, x0 + (m_ if ax else 0), y0 + (0 if ax else m_), z + lo, (e - s) if ax else t, t if ax else (e - s), hi - lo, c)
    for p, w, lo, hi in sorted(holes): bit(at, p - w / 2, 0, h); bit(p - w / 2, p + w / 2, 0, lo); bit(p - w / 2, p + w / 2, hi, h); at = p + w / 2
    bit(at, L, 0, h)
def panes(a, x, y, z, w, h, n, along='x', m='clear', c=CREAM):
    X_ = along == 'x'; a.box(m, x, y, z, w if X_ else .1, .1 if X_ else w, h)
    for i in range(n + 1): o = -w / 2 + i * w / n; a.box('paint', x + (o if X_ else 0), y + (0 if X_ else o), z, .1 if X_ else .24, .24 if X_ else .1, h, c)
    for zz in (z - .06, z + h / 2, z + h - .05): a.box('paint', x, y, zz, w + .1 if X_ else .24, .24 if X_ else w + .1, .1, c)
# ---- one room in an old workshop, from (-11, -22) to (11, -10)
a = Asset('q_a'); a.box('planks', 0, -16, -.12, 22, 12, .16).box('concrete', 0, -24.2, -.12, 9, 4.2, .14, (.95, .9, .82))
win = [(2.9, 2.2, 1.2, 3.2), (6.6, 2.2, 1.2, 3.2), (15.4, 2.2, 1.2, 3.2), (19.1, 2.2, 1.2, 3.2)]
wall(a, 'brick', -11, -22, 11, -22, 4.2, (.86, .62, .52), [*win, (11, 3, 0, 3)]); wall(a, 'brick', -11, -10, 11, -10, 4.2, (.86, .62, .52), [(11, 3.4, 0, 3)])
for x in (-11, 11): wall(a, 'brick', x, -22, x, -10, 4.2, (.86, .62, .52), [(6, 3, 1.3, 3.1)]); panes(a, x, -16, 1.3, 3, 1.8, 3, 'y')
for p, w, lo, hi in win: panes(a, -11 + p, -22, lo, w, hi - lo, 3)
for y in (-22, -10): a.box('concrete', 0, y, 4.2, 22.5, .5, .15)
for x in (-1.5, 1.5): a.box('paint', x * 1.5, -22.4, .05, 1.5, .1, 2.9, PLUM).box('paint', x * 1.5, -22.47, 1.5, 1, .04, 1.1, (.42, .56, .56))
for s in (-1, 1): a.box('plank', s * 3.4, -23.6, 0, 1.2, .5, .55, OAK); [a.ball('leaf', s * 3.4 + o, -23.6, .72, .26, (.85, .95, .7), n=1) for o in (-.35, 0, .35)]
qdone(a)
a = Asset('q_ar'); z = 4.3
a.poly('slate', [(-11.6, -22.8, z), (11.6, -22.8, z), (11.6, -16, z + 3.2), (-11.6, -16, z + 3.2), (11.6, -9.4, z), (-11.6, -9.4, z)], [(0, 1, 2, 3), (3, 2, 4, 5)], (.9, .88, .95))
for x in (-11, 11): a.poly('brick', [(x, -22, z), (x, -10, z), (x, -16, z + 3)], [(0, 1, 2)], (.86, .62, .52))
for x in (-6, 0, 6): a.box('clear', x, -19.4, z + 1.62, 2.2, 2.4, .06, tilt=('X', .437))
for x in (-7.4, -2.5, 2.5, 7.4): a.rod('plank', (x, -22, z - .1), (x, -10, z - .1), .12, OAK, 5).rod('plank', (x, -16, z - .1), (x, -16, z + 3), .09, OAK, 5)
a.box('plank', 0, -23.2, 3.5, 9, .16, 1, (.95, .92, .84)); qdone(a, ground=False)
a = Asset('q_shut'); a.box('paint', 0, 0, .05, 3.5, .16, 3.1, PLUM); [a.box('paint', x, o, .5, 1.2, .06, 2.1, (.36, .5, .52)) for x in (-.8, .8) for o in (-.12, .12)]; qdone(a, sub=0)
# ---- the hall, from (-14, -8) to (14, 10), joined on by a short way through
a = Asset('q_b'); a.box('planks', 0, 1, -.12, 28, 18, .16).box('planks', 0, -9, -.12, 4.4, 2.4, .15)
hi = [(2.6 + i * 3.8, 1.7, 1.4, 5.4) for i in range(7) if i != 3]
wall(a, 'wash', -14, -8, 14, -8, 6.4, WALL2, [(14, 3.4, 0, 3.2), *[h for h in hi if abs(h[0] - 14) > 3]]); wall(a, 'wash', -14, 10, 14, 10, 6.4, WALL2, [(14, 3.4, 0, 3.2), *[h for h in hi if abs(h[0] - 14) > 3]])
for s in (-1, 1): wall(a, 'wash', s * 14, -8, s * 14, 10, 6.4, WALL2, [(9, 3.4, 0, 3.2), (3.4, 1.7, 1.4, 5.4), (14.6, 1.7, 1.4, 5.4)]); [panes(a, s * 14, -8 + p, 1.4, 1.7, 4, 2, 'y') for p in (3.4, 14.6)]; wall(a, 'brick', s * 2.2, -10, s * 2.2, -8, 3.4, (.86, .62, .52))
for y in (-8, 10):
    for p, w, lo, h2 in hi:
        if abs(p - 14) > 3: panes(a, -14 + p, y, lo, w, h2 - lo, 2)
    a.box('concrete', 0, y, 6.4, 28.6, .7, .3)
for s in (-1, 1): a.box('concrete', s * 14, 1, 6.4, .7, 18.6, .3)
for x in (-9.3, 9.3):
    for y in (-4.4, 6.4): a.cyl('paint', x, y, 0, .24, 6.6, PLUM, 10).cyl('paint', x, y, 0, .4, .4, PLUM, 10).cyl('paint', x, y, 6.1, .42, .3, PLUM, 10, r2=.25)
qdone(a)
a = Asset('q_br'); n = 9; arc = lambda t: (1 + 9.5 * math.cos(math.pi * t), 6.6 + 4.6 * math.sin(math.pi * t))
for i in range(n):
    (y0, z0), (y1, z1) = arc(i / n), arc((i + 1) / n); m = 'clear' if 2 <= i <= 6 else 'copper'
    a.poly(m, [(-14.4, y0, z0), (14.4, y0, z0), (14.4, y1, z1), (-14.4, y1, z1)], [(0, 1, 2, 3)])
    for x in [-14.4 + j * 4.8 for j in range(7)]: a.rod('paint', (x, y0, z0), (x, y1, z1), .11, WALL2, 5)
    a.rod('paint', (-14.4, y1, z1), (14.4, y1, z1), .07, WALL2, 4)
for s in (-1, 1): a.poly('clear', [(s * 14.2, *arc(i / 12)) for i in range(13)], [tuple(range(13))]); [a.rod('paint', (s * 14.3, 1, 6.6), (s * 14.3, *arc(t)), .08, WALL2, 4) for t in (.15, .3, .5, .7, .85)]
a.box('slate', 0, -9, 3.4, 5, 2.4, .15); qdone(a, ground=False)
# ---- two wings: the west one from (-34, -6) to (-16, 8) and the east one the same the other way round
for k, s, m, c in (('c', -1, 'brick', (.78, .5, .42)), ('d', 1, 'concrete', PALE)):
    a = Asset('q_' + k); a.box('planks', s * 25, 1, -.12, 18, 14, .16).box('planks', s * 15, 1, -.12, 2.4, 4.4, .15)
    ho = [(2.6 + i * 4.3, 2.6, .9, 3.6) for i in range(4)]
    for y in (-6, 8):
        wall(a, m, s * 34, y, s * 16, y, 4.6, c, ho if s < 0 or y > 0 else [(9, 15, .5, 4)])
        if s < 0 or y > 0: [panes(a, s * (34 - p), y, lo, w, h2 - lo, 3) for p, w, lo, h2 in ho]
        else: panes(a, s * 25, y, .5, 15, 3.5, 7, m='clear', c=WST)
        a.box('concrete', s * 25, y, 4.6, 18.4, .5, .16)
    wall(a, m, s * 16, -6, s * 16, 8, 4.6, c, [(7, 3.4, 0, 3.2)]); wall(a, m, s * 34, -6, s * 34, 8, 4.6, c, [(7, 3.4, 0, 3.2)] if s > 0 else [(7, 5, 1, 3.6)])
    if s < 0: panes(a, s * 34, 1, 1, 5, 2.6, 5, 'y')
    for y in (-1.2, 3.2): a.box(m, s * 15, y, 0, 2, .3, 3.4, c)
    qdone(a); a = Asset('q_' + k + 'r'); z = 4.75
    if s < 0:                                                            # saw-tooth, like the shops it's about
        for i in range(3): x = -34.3 + i * 6.2; a.poly('slate', [(x, -6.5, z), (x + 6.2, -6.5, z + 2.4), (x + 6.2, 8.5, z + 2.4), (x, 8.5, z)], [(0, 1, 2, 3)], (.85, .8, .88)); a.box('clear', x + 6.15, 1, z, .1, 14.6, 2.3); [a.poly('brick', [(x, y, z), (x + 6.2, y, z), (x + 6.2, y, z + 2.4)], [(0, 1, 2)], c) for y in (-6, 8)]; [a.box('paint', x + 6.2, -6 + j * 2, z, .14, .1, 2.35, CREAM) for j in range(8)]
    else:                                                                # flat, with grass on it and a long window down the middle
        a.box('concrete', 25, 1, z, 18.8, 14.8, .4, PALE).box('grass', 25, -3.4, z + .4, 17.8, 4.6, .16).box('grass', 25, 5.4, z + .4, 17.8, 4.6, .16).box('clear', 25, 1, z + .4, 17, 3.2, .9)
        for i in range(9): a.box('paint', 17 + i * 2, 1, z + .4, .1, 3.3, .95, WST)
        for i in range(16): a.ball('leaf', 17.5 + i * 1.02, (-1, 1)[i % 2] * 4.2 + 1.2, z + .62, .22 + .1 * (i % 3), (.8, .95, .6), n=1)
    a.box('slate', s * 15, 1, 3.4, 2.4, 5, .15); qdone(a, ground=False)
# ---- a yard behind, from (-30, 14) to (30, 31), where one of your ships stands on blocks with stairs up to her deck
a = Asset('q_e'); a.box('concrete', 0, 22, -.12, 62, 19, .16, (.9, .88, .84)); [a.box('concrete', 0, y, .03, 58, .5, .04, (.72, .68, .62)) for y in (14.6, 29.4)]
for y in (31.2,):
    for i in range(30): a.cyl('paint', -30 + i * 2.07, y, 0, .05, 1.05, WHITE, 6)
    for z in (.55, 1.02): a.rod('paint', (-30, y, z), (30, y, z), .035, WHITE, 5)
for i in range(9): x = -28 + i * 7; a.rod('paint', (x, 31.4, 0), (x, 31.4, 7), .06, WHITE, 6).poly('sail', [(x + .06, 31.4, 6.9), (x + 1.9, 31.4, 6.5), (x + .06, 31.4, 5.9)], [(0, 1, 2)], [(.8, .27, .2), (.92, .72, .24), (.2, .42, .55), (.9, .88, .8)][i % 4])
qdone(a, sub=3)
a = Asset('q_block'); a.box('plank', 0, 0, 0, .8, 2.2, .45, OAK).box('plank', 0, 0, .45, .7, 1.7, .45, PINE); qdone(a, sub=0)
a = Asset('q_prop'); a.rod('plank', (0, 0, 0), (0, 1.1, 3.4), .13, PINE, 6).box('plank', 0, -.1, 0, .7, .7, .14, OAK).box('plank', 0, 1.15, 3.2, .5, .16, .6, OAK); qdone(a, sub=0)          # leans in against her side
# stairs along her side, 8 m long and 4 m high, stretched to reach her deck. The foot is at x = 0
a = Asset('q_stair')
for i in range(16): a.box('plank', .25 + i * .5, 0, .22 + i * .25, .5, 1.5, .06, OAK)
for y in (-.75, .75):
    a.rod('paint', (0, y, .1), (8, y, 4.1), .07, IRON, 5).rod('paint', (0, y, 1.1), (8, y, 5.1), .04, WHITE, 5)
    for i in range(5): a.rod('paint', (i * 2, y, i + .1), (i * 2, y, i + 1.1), .035, WHITE, 5)
    for x in (4, 8.8): a.rod('paint', (x, y, 0), (x, y, x / 2 if x < 8 else 4), .07, IRON, 6)
a.box('plank', 8.9, 1.2, 4, 1.8, 4, .08, OAK); qdone(a, sub=0)
# ---- things to look at. A case has a plinth and glass, and the ship inside is a real one made small
a = Asset('q_case'); a.box('plank', 0, 0, 0, 3.6, 1.5, .85, CASE, bev=.04).box('plank', 0, 0, .85, 3.7, 1.6, .06, OAK).box('clear', 0, 0, .91, 3.4, 1.3, 1.35)
for x in (-1.72, 1.72): [a.box('bronze', x, y, .91, .05, .05, 1.37) for y in (-.67, .67)]
for y in (-.67, .67): a.box('bronze', 0, y, 2.25, 3.48, .05, .05)
for x in (-1.72, 1.72): a.box('bronze', x, 0, 2.25, .05, 1.38, .05)
qdone(a, sub=0)
a = Asset('q_stand'); a.box('plank', 0, 0, 0, 2.4, 2.4, .35, CASE, bev=.04).box('paper', 0, -1.3, .1, .8, .05, .22, CREAM, tilt=('X', -.5))
for x, y in ((-1.7, -1.7), (1.7, -1.7), (-1.7, 1.7), (1.7, 1.7)): a.cyl('bronze', x, y, 0, .05, .95, WHITE, 8).cyl('bronze', x, y, 0, .2, .05, WHITE, 10).ball('bronze', x, y, 1, .08, n=1)
for p, q in (((-1.7, 1.7), (1.7, 1.7)), ((-1.7, -1.7), (-1.7, 1.7)), ((1.7, -1.7), (1.7, 1.7))):
    for i in range(6): f = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .92 - .8 * t * (1 - t)); a.rod('cloth', f(i / 6), f((i + 1) / 6), .045, (.62, .16, .16), 5)
qdone(a, sub=0)
a = Asset('q_desk'); a.box('plank', 0, 0, 0, 3, .9, 1.05, PLUM, bev=.03).box('plank', 0, 0, 1.05, 3.2, 1.1, .07, OAK).box('steel', .8, .1, 1.12, .5, .4, .35, (.3, .34, .36), bev=.04).box('paper', -.7, 0, 1.12, .5, .35, .12, CREAM); [a.box('paper', -.1 + i * .16, -.2, 1.12, .12, .1, .2, [(.85, .5, .4), (.5, .7, .75), (.9, .8, .5)][i], tilt=('X', -.3)) for i in range(3)]
qdone(a, sub=0)
a = Asset('q_tea'); a.box('plank', 0, 0, 0, 3.4, .9, 1, (.7, .52, .36), bev=.03).box('concrete', 0, 0, 1, 3.6, 1.1, .07, PALE).cyl('steel', -1.1, 0, 1.07, .3, .7, (.75, .72, .66), 14).ball('steel', -1.1, 0, 1.8, .28, (.75, .72, .66), (1, 1, .5), n=2); [a.cyl('paint', -.3 + i % 4 * .25, -.15 + i // 4 * .3, 1.07, .08, .12, CREAM, 8) for i in range(8)]; [a.cyl('paint', .95, 0, 1.07 + i * .22, .4 - i * .1, .03, CREAM, 14).ball('paper', .95, 0, 1.17 + i * .22, .2 - i * .04, (.85, .6, .35), (1.4, 1.4, .5), n=1) for i in range(2)]
qdone(a, sub=0)
a = Asset('q_bench'); a.box('plank', 0, 0, .42, 2.6, .6, .08, OAK); [a.box('paint', x, 0, 0, .1, .5, .42, IRON) for x in (-1, 1)]; qdone(a, sub=0)
a = Asset('q_tools')                                                                     # a riveter's things on a bench: hammer, tongs, bucket, and a little forge
a.box('plank', 0, 0, .85, 3, 1, .1, OAK).box('plank', 0, 0, .3, 2.8, .8, .06, OAK); [a.box('plank', x, y, 0, .12, .12, .85, OAK) for x in (-1.4, 1.4) for y in (-.4, .4)]
a.rod('plank', (-1.2, -.1, 1.02), (-.3, .15, 1.02), .035, PINE).cyl('steel', -1.2, -.1, .95, .09, .3, IRON, 8, 'Y').rod('steel', (-.1, -.25, .99), (.7, .1, .99), .025, IRON).rod('steel', (-.1, -.15, .99), (.7, -.15, .99), .025, IRON)
a.cyl('steel', 1.05, 0, .95, .2, .26, (.4, .42, .42), 10, r2=.26); [a.ball('steel', .95 + .1 * (i % 3), -.08 + .08 * (i // 3), 1.18, .05, (.55, .35, .28), n=1) for i in range(6)]
a.cyl('steel', 2.2, 0, .5, .5, .25, IRON, 12, r2=.6).cyl('ember', 2.2, 0, .7, .45, .06, WHITE, 12); [a.rod('steel', (2.2 + .45 * math.cos(t), .45 * math.sin(t), 0), (2.2 + .35 * math.cos(t), .35 * math.sin(t), .55), .035, IRON, 4) for t in (0, 2.1, 4.2)]
qdone(a, sub=0)
a = Asset('q_wall')                                                                      # a wall of names on brass
a.box('plank', 0, 0, .7, 5, .12, 2.4, CASE, bev=.03).box('bronze', 0, -.08, 2.75, 3, .03, .22); [a.box('bronze', -1.95 + i % 4 * 1.3, -.08, .95 + i // 4 * .34, 1.1, .03, .2) for i in range(20)]; qdone(a, sub=0)
a = Asset('q_oops')                                                                      # the worst mistake: a plate cut to the wrong shape, hung up where everyone can see it
a.box('plank', 0, 0, 0, 3.2, .7, .4, CASE, bev=.03); [a.box('plank', x, 0, .4, .14, .14, 2.6, OAK) for x in (-1.45, 1.45)]; a.box('plank', 0, 0, 2.9, 3.2, .16, .16, OAK)
a.poly('steel', [(-1, -.03, .8), (.9, -.03, .7), (1.15, -.03, 2.2), (.2, -.03, 2.5), (-.1, -.03, 2.05), (-.9, -.03, 2.35)], [(0, 1, 2, 3, 4, 5)], (.62, .42, .34)); [a.rod('steel', (x, 0, 2.3), (x, 0, 2.95), .02, IRON, 4) for x in (-.7, .7)]
qdone(a, sub=0)
a = Asset('q_photo'); a.box('plank', 0, 0, 1.1, 2, .08, 1.4, IRON).box('paper', 0, -.05, 1.2, 1.8, .03, 1.2, (.8, .74, .62)); qdone(a, sub=0)
a = Asset('q_board'); a.box('plank', 0, 0, 0, .14, .14, 2.6, OAK).box('plank', 2.4, 0, 0, .14, .14, 2.6, OAK).box('plank', 1.2, -.05, 1.1, 2.7, .1, 1.5, (.2, .28, .26)); qdone(a, sub=0)
a = Asset('q_box')                                                                       # a container cut in half, to show what came in it
a.box('corr', 0, .9, .2, 4.4, .08, 2.3, (.75, .32, .24)).box('corr', -2.2, 0, .2, .08, 1.8, 2.3, (.75, .32, .24)).box('corr', 0, 0, 2.45, 4.4, 1.8, .08, (.75, .32, .24)).box('planks', 0, 0, .12, 4.4, 1.8, .1)
for i in range(9): a.box('plank' if i % 2 else 'paper', -1.6 + i % 3 * 1.2, .3 - (i // 3) % 2 * .1, .24 + i // 3 * .66, 1, 1, .6, [PINE, (.8, .66, .46), (.9, .86, .74)][i % 3], bev=.02)
qdone(a, sub=0)
a = Asset('q_suit')                                                                      # a diver's helmet and suit
a.cyl('plank', 0, 0, 0, .7, .3, CASE, 16).rod('cloth', (-.16, 0, .4), (-.16, 0, 1.15), .15, (.62, .52, .36), 8).rod('cloth', (.16, 0, .4), (.16, 0, 1.15), .15, (.62, .52, .36), 8).cyl('cloth', 0, 0, 1.05, .32, .75, (.62, .52, .36), 12, r2=.3)
for s in (-1, 1): a.rod('cloth', (s * .3, 0, 1.7), (s * .46, -.05, 1.1), .1, (.62, .52, .36), 7).box('steel', s * .17, -.05, .3, .24, .42, .16, IRON)
a.cyl('bronze', 0, 0, 1.75, .36, .12, WHITE, 14, r2=.28).ball('bronze', 0, 0, 2.08, .27, n=2).cyl('glass', 0, -.26, 2.08, .12, .06, WHITE, 12, 'Y').ring('bronze', 0, -.27, 2.08, .13, .025, axis='Y', n=12); qdone(a, sub=0)
a = Asset('q_screen'); a.cyl('paint', 0, 0, 0, .9, .25, PALE, 20).cyl('glow', 0, 0, .25, .7, .05, WHITE, 20); a.ring('bronze', 0, 0, 1.6, 1.02, .03, axis='Z', n=36); [a.rod('bronze', (x * .82, y * .82, .25), (x * 1.02, y * 1.02, 1.6), .025, WHITE, 6) for x, y in ((1, 0), (-.5, .866), (-.5, -.866))]; qdone(a, sub=0)
a = Asset('q_scope'); a.cyl('steel', 0, 0, 0, .14, 1.2, (.3, .42, .46), 8).rod('steel', (0, .3, 1.35), (0, -.5, 1.45), .11, (.3, .42, .46), 8).cyl('glass', 0, -.52, 1.45, .1, .04, WHITE, 8, 'Y'); qdone(a, sub=0)
