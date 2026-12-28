# The harbour round the yard: cottages, trees, side businesses, the later ages, and the skyline over the river. Loaded by models.py.
rn = random.Random(11); STONE = (.8, .76, .66); GLOW = (.55, .95, 1)
def hotdoor(a, x, y, w, h, c, out=-1, along='x'):
    """the way into somewhere hot: brick round it, an iron beam over it, one plate door slid back, and the fire inside. The wall runs along x (or y), and out is the side it's seen from"""
    B = lambda m, u, v, z, l, d, k, q=WHITE: a.box(m, x + u, y + v * out, z, l, d, k, q) if along == 'x' else a.box(m, x + v * out, y + u, z, d, l, k, q)
    B('ember', 0, .06, .1, w, .1, h - .1); [B('brick', s * (w / 2 + .35), .4, 0, .7, .9, h + .5, c) for s in (-1, 1)]; B('steel', 0, .45, h, w + 1.6, 1, .5, (.3, .29, .3)); B('brick', 0, .35, h + .5, w + 1.4, .8, .4, c)
    B('steel', w * .42, .55, .05, w * .52, .12, h - .15, (.36, .33, .33)); B('steel', w * .2, .62, h - .2, w * 1.5, .1, .14, (.25, .25, .27)); [B('dark', -w * .34 + i * w * .2, .25, .1, w * .12, .3, .5 + i * .35) for i in range(2)]
def done(a, sub=2.4, reach=3, **k): export(a, sub=sub, reach=reach, **k)
def leafy(name, balls, trunk, col=WHITE, jit=.3, sm=180, m='leaf'):
    a = Asset(name); trunk(a)
    for x, y, z, r, sz in balls: a.ball(m, x, y, z, r, col, (1, 1, sz), 2)
    for (mm, c), b in a.bm.items():
        if mm == m:
            for v in b.verts: v.co += Vector((rn.uniform(-jit, jit), rn.uniform(-jit, jit), rn.uniform(-jit, jit) * .8))
    export(a, reach=3, smooth=sm)
OUT.pop('tree', None)
def oak(a):
    a.cyl('plank', 0, 0, -.5, .42, 3.6, (.5, .43, .36), 9, r2=.26)
    for q in ((1.9, .4, 5), (-1.7, .9, 5.2), (.2, -1.8, 5.1), (.4, 1.6, 5.8), (0, 0, 6)): a.rod('plank', (0, 0, 2.6), q, .12, (.5, .43, .36), 5)
# only the wood is modelled: src/world.js hangs the leaves
for name, f in (('tree', oak), ('bush', lambda a: a.rod('plank', (0, 0, -.2), (0, 0, .6), .06, OAK, 4)), ('fir', lambda a: a.cyl('plank', 0, 0, -.4, .2, 7, (.45, .36, .3), 7, r2=.04)), ('poplar', lambda a: a.cyl('plank', 0, 0, -.4, .2, 5, (.55, .5, .42), 7, r2=.06))): a = Asset(name); f(a); export(a, ao=False)
# ---- cottages, none quite alike
def cottage(name, w, d, h, m, c, rm, rc, door, extra=None, rh=2.6, up=True):
    a = Asset(name); a.box(m, 0, 0, -.6, w, d, h + .6, c); gable(a, rm, -w / 2, w / 2, -d / 2, d / 2, h, rh, rc, m, c)
    n = max(2, int(w / 2.7))
    for sg in (-1, 1):
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n
            if i == n // 2: a.box('paint', x, sg * d / 2, 0, 1.05, .16, 2.1, door).box('concrete', x, sg * (d / 2 + .3), -.1, 1.4, .7, .2, STONE).box('slate', x, sg * (d / 2 + .35), 2.3, 1.7, .9, .1, WHITE)
            else: sash(a, x, sg * d / 2, .85, 1.1, 1.25)
            if up: sash(a, x, sg * d / 2, h - 1.65, 1, 1.2)
    for x in (-w / 2 + .6, w / 2 - .6): stackpot(a, x, 0, h + rh - .9, 1.9, c if m == 'brick' else (.85, .6, .5), 2)
    if extra: extra(a)
    done(a)
cottage('cot1', 9, 6.5, 4.9, 'wash', WHITE, 'slate', (.8, .84, .9), (.12, .3, .5)); cottage('cot2', 8, 6.2, 4.7, 'wash', (.98, .82, .62), 'tile', WHITE, (.1, .4, .32), rh=3)
cottage('cot3', 11, 6.6, 5.2, 'brick', (1, .74, .62), 'slate', (.75, .75, .78), (.6, .12, .1), lambda a: (a.box('brick', 6.6, .4, -.6, 3, 4.6, 3.2, (1, .74, .62)), a.poly('slate', [(5.2, -2.2, 3.4), (8.3, -2.2, 2.5), (8.3, 3, 2.5), (5.2, 3, 3.4)], [(0, 1, 2, 3)])))
cottage('cot4', 7, 6, 3, 'wash', (.72, .84, .9), 'slate', (.7, .74, .8), (.9, .75, .3), rh=3.2, up=False); cottage('cot5', 13, 7, 5.4, 'wash', (.86, .72, .7), 'tile', WHITE, (.95, .93, .86), rh=2.8)
a = Asset('netshed'); a.box('plank', 0, 0, -.4, 3.4, 3.2, 8, (.2, .18, .17)); gable(a, 'plank', -1.7, 1.7, -1.6, 1.6, 7.6, 1.9, (.25, .22, .2), 'plank', (.2, .18, .17)); [a.box('paint', 1.75, 0, .2 + i * 2.6, .1, 1.1, 1.9, (.55, .5, .4)) for i in range(3)]; done(a)
a = Asset('gasholder'); a.cyl('steel', 0, 0, 0, 10, 9, (.36, .46, .44), 32).cyl('steel', 0, 0, 9, 10, 1.4, (.32, .42, .4), 32, r2=2)
for i in range(12): t = i * math.pi / 6; a.rod('steel', (math.cos(t) * 11, math.sin(t) * 11, 0), (math.cos(t) * 11, math.sin(t) * 11, 16), .22, (.3, .4, .38), 6)
for z in (8, 15.8): a.ring('steel', 0, 0, z, 11, .16, (.3, .4, .38), 'Z', 24)
done(a)
a = Asset('watertower'); [a.rod('steel', (x * 3, y * 3, 0), (x * 2.2, y * 2.2, 12), .2, IRON) for x in (-1, 1) for y in (-1, 1)]; [a.rod('steel', (x * 2.8, y * 2.8, 2), (-x * 2.4, y * 2.4, 10), .08, IRON) for x in (-1, 1) for y in (-1, 1)]; a.cyl('steel', 0, 0, 12, 3.6, 4, (.5, .3, .22), 20).cyl('steel', 0, 0, 16, 3.8, 1.5, (.36, .38, .4), 20, r2=.2); done(a)
# ---- things left about the yard
a = Asset('p_logs')
for i, k in enumerate((4, 3, 2)):
    for j in range(k): a.cyl('plank', rn.uniform(-.3, .3), (j - (k - 1) / 2) * .66, .32 + i * .56, .31, 6.5, (.62, .5, .36), 10, 'X')
done(a, 1.4)
a = Asset('p_boards'); [stack(a, 'plank', 0, y, 5, 1.1, n, .1, c) for y, n, c in ((0, 9, PINE), (1.5, 5, OAK))]; done(a, 1.4)
a = Asset('p_plates'); stack(a, 'steel', 0, 0, 5, 2.2, 8, .05, (.5, .42, .38)); [a.box('steel', 3.6 + i * .16, 0, 0, .06, 2.4, 2.2, (.45, .38, .35), tilt=('Y', .16)) for i in range(5)]; [a.box('plank', 4.5, y, 0, 2.6, .16, .14, OAK).rod('plank', (4.55, y, .1), (4.88, y, 2), .07, OAK).rod('plank', (5.6, y, .1), (4.8, y, 1.5), .06, OAK) for y in (-.9, .9)]; done(a, 1.4)
a = Asset('p_pipes'); [a.cyl('paint', 0, (j - (3 - i) / 2) * .6, .3 + i * .52, .28, 6, (.62, .4, .26), 14, 'X') for i in range(4) for j in range(4 - i)]; done(a, 1.4)
a = Asset('p_crates'); [a.box('plank', x, y, z, s, s, s, c, rot=t, bev=.03) for x, y, z, s, t, c in ((0, 0, 0, 1.2, .1, PINE), (1.4, .2, 0, 1.1, .4, OAK), (.6, .1, 1.2, 1, .2, PINE), (.2, 1.5, 0, 1.3, .7, OAK), (-1.5, .5, 0, .8, .3, PINE))]; done(a, 1)
a = Asset('p_barrels'); [barrel(a, x, y, c) for x, y, c in ((0, 0, OAK), (.8, .1, PINE), (.4, .8, OAK), (1.5, .7, (.5, .3, .2)), (-.6, .7, OAK))]; done(a, 1)
a = Asset('p_anchor'); a.rod('steel', (0, 0, .25), (3, 0, .5), .16, IRON, 8).rod('steel', (2.7, -1, .45), (2.7, 1, .45), .1, IRON, 8).ring('steel', 3.3, 0, .55, .3, .06, IRON, 'Y', 12); [a.rod('steel', (.1, 0, .25), (.7, s * 1.3, .3), .14, IRON, 7).box('steel', .8, s * 1.35, .15, .6, .5, .2, IRON) for s in (-1, 1)]; [a.ring('steel', -1 - i * .3, .3 * math.sin(i), .2, .22, .06, (.4, .3, .25), 'XY'[i % 2], 8) for i in range(9)]; done(a, 1)
a = Asset('p_screw'); a.cyl('steel', 0, 0, 1.6, .4, .8, (.75, .58, .28), 18, 'Y')
for i in range(4): t = i * math.pi / 2 + .4; a.ball('steel', math.cos(t) * 1.1, 0, 1.6 + math.sin(t) * 1.1, .72, (.78, .6, .3), (.5 + abs(math.cos(t)) * .8, .16, .5 + abs(math.sin(t)) * .8), 2)
a.box('plank', 0, 0, 0, 2, 1, .3, OAK); done(a, 0)
a = Asset('p_boiler'); a.cyl('steel', 0, 0, 1.5, 1.35, 4, (.42, .3, .26), 22, 'X'); [a.cyl('steel', x, 0, 1.5, 1.39, .12, IRON, 22, 'X') for x in (-1.6, 0, 1.6)]; [a.box('plank', x, 0, 0, .5, 2.4, .4, OAK) for x in (-1.2, 1.2)]; a.cyl('steel', .5, 0, 2.8, .35, .6, IRON, 12); done(a, 1.4)
a = Asset('p_dinghy'); a.ball('plank', 0, 0, .15, 1, (.3, .5, .55), (2.2, .8, .6), 2).box('plank', 0, 0, .7, 4.2, .1, .12, OAK); [a.box('plank', x, 0, 0, .25, 1.4, .2, OAK) for x in (-1.2, 1.2)]; done(a, 0)
a = Asset('p_buoys'); [(a.ball('paint', x, y, .55, .55, c, (1, 1, 1.1), 2), a.cyl('steel', x, y, 1.1, .05, .5, IRON, 6)) for x, y, c in ((0, 0, RED), (1.3, .3, (.9, .7, .15)), (.6, 1.2, RED), (2.3, 1, (.15, .45, .3)))]; done(a, 0)
a = Asset('p_ropes'); [[a.ring('plank', x, y, .08 + i * .13, r, .07, (.85, .74, .5), 'Z', 16) for i in range(n)] for x, y, r, n in ((0, 0, .8, 5), (1.9, .3, .6, 7), (.8, 1.7, .7, 3))]; done(a, 0)
a = Asset('p_coal'); [a.ball('coal', rn.gauss(0, 1.5), rn.gauss(0, 1.2), .25, .5 + rn.random() * .5, WHITE, (1, 1, .8), 1) for i in range(46)]; a.cyl('coal', 0, 0, 0, 3, 1.7, WHITE, 12, r2=.3); done(a, 0)
a = Asset('p_nets'); [a.rod('plank', (x, 0, 0), (x, 0, 2.2), .07, OAK) for x in (-2.5, 0, 2.5)]; a.rod('plank', (-2.8, 0, 2.1), (2.8, 0, 2.1), .06, OAK); [a.poly('sail', [(x, -.4, .3), (x + 2.2, -.5, .25), (x + 2.2, 0, 2.1), (x, 0, 2.1)], [(0, 1, 2, 3)], (.25, .42, .4)) for x in (-2.4, .1)]; done(a, 0)
a = Asset('bench'); a.box('plank', 0, 0, .45, 1.8, .5, .07, OAK).box('plank', 0, .28, .6, 1.8, .06, .5, OAK, tilt=('X', -.15)); [a.box('steel', x, 0, 0, .08, .45, .45, IRON) for x in (-.7, .7)]; done(a, 0)
# ---- carts of three ages
def driver(a, x, z, c=(.3, .32, .4)): a.ball('cloth', x, 0, z + .3, .3, c, (1, 1.1, 1.5)).ball('skin', x, 0, z + .95, .17, (.85, .65, .5)).cyl('hat', x, 0, z + 1.05, .2, .1, (.3, .25, .2), 10)
a = Asset('v0'); a.box('plank', 0, 0, .8, 3, 1.5, .12, OAK); [a.box('plank', 0, y, .9, 3, .08, .3, OAK) for y in (-.72, .72)]; [(a.ring('plank', x, y, .55, .5, .05, OAK, 'Y', 16), a.box('plank', x, y, .52, .9, .05, .06, OAK), a.box('plank', x, y, .1, .06, .05, .9, OAK)) for x in (-1, 1) for y in (-.85, .85)]
a.ball('plank', 3.3, 0, 1.45, .55, (.42, .28, .18), (1.7, .75, .9)).ball('plank', 4.4, 0, 2.05, .28, (.42, .28, .18), (1.4, .7, .9)).rod('plank', (4, 0, 1.6), (4.3, 0, 2.1), .2, (.42, .28, .18), 8); [a.rod('plank', (x, y, 0), (x, y, 1.3), .09, (.36, .24, .16), 6) for x in (2.6, 3.9) for y in (-.25, .25)]; [a.rod('plank', (1.4, y, .95), (3.6, y, 1.35), .04, OAK) for y in (-.45, .45)]; driver(a, 1.55, 1.05); done(a, 0)
a = Asset('v1'); a.box('steel', 0, 0, .7, 7, 2.2, .25, IRON).box('paint', 2.7, 0, .8, 1.7, 2.3, 2.1, (.75, .2, .12), bev=.12).box('glass', 3.3, 0, 1.9, .7, 2.1, .8).box('plank', -.9, 0, .95, 5.2, 2.3, .1, OAK).box('steel', 1.75, 0, .95, .12, 2.3, 1.1, IRON); [a.cyl('dark', x, y, .5, .5, .35, WHITE, 16, 'Y') for x in (-2.6, -1.5, 2.7) for y in (-1, 1)]; [a.cyl('lamp', 3.6, y, 1.1, .16, .1, WHITE, 10, 'X') for y in (-.8, .8)]; done(a, 0)
a = Asset('v2'); a.box('paint', 0, 0, .4, 6.2, 2.2, .5, (.95, .96, .97), bev=.2).box('glow', 0, 0, .32, 5.4, 1.9, .08, GLOW).box('paint', 2.6, 0, .85, .9, 2.1, .9, (.95, .96, .97), bev=.25).box('glow', 3.07, 0, 1.2, .06, 1.3, .1, GLOW); done(a, 0)
a = Asset('sitter'); driver(a, 0, .2, (.75, .55, .2)); [a.rod('plank', (.2, y * .4, .7), (.5, y * 1.9, .35), .035, PINE, 5) for y in (-1, 1)]; done(a, 0)
# ---- one of each thing that gets carried. The same models ride on carts and stand in piles
a = Asset('u_timber'); [a.box('plank', 0, -.33 + i * .33, j * .17, 3, .3, .15, [PINE, OAK, PINE][(i + j) % 3], rot=rn.uniform(-.02, .02)) for i in range(3) for j in range(2)]; done(a, 0)
a = Asset('u_plate'); a.box('steel', 0, 0, 0, 2.4, 1.3, .1, (.62, .55, .52), bev=.015); done(a, 0)
a = Asset('u_ore'); [a.ball('concrete', rn.uniform(-.35, .35), rn.uniform(-.35, .35), .22 + rn.uniform(0, .18), .3, rn.choice([(.8, .42, .3), (.68, .36, .28), (.9, .52, .36)]), (1, 1, .85), 1) for i in range(6)]; done(a, 0, ao=False)
a = Asset('u_scrap'); [a.box('steel', rn.uniform(-.4, .4), rn.uniform(-.3, .3), .05 + i * .09, rn.uniform(.6, 1.3), rn.uniform(.3, .8), .08, rn.choice([(.62, .32, .2), (.5, .3, .24), (.3, .42, .46)]), rot=rn.random() * 3, tilt=('X', rn.uniform(-.3, .3))) for i in range(6)]; done(a, 0, ao=False)
a = Asset('u_rope'); [a.ring('plank', 0, 0, .08 + i * .13, .5, .07, (.88, .76, .5), 'Z', 14) for i in range(3)]; done(a, 0, ao=False)
a = Asset('u_engine'); a.box('steel', 0, 0, .1, 1.5, .8, .6, (.24, .46, .4), bev=.06).box('plank', 0, 0, 0, 1.6, .9, .1, OAK); [a.cyl('steel', -.45 + j * .45, 0, .7, .15, .35, RED, 10) for j in range(3)]; done(a, 0)
a = Asset('u_kelp'); a.box('leaf', 0, 0, 0, 1.1, .7, .55, (.45, .62, .3), bev=.1).box('strap', 0, 0, .1, .12, .74, .5, (.9, .8, .5)); done(a, 0)
a = Asset('u_fish'); a.box('plank', 0, 0, 0, 1, .7, .28, PINE); [a.ball('paint', -.3 + j * .15, rn.uniform(-.15, .15), .34, .1, (.78, .84, .88), (.8, 2, .6), 1) for j in range(5)]; done(a, 0)
a = Asset('u_chip'); a.box('paint', 0, 0, 0, .9, .9, .62, (.93, .95, .97), bev=.06).box('glow', 0, 0, .3, .92, .92, .06, (.5, 1, .7)); done(a, 0)
# ---- side businesses and the supply chain
def shed2(a, x, y, w, d, h, m, c, rm, rc, rh=2.4, ax='x', n=4):
    a.box(m, x, y, -.4, w, d, h + .4, c); gable(a, rm, x - w / 2, x + w / 2, y - d / 2, y + d / 2, h, rh, rc, m, c, ax)
    for i in range(n):
        for sg in (-1, 1): sash(a, x - w / 2 + w * (i + .5) / n, y + sg * d / 2, h * .35, 1.2, h * .35)
a = Asset('pl_fish'); [a.box('plank', x, y, 0, .25, .25, 4, OAK) for x in (-9, -4.5, 0, 4.5, 9) for y in (-4, 4)]; hip(a, 'tile', -9.5, 9.5, -4.5, 4.5, 4, 2.8); a.box('concrete', 0, 0, 0, 20, 9.6, .16, STONE)
for i in range(5):
    a.box('plank', -7.5 + i * 3.7, 0, .16, 2.6, 1.6, .8, PINE); [a.ball('paint', -8.4 + i * 3.7 + j * .36, (j % 3 - 1) * .4, 1.02, .16, (.75, .8, .85), (1.8, .6, .6), 1) for j in range(6)]
[a.box('sail', -8 + i * 2, -5.4, 3.5, 1.9, 1.6, .06, (.2, .45, .6) if i % 2 else CREAM, tilt=('X', .4)) for i in range(9)]; a.rod('plank', (-9.1, -4.72, 3.84), (9.1, -4.72, 3.84), .05, OAK, 5).rod('plank', (-9.1, -6.1, 3.2), (9.1, -6.1, 3.2), .05, OAK, 5); [a.rod('plank', (x, -4, 2.3), (x, -6.1, 3.2), .05, OAK, 5) for x in (-9, -4.5, 0, 4.5, 9)]; shed2(a, 13.5, 0, 6, 7, 4.4, 'wash', (.9, .95, .95), 'slate', WHITE, n=2); [a.cyl('brick', 13.5, 2, 6, .45, 4, (.7, .5, .42), 10)]; done(a)
a = Asset('pl_pub'); a.box('wash', 0, 0, -.5, 14, 8, 3.6, (.95, .93, .85)).box('plank', 0, 0, 3.1, 14.4, 8.5, 2.7, (.93, .9, .82))
for i in range(9):
    for y in (-4.27, 4.27): a.box('plank', -7 + i * 1.75, y, 3.1, .2, .1, 2.7, (.2, .16, .13)); 
[a.box('plank', 0, y, z, 14.4, .12, .2, (.2, .16, .13)) for y in (-4.28, 4.28) for z in (3.1, 5.6)]; gable(a, 'tile', -7.2, 7.2, -4.2, 4.2, 5.8, 3.4, WHITE, 'plank', (.93, .9, .82)); gable(a, 'tile', -4, -.2, -5, 0, 5.8, 2.6, WHITE, 'plank', (.93, .9, .82), 'y')
for x in (-5, -2, 2.2, 5): sash(a, x, -4.05, .8, 1.5, 1.5); sash(a, x, -4.3, 3.7, 1.3, 1.3); sash(a, x, 4.05, .8, 1.5, 1.5); sash(a, x, 4.3, 3.7, 1.3, 1.3)
a.box('paint', 0, -4.1, 0, 1.3, .2, 2.3, (.1, .3, .22)); [stackpot(a, x, 0, 8, 2.6, (.85, .58, .48), 3) for x in (-6, 6)]; a.rod('plank', (8.6, -5, 0), (8.6, -5, 4.6), .1, OAK).box('paint', 8.6, -5.6, 3.1, .12, 1.3, 1.2, (.1, .28, .4)).box('paint', 8.6, -5.6, 3.4, .16, .8, .4, (.9, .75, .35))
for x, y in ((-5, -7), (-1.5, -7.6), (3, -7)): a.box('plank', x, y, .72, 1.8, .9, .07, PINE).box('plank', x, y - .8, .42, 1.8, .3, .06, OAK).box('plank', x, y + .8, .42, 1.8, .3, .06, OAK).box('plank', x, y, 0, .12, 1.4, .72, OAK)
done(a)
a = Asset('pl_rope'); a.box('brick', 0, 0, -.4, 62, 5.4, 4, (.92, .72, .6)); gable(a, 'tile', -31, 31, -2.7, 2.7, 3.6, 2.1, (.92, .92, .92), 'brick', (.92, .72, .6)); [sash(a, -29 + i * 3.4, y, 1, 1.3, 1.6) for i in range(18) for y in (-2.7, 2.7)]; a.box('brick', -34, 0, -.4, 7, 8, 9, (.85, .64, .54)); hip(a, 'slate', -37.5, -30.5, -4, 4, 8.6, 2.2); [sash(a, -34 + x, -4, z, 1.2, 1.8) for x in (-2, 0, 2) for z in (1, 5)]
done(a, 3.4)
a = Asset('pl_steel')
for x, hh in ((-16, 21), (-6, 24)):
    a.cyl('steel', x, 4, 0, 3.6, hh * .55, (.42, .27, .22), 20, r2=2.8).cyl('steel', x, 4, hh * .55, 2.8, hh * .45, (.38, .26, .22), 20, r2=1.9).cyl('ember', x, 4, hh, 1.3, .5, WHITE, 14); [a.ring('steel', x, 4, z, 3.5 - z * .06, .12, IRON, 'Z', 18) for z in (5, 10, 15)]; [a.rod('steel', (x + 1 + o, 4, hh - .6), (x + 8 + o, -6.4, 1.6), .16, (.4, .3, .27), 6) for o in (-.55, .55)]; [a.box('steel', x + 1 + 7 * q, 4 - 10.4 * q, hh - .6 - (hh - 2.2) * q - .1, 1.5, .16, .16, IRON) for q in (.12, .24, .36, .48, .6, .72, .84)]
    a.box('steel', x + 1 + 7 * .52, 4 - 10.4 * .52, hh - .6 - (hh - 2.2) * .52 + .1, .95, 1.5, 1.1, (.5, .25, .16)).rod('steel', (x + 1 + 7 * .55, 4 - 10.4 * .55, 0), (x + 1 + 7 * .55, 4 - 10.4 * .55, hh - .8 - (hh - 2.2) * .55), .2, IRON, 6); a.box('brick', x + 8.2, -7, -.3, 3.4, 2.6, 1.9, (.7, .52, .45)).box('dark', x + 8.2, -7, 1.6, 2.8, 2, .06)
    a.box('steel', x, .2, 0, 2.6, 1.2, 2.6, (.26, .2, .19)).box('ember', x, -.42, .3, 1.2, .1, 1.3).box('brick', x, -2.2, 0, 1.1, 3.4, .35, (.5, .38, .33)).box('dark', x, -2.2, .35, .5, 3.4, .02)
[a.cyl('steel', 2 + i * 4, 5, 0, 1.6, 15, (.48, .32, .26), 18).ball('steel', 2 + i * 4, 5, 15, 1.6, (.48, .32, .26), (1, 1, .7)) for i in range(3)]; a.box('corr', 20, 0, -.3, 26, 16, 9, (.45, .36, .32)); sawtooth(a, 'corr', 7, 33, -8, 8, 8.7, 5, 2.4, (.42, .36, .34), 'corr', (.45, .36, .32)); hotdoor(a, 20, -8, 6.6, 3.8, (.6, .45, .4)); [sash(a, 9 + i * 3.7, y, 5.4, 2.2, 1.7) for i in range(7) for y in (-8, 8)]; [sash(a, 9 + i * 3.7, 8, 1.4, 2.2, 1.7) for i in range(7)]
for x in (30, 36): a.cyl('brick', x, 11, 0, 1.7, 32, (.75, .5, .42), 18, r2=1).cyl('brick', x, 11, 31, 1.3, 1, (.4, .34, .32), 18)
done(a, 3.6)
a = Asset('pl_forest'); shed2(a, 0, 0, 16, 8, 4, 'plank', (.6, .46, .32), 'corr', (.55, .4, .32), 2.4); a.cyl('steel', 4, -5.6, 1, 1.1, .08, (.8, .82, .84), 28, 'Y').box('plank', 4, -5.6, .6, 6, .5, .2, OAK)
[[a.cyl('plank', -12, 3 - j * .75 - i * .37, .36 + i * .62, .35, 8, (.55, .42, .3), 9, 'X') for j in range(6 - i)] for i in range(5)]; [(rn.uniform(-24, 24), rn.uniform(8, 20)) for i in range(24)]; done(a)
a = Asset('stump'); a.cyl('plank', 0, 0, -.4, .5, .78, (.34, .27, .2), 9, r2=.4).cyl('plank', 0, 0, .38, .37, .02, (.9, .74, .52), 9); done(a, 0, ao=False)
a = Asset('pl_mine'); [a.rod('steel', (x, y, 0), (x * .35, y * .5, 17), .3, (.5, .22, .16), 6) for x in (-4, 4) for y in (-3, 3)]; [a.ring('steel', x, 0, 17.6, 1.7, .12, IRON, 'Y', 20) for x in (-1.2, 1.2)]; a.rod('steel', (0, 0, 19), (18, 0, 5), .06, IRON, 4); [a.box('steel', 0, 0, z, 8 - z * .3, 6 - z * .2, .2, (.5, .22, .16)) for z in (5, 10, 15)]
shed2(a, 20, 0, 9, 7, 5, 'brick', (.85, .62, .52), 'slate', WHITE, n=3); a.box('corr', -14, 0, 5, 12, 5, 4.6, (.5, .36, .28)); gable(a, 'corr', -20, -8, -2.5, 2.5, 9.5, 1.9, (.42, .32, .27), 'corr', (.5, .36, .28)); [sash(a, -18 + i * 2.7, y, 7, 1.3, 1.3) for i in range(4) for y in (-2.5, 2.5)]; [a.box('steel', x, y, 0, .4, .4, 5, IRON) for x in (-19, -9) for y in (-2, 2)]; a.box('steel', -7, 0, 6, 12, 1.4, .3, IRON, tilt=('Y', -.25))
[a.rod('steel', (x, -2, .4), (-28 - x, -2, 4.8), .08, IRON, 5) for x in (-19, -9)]; a.box('steel', -14, -3.4, 2.7, 1.5, 3.4, .2, IRON, tilt=('X', .6)); [a.box('steel', -14 + s_ * .75, -3.4, 2.9, .08, 3.4, .5, IRON, tilt=('X', .6)) for s_ in (-1, 1)]
at_ = lambda x, y, z: (x * (1 - .65 * z / 17), y * (1 - .5 * z / 17), z)
for z0, z1 in ((.3, 5), (5, 10), (10, 15)): [a.rod('steel', at_(p[0], p[1], z0), at_(q[0], q[1], z1), .1, (.5, .22, .16), 5) for p, q in (((-4, -3), (4, -3)), ((4, -3), (-4, -3)), ((-4, 3), (4, 3)), ((4, 3), (-4, 3)))]
a.cyl('coal', -26, 4, -.5, 10, 7.5, (.95, .6, .45), 14, r2=.6).cyl('coal', -34, -7, -.5, 7, 5, (.95, .55, .4), 12, r2=.4); done(a, 3)
a = Asset('pl_foundry'); shed2(a, 0, 0, 24, 13, 7, 'brick', (.78, .55, .47), 'slate', (.75, .75, .78), 3.6, 'x', 7); shed2(a, -6, 11, 10, 9, 5, 'brick', (.82, .6, .5), 'corr', (.5, .4, .36), 2.4, 'y', 3); [a.cyl('brick', x, 3, 5, 1.2, 15, (.74, .5, .42), 16, r2=.85) for x in (7, 10.4)]; hotdoor(a, 0, -6.5, 4.4, 3.6, (.78, .55, .47))
done(a)
HK = Asset('hulk'); a = Asset('pl_breaker'); a.box('steel', 0, 0, .1, .1, .1, .1, IRON)
for i in range(9): x = -14 + i * 3.4; hh = 6.4 - abs(i - 6) * .5; [HK.rod('steel', (x, s * 4.6, 5.8 if i < 7 else 4), (x, s * 2, .4), .16, (.5, .27, .17), 5) for s in (-1, 1)]
for s in (-1, 1): HK.poly('steel', [(4, s * 4.7, 0), (17, s * 1.4, .4), (18, s * 1.6, 7.4), (4, s * 5, 6.4)], [(0, 1, 2, 3)], (.52, .28, .18)).poly('steel', [(-14, s * 3, 0), (4, s * 4.4, 0), (4, s * 4.8, 2.6), (-14, s * 4, 2.2)], [(0, 1, 2, 3)], (.45, .3, .24))
done(HK, 2)
[a.box('steel', rn.uniform(-20, 20), rn.uniform(7, 14), 0, rn.uniform(1, 3.4), rn.uniform(1, 2.4), rn.uniform(.2, 1.4), rn.choice([(.5, .28, .18), (.42, .3, .25), (.3, .36, .4), (.6, .55, .5)]), rot=rn.random() * 3) for i in range(30)]; lattice(a, (-10, 11, 0), (-10, 11, 12), 1.2, (.85, .6, .15), 7); a.rod('steel', (-10, 11, 12), (2, 4, 17), .25, (.85, .6, .15), 6).rod('steel', (2, 4, 17), (2, 4, 8), .05, IRON, 4); done(a, 3)
a = Asset('pl_museum'); a.box('plank', 0, 0, -.2, 5, 16, .3, OAK); [a.cyl('sail', x, 3.2 + y, 2, 1.2, .5, c, 8, r2=.05).rod('paint', (x, 3.2 + y, .1), (x, 3.2 + y, 2.5), .04, CREAM).cyl('plank', x, 3.2 + y, .78, .52, .06, PINE, 14) for x, y, c in ((-1.25, 0, (.75, .16, .09)), (1.25, 1.5, CREAM), (-1.25, 3, CREAM), (1.25, 4.3, (.75, .16, .09)))]; [a.cyl('plank', x + math.cos(t) * .85, 3.2 + y + math.sin(t) * .85, .1, .2, .42, OAK, 10) for x, y in ((-1.25, 0), (1.25, 1.5), (-1.25, 3), (1.25, 4.3)) for t in (.4, 2.5, 4.6)]
a.box('plank', 0, -5, .1, 4, 4, 2.9, (.12, .3, .36)); [a.box('glass', 0, -5 + s_ * 2.02, 1.2, 3, .06, 1.4) for s_ in (-1, 1)]; a.box('glass', -2.02, -5, 1.2, .06, 2.8, 1.4).box('plank', 0, -2.75, 1.08, 3.3, .6, .08, PINE).box('paint', 2.03, -5, .1, .06, 1, 2.2, CREAM); a.box('paint', 0, -5, 3, 4.6, 4.6, .25, CREAM).box('paint', 0, -7.2, 3.3, 4, .1, 1, (.1, .3, .45)); done(a)
a = Asset('pl_kelp')
for i in range(6):
    y = -20 + i * 8; a.rod('plank', (-34, y, .1), (34, y, .1), .09, (.7, .65, .4), 5); [a.ball('paint', -34 + j * 4.5, y, .15, .5, (.95, .55, .12) if (i + j) % 3 else (.95, .95, .9), n=1) for j in range(16)]
a.box('plank', 40, 0, .3, 8, 10, .4, OAK).box('wash', 41, 1, .7, 4, 5, 3, (.8, .92, .9)); gable(a, 'copper', 39, 43, -1.5, 3.5, 3.7, 1.2); export(a, ao=False)
# ---- the container age
a = Asset('sts'); BL = (.12, .3, .52)
for y in (-9, 9):
    for x in (-8, 8): a.box('steel', x, y, 0, 1.3, 1.3, 34, BL).box('steel', x, y, 0, 3, 1.6, 1.2, IRON)
    a.box('steel', 0, y, 12, 16, 1.2, 1.4, BL).box('steel', 0, y, 32, 16, 1.2, 1.4, BL)
for x in (-3, 3): a.box('steel', x, 8, 33.4, 1, 84, 1.5, BL); 
[a.box('steel', 0, -30 + i * 8, 34, 6, .5, .5, BL) for i in range(11)]; [a.rod('steel', (x, 9, 34), (0, 9, 48), .4, BL, 6) for x in (-6, 6)]; [a.rod('steel', (0, 9, 48), (x, y, 35), .12, BL, 5) for x in (-3, 3) for y in (46, 28, -28)]; a.rod('steel', (0, -9, 34), (0, 9, 48), .35, BL, 6).box('paint', 3.4, -4, 29, 2.6, 3.6, 3, CREAM).box('glass', 3.4, -2.4, 29.8, 2.7, 1, 1.4).box('paint', 0, -20, 35, 6, 9, 4, CREAM); done(a, 0, ao=False)
CC = [(.68, .16, .1), (.12, .36, .46), (.8, .5, .14), (.32, .42, .38), (.72, .72, .68), (.2, .28, .5), (.5, .22, .14)]
a = Asset('boxes')
for bx in range(3):
    for by in range(6):
        for z in range(rn.choice([1, 2, 3, 4, 4])): c = rn.choice(CC); a.box('corr', (bx - 1) * 12.8, (by - 2.5) * 2.56, z * 2.6, 12.2, 2.44, 2.55, c).box('steel', (bx - 1) * 12.8 + 6.12, (by - 2.5) * 2.56, z * 2.6 + .1, .06, .06, 2.3, IRON)
done(a, 0, ao=False)
a = Asset('p_box'); a.box('corr', 0, 0, 0, 12.2, 2.44, 2.55, (.95, .95, .95)); [a.box('steel', x, y, 0, .16, .16, 2.58, (.6, .6, .6)) for x in (-6.05, 6.05) for y in (-1.18, 1.18)]; export(a, ao=False)
a = Asset('pl_boxes'); a.box('concrete', 26, 26, 0, 14, 9, 7, (.9, .92, .92)).box('glass', 26, 26, 4, 14.1, 9.1, 1.6).box('glass', 26, 26, 1.2, 14.1, 9.1, 1.4); [a.cyl('steel', x, 30, 0, .4, 30, (.75, .77, .78), 10, r2=.2).box('lamp', x, 30, 29.4, 4, 1, .5) for x in (-48, 0, 50)]; done(a, 4)
a = Asset('pl_radar'); a.cyl('wash', 0, 0, 0, 2.4, 24, WHITE, 20, r2=1.7).cyl('glass', 0, 0, 24, 4, 2.6, WHITE, 20, r2=4.6).cyl('wash', 0, 0, 26.6, 4.8, .5, WHITE, 20).cyl('wash', 0, 0, 23.6, 4, .4, WHITE, 20).cyl('steel', 0, 0, 27, .3, 2.4, IRON, 10); a.box('wash', -5, 1, 0, 8, 6, 3.6, (.9, .92, .92)).box('glass', -5, -2.05, 1.2, 7, .1, 1.4); done(a)
a = Asset('dish'); a.box('paint', 0, 0, 0, 7, .5, 1.1, (.9, .35, .15)).box('steel', 0, .4, .2, 6, .3, .6, IRON); export(a, ao=False)
# ---- clean and connected
a = Asset('pl_wind'); a.cyl('steel', 0, 0, -10, 2.2, 14, (.95, .75, .1), 18).cyl('wash', 0, 0, 4, 1.8, 52, WHITE, 18, r2=1.1).box('wash', 0, 1, 55, 2.6, 7, 2.8, WHITE, bev=.4); [a.ring('steel', 0, 0, z, 2.6, .08, (.95, .75, .1), 'Z', 16) for z in (4.2, 5.2)]; done(a, 6, ground=False)
a = Asset('blades'); a.ball('wash', 0, 0, 0, 1.5, WHITE, (1, 1.2, 1))
for i in range(3):
    t = i * 2.0944; M = Matrix.Rotation(t, 4, 'Y'); b = a.get('wash'); q = [b.verts.new(M @ Vector(p)) for p in ((-.7, -.25, .8), (.9, .25, .8), (1.5, .2, 6), (-.5, -.15, 6), (.35, .05, 27), (-.1, -.05, 27))]; [b.faces.new([q[k] for k in f]) for f in ((0, 1, 2, 3), (3, 2, 4, 5), (3, 2, 1, 0), (5, 4, 2, 3))] if 0 else [b.faces.new([q[k] for k in f]) for f in ((0, 1, 2, 3), (3, 2, 4, 5))]
export(a, ao=False)
a = Asset('pl_drones'); a.cyl('concrete', 0, 0, 0, 7, .5, (.9, .92, .94), 28).ring('glow', 0, 0, .55, 6, .12, GLOW, 'Z', 32).ring('glow', 0, 0, .55, 3, .08, GLOW, 'Z', 24); [a.cyl('concrete', math.cos(t) * 4.4, math.sin(t) * 4.4, .5, 1.1, .2, (.25, .3, .33), 18) for t in (0, 1.57, 3.14, 4.71)]; a.box('wash', 0, 0, .5, 2.5, 2.5, 1, (.86, .9, .92)).box('glass', 0, 0, 1.5, 2.4, 2.4, 2.4).box('wash', 0, 0, 3.9, 3, 3, .3); [a.box('wash', x * 1.2, y * 1.2, 1.5, .14, .14, 2.4, (.86, .9, .92)) for x in (-1, 0, 1) for y in (-1, 0, 1) if x or y]; [a.box('wash', 0, y * 1.21, 2.9, 2.5, .08, .1, (.86, .9, .92)).box('wash', y * 1.21, 0, 2.9, .08, 2.5, .1, (.86, .9, .92)) for y in (-1, 1)]; a.box('paint', 0, -1.27, .5, .9, .08, 2.1, (.1, .34, .38)); done(a, 0)
a = Asset('drone'); a.box('paint', 0, 0, 0, .8, .8, .3, (.95, .96, .97), bev=.1); [(a.rod('steel', (0, 0, .15), (x * .9, y * .9, .2), .05, IRON), a.ring('steel', x * .9, y * .9, .25, .5, .04, IRON, 'Z', 12)) for x in (-1, 1) for y in (-1, 1)]; a.box('plank', 0, 0, -.9, .8, .8, .6, PINE).box('glow', 0, 0, .3, .3, .3, .05, GLOW); export(a, ao=False)
a = Asset('pl_twin'); a.cyl('wash', 0, 0, 0, 10, 1, WHITE, 32).ball('clear', 0, 0, 1, 9.4, WHITE, (1, 1, .72), 3); [a.ring('wash', 0, 0, 1 + 6.6 * math.sin(t), 9.5 * math.cos(t), .12, WHITE, 'Z', 28) for t in (.02, .4, .8, 1.2)]
for i in range(8):
    t = i * math.pi / 8; P = [(9.5 * math.cos(u) * math.cos(t), 9.5 * math.cos(u) * math.sin(t), 1 + 6.8 * math.sin(u)) for u in [k * math.pi / 12 for k in range(13)]]; [a.rod('wash', p, q, .1, WHITE, 5) for p, q in zip(P, P[1:])]
a.box('wash', 0, -10.5, 0, 5, 4, 3.4, WHITE).box('glow', 0, -12.55, 2.6, 4, .1, .2, GLOW); a.cyl('steel', 0, 0, 1, 4.4, .5, (.2, .26, .3), 28).ring('glow', 0, 0, 1.52, 4.2, .07, GLOW, 'Z', 36)
rb = lambda t: 1.35 * max(.04, 1 - abs(t) ** 3.2) ** .6      # the ship you're building, made of light, with desks round her
for i in range(13):
    t = -1 + i / 6; w = rb(t); P = [(t * 3.7, w * math.sin(q), 3.7 - 1.15 * math.cos(q) ** .7 if math.cos(q) > 0 else 3.7) for q in [k * math.pi / 8 - math.pi / 2 for k in range(9)]]
    [a.rod('glow', p, q, .028, GLOW, 4) for p, q in zip(P, P[1:])]
[a.rod('glow', (-3.7 + 7.4 * i / 12, s_ * rb(-1 + i / 6), 3.7), (-3.7 + 7.4 * (i + 1) / 12, s_ * rb(-1 + (i + 1) / 6), 3.7), .04, GLOW, 4) for i in range(12) for s_ in (-1, 1)]; a.box('glow', -1.7, 0, 3.72, 1.2, 1.3, .8, GLOW)
for i in range(7): t = i * .9; a.box('steel', math.cos(t) * 6.5, math.sin(t) * 6.5, 1, 1, 1.8, .95, (.3, .36, .4), rot=t).box('screen', math.cos(t) * 6.7, math.sin(t) * 6.7, 1.95, .08, 1.5, .8, WHITE, rot=t)
done(a, 0, ground=True)
a = Asset('pl_chips'); [a.box('steel', x, -11.06, 0, 4, .16, 4.2, (.62, .68, .72)).box('steel', x, -11.16, 1.3, 4, .06, .1, IRON) for x in (-13, -7.5, -2)]; a.box('paint', -7.5, -12, 4.9, 16.6, 2.2, .18, (.8, .84, .86)).box('glass', 11, -11.5, 0, 6, 1.2, 3.4).box('paint', 11, -12, 3.4, 7, 2.6, .18, (.1, .34, .38)).box('concrete', 11, -13.4, -.2, 7, 3.6, .3, STONE); a.box('wash', 0, 0, -.3, 40, 22, 9, (.93, .95, .97), bev=.3).box('glass', 0, 0, 3, 40.1, 22.1, 1.6).box('glow', 0, 0, 7.4, 40.12, 22.12, .18, (.6, 1, .75)); [a.box('steel', -14 + i * 7, 4, 8.7, 4, 8, 1.6, (.8, .82, .84)) for i in range(5)]; [a.cyl('steel', 24, -6 + i * 5, 0, 1.6, 9, (.88, .9, .92), 18) for i in range(3)]; done(a, 5)
a = Asset('solar'); [(a.box('panel', 0, y, 1.2, 9, 2.4, .1, WHITE, tilt=('X', .4)), a.box('steel', -3, y, -1, .15, .15, 2.3, IRON), a.box('steel', 3, y, -1, .15, .15, 2.3, IRON)) for y in (-3.4, 0, 3.4)]; export(a, ao=False)
# ---- the far shore
a = Asset('pl_bots'); a.box('wash', 0, 0, -.2, 22, 12, 6, (.95, .97, 1), bev=1.2).box('glow', 0, -6.03, 4.4, 19.4, .1, .2, GLOW).box('glow', 0, 6.03, 4.4, 19.4, .1, .2, GLOW).box('glow', -11.03, 0, 4.4, .1, 9.4, .2, GLOW).box('glow', 11.03, 0, 4.4, .1, 9.4, .2, GLOW); [a.box('dark', -7.5 + i * 5, -6.02, .2, 3.4, .2, 3.6).box('glow', -7.5 + i * 5, -6.14, 3.9, 3.4, .06, .12, GLOW) for i in range(4)]; done(a, 0)
a = Asset('pl_fusion'); a.cyl('wash', 0, 0, 0, 16, 3, (.93, .95, .98), 40)
for i in range(16):
    t = i * math.pi / 8; a.ring('steel', math.cos(t) * 10, math.sin(t) * 10, 6, 3.4, .5, (.75, .8, .86), 'X' if abs(math.sin(t)) > .7 else 'Y', 14)
a.ring('glow', 0, 0, 6, 10, 1.5, (.75, .7, 1), 'Z', 40); a.cyl('steel', 0, 0, 3, 2.6, 11, (.8, .84, .9), 24, r2=1.6).ball('glow', 0, 0, 15, 2.4, (.8, .75, 1), n=3); done(a, 0, ao=False)
a = Asset('pl_space'); a.cyl('concrete', 0, 0, 0, 20, 1.6, (.85, .87, .9), 36).ring('glow', 0, 0, 1.7, 17, .2, GLOW, 'Z', 40).box('steel', 0, 0, 1.6, 8, 8, 1, IRON); lattice(a, (-9, 0, 1), (-9, 0, 46), 3.4, (.85, .87, .9), 14); [a.rod('steel', (-8, 0, z), (-2.4, 0, z), .3, (.85, .87, .9), 6) for z in (14, 28, 40)]; done(a, 0, ao=False)
a = Asset('rocket'); a.cyl('wash', 0, 0, 0, 2.1, 30, WHITE, 24).cyl('wash', 0, 0, 30, 2.1, 6, WHITE, 24, r2=.3).cyl('dark', 0, 0, 14, 2.14, 1, WHITE, 24).cyl('steel', 0, 0, -1.4, 1.2, 1.4, IRON, 18, r2=.7); [a.box('paint', x * 2.6, y * 2.6, 0, 1.8 if x else .2, 1.8 if y else .2, 4, (.95, .45, .15)) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]; a.box('glass', 0, -2.05, 26, 1, .2, 1); export(a, ao=False)
# extra fittings a workshop picks up as the ages pass
a = Asset('kit1'); a.box('steel', 0, 0, 0, 2.6, 1.8, 1.8, (.78, .8, .8), bev=.05).cyl('dark', -.6, -.92, 1, .55, .1, WHITE, 16, 'Y').cyl('dark', .7, -.92, 1, .55, .1, WHITE, 16, 'Y').cyl('steel', 1.9, 0, 0, .08, 9, IRON, 6); [a.box('steel', 1.9, 0, 6.6 + i * .5, 1.6 - i * .2, .05, .05, IRON) for i in range(5)]; a.cyl('steel', -2.6, 0, 0, .6, 3.4, (.6, .64, .66), 14); done(a, 0)
a = Asset('kit2'); [(a.box('panel', 0, y, 2.9, 7, 2.2, .1, WHITE, tilt=('X', .3))) for y in (-1.2, 1.2)]; [a.box('wash', x, 0, 0, .25, .25, 3, WHITE) for x in (-3, 3)]; [a.box('wash', x, 0, 0, .7, .5, 1.7, WHITE, bev=.1).box('glow', x, -.27, 1.1, .4, .04, .3, (.5, 1, .7)) for x in (-1.2, 1.2)]; export(a, ao=False)
a = Asset('kit3'); a.cyl('wash', 0, 0, 0, 1.8, .4, WHITE, 24).ball('wash', 0, 0, 2.4, 1.9, WHITE, (1, 1, 1.05), 3).ring('glow', 0, 0, 2.4, 1.96, .1, GLOW, 'Z', 28).ring('glow', 0, 0, 5.4, 1.2, .09, GLOW, 'Z', 24).cyl('steel', 0, 0, 4.2, .1, 2.6, IRON, 8); export(a, ao=False)
a = Asset('city3a'); a.cyl('wash', 0, 0, 0, 20, 230, (.92, .95, 1), 18, r2=2); [a.ring('glow', 0, 0, 20 + i * 22, 19.6 - (20 + i * 22) * .078, .8, GLOW, 'Z', 28) for i in range(10)]; [a.ball('wash', math.cos(i * 1.3) * (17 - i), math.sin(i * 1.3) * (17 - i), 40 + i * 22, 9 - i * .5, WHITE, (1, 1, .4)) for i in range(7)]; export(a, ao=False)
# ---- the big ships
HW, HR = (.86, .87, .84), (.36, .47, .5)                                  # hall walls and roof
def bay(a, x, w=30, d=24, h=11, col=HR):
    x0, x1 = x - w / 2, x + w / 2; vault(a, 'corr', x0, x1, -d / 2, d / 2, h, 5.2, col, 14, .5)
    a.box('corr', x, -d / 2, -.4, w, .4, h + .4, HW); [a.box('steel', xx, y, -.3, .7, .7, h + .3, (.72, .22, .13)) for xx in (x0, x - w / 6, x + w / 6, x1) for y in (d / 2, 0, -d / 2 + .6)]
    # the wall you see from the lane: brick to the height of a lorry, a long band of glass, a stripe in the yard's red, doors and drainpipes
    B_ = -d / 2 - .2; a.box('brick', x, B_ - .08, -.4, w, .16, 1.9, (.72, .52, .45)).box('steel', x, B_ - .05, 5.5, w, .1, .55, (.66, .2, .13)); n_ = int(w // 3)
    [a.box('glass', x0 + (i + .5) * w / n_, B_ - .04, 6.7, w / n_ - .28, .12, 2.5) for i in range(n_)]; a.box('steel', x, B_ - .1, 6.5, w, .2, .16, (.86, .87, .85)).box('steel', x, B_ - .1, 9.25, w, .2, .14, (.86, .87, .85)); [a.cyl('steel', xx, B_ - .3, 0, .13, h - .2, (.8, .82, .8), 7) for xx in (x0 + 5, x1 - 5)]
    a.box('steel', x + w * .18, B_ - .12, 0, 3.4, .14, 4, (.1, .3, .4)).box('steel', x + w * .18, B_ - .22, 4, 3.8, .5, .14, IRON); [a.box('steel', x + w * .18, B_ - .2, .6 + i * .8, 3.3, .05, .07, (.07, .23, .31)) for i in range(4)]
    for e_, xx in ((-1, x0), (1, x1)): a.box('corr', xx, -d / 2 + 2, -.4, .3, 4, h + .4, HW).box('brick', xx + e_ * .1, -d / 2 + 2, -.4, .3, 4, 1.9, (.72, .52, .45))
    a.box('corr', x, d / 2, h - 2.4, w, .5, 2.4, HW).box('concrete', x, 0, -.1, w, d + 7, .2, (.84, .82, .76)); [a.box('lamp', x + o, y, h - .5, 3, .5, .25, WHITE) for o in (-9, 0, 9) for y in (-5, 4)]; [a.box('steel', x + o, 0, h - .2, .3, d, .5, (.6, .62, .62)) for o in (-10, 0, 10)]
def lane(a, x, w=26): a.box('steel', x, -1, .1, w, 5.4, .75, (.34, .42, .45)); [a.cyl('steel', x - w / 2 + 1 + i * 1.6, -1, .92, .14, 5.2, (.7, .72, .72), 8, 'Y') for i in range(int((w - 1) / 1.6))]
def panel(a, x, y, z, c=(.62, .38, .3)): a.box('steel', x, y, z, 2.9, 2.4, .08, c); [a.box('steel', x - 1.1 + i * .55, y, z + .08, .07, 2.3, .2, c) for i in range(5)]; a.box('steel', x, y, z + .08, 2.8, .07, .2, c)
a = Asset('pl_hall'); bay(a, 0); lane(a, 0); panel(a, -4, -1, 1.1); panel(a, 3, -1, 1.1); a.box('wash', -18.5, -2, -.3, 6, 11, 5, HW).box('glass', -18.5, 3.55, 1.2, 5, .1, 1.6).box('glass', -21.55, -2, 1.2, .1, 9, 1.6).box('wash', -18.5, -2, 4.7, 6.8, 11.8, .3, WHITE); a.box('paint', 0, 12.35, 9.1, 11, .12, 1.4, (.1, .3, .4)); done(a, 4)
a = Asset('ex_hall'); bay(a, 32); lane(a, 32); panel(a, 28, -1, 1.1); panel(a, 36, -1, 1.1); done(a, 4)
a = Asset('arm'); a.cyl('steel', 0, 0, 0, .7, .5, IRON, 14).cyl('paint', 0, 0, .5, .5, .9, (.95, .5, .12), 12).rod('paint', (0, 0, 1.3), (0, -.7, 3.1), .24, (.95, .5, .12), 8).ball('steel', 0, -.7, 3.1, .34, IRON, n=1).rod('paint', (0, -.7, 3.1), (0, 1.5, 2.9), .18, (.95, .5, .12), 8).rod('steel', (0, 1.5, 2.9), (0, 1.7, 1.5), .08, IRON, 6); export(a, ao=False)
a = Asset('u_panel'); panel(a, 0, 0, 0); done(a, 0)
a = Asset('pl_landing'); ST = [(.88, .25, .14), (.96, .94, .86)]                # an awning on the quay, with flags
[a.box('paint', x, y, 0, .18, .18, 3.2, CREAM) for x in (-5, 0, 5) for y in (-2, 2)]; [a.poly('sail', [(-5.4 + i * 1.08, -2.6, 3), (-4.32 + i * 1.08, -2.6, 3), (-4.32 + i * 1.08, 0, 4.1), (-5.4 + i * 1.08, 0, 4.1), (-4.32 + i * 1.08, 2.6, 3), (-5.4 + i * 1.08, 2.6, 3)], [(0, 1, 2, 3), (3, 2, 4, 5)], ST[i % 2]) for i in range(10)]
a.box('wash', 3.4, 0, 0, 2.6, 3, 2.7, (.96, .94, .86)).box('glass', 2.05, 0, 1, .1, 2, 1.1).box('paint', 0, 2.7, 3.1, 7, .1, .8, (.1, .3, .4)); [a.box('plank', x, -1.4, .45, 2.2, .5, .08, OAK).box('plank', x, -1.4, 0, .1, .4, .45, OAK) for x in (-3.4, -.8)]
for i in range(5): x = -9 + i * 4.5; a.cyl('paint', x, 5, 0, .07, 6.4, CREAM, 6).poly('sail', [(x, 5, 6.3), (x + 1.7, 5.1, 6), (x, 5, 5.3)], [(0, 1, 2)], [(.88, .25, .14), (.95, .7, .2), (.14, .4, .5)][i % 3])
done(a, 0)
a = Asset('pier'); a.box('plank', 0, 0, .55, 15, 5, .3, PINE); [a.cyl('steel', -5.6 + i * 3.7, 0, .1, .55, 4.8, (.3, .36, .4), 12, 'Y') for i in range(4)]; [a.box('paint', x, -2.3, .85, .1, .1, 1.1, CREAM) for x in (-7, -3.4, 1.6, 4.3, 7)]; [a.rod('paint', (x, -2.3, 1.9), (q, -2.3, 1.9), .05, CREAM, 5) for x, q in ((-7, -3.4), (1.6, 7))]; [a.cyl('steel', x, 2.8, -6, .28, 11, (.4, .34, .28), 10).cyl('paint', x, 2.8, 5, .32, .4, CREAM, 10) for x in (-6.4, 6.4)]; done(a, 0, ground=False)
a = Asset('gangway'); a.box('plank', 5, 0, -.1, 10, 1.7, .16, OAK); [a.rod('paint', (0, y, 1), (10, y, 1), .05, CREAM, 5) for y in (-.8, .8)]; [a.rod('paint', (x, y, 0), (x, y, 1), .04, CREAM, 4) for x in range(0, 11, 2) for y in (-.8, .8)]; export(a, ao=False)
a = Asset('launch'); a.ball('paint', 0, 0, .55, 1, (.96, .95, .9), (5, 1.6, .9), 3).box('paint', -.3, 0, .55, 7, 2.6, .5, (.88, .38, .12), bev=.1); [a.box('paint', x, y, 1, .1, .1, 1.5, CREAM) for x in (-3, 0, 2.6) for y in (-1.1, 1.1)]; a.box('sail', -.2, 0, 2.5, 6.6, 2.7, .12, (.96, .94, .86)); driver(a, 2.2, .8, (.15, .3, .45)); [driver(a, x, .5, c) for x, c in ((-2.4, (.75, .3, .2)), (-1.2, (.3, .5, .45)), (0, (.85, .7, .4)))]; done(a, 0, ground=False)
# ---- works that have been extended: more of the same beside what was there
a = Asset('ex_forest'); shed2(a, -3, 13, 18, 8, 4.4, 'plank', (.66, .5, .34), 'corr', (.42, .5, .48), 2.4); a.cyl('steel', -9, 15, 4, .45, 9, IRON, 12).cyl('steel', 3, 7.6, 1, 1.2, .08, (.8, .82, .84), 28, 'Y').box('plank', 3, 7.6, .6, 6, .5, .2, OAK); [[a.cyl('plank', -16, 14 - j * .75 - i * .37, .36 + i * .62, .35, 7, (.6, .45, .32), 9, 'X') for j in range(5 - i)] for i in range(4)]; done(a)
a = Asset('ex_mine'); X, Y = -8, 19
[a.rod('steel', (X + x, Y + y, -1.5), (X + x * .35, Y + y * .5, 21), .32, (.32, .4, .42), 6) for x in (-4.6, 4.6) for y in (-3.4, 3.4)]; [a.ring('steel', X + x, Y, 21.7, 2, .13, IRON, 'Y', 20) for x in (-1.2, 1.2)]; a.rod('steel', (X, Y, 23.4), (X + 17, Y, 6), .07, IRON, 4); [a.box('steel', X, Y, z, 9 - z * .28, 6.6 - z * .19, .22, (.32, .4, .42)) for z in (5, 10, 15, 19)]; shed2(a, X + 19, Y, 9, 7, 5.4, 'brick', (.8, .56, .46), 'slate', WHITE, n=3); done(a, 3)
a = Asset('ex_foundry'); shed2(a, 7, 13, 15, 12, 8.4, 'brick', (.72, .48, .4), 'slate', (.75, .75, .78), 3.2, 'x', 5); a.cyl('brick', 12.4, 9, 5, 1.5, 20, (.7, .45, .38), 16, r2=1); hotdoor(a, 14.5, 13, 4.2, 3.6, (.72, .48, .4), 1, 'y'); done(a)
a = Asset('ex_rope'); a.box('brick', 1, 7.2, -.4, 60, 5.2, 3.8, (.86, .66, .54)); gable(a, 'slate', -29, 31, 4.6, 9.8, 3.4, 2, WHITE, 'brick', (.86, .66, .54)); [sash(a, -27 + i * 3.4, 9.8, 1, 1.2, 1.5) for i in range(17)]; done(a, 3.4)
a = Asset('ex_steel'); a.cyl('steel', -26, 4, 0, 3.9, 15, (.4, .26, .22), 20, r2=3).cyl('steel', -26, 4, 15, 3, 12, (.36, .25, .22), 20, r2=2).cyl('ember', -26, 4, 27, 1.4, .5, WHITE, 14); [a.ring('steel', -26, 4, z, 3.8 - z * .06, .12, IRON, 'Z', 18) for z in (5, 10, 15, 20)]; a.box('ember', -26, .3, .6, 1.5, .3, 1.3).rod('steel', (-25, 4, 26), (-20, -3, 9), .5, (.4, .3, .27), 10); a.cyl('brick', 24, 11, 0, 1.8, 36, (.72, .47, .4), 18, r2=1.05).cyl('brick', 24, 11, 35, 1.35, 1, (.4, .34, .32), 18); done(a, 3.6)
a = Asset('ex_breaker'); YC = (.88, .56, .12); [lattice(a, (13 + x, 12, 0), (13, 10, 25), 1.4, YC, 9) for x in (-4, 4)]; a.rod('steel', (13, 10, 25), (13, 19, 1), .16, IRON, 5).rod('steel', (13, 10, 25), (6, 1, 27), .3, YC, 6).rod('steel', (6, 1, 27), (6, 1, 9), .06, IRON, 4).box('steel', 6, 1, 8, 1.6, 1.2, 1, IRON).box('corr', 20, 13, 0, 7, 5, 4, (.4, .5, .5)); done(a, 3)
a = Asset('ex_chips'); a.box('wash', -3, 18, -.4, 30, 12, 7, (.93, .95, .97), bev=.3).box('glass', -3, 18, 2.6, 30.1, 12.1, 1.5).box('glow', -3, 18, 5.6, 30.12, 12.12, .18, (.6, 1, .75)); [a.box('steel', -13 + i * 6.6, 18, 6.5, 3.6, 6, 1.4, (.8, .82, .84)) for i in range(4)]; done(a, 5)
a = Asset('ex_pub'); a.box('concrete', 14.5, -2, -.3, 11, 13, .4, (.86, .8, .68))
for x, y, c in ((11.6, -5.6, RED), (17, -5, TEAL), (12, -.4, TEAL), (17.2, .4, (.9, .7, .2)), (14.4, 3, RED)): a.cyl('plank', x, y, .85, .85, .07, PINE, 12).cyl('steel', x, y, .1, .06, 2.8, IRON, 6).cyl('sail', x, y, 2.5, 1.7, .7, c, 10, r2=.1); [a.cyl('plank', x + math.cos(t) * 1.25, y + math.sin(t) * 1.25, .1, .24, .5, OAK, 8) for t in (.5, 2.1, 3.6, 5.2)]
for x in (9.6, 19.6): [a.cyl('plank', x, y, 0, .07, 3.8, OAK, 6) for y in (-7.8, 4)]
for y in (-7.8, 4): [a.ball('lamp', 9.6 + i * 1.25, y, 3.7 - .5 * math.sin(math.pi * i / 8), .13, WHITE, n=1) for i in range(9)]
[a.box('leaf', 20.2, -7 + i * 1.9, 0, .8, 1.8, 1.1, WHITE, bev=.15) for i in range(6)]; done(a, 0)
a = Asset('ex_kelp')
for i in range(6): y = -20 + i * 8; a.rod('plank', (-106, y, .1), (-44, y, .1), .09, (.7, .65, .4), 5); [a.ball('paint', -106 + j * 4.4, y, .15, .5, (.95, .55, .12) if (i + j) % 3 else (.95, .95, .9), n=1) for j in range(15)]
export(a, ao=False)
# ---- a deeper yard: things that help one step of building a ship
a = Asset('pl_board'); [a.cyl('plank', x, 0, 0, .13, 3.9, OAK, 8) for x in (-2.7, 2.7)]; a.box('paint', 0, .06, 1.05, 5.3, .12, 2.75, (.1, .26, .3)).box('plank', 0, -.02, .95, 5.5, .22, .14, OAK).box('plank', 0, -.02, 3.75, 5.5, .22, .14, OAK); a.poly('slate', [(-3.1, -.7, 3.85), (3.1, -.7, 3.85), (3.1, 0, 4.4), (-3.1, 0, 4.4), (3.1, .7, 3.85), (-3.1, .7, 3.85)], [(0, 1, 2, 3), (3, 2, 4, 5), (0, 3, 5), (1, 4, 2)], WHITE); a.box('plank', 0, -.3, .82, 4.6, .35, .06, OAK); done(a, 0)
# engine test bed: an engine bolted to a block under an open roof, with a brake wheel to work against and a pipe for the smoke
a = Asset('pl_bed'); a.box('concrete', 0, 0, -.3, 10.5, 6.6, .6, (.84, .8, .72)).box('concrete', -.6, 0, .3, 5.4, 2.4, .6, (.72, .68, .6)); BG = (.18, .4, .38)
[a.box('steel', x, y, .3, .24, .24, 4.6, (.72, .22, .13)) for x in (-4.8, 4.8) for y in (-2.9, 2.9)]; gable(a, 'corr', -5.3, 5.3, -3.3, 3.3, 4.9, 1.5, (.82, .84, .82)); [a.box('steel', 0, y, 4.75, 10, .2, .3, (.72, .22, .13)) for y in (-2.9, 2.9)]
a.box('steel', -.6, 0, .9, 4.6, 1.3, 1, BG, bev=.1); [a.cyl('steel', -2.1 + i, 0, 1.9, .4, 1.05, BG, 14).cyl('steel', -2.1 + i, 0, 2.95, .46, .16, (.75, .62, .3), 14) for i in range(4)]; a.rod('steel', (-2.3, .62, 2.5), (1.3, .62, 2.5), .14, (.72, .45, .25), 8).rod('steel', (-2.3, .62, 2.5), (-4.1, .62, 2.9), .16, IRON, 8).cyl('steel', -4.1, .62, 2.8, .2, 4.6, IRON, 10)
a.rod('steel', (1.6, 0, 1.5), (3.4, 0, 1.5), .13, (.7, .72, .72), 8); [a.box('steel', 2.7, y, .3, .5, .22, 1.3, IRON) for y in (-.72, .72)]; a.box('wash', 4, -2, .3, .9, .6, 1.5, CREAM).cyl('glass', 4, -2.31, 1.35, .24, .05, WHITE, 14, 'Y'); a.box('plank', -3.9, -2.2, .3, 1.5, .8, .8, OAK); [a.cyl('steel', -4.3 + i * .4, -2.2, 1.1, .1, .35, [(.8, .3, .2), (.85, .7, .3), (.3, .5, .5)][i], 8) for i in range(3)]; done(a, 0)
a = Asset('wheel'); a.cyl('steel', 0, 0, 0, 1.05, .34, (.72, .22, .13), 26, 'Y').cyl('steel', 0, -.02, 0, .8, .4, (.82, .3, .18), 26, 'Y').cyl('steel', 0, 0, 0, .2, .7, IRON, 10, 'Y'); [a.box('steel', math.cos(t) * .45, 0, math.sin(t) * .45 - .06, .5, .44, .12, CREAM) for t in (0, math.pi)]; export(a, ao=False)
# ---- four cranes, each bigger than the last. They stand on y = -16 and reach out over the berth. 'crane', the third, is in models.py
LIGHT = (.94, .9, .82)
a = Asset('crane1'); a.box('steel', 0, 0, .75, 5.4, 2.5, .45, IRON, bev=.05)                # a steam derrick on a railway truck
[a.cyl('steel', x, y, .55, .55, .2, (.3, .3, .3), 16, 'Y') for x in (-1.9, 1.9) for y in (-1.15, 1.15)]
a.cyl('steel', -1.75, -.2, 1.2, .72, 2.3, (.5, .18, .12), 16).cyl('steel', -1.75, -.2, 3.5, .8, .16, (.75, .6, .28), 16).cyl('steel', -1.75, -.2, 3.6, .2, 2, IRON, 10).cyl('steel', -1.75, -.2, 5.5, .27, .2, IRON, 10)
a.box('plank', 1.75, -.25, 1.2, 1.7, 1.8, 2, OAK).box('corr', 1.75, -.25, 3.2, 2.1, 2.2, .12, (.8, .82, .8)).box('glass', 1.75, .66, 2, 1, .06, .7)
a.box('plank', 0, .1, 1.2, .5, .5, 9.6, PINE, bev=.05); [a.rod('plank', (x, -1, 1.2), (0, .02, 9.4), .16, PINE, 6) for x in (-1.1, 1.1)]; a.cyl('steel', 0, .75, 2, .38, 1.5, (.34, .36, .36), 14, 'X').cyl('steel', 0, .1, 10.6, .3, .5, IRON, 12, 'X'); export(a, ao=False)
a = Asset('boom')                                                                            # points up, 24 m long. The game leans it out over the ship
[a.rod('plank', (sg * .75, 0, 0), (sg * .16, 0, 24), .17, PINE, 6) for sg in (1, -1)]; [a.rod('plank', (-.75 + z * .0246, 0, z), (.75 - z * .0246, 0, z), .1, PINE, 5) for z in range(1, 24, 3)]
for z in range(1, 22, 3): a.rod('steel', (-.75 + z * .0246, 0, z), (.75 - (z + 3) * .0246, 0, z + 3), .05, IRON, 4)
a.cyl('steel', 0, 0, 23.9, .42, .4, IRON, 16, 'X'); export(a, ao=False)
a = Asset('crane2')                                                                          # a tower crane with one long arm
a.box('steel', 0, -16, .5, 4.6, 2.6, .8, (.3, .32, .33), bev=.08); [a.cyl('steel', x, y, .55, .5, .3, (.3, .3, .3), 14, 'Y') for x in (-1.8, 1.8) for y in (-17, -15)]
lattice(a, (0, -16, 1.2), (0, -16, 29.6), 1.9, CR, 14); lattice(a, (0, -15.6, 30.7), (0, 14, 30.7), 1.5, CR, 15); lattice(a, (0, -16.4, 30.7), (0, -26, 30.7), 1.5, CR, 5); lattice(a, (0, -16, 31.4), (0, -16, 37), 1.2, CR, 4)
a.box('concrete', 0, -25, 29.3, 2.4, 2.4, 1.8, (.8, .76, .68), bev=.06); [a.rod('steel', (sg * .3, -16, 37), (sg * .5, y, 31.4), .07, IRON, 4) for sg in (1, -1) for y in (-24, 0, 11)]; a.box('paint', 1.5, -15, 27.2, 1.7, 2, 2.1, CREAM, bev=.06).box('glass', 1.5, -14.4, 27.9, 1.76, 1, 1.1).box('steel', 0, -16, 29.4, 2.6, 2.6, .4, IRON); export(a, ao=False)
a = Asset('crane4')                                                                          # the Goliath: box legs and two deep girders, 56 m up
def post(p, q, w, d, c):
    n = [(1, 1), (-1, 1), (-1, -1), (1, -1)]; a.poly('steel', [(p[0] + i * w / 2, p[1] + j * d / 2, p[2]) for i, j in n] + [(q[0] + i * w * .4, q[1] + j * d / 2, q[2]) for i, j in n], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], c)
for sg in (1, -1):
    post((sg * 8, -17, 1.6), (sg * 3, -17, 52.2), 2.7, 2.4, LIGHT); post((sg * 7, 17, 1.6), (sg * 1.1, 17, 52.2), 1.5, 1.5, LIGHT); a.box('steel', sg * 2.6, 0, 52, 1.7, 52, 4.4, LIGHT, bev=.08)
    a.box('steel', sg * 3.7, 0, 52.4, .5, 51, .1, IRON); a.rod('steel', (sg * 3.9, -25.5, 53.5), (sg * 3.9, 25.5, 53.5), .05, CREAM, 4)
    for y in (-17, 17): a.box('steel', sg * 7.6, y, .7, 4.2, 1.5, 1, IRON, bev=.08); [a.cyl('steel', sg * 7.6 + dx, y, .5, .5, .5, (.28, .28, .28), 14, 'Y') for dx in (-1.5, -.5, .5, 1.5)]
a.box('steel', 0, -17, 17, 13, 1.7, 2.2, LIGHT, bev=.06).box('steel', 0, 17, 14, 11.4, 1.1, 1.3, LIGHT, bev=.05); [a.box('steel', 0, y, 52.4, 3.6, 1.2, 3.4, LIGHT) for y in (-25.4, 25.4)]
a.box('corr', 0, -20, 56.4, 6, 8, 3.4, (.9, .88, .82)).box('glass', 3.02, -20, 57.4, .08, 6, 1.2).box('paint', 0, 21, 48.6, 2.6, 2.6, 2.8, CREAM, bev=.08).box('glass', 0, 21, 49.4, 2.7, 2.7, 1.3); [a.cyl('lamp', sg * 2.6, y, 56.5, .3, .5, WHITE, 8) for sg in (1, -1) for y in (-25, 25)]; export(a, ao=False)
# ---- the stores: open on both sides, a counter along each, and shelves down the middle where everything has its place
a = Asset('pl_stores'); a.box('concrete', 0, 0, -.3, 12.4, 6.8, .42, (.84, .8, .72)); BX = [(.78, .3, .2), (.86, .7, .3), (.28, .5, .52), (.9, .86, .74), (.42, .55, .36), (.36, .44, .6)]
for sg in (1, -1): a.box('brick', sg * 5.8, 0, 0, .45, 6, 3.7, (.96, .74, .62)); a.box('plank', 0, sg * 2.5, .1, 9.4, .75, .95, (.32, .48, .46)).box('plank', 0, sg * 2.55, 1.05, 9.7, .95, .09, PINE); [a.box('plank', x, sg * 2.8, .1, .2, .2, 3.7, OAK) for x in (-1.9, 1.9)]
gable(a, 'corr', -6.4, 6.4, -3.5, 3.5, 3.8, 1.7, (.62, .74, .7), 'brick', (.96, .74, .62)); [a.box('plank', 0, y, 3.45, 11.4, .16, .42, (.1, .22, .3)) for y in (-3, 3)]
for z in (.5, 1.25, 2, 2.75): a.box('plank', 0, 0, z, 9.4, 1.3, .07, OAK)
[a.box('plank', x, 0, .1, .12, 1.3, 3, OAK) for x in (-4.7, -1.6, 1.6, 4.7)]; import random as _r; _q = _r.Random(5)
for z in (.57, 1.32, 2.07, 2.82):
    for i in range(15):
        for y in (-.36, .36):
            if _q.random() < .82: w = .3 + _q.random() * .2; a.box('plank', -4.35 + i * .62, y, z, w, .5, .25 + _q.random() * .28, _q.choice(BX))
[a.rod('plank', (6.25, -1.4 + s, .1), (6.05, -1.6 + s, 4.4), .06, PINE, 6) for s in (0, .7)]; [a.rod('plank', (6.24 - i * .02, -1.42, .6 + i * .45), (6.24 - i * .02, -.72, .6 + i * .45), .04, PINE, 5) for i in range(8)]
[a.cyl('steel', -3.6 + i * .8, y, 1.14, .16, .2, BX[i % 6], 10) for i in range(3) for y in (2.5, -2.5)]; a.box('wash', 2.8, -2.5, 1.14, .7, .5, .35, CREAM).box('wash', 2.8, 2.5, 1.14, .7, .5, .35, CREAM); [a.cyl('lamp', x, y, 3, .16, .26, WHITE, 10) for x in (-3.2, 3.2) for y in (-1.6, 1.6)]
a.cyl('plank', -6.12, .9, 2, .5, .12, PINE, 16, 'X'); done(a, 1)
# ---- more to carry
part('i_box', lambda a: a.box('plank', 0, 0, -.1, .62, .44, .36, PINE, bev=.02).box('plank', 0, 0, .06, .66, .48, .07, OAK))
part('i_valve', lambda a: a.cyl('steel', 0, 0, -.2, .15, .3, (.78, .62, .28), 12).cyl('steel', 0, 0, .1, .05, .2, IRON, 8).cyl('paint', 0, 0, .28, .24, .06, (.8, .24, .14), 16).cyl('steel', 0, 0, -.1, .11, .62, (.78, .62, .28), 10, 'X'))
part('i_lamp', lambda a: a.cyl('lamp', 0, 0, -.12, .13, .26, WHITE, 10).cyl('steel', 0, 0, -.2, .17, .09, IRON, 10).cyl('steel', 0, 0, .14, .16, .08, IRON, 10))
part('i_brush', lambda a: a.cyl('steel', 0, 0, -.2, .17, .3, (.72, .74, .74), 12).rod('plank', (.05, 0, 0), (.16, .02, .42), .03, PINE, 6).rod('plank', (-.05, .03, 0), (-.13, .05, .38), .03, PINE, 6))
part('i_bed', lambda a: a.box('plank', 0, 0, -.1, 1.5, .62, .1, OAK).box('cloth', .08, 0, .02, 1.3, .56, .14, (.86, .84, .76)).box('cloth', -.52, 0, .12, .3, .5, .1, WHITE).box('plank', -.74, 0, .1, .06, .62, .5, OAK).box('plank', .74, 0, .04, .06, .62, .36, OAK))
part('i_door', lambda a: a.box('plank', 0, 0, .1, .78, .07, 1.5, (.72, .48, .3)).box('plank', 0, .045, .42, .5, .03, .5, PINE).box('plank', 0, .045, -.24, .5, .03, .5, PINE).cyl('steel', .3, .07, .08, .04, .06, (.8, .66, .3), 8))
# the river. Boats point along +X with the waterline at 0. Their places are on the quays and the island
NAVY = (.025, .06, .1); RED = (.5, .09, .05); BUFF = (.85, .5, .16); IR = (.3, .33, .35)
def hull(a, L, B, H, c, deck=(.74, .6, .42), low=(.24, .04, .025), T=1, fine=.34, m='paint'):
    'a plain hull: pointed at the bow, square at the stern'
    st = [(-L / 2, .82), (-L / 4, 1), (L * (.5 - fine), 1), (L * .42, .5), (L / 2, .04)]
    for z0, z1, k0, k1, col in ((-T, .12, .78, .94, low), (.12, H, .94, 1, c)):
        p = [(x + (.06 * L * (z / H) if x > L * .4 else 0), s * B / 2 * w * k, z) for x, w in st for s in (-1, 1) for z, k in ((z0, k0), (z1, k1))]; n = len(st); f = []
        for i in range(n - 1):
            q = i * 4; f += [(q, q + 4, q + 5, q + 1), (q + 2, q + 3, q + 7, q + 6)]
            if z1 == H: f.append((q + 1, q + 5, q + 7, q + 3))
        f.append((0, 1, 3, 2)); a.poly(m, p, f, col)
    return a
a = Asset('w_barge'); hull(a, 20, 4.9, .8, (.05, .07, .08), fine=.16, T=1.1); a.box('planks', -.4, 0, .81, 13.4, 3.9, .06, (.46, .4, .34)); [a.box('plank', x, 0, .76, .22, 4.2, .5, (.7, .26, .18)) for x in (-7.2, 6.4)]; [a.box('plank', -.4, y, .76, 13.8, .2, .5, (.7, .26, .18)) for y in (-2.05, 2.05)]
a.box('plank', -8.5, 0, .8, 1.7, 2.7, .7, (.24, .42, .4)).box('plank', -8.5, 0, 1.5, 2, 3, .08, CREAM).box('glass', -7.62, 0, 1.08, .06, 1.7, .3); driver(a, -9.5, .1, (.5, .3, .2)); export(a, ao=False)
a = Asset('w_pilot'); hull(a, 12, 3.7, 1.3, NAVY, T=.8); a.box('planks', -.2, 0, 1.3, 9.6, 2.9, .06, (.84, .7, .5)).box('paint', .4, 0, 1.3, 3.7, 2.2, 1.9, (.96, .94, .88), bev=.08).box('glass', 2.28, 0, 2.3, .06, 1.8, .65).box('glass', .4, 0, 2.3, 3, 2.24, .55).box('paint', .3, 0, 3.2, 4.2, 2.5, .14, RED).cyl('steel', -1, 0, 3.3, .3, 1.2, BUFF, 12).cyl('steel', 1.4, 0, 3.3, .05, 2.8, IR, 6)
a.poly('sail', [(1.4, 0, 6.1), (.1, .05, 5.95), (.1, .05, 5.5), (1.4, 0, 5.4)], [(0, 1, 2, 3)], (.96, .94, .9)).poly('sail', [(1.4, 0, 5.4), (.1, .05, 5.5), (.1, .05, 5.05), (1.4, 0, 4.7)], [(0, 1, 2, 3)], (.8, .22, .16)); driver(a, -3.4, 1.35, (.15, .3, .45)); export(a, ao=False)
a = Asset('w_life'); hull(a, 11, 3.5, 1.35, (.03, .1, .2), T=.7, low=(.5, .06, .03)); a.box('paint', 0, 0, 1.35, 9.4, 2.6, .1, (.93, .9, .82)); [a.box('paint', x, 0, 1.35, 2, 2.3, .85, (.85, .2, .03), bev=.2) for x in (-4, 4.1)]; a.box('paint', -.3, 0, 1.4, 1.5, 1.4, 1.5, (.85, .2, .03)); [a.box('paint', 0, s * 1.76, .78, 9, .1, .24, (.93, .9, .82)) for s in (-1, 1)]; a.cyl('steel', .9, 0, 1.4, .06, 3, IR, 6); [driver(a, x, 1.35 + (.0 if i % 2 else .1), (.9, .72, .2)) for i, x in enumerate((-2.4, -1.5, 1.8, 2.7))]; export(a, ao=False)
a = Asset('w_dredge'); hull(a, 38, 9, 2.6, (.04, .06, .065), T=1.6, fine=.2); a.box('planks', 0, 0, 2.6, 30, 7.6, .06, (.66, .56, .44)); a.box('steel', 7.4, 0, 2.6, 1, 5, 9, (.86, .6, .2)); [a.rod('steel', (7.4, s * 2.4, 11.4), (15.5, s * 1.2, 2.8), .22, (.86, .6, .2)) for s in (-1, 1)]; a.box('steel', -3.4, 0, 2.6, 11, 6, 1.5, (.5, .3, .22))
a.box('paint', -13.6, 0, 2.6, 5.4, 6, 2.6, CREAM).box('paint', -13.2, 0, 5.2, 3.6, 4.4, 2.2, CREAM).box('glass', -11.36, 0, 6, .06, 3.8, .9).box('paint', -13.2, 0, 7.4, 4.4, 5.2, .16, RED).cyl('steel', -16.6, 0, 5.2, .8, 5, BUFF, 14).cyl('steel', -16.6, 0, 9.4, .83, .8, (.3, .26, .26), 14); driver(a, -9.9, 2.66, (.2, .4, .4)); export(a, ao=False)
a = Asset('w_dig')                                                                 # her ladder of buckets, hinged at the top of the frame. It hangs down along +X
a.box('steel', 7, 0, -.35, 15, 1.1, .7, (.42, .3, .24)); [a.box('steel', .6 + i * 1.35, 0, .4, .8, 1.5, .75, (.28, .3, .32)) for i in range(10)]; [a.box('steel', 1.2 + i * 1.35, 0, -1.1, .8, 1.5, .75, (.28, .3, .32)) for i in range(10)]; a.cyl('steel', 14.4, 0, 0, .9, 1.7, IR, 12, 'Y').cyl('steel', 0, 0, 0, .8, 1.9, IR, 12, 'Y'); export(a, ao=False)
for n, c, top in (('r', (.62, .05, .03), 0), ('g', (.02, .24, .13), 1)):
    a = Asset('w_buoy' + n); a.cyl('paint', 0, 0, -1, 1.5, 1.7, c, 14).cyl('paint', 0, 0, .7, 1.05, 3, c, 10, r2=.4); [a.cyl('steel', 0, 0, z, .78, .08, (.9, .87, .78), 10) for z in (1.4, 2.3)]
    (a.cyl('paint', 0, 0, 4.2, .62, 1.1, c, 10, r2=.02) if top else a.box('paint', 0, 0, 4.2, 1, 1, 1, c)); a.cyl('lamp', 0, 0, 3.7, .24, .5, WHITE, 8); export(a, ao=False)
a = Asset('w_seal'); a.ball('paint', 0, 0, .3, .42, (.36, .34, .33), (2.5, .95, .85), 2).ball('paint', 1.05, 0, .72, .25, (.4, .38, .36), (1.15, .9, 1), 2).poly('paint', [(-.95, 0, .25), (-1.6, .35, .3), (-1.45, 0, .22), (-1.6, -.35, .3)], [(0, 1, 2), (0, 2, 3)], (.3, .29, .28)); export(a, ao=False)
a = Asset('w_jib'); a.box('steel', -.2, 0, 0, 2.6, 2.4, 2.2, (.2, .42, .4)).box('steel', -1.7, 0, .1, .9, 2.2, 1.4, IR).box('glass', 1.12, .3, 1, .06, 1.2, .8).cyl('steel', -1.1, .5, 2.2, .2, 1.5, IR, 10)      # the wharf crane, which turns. Its hook is at +X
[a.rod('steel', (.9, s * .7, .5), (8.6, s * .12, 7), .11, (.86, .6, .2)) for s in (-1, 1)]; [a.rod('steel', (.9 + 7.7 * t, -.7 + .58 * t, .5 + 6.5 * t), (.9 + 7.7 * (t + .12), .7 - .58 * (t + .12), .5 + 6.5 * (t + .12)), .05, (.86, .6, .2)) for t in (.05, .3, .55, .8)]; a.rod('steel', (-1.2, 0, 2.2), (8.6, 0, 7), .05, IR).cyl('steel', 8.6, 0, 7, .3, .3, IR, 10, 'Y'); export(a, ao=False)
a = Asset('w_hook'); a.box('steel', 0, 0, 0, .06, .06, 1, IR); export(a, ao=False)
a = Asset('w_gravel'); a.cyl('wash', 0, 0, 0, 7.5, 4.6, (.8, .72, .58), 18, r2=.4); export(a, ao=False)
a = Asset('pl_wharf'); a.box('planks', .2, 0, .02, 5.2, 6, .1, (.8, .7, .56)).cyl('steel', 0, 0, .1, 1.25, 1.1, IR, 16).cyl('steel', 0, 0, 1.2, 1.5, .2, (.42, .45, .46), 16); [a.cyl('steel', -2.9, y, 0, .22, .6, IR, 10).cyl('steel', -2.9, y, .55, .32, .16, IR, 10) for y in (-6, 6)]; a.box('plank', 4.2, 4.3, 0, 2.2, 1.8, 2.3, (.72, .28, .2)).box('plank', 4.2, 4.3, 2.3, 2.7, 2.3, .14, CREAM).box('glass', 3.08, 4.3, 1.1, .06, .8, .7); done(a)
a = Asset('pl_ferry'); [a.box('plank', x, y, 0, .22, .22, 3.3, (.14, .32, .38)) for x in (-6, -2, 2, 6) for y in (-5.5, -2)]; a.box('corr', 0, -3.75, 3.3, 14, 5, .14, (.72, .28, .2)).box('plank', 0, -5.5, .1, 12, .14, 2.2, CREAM); [a.box('plank', x, -4.6, .45, 3.2, .5, .08, OAK).box('plank', x, -4.6, 0, 2.8, .1, .45, OAK) for x in (-3.8, .4)]
a.box('paint', 4.9, -4, 0, 2.2, 2.6, 2.8, (.14, .32, .38)).box('glass', 3.78, -4, 1.1, .06, 1.4, 1).box('paint', 0, -1.25, 3.5, 9, .14, 1.1, NAVY).box('paint', 0, -1.16, 3.62, 8.5, .04, .1, (.93, .8, .42)).box('paint', 0, -1.16, 4.38, 8.5, .04, .1, (.93, .8, .42)).cyl('steel', -7.4, -2, 0, .1, 6, IR, 8).cyl('paint', -7.4, -1.9, 5, .8, .14, CREAM, 20, 'Y'); done(a, 0)
a = Asset('pl_pilot'); [a.cyl('plank', x, y, -6, .3, 7, (.62, .52, .4), 7) for x in (2, 8, 14) for y in (-1.3, 1.3)]; a.box('planks', 6.6, 0, .85, 17, 3.4, .2, (.8, .7, .56)).box('plank', -4, 0, .6, 6, 5, 3, CREAM).box('plank', -4, 0, 3.6, 3.4, 3, 2.2, CREAM).box('glass', -2.26, 0, 4.3, .06, 2.6, .9).box('glass', -4, 0, 4.3, 3.06, 3.04, .9).box('plank', -4, 0, 5.8, 4.2, 3.8, .2, RED).box('plank', -.95, .9, .6, .08, 1, 2, NAVY).cyl('steel', -5.6, 1.8, 3.6, .08, 7, IR, 6)
a.poly('sail', [(-5.6, 1.8, 10.5), (-3.2, 1.9, 10.3), (-3.2, 1.9, 9.6), (-5.6, 1.8, 9.6)], [(0, 1, 2, 3)], (.96, .94, .9)).poly('sail', [(-5.6, 1.8, 9.6), (-3.2, 1.9, 9.6), (-3.2, 1.9, 8.9), (-5.6, 1.8, 8.7)], [(0, 1, 2, 3)], (.8, .22, .16)); done(a, 0)
a = Asset('pl_dredge'); [a.box('steel', x, y, 0, .35, .35, 6, (.86, .6, .2)) for x in (9, 13) for y in (-7, -3)]; [a.rod('steel', (9, y, .4), (13, y, 5.2), .1, (.86, .6, .2), 5).rod('steel', (13, y, .4), (9, y, 5.2), .1, (.86, .6, .2), 5) for y in (-7, -3)]; a.box('steel', 11, -5, 5.4, 5, 5, 2.4, (.86, .6, .2)).box('dark', 11, -5, 7.7, 4.4, 4.4, .12)      # everything stands on the quay. The pipe from the dredger is the only thing over the water
a.rod('steel', (10.4, 6, 1.4), (10.4, -4, 8), .4, (.4, .42, .42), 8).rod('steel', (8.6, -5.6, 6), (.6, -10.4, 5.6), .34, (.4, .42, .42), 8).box('steel', 4.4, -8, 0, .24, .24, 5.6, (.86, .6, .2)); [a.box('plank', x, -18.4, 0, 6.4, .3, 1.5, (.6, .5, .4)) for x in (-6.6, 0, 6.6)]; [a.box('plank', s * 9.9, -15.2, 0, .3, 6.4, 1.5, (.6, .5, .4)) for s in (-1, 1)]; done(a)
a = Asset('pl_lifeboat'); a.box('plank', 0, -1, 0, 8, 13, 4.4, (.96, .94, .88)); a.poly('paint', [(-4.5, -8, 4.3), (4.5, -8, 4.3), (4.5, 6, 4.3), (-4.5, 6, 4.3), (0, -8, 7.2), (0, 6, 7.2)], [(0, 4, 5, 3), (1, 2, 5, 4), (0, 1, 4), (3, 5, 2)], RED); [a.cyl('plank', x, y, -9, .3, 6.4 + (28 - y) * .06, (.62, .52, .4), 7) for x in (-1.7, 1.7) for y in (12, 19, 26)]; a.box('paint', 0, 5.55, .1, 5.4, .1, 3.7, (.03, .1, .2)); [a.box('glass', s * 4.03, y, 1.6, .06, 1.6, 1.3) for s in (-1, 1) for y in (-5, -1.5, 2)]
a.box('planks', 0, 16.5, -2.6, 4.6, 23, .3, (.8, .7, .56), tilt=('X', -.235)); [a.box('plank', s * 1, 16.5, -2.35, .2, 23, .2, (.6, .5, .4), tilt=('X', -.235)) for s in (-1, 1)]; a.box('paint', 0, 5.65, 4.5, 4.4, .1, .8, (.85, .2, .03)).cyl('steel', 3.4, 6.4, 0, .08, 9, IR, 8); done(a, 0)

# the railway. One bay of the arches over the old basin, fourteen metres along X, with the track bed at 0; the coaches, engines and stations that go with it
a = Asset('r_arch'); W_ = 4.9; BR = (.86, .8, .76); N_ = 12
arc = [(-5.6 * math.cos(math.pi * i / N_), -6.6 + 5.4 * math.sin(math.pi * i / N_)) for i in range(N_ + 1)]
for s_ in (-1, 1):
    p = [(x, s_ * W_, z) for x, z in arc] + [(x, s_ * W_, .5) for x, z in arc]; n = len(arc); a.poly('brick', p, [((i, i + 1, i + 1 + n, i + n) if s_ < 0 else (i + 1, i, i + n, i + 1 + n)) for i in range(n - 1)], BR)
    a.box('concrete', 0, s_ * W_, .5, 14.02, .7, .25, (.8, .74, .64))
a.poly('brick', [(x, y, z) for x, z in arc for y in (-W_, W_)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(N_)], (.6, .54, .5)); [a.box('brick', s_ * 6.3, 0, -13, 1.42, W_ * 2 + .02, 13.5, BR) for s_ in (-1, 1)]; [a.box('concrete', s_ * 6.3, 0, -6.9, 1.6, W_ * 2 + .5, .4, (.8, .74, .64)) for s_ in (-1, 1)]; a.box('brick', 0, 0, -.7, 14, W_ * 2 - .1, .6, (.4, .36, .33)); done(a, 0)
def bogies(a, L): [a.box('steel', x, 0, .28, 2.5, 1.5, .4, (.1, .1, .1)) for x in (-L / 2 + 1.9, L / 2 - 1.9)]; [a.cyl('steel', x + o, 0, .42, .42, 1.7, (.12, .12, .13), 12, 'Y') for x in (-L / 2 + 1.9, L / 2 - 1.9) for o in (-.8, .8)]
MAR = (.24, .025, .03); CR = (.86, .72, .45)
a = Asset('r_coach'); bogies(a, 9.4); a.box('paint', 0, 0, .72, 9.4, 2.7, 1.1, MAR).box('paint', 0, 0, 1.82, 9.4, 2.66, 1.1, CR); [a.box('glass', -3.9 + i * 1.3, s_ * 1.335, 1.95, .95, .05, .75) for i in range(7) for s_ in (-1, 1)]; a.box('paint', 0, 0, 2.92, 9.5, 2.5, .3, (.25, .25, .26), bev=.14); [a.box('steel', x, 0, 3.2, .5, .5, .16, IR) for x in (-3, 0, 3)]; done(a, 0)
a = Asset('r_diesel'); bogies(a, 9.4); a.box('paint', 0, 0, .72, 9.4, 2.7, 2.1, (.02, .13, .13), bev=.12).box('paint', 0, 0, .95, 9.44, 2.76, .3, CR).box('paint', 0, 0, 2.8, 8.4, 2.3, .4, (.3, .32, .33), bev=.16); [a.box('glass', s_ * 4.7, 0, 1.95, .06, 2, .7).box('paint', s_ * 4.71, 0, .8, .06, 2.4, .8, (.8, .48, .03)) for s_ in (-1, 1)]; [a.box('glass', s_ * 3.7, y, 1.95, 1, .05, .65) for s_ in (-1, 1) for y in (-1.36, 1.36)]; [a.box('steel', x, y, 1.6, 1.1, .05, .9, (.1, .16, .16)) for x in (-1.6, 0, 1.6) for y in (-1.36, 1.36)]; a.cyl('steel', 0, 0, 3.15, .4, .15, IR, 12); done(a, 0)
a = Asset('r_etrain'); bogies(a, 9.4); a.box('paint', 0, 0, .6, 9.4, 2.7, 2.5, (.8, .84, .84), bev=.3).box('glass', 0, 0, 1.75, 8.8, 2.74, .85).box('paint', 0, 0, .95, 9.1, 2.76, .22, (.02, .3, .3)).box('panel', 0, 0, 3.08, 8.2, 1.9, .1); done(a, 0)
a = Asset('pl_station'); a.box('concrete', 0, 0, 0, 34, 4.4, .95, (.8, .77, .7)); a.box('paint', 0, 2.12, .96, 34, .16, .02, CREAM); a.box('brick', -4, -1.1, .95, 11, 2.2, 3, WHITE).poly('slate', [(-9.9, -2.6, 3.8), (1.9, -2.6, 3.8), (1.9, -1.1, 5.2), (-9.9, -1.1, 5.2), (1.9, .4, 3.8), (-9.9, .4, 3.8)], [(0, 1, 2, 3), (3, 2, 4, 5)]); [a.box('brick', x, -1.1, 4.6, .7, .7, 1.6) for x in (-8, .2)]
[a.box('glass', x, .02, 1.9, 1.1, .06, 1.2) for x in (-8, -5.6, -1.2)]; a.box('paint', -3.4, .02, .95, 1.1, .08, 2.2, (.02, .1, .12)); [a.cyl('steel', x, 1.1, .95, .07, 2.8, (.05, .14, .15), 8) for x in (-9, -4, 1)]; a.box('corr', -4, .9, 3.7, 12, 2.2, .1, (.55, .5, .42), tilt=('X', .12)); [a.box('plank', x, -1.2, 1.4, 2.4, .5, .08, OAK).box('plank', x, -1.2, .95, 2, .1, .45, OAK) for x in (5, 9)]
[a.cyl('steel', x, -1.6, .95, .07, 3.2, (.05, .14, .15), 8).cyl('lamp', x, -1.6, 4.1, .2, .4, WHITE, 8) for x in (3.4, 14.5)]; a.box('paint', 11.8, -1.9, 2.3, 4, .1, .8, NAVY).box('paint', 11.8, -1.84, 2.4, 3.6, .04, .6, CREAM); [a.box('plank', x, -1.9, .95, .12, .12, 1.4, CREAM) for x in (10.1, 13.5)]; [a.box('concrete', s_ * 18.2, 0, 0, 2.6, 4.4, .95, (.8, .77, .7), tilt=('Y', s_ * .35)) for s_ in (-1, 1)]; done(a)
a = Asset('pl_sidings'); a.box('concrete', 4.2, 0, 0, 3.6, 42, .95, (.76, .72, .64)); a.box('plank', 4.4, 12, .95, 3, 9, 3, (.34, .24, .16)).poly('corr', [(2.4, 7, 3.9), (6.4, 7, 3.9), (6.4, 17, 3.9), (2.4, 17, 3.9), (4.4, 7, 4.9), (4.4, 17, 4.9)], [(0, 4, 5, 3), (4, 1, 2, 5), (0, 1, 4), (2, 3, 5)], (.6, .56, .5)); a.box('plank', 2.86, 12, 1.1, .08, 3, 2.4, (.5, .1, .06)); a.cyl('steel', 4.4, -8, .95, .5, .5, IR, 12).box('steel', 4.4, -8, 1.45, .4, .4, 4.2, BUFF); [a.rod('steel', (4.4, -8, 5.4), (8, -8.6, 6), .12, BUFF), a.rod('steel', (4.4, -8, 2.4), (8, -8.6, 6), .08, BUFF), a.rod('steel', (8, -8.6, 6), (8, -8.6, 3.4), .03, IR)]; a.box('steel', 7, -46.5, 0, 2.6, .5, 1.3, (.5, .06, .03)); done(a)
a = Asset('r_docks'); [a.box('concrete', 0, s_ * 6.4, 0, 60, 3.6, .95, (.8, .77, .7)) for s_ in (-1, 1)]; a.box('brick', 2, 9.6, 0, 22, 5, 5.4, WHITE).poly('slate', [(-10, 6.6, 5.2), (14, 6.6, 5.2), (14, 9.6, 7.6), (-10, 9.6, 7.6), (14, 12.6, 5.2), (-10, 12.6, 5.2)], [(0, 1, 2, 3), (3, 2, 4, 5)]); [a.box('glass', -6 + i * 4, 7.08, 1.9, 1.6, .06, 1.8) for i in range(5)]; [a.box('corr', 0, s_ * 6.2, 4.2, 34, 3.8, .12, (.55, .5, .42)) for s_ in (-1, 1)]; [a.cyl('steel', x, s_ * 5, .95, .09, 3.3, (.05, .14, .15), 8) for x in range(-16, 17, 8) for s_ in (-1, 1)]
[a.box('paint', x, -8, 2.6, 5, .1, 1, NAVY).box('paint', x, -7.94, 2.72, 4.6, .04, .76, CREAM).cyl('steel', x - 2.2, -8.06, .9, .08, 2.9, NAVY, 8).cyl('steel', x + 2.2, -8.06, .9, .08, 2.9, NAVY, 8) for x in (-22, 22)]; done(a, 0)
a = Asset('r_bar'); a.cyl('steel', 0, 0, 0, .16, 1.2, CREAM, 10).box('steel', -.7, 0, .8, .8, .5, .6, IR); [a.box('paint', .5 + i * 1.1, 0, .95, 1.1, .16, .24, (.6, .05, .03) if i % 2 else CREAM) for i in range(6)]; a.cyl('lamp', 3.4, .12, 1.05, .16, .08, (1, .3, .2), 10, 'Y'); export(a, ao=False)
a = Asset('r_signal'); a.box('plank', 0, 0, 0, .24, .24, 6.6, CREAM).cyl('steel', 0, 0, 6.6, .14, .4, (.6, .05, .03), 8).box('steel', .2, .5, 0, .06, .4, 6.4, IR); export(a, ao=False)
a = Asset('r_arm'); a.box('paint', .85, .16, -.16, 1.7, .05, .32, (.62, .04, .02)).box('paint', 1.35, .2, -.16, .2, .05, .32, CREAM); export(a, ao=False)
a = Asset('r_crane')                                                              # the dockside cranes at the old docks, on four legs
[a.rod('steel', (x, y, 0), (x * .6, y * .6, 9), .26, (.12, .2, .22)) for x in (-3, 3) for y in (-3, 3)]; a.box('steel', 0, 0, 9, 4.4, 4.4, .5, (.12, .2, .22)); export(a, ao=False)

# the second slip: a deck on piles outside the first, with rails that a hull is rolled along, and a ramp down into the river. +Y is the river; the origin is the middle of the deck
a = Asset('pl_slip2'); TM = (.66, .55, .42); IR = (.3, .33, .35); RUST = (.5, .33, .25)
for i in range(8): a.box('planks', -58.25 + i * 16.9, 0, -.5, 16.7, 38, .48, (.84 + .04 * (i % 2), .78 + .03 * (i % 2), .68))
for x in range(-64, 69, 12):
    for y in (-10, 4, 17.5): a.cyl('plank', x, y, -10, .5, 9.6, TM, 8)
for y in (-18.6, 18.6): a.box('plank', 1, y, -1.1, 134, .5, 1, TM)
for x in (-65.7, 67.7): a.box('plank', x, 0, -1.1, .5, 38, 1, TM)
for x in (-50, -30, -10, 10, 30, 50):                       # rails from the first slip, and the ways down into the water
    for o in (-.55, .55): a.box('steel', x + o, -15.5, -.03, .16, 69, .12, RUST)
    a.box('plank', x, 31.6, -2.75, 1.5, 26, .5, TM, tilt=('X', -.19))
for x in (-56, -40, -20, 0, 20, 40, 58): a.box('planks', x, 31, -3.2, 9, 25, .3, (.72, .62, .5), tilt=('X', -.19))
for x in (-60, -36, -12, 12, 36, 62): a.cyl('steel', x, 18, 0, .28, .7, IR, 10).cyl('steel', x, 18, .7, .42, .18, IR, 10)
for x in (-64.6, 66.6):                                     # winches that pull her out, one at each end
    a.box('steel', x, -15, 0, 1.6, 2.4, .5, IR).cyl('steel', x, -15, 1.2, .7, 1.7, RUST, 12, 'Y').box('steel', x, -16.5, .3, 1.2, .5, 1.6, (.75, .27, .18))
done(a)

# the fitting-out quay: a timber pier from the river wall, origin at its root, running out along +Y
a = Asset('pl_quay'); TM = (.62, .52, .4); IR = (.26, .3, .32); a.box('planks', 0, 66, -.5, 6.4, 132, .48, (.86, .8, .7))
[a.box('plank', s * 3.15, 66, -.7, .4, 132, .92, TM) for s in (-1, 1)]
for i in range(15):
    y = 4 + i * 9; a.box('plank', 0, y, -1.25, 6.8, .5, .6, TM); [a.cyl('plank', s * 2.8, y, -10, .38, 9.6, TM, 9) for s in (-1, 1)]; a.cyl('steel', 3.62, y + 4, -1.3, .55, .36, (.17, .19, .2), 12, 'X')
[a.cyl('steel', 2.55, 6 + i * 12, -.02, .2, .5, IR, 10).cyl('steel', 2.55, 6 + i * 12, .46, .3, .16, IR, 10) for i in range(11)]
for y in (22, 58, 94, 128): a.cyl('steel', -2.8, y, 0, .1, 4.6, (.2, .3, .28), 8).cyl('steel', -2.8, y, 4.5, .34, .12, IR, 10).cyl('lamp', -2.8, y, 4.62, .26, .5, WHITE, 10).cyl('steel', -2.8, y, 5.12, .36, .2, IR, 10, r2=.05)
# a hut, two small cranes with their arms up, and what's waiting to go aboard
a.box('plank', -1.95, 8, 0, 2.2, 4.2, 2.5, (.3, .5, .48)).box('plank', -1.95, 8, 2.5, 2.7, 4.8, .16, (.82, .78, .7)).box('glass', -.83, 8.9, 1.1, .06, 1.1, .9, WHITE).box('plank', -.83, 7.1, 0, .08, .9, 2, (.86, .8, .66))
for y, t in ((40, .5), (104, -.5)):
    a.box('steel', -1.7, y, 0, 2.2, 2.2, .5, IR).cyl('steel', -1.7, y, .5, .5, 3.6, (.84, .62, .22), 10).box('steel', -1.7, y, 4.1, 2, 2.6, 1.9, (.84, .62, .22)).box('glass', -.68, y, 4.8, .06, 1.6, .8, WHITE)
    tip = (-1.1, y + t * 15, 15.5); [a.rod('steel', (-1.7 + d, y + t * 2.2, 5), tip, .13, (.84, .62, .22)) for d in (-.6, .6)]; a.rod('steel', (-1.7, y - t * 2.4, 6), tip, .05, IR); a.rod('steel', tip, (tip[0], tip[1], 6), .04, IR); a.box('steel', tip[0], tip[1], 5.5, .4, .4, .6, IR)
[a.cyl('steel', -2.5 + i % 3 * .5 + i // 3 * .25, 27, .27 + i // 3 * .44, .24, 6, (.72, .52, .34), 9, 'Y') for i in range(5)]
for i, (x, y, c) in enumerate([(-2, 52, OAK), (-2.2, 54, PINE), (-1.2, 53, PINE), (-2, 83, PINE), (-2.1, 116, OAK), (-1.3, 117.4, PINE)]): a.box('plank', x, y, 0, 1.1, 1.3, .9 + i % 2 * .3, c)
[a.cyl('plank', -2, y, .9, .9, .9, PINE, 16, 'X').cyl('steel', -2, y, .9, .62, .7, (.2, .22, .24), 14, 'X') for y in (70, 72.4)]
a.cyl('paint', -1.9, 89, 0, .95, 2.6, (.8, .27, .15), 18); done(a)
# ---- the mould loft: a boarded floor to chalk on, a wall of pegs for the patterns, and open along the front. The roof lifts off when you look inside
BW = (.92, .8, .68); a = Asset('pl_loft'); a.box('concrete', 0, 0, -.3, 13.8, 7.2, .5, (.84, .8, .72)).box('planks', 0, 0, .2, 13.2, 6.7, .08, (.66, .52, .38))
a.box('brick', 0, 3.3, .2, 13.4, .3, 3.7, BW).box('brick', 6.6, 0, .2, .3, 6.9, 3.7, BW).box('concrete', 0, 3.3, 3.86, 13.7, .5, .14, (.9, .87, .8)); [sash(a, x, 3.24, 2.72, 1.5, .95, 'x') for x in (-5.2, -2.6, 0, 2.6, 5.2)]; sash(a, 6.56, -1.4, 1.5, 1.3, 1.6, 'y')
[a.box('plank', x, -3.25, .2, .26, .26, 3.7, (.3, .44, .4)) for x in (-6.55, -2.2, 2.2, 6.55)]; a.box('plank', 0, -3.25, 3.7, 13.4, .24, .3, (.3, .44, .4)).box('plank', -6.55, 0, 3.7, .24, 6.6, .3, (.3, .44, .4)); [a.rod('plank', (x + s * .1, -3.25, 3), (x + s * .9, -3.25, 3.75), .08, (.3, .44, .4), 5) for x, s in ((-6.55, 1), (-2.2, -1), (-2.2, 1), (2.2, -1), (2.2, 1), (6.55, -1))]
[a.box('plank', -.6, 3.08, z, 10.6, .1, .14, OAK) for z in (1.35, 2.3)]; [a.rod('steel', (-5.2 + i * 1.02, 3.08, z), (-5.2 + i * 1.02, 2.78, z + .05), .035, IRON, 5) for i in range(10) for z in (1.42, 2.37)]      # the pegs
a.box('plank', 5.7, .6, 1.05, 1.5, 3.4, .12, PINE); [a.box('plank', 5.7 + i * .6, .6 + j * 1.5, .28, .12, .12, .8, OAK) for i in (-1, 1) for j in (-1, 1)]; a.box('plank', 5.5, 1.5, 1.17, .5, .8, .1, (.86, .62, .4)).box('wash', 5.9, -.3, 1.17, .5, .36, .2, CREAM); [a.cyl('steel', 5.3 + i * .24, .4, 1.17, .08, .14, [(.8, .3, .2), (.85, .7, .3), (.3, .5, .5)][i], 8) for i in range(3)]
for i in range(6): a.rod('plank', (-6, 2.55 - i * .05, .32 + i * .05), (-1.4, 2.6 - i * .05, .32 + i * .05), .035, PINE, 5)                                                                                  # long bendy battens
[a.box('plank', 4 + i * .28, 2.3, .28, .1, .9, 1.5 + i % 2 * .5, [PINE, OAK][i % 2]) for i in range(5)]; [a.cyl('lamp', x, 0, 3.1, .2, .26, WHITE, 10).cyl('steel', x, 0, 3.36, .3, .12, (.24, .4, .36), 12, r2=.1).rod('steel', (x, 0, 3.4), (x, 0, 3.9), .02, IRON, 4) for x in (-3.4, 2.4)]; done(a, 1)
a = Asset('roof_loft'); gable(a, 'slate', -6.75, 6.75, -3.5, 3.5, 4, 2.2, (.95, .8, .72), 'plank', (.42, .58, .54))
for s in (-1, 1):
    for i in range(4): x = -4.8 + i * 3.2; q = lambda y: 4 - .1 + 2.3 * (1 - abs(y) / 3.95) + .1; a.poly('glass', [(x - .9, s * 2.9, q(2.9)), (x + .9, s * 2.9, q(2.9)), (x + .9, s * 1.1, q(1.1)), (x - .9, s * 1.1, q(1.1))], [(0, 1, 2, 3)] if s < 0 else [(3, 2, 1, 0)], WHITE); [a.rod('paint', (x + d, s * 2.9, q(2.9)), (x + d, s * 1.1, q(1.1)), .05, CREAM, 4) for d in (-.9, -.3, .3, .9)]
stackpot(a, 5.4, 2.4, 4.4, 2.2, BW); done(a, 1)
# ---- the towing tank: a long trough of water with a walkway along the front, a hut at one end, and a flap to make waves at the other
TK = (.9, .88, .8); a = Asset('pl_tank'); a.box('concrete', 0, -.6, -.3, 27.6, 6, .42, (.8, .77, .7))
for y in (-1.3, 1.3): a.box('wash', 2, y, .1, 23, .3, 1, TK).box('concrete', 2, y, 1.06, 23.2, .42, .1, (.93, .9, .83))
for x in (-9.4, 13.4): a.box('wash', x, 0, .1, .3, 2.9, 1, TK).box('concrete', x, 0, 1.06, .42, 3, .1, (.93, .9, .83))
[a.box('paint', -8 + i * 2, -1.46, .3, .3, .04, .62, (.8, .27, .15) if i % 2 else (.96, .94, .88)) for i in range(11)]                                                                                      # distance marks
a.box('planks', 2, -2.15, .36, 23, 1.25, .14, (.86, .7, .52)); [a.box('plank', -9 + i * 3.14, y, 0, .16, .16, .38, OAK) for i in range(8) for y in (-1.7, -2.6)]; a.box('plank', -9.9, -2.15, .1, .7, 1.2, .2, OAK)
a.rod('steel', (-9.3, 1.3, 1.5), (13.3, 1.3, 1.5), .05, (.72, .45, .25), 6); [a.box('steel', -9 + i * 3.14, 1.3, 1.1, .09, .09, .42, IRON) for i in range(8)]
a.box('steel', 12.6, 0, .5, .12, 2.1, 1.3, (.24, .46, .44)).rod('steel', (12.6, 0, 1.8), (13.6, 0, 2.3), .08, IRON, 6).box('steel', 13.75, 0, .1, .5, .9, 2.3, (.72, .22, .13)).cyl('steel', 13.75, -.6, 1.7, .55, .16, (.82, .3, .18), 18, 'Y')
[a.box('plank', x, y, .1, .2, .2, 3.9, (.3, .44, .4)) for x in (-9.2, -4.6, 0, 4.6, 9.2, 13.6) for y in (-3.1, 1.75)]; [a.box('plank', 2.2, y, 3.9, 23, .18, .24, (.3, .44, .4)) for y in (-3.1, 1.75)]
a.box('brick', -11.7, -.65, .1, 3.9, 5, 3.4, (.95, .72, .6)); sash(a, -11.7, -3.12, 1.3, 1.6, 1.5, 'x'); a.box('plank', -13.66, -.6, .1, .08, 1.1, 2.2, (.28, .5, .48)); gable(a, 'slate', -13.7, -9.7, -3.2, 1.9, 3.5, 1.6, (.72, .74, .8), 'brick', (.95, .72, .6), 'y'); stackpot(a, -12.9, .9, 4, 2, (.95, .72, .6), 1)
a.box('plank', 7, -3.35, .5, 4.6, .5, .08, PINE); [a.box('plank', x, -3.35, .1, .1, .44, .42, OAK) for x in (5, 9)]; HU = [(.7, .24, .16), (.2, .4, .46), (.88, .74, .4)]
for i, c in enumerate(HU): x = 5.5 + i * 1.5; a.poly('paint', [(x - .6, -3.52, .72), (x + .4, -3.52, .72), (x + .72, -3.35, .74), (x + .4, -3.18, .72), (x - .6, -3.18, .72), (x - .5, -3.42, .58), (x + .35, -3.42, .58), (x + .35, -3.28, .58), (x - .5, -3.28, .58)], [(4, 3, 2, 1, 0), (0, 1, 6, 5), (1, 2, 6), (2, 3, 7), (2, 7, 6), (3, 4, 8, 7), (4, 0, 5, 8)], c)      # models waiting their turn
done(a, 1)
a = Asset('roof_tank'); gable(a, 'corr', -9.5, 13.9, -3.3, 1.95, 4.1, 1.5, (.72, .86, .86))
for s in (-1, 1):
    for i in range(6): x = -7 + i * 3.7; ym = -.675; q = lambda d: 4 + 1.6 * (1 - d / 3.075) + .08; a.poly('glass', [(x - .7, ym + s * 2.4, q(2.4)), (x + .7, ym + s * 2.4, q(2.4)), (x + .7, ym + s * .8, q(.8)), (x - .7, ym + s * .8, q(.8))], [(0, 1, 2, 3)] if s < 0 else [(3, 2, 1, 0)], WHITE)
done(a, 1)
# a wooden pattern: a curved rib with a straight back, seen from the front
def mould(a, w=.8, h=.9, t=.05):
    n = 7; P = [(w * (i / n), h * (i / n) ** 2.4) for i in range(n + 1)]
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        F = [(x0, -t, z0), (x1, -t, z1), (x1 - .13, -t, z1 + .1), (x0 - .1, -t, z0 + .17)]; B = [(x, t, z) for x, _, z in F]; a.poly('plank', F + B, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], (.93, .76, .52))
    a.box('plank', w * .45, 0, h * .62, w * .95, t * 1.6, .1, PINE).box('plank', .02, 0, .08, .1, t * 1.6, h * .95, PINE)
# measuring: a striped rod carried upright, a brass level on three legs, and the laser that takes its place
def staff(a):
    for i in range(8): a.box('paint', 0, 0, -.9 + i * .36, .09, .05, .36, (.86, .22, .14) if i % 2 else (.96, .95, .9))
part('i_staff', staff)
def legs(a, top):
    for i in range(3):
        t = math.pi / 2 + i * 2 * math.pi / 3; a.rod('plank' if not top else 'paint', (0, 0, 1.3), (.62 * math.cos(t), .62 * math.sin(t), 0), .04, PINE if not top else (.93, .7, .12), 6)
    if not top: a.cyl('steel', 0, 0, 1.28, .13, .1, (.78, .58, .24), 12).cyl('steel', 0, -.3, 1.5, .085, .62, (.84, .64, .28), 12, 'Y').cyl('steel', 0, .3, 1.5, .11, .08, (.3, .28, .26), 12, 'Y')
    else: a.box('paint', 0, 0, 1.3, .34, .3, .42, (.95, .72, .12), bev=.05).cyl('steel', 0, .16, 1.52, .09, .06, (.2, .22, .26), 12, 'Y')
part('legs', lambda a: legs(a, 0)); part('legs2', lambda a: legs(a, 1))
part('i_mould', lambda a: mould(a, .8, .8)); part('u_mould', lambda a: mould(a))
# a bent frame: how it's carried, lying flat, and how it leans by the section it's for
def rib(a, up):
    P = [(-1.25 + 2.5 * i / 8, .62 * (abs(i - 4) / 4) ** 2 - .3) for i in range(9)]
    for (x, h), (x1, h1) in zip(P, P[1:]): a.rod('steel', (x, 0, h) if up else (x, h, 0), (x1, 0, h1) if up else (x1, h1, 0), .07 if up else .06, (.62, .36, .26), 5)
part('i_frame', lambda a: rib(a, 0)); part('u_frame', lambda a: rib(a, 1))
# ---- the frame furnace: a long brick oven for steel bars, and an iron floor full of holes. Pins go in the holes and the bars are bent round them
FB = (.8, .5, .4); a = Asset('pl_frames'); a.box('concrete', 0, 0, -.3, 14, 9, .42, (.76, .72, .66)).box('steel', 2.3, -.3, .1, 7.4, 4.6, .24, (.36, .34, .34), bev=.04)
[a.cyl('steel', -1 + i * .72, -2.2 + j * .72, .33, .09, .02, (.12, .11, .12), 6) for i in range(10) for j in range(6)]; [a.cyl('steel', x, y, .3, .08, .55, (.62, .6, .56), 7) for x, y in ((-.28, .68), (.44, -.04), (1.88, -.76), (3.32, -.76), (4.76, -.04), (5.48, .68))]
a.box('brick', -4.6, 2.3, 0, 4.2, 3.2, 1, FB).box('brick', -4.6, 2.75, 1, 4.2, 2.3, 1.3, FB); [a.box('brick', -4.6 + s * 1.7, 1.15, 1, .8, .9, 1.3, FB) for s in (-1, 1)]; a.box('concrete', -4.6, 2.3, 2.3, 4.5, 3.5, .2, (.86, .82, .74)).box('steel', -4.6, .72, 2, 2.7, .1, .34, IRON).box('ember', -4.6, 1.5, 1.02, 2.5, .5, .5)
[a.box('steel', x, .66, .1, .14, .12, 2.3, IRON) for x in (-6.3, -5.9, -3.3, -2.9)]; a.cyl('brick', -5.4, 3.2, 2.4, .62, 6.4, FB, 12, r2=.46).cyl('concrete', -5.4, 3.2, 8.7, .6, .26, (.86, .82, .74), 12)
[a.box('steel', x, y, .1, .2, .2, 4.1, (.24, .4, .4)) for x in (-6.8, -2.3) for y in (-.6, 4.2)]; a.poly('corr', [(-7.2, -1.2, 3.9), (-1.9, -1.2, 3.9), (-1.9, 4.6, 5.1), (-7.2, 4.6, 5.1)], [(0, 1, 2, 3)], (.72, .8, .78))
a.box('plank', 1.6, 4.1, .1, 6, .16, .16, OAK).box('plank', -1, 4.1, .1, .16, .16, 1.7, OAK).box('plank', 4.4, 4.1, .1, .16, .16, 1.7, OAK).box('plank', 1.7, 4.1, 1.7, 5.6, .16, .16, OAK)
[a.rod('steel', (3.2 + i * .3, 3, .2 + (i % 2) * .12), (6.6 + i * .06, 3.2, .2 + (i % 2) * .12), .07, (.46, .42, .4), 5) for i in range(5)]    # straight bars, waiting
a.cyl('plank', -1.3, -3.4, .1, .62, .9, OAK, 14).cyl('glass', -1.3, -3.4, .98, .52, .05, (.4, .6, .66), 14).cyl('plank', -6.2, -3, .1, .36, .7, OAK, 10).box('steel', -6.2, -3, .8, .95, .34, .3, IRON, bev=.05); done(a, 1.4)
# ---- a painted hoarding by the gate, the same on both sides: a red ship, a low sun and a lot of sea
# new cottages: five in a row, a door and a scrap of garden each. The second row looks back at the first
def terrace(name, y, f):
    a = Asset(name); H = 4.7; TINT = [('brick', (1, .76, .64)), ('wash', (.98, .9, .74)), ('brick', (.92, .68, .56)), ('wash', (.74, .85, .88)), ('brick', (1, .78, .66))]; DOOR = [(.12, .3, .5), (.62, .14, .1), (.1, .4, .32), (.9, .72, .28), (.16, .26, .4)]
    for i, ((m, c), dc) in enumerate(zip(TINT, DOOR)):
        x = (i - 2) * 6.6; g = f * 3.1; a.box(m, x, y, -.4, 6.6, 6.2, H + .4, c); a.box('paint', x - 1.6, y + g, 0, 1.1, .16, 2.1, dc).box('concrete', x - 1.6, y + g + f * .4, -.1, 1.5, .9, .2, STONE).box('slate', x - 1.6, y + g + f * .35, 2.35, 1.7, .9, .1, WHITE)
        sash(a, x + 1.3, y + g, .85, 1.5, 1.3); [sash(a, x + o, y + g, 3, 1, 1.2) for o in (-1.6, 1.3)]; [sash(a, x + o, y - g, z, 1, 1.1) for o in (-1.5, 1.5) for z in (.95, 3.05)]
        stackpot(a, x + 3.3 if i < 4 else x + 2.7, y, H + 1.4, 1.9, (.9, .7, .6), 3)
        # a low wall, a gap for the gate, and something growing
        yy = y + f * 6.4; a.box('brick', x + 1, yy, -.1, 4.2, .24, .75, (.9, .7, .58)).box('concrete', x + 1, yy, .65, 4.3, .34, .1, STONE).box('brick', x + 3.3, y + f * 4.8, -.1, .2, 3.2, .75, (.9, .7, .58)).box('concrete', x - 1.6, y + f * 5, -.12, 1.2, 3, .16, STONE)
        [a.ball('leaf', x + .1 + k * 1.05, y + f * 5.4, .28, .42, ((.5, .62, .3), (.72, .44, .3), (.62, .66, .34))[(i + k) % 3], (1, 1, .8), 1) for k in range(3)]
    gable(a, 'slate', -16.5, 16.5, y - 3.1, y + 3.1, H, 2.7, (.8, .84, .9), 'brick', (1, .76, .64))
    # Monday's washing
    for i in (0, 2, 3): x = (i - 2) * 6.6; yb = y - f * 5.4; [a.cyl('plank', x + o, yb, -.2, .07, 2.4, OAK, 6) for o in (-2, 2)]; a.rod('plank', (x - 2, yb, 2), (x + 2, yb, 2), .02, CREAM, 4); [a.box('paint', x - 1.4 + k * .95, yb, 1.05 + (k % 2) * .25, .7, .03, .9 - (k % 2) * .25, ((.96, .94, .88), (.7, .3, .24), (.94, .92, .86), (.36, .5, .62))[k]) for k in range(4)]
    done(a, 4)
terrace('pl_row', 0, -1); terrace('ex_row', -24, 1)
# the shops: fishmonger, baker, coal merchant. Awnings and shutters are separate, because they come and go with the stock
SHOPS = ((-7, (.32, .56, .64), 'wash', (.9, .95, .96)), (0, (.66, .2, .14), 'wash', (1, .9, .72)), (7, (.24, .32, .3), 'brick', (.86, .64, .54)))
a = Asset('pl_street'); a.box('concrete', 0, -4.6, -.3, 21.6, 3.2, .36, (.88, .84, .76))
for u, c, m, w in SHOPS:
    a.box(m, u, 0, -.4, 7, 6.4, 5.4, w); y = -3.2
    a.box('paint', u, y - .04, .1, 6.7, .16, 3.1, c).box('glass', u + .9, y - .1, .95, 4, .12, 1.75).box('paint', u - 2.3, y - .14, .1, 1.15, .1, 2.35, tuple(q * .72 for q in c)).box('glass', u - 2.3, y - .2, 1.2, .8, .06, 1)
    [a.box('paint', u + .9 + o, y - .18, .95, .09, .08, 1.75, CREAM) for o in (-2, -.66, .66, 2)]; a.box('paint', u + .9, y - .18, .88, 4.2, .1, .1, CREAM).box('paint', u + .9, y - .18, 2.68, 4.2, .1, .1, CREAM)
    a.box('paint', u, y - .2, 3.12, 6.7, .16, .62, c).box('paint', u, y - .28, 3.68, 6.8, .3, .1, CREAM); [sash(a, u + o, y, 4, .95, .85) for o in (-1.9, 0, 1.9)]; [sash(a, u + o, -y, z, 1, 1.1) for o in (-1.6, 1.6) for z in (.95, 3.4)]
    stackpot(a, u + 3.5 if u < 7 else u + 2.9, 0, 6.5, 2, (.9, .7, .6), 3)
gable(a, 'slate', -10.5, 10.5, -3.2, 3.2, 5, 2.7, (.78, .82, .86), 'brick', (.9, .66, .54))
# the slab, the bread table and the coal bunker
for u, c in ((-7, (.86, .92, .94)), (.6, PINE)): a.box('concrete' if u < 0 else 'planks', u, -4.75, .74, 3.7, 1.7, .1, c); [a.box('plank', u + i * 1.65, -4.75 + j * .65, 0, .12, .12, .76, OAK) for i in (-1, 1) for j in (-1, 1)]
[a.box('plank', 7 + s * 1.95, -4.9, 0, .14, 2.5, .8, OAK) for s in (-1, 1)]; a.box('plank', 7, -3.72, 0, 3.9, .14, .95, OAK)
# what hangs over each door: a fish, a loaf and a scuttle
a.rod('steel', (-9.9, -3.3, 3.95), (-9.9, -4.5, 3.95), .03, IRON, 5).ball('paint', -9.9, -4.1, 3.62, .26, (.7, .82, .88), (.5, 1.7, .8), 2).rod('steel', (-2.9, -3.3, 3.95), (-2.9, -4.5, 3.95), .03, IRON, 5).ball('paint', -2.9, -4.1, 3.62, .26, (.86, .58, .28), (.6, 1.5, .8), 2).rod('steel', (4.1, -3.3, 3.95), (4.1, -4.5, 3.95), .03, IRON, 5).cyl('paint', 4.1, -4.1, 3.36, .2, .42, (.36, .34, .36), 10, r2=.28)
done(a, 3)
for i, (u, c, m, w) in enumerate(SHOPS):
    a = Asset('sh_aw%d' % i); T = ((.3, .56, .68), (.78, .26, .18), (.3, .46, .4))[i]
    for k in range(10): x = u - 3.25 + k * .65; q = T if k % 2 else (.97, .94, .86); a.poly('paint', [(x, -3.3, 3.1), (x + .65, -3.3, 3.1), (x + .65, -5.75, 2.42), (x, -5.75, 2.42), (x + .65, -5.75, 2.16), (x, -5.75, 2.16)], [(0, 1, 2, 3), (3, 2, 4, 5)], q); a.poly('paint', [(x, -3.3, 3.06), (x + .65, -3.3, 3.06), (x + .65, -5.75, 2.38), (x, -5.75, 2.38)], [(3, 2, 1, 0)], tuple(v * .8 for v in q))
    [a.rod('steel', (u + s * 3.2, -3.3, 2.1), (u + s * 3.2, -5.7, 2.4), .03, IRON, 5) for s in (-1, 1)]; done(a, 0)
a = Asset('sh_shut'); [a.box('plank', .9 - 1.75 + i * .5, -3.42, .92, .48, .08, 1.8, (.62, .54, .42)) for i in range(8)]; a.box('plank', .9, -3.5, 1.2, 4, .06, .12, OAK).box('plank', .9, -3.5, 2.3, 4, .06, .12, OAK); done(a, 0)
COALC = [(.3, .32, .4), (.36, .37, .44), (.26, .28, .35)]
a = Asset('u_coal'); [a.ball('concrete', rn.uniform(-.34, .34), rn.uniform(-.34, .34), .2 + rn.uniform(0, .16), .27, rn.choice(COALC), (1, 1, .85), 1) for i in range(7)]; done(a, 0, ao=False)
a = Asset('u_flour'); a.ball('strap', 0, 0, .18, .3, (.94, .88, .74), (1.35, .92, .62), 2).cyl('strap', .42, 0, .14, .08, .1, (.94, .88, .74), 8, 'X', r2=.13); done(a, 0, ao=False)
a = Asset('u_loaf'); a.ball('paint', 0, 0, .1, .15, (.86, .56, .28), (1.3, .9, .75), 2); done(a, 0, ao=False)
# parts made in a workshop beforehand, left on the ground beside the section they're for
def pipes(a):
    for i in range(3): a.rod('paint', (-1.2, -.2 + i * .2, .1), (.7, -.2 + i * .2, .1), .075, (.74, .44, .26), 8).rod('paint', (.7, -.2 + i * .2, .1), (1.1, -.2 + i * .2, .75), .075, (.74, .44, .26), 8).cyl('steel', -1.2, -.2 + i * .2, .1, .12, .06, (.8, .64, .3), 10, 'X')
    for x in (-.8, .3): a.box('plank', x, 0, 0, .12, .75, .05, OAK).ring('paint', x, 0, .12, .3, .02, CREAM, 'X', 10)
part('u_pipes', pipes)
part('u_loom', lambda a: [a.ring('paint', 0, 0, .06 + i * .07, .62 - i * .05, .05, c, 'Z', 18) for i, c in enumerate(((.86, .3, .2), (.9, .7, .24), (.28, .5, .62)))] + [a.box('paper', .62 * math.cos(q), .62 * math.sin(q), .2, .22, .02, .16, CREAM, rot=q) for q in (.4, 2.4, 4.5)])
part('u_holes', lambda a: [a.box('steel', 0, 0, .04 + i * .09, 2.3, 1, .06, (.62, .5, .44), rot=i * .05) for i in range(3)] + [a.cyl('dark', -1.05 + i * .3, s * .42, .28, .045, .012, WHITE, 8) for i in range(8) for s in (-1, 1)])
part('u_pots', lambda a: [a.cyl('paint', x, y, 0, .2, .42, c, 12).cyl('paint', x, y, .42, .17, .012, d, 12) for x, y, c, d in ((-.3, 0, (.78, .8, .8), RED), (.2, .15, (.78, .8, .8), RED), (.05, -.32, (.78, .8, .8), CREAM))] + [a.rod('plank', (.2, .15, .3), (.42, .2, .8), .025, PINE, 6)])
# a robot that holds on to the hull and welds along the seam, and the mast that lights her up at night
def crawler(a):
    a.box('steel', 0, 0, .22, 1.3, .9, .5, (.93, .66, .16), bev=.08).box('dark', 0, -.47, .4, .7, .03, .2, WHITE).cyl('lamp', .45, .1, .72, .09, .16, (1, .45, .2), 10)
    for x in (-.42, .42): a.cyl('dark', x, .5, .22, .22, .14, WHITE, 12, 'Y').cyl('dark', x, -.5, .22, .22, .14, WHITE, 12, 'Y')
    a.rod('steel', (0, .2, .7), (0, .75, 1.25), .08, (.93, .66, .16), 8).rod('steel', (0, .75, 1.25), (0, 1.25, .9), .06, IRON, 8).cyl('steel', 0, 1.3, .78, .05, .2, (.8, .82, .84), 8)
part('crawler', crawler)
def flood(a):
    a.box('concrete', 0, 0, 0, 1.5, 1.5, .5); lattice(a, (0, 0, .5), (0, 0, 15), .9, (.2, .34, .36), 9); a.box('steel', 0, 0, 15, 3.4, .5, .25, IRON).box('steel', 0, 0, 16.2, 3.4, .5, .2, IRON)
    for x in (-1.2, 0, 1.2):
        for z in (15.35, 16.5): a.box('steel', x, .1, z, .95, .5, .75, (.2, .22, .24), tilt=('X', -.35)).box('lamp', x, .42, z + .02, .8, .06, .6, (1, .95, .8), tilt=('X', -.35))
part('flood', flood)
part('mach_sim', lambda a: [a.box('plank', 0, 0, 0, 3.2, 1, 1, OAK, bev=.05).box('steel', 0, .1, 1, 3, .7, .1, IRON)] + [a.box('dark', x, .55, 1.25, 1.35, .1, .95, WHITE, rot=r).box('screen', x, .48, 1.32, 1.2, .03, .8, rot=r) for x, r in ((-1.35, .35), (0, 0), (1.35, -.35))] + [a.ring('plank', 0, -.62, 1.15, .42, .05, OAK, 'Y', 16)] + [a.rod('plank', (-.5 * math.cos(q), -.62, 1.15 - .5 * math.sin(q)), (.5 * math.cos(q), -.62, 1.15 + .5 * math.sin(q)), .025, OAK, 5) for q in (0, .785, 1.57, 2.36)])
# what people hold while they work. Handles run along y, away from the palm. A mug stands upright
part('t_hammer', lambda a: a.rod('plank', (0, -.09, 0), (0, .36, 0), .026, PINE, 6).cyl('steel', 0, .35, -.13, .05, .19, (.5, .52, .54), 8).cyl('steel', 0, .35, .06, .038, .07, (.5, .52, .54), 6))
part('t_spanner', lambda a: a.box('steel', 0, .13, -.012, .045, .42, .024, (.66, .68, .7)).box('steel', -.05, .38, -.016, .04, .12, .032, (.66, .68, .7)).box('steel', .05, .38, -.016, .04, .12, .032, (.66, .68, .7)).box('steel', 0, .33, -.016, .14, .05, .032, (.66, .68, .7)))
part('t_saw', lambda a: a.box('plank', 0, 0, -.07, .035, .13, .16, (.72, .44, .24)).poly('steel', [(.006, .06, -.08), (.006, .62, -.03), (.006, .62, .02), (.006, .06, .07), (-.006, .06, -.08), (-.006, .62, -.03), (-.006, .62, .02), (-.006, .06, .07)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (3, 2, 6, 7)], (.8, .82, .84)))
part('t_brush', lambda a: a.rod('steel', (0, -.06, 0), (0, .3, 0), .016, IRON, 5).cyl('paint', -.16, .33, 0, .062, .32, (.96, .93, .84), 10, 'X').cyl('plank', 0, -.05, -.02, .03, .05, OAK, 6))
part('t_cable', lambda a: [a.ring('paint', 0, .06 + i * .03, -.13, .15 - i * .008, .017, c, 'Y', 14) for i, c in enumerate(((.86, .3, .2), (.9, .7, .24), (.28, .5, .62)))])
part('t_rivet', lambda a: a.cyl('steel', 0, .02, -.06, .04, .1, IRON, 8).cyl('steel', 0, .3, -.03, .055, .46, (.62, .64, .66), 8, 'Y').cyl('steel', 0, .6, -.01, .035, .16, (.8, .82, .84), 8, 'Y').rod('dark', (0, -.05, -.05), (.05, -.42, .12), .02, WHITE, 6))
part('t_torch', lambda a: a.rod('steel', (0, -.12, 0), (0, .36, .02), .024, IRON, 6).rod('steel', (0, .36, .02), (0, .5, -.09), .018, (.86, .62, .3), 6).cyl('lamp', 0, .52, -.125, .034, .05, (.75, .9, 1), 8).rod('dark', (0, -.12, 0), (.06, -.45, .12), .018, WHITE, 6))
part('t_wrench', lambda a: a.cyl('steel', 0, 0, -.08, .034, .18, IRON, 8).box('steel', 0, .16, -.02, .11, .34, .12, (.86, .5, .16), bev=.02).cyl('steel', 0, .4, .04, .035, .14, (.8, .82, .84), 8, 'Y').rod('dark', (0, 0, -.08), (.05, -.38, .06), .018, WHITE, 6))
part('t_gun', lambda a: a.box('steel', 0, .06, -.1, .035, .07, .16, IRON).cyl('steel', 0, .16, -.01, .028, .32, (.8, .82, .84), 8, 'Y').cyl('paint', 0, .12, .04, .07, .13, (.86, .3, .2), 10))
part('t_beard', lambda a: a.box('paint', 0, .085, .035, .17, .05, .09, (.9, .89, .85), bev=.024).box('paint', 0, .1, .0, .09, .035, .05, (.9, .89, .85), bev=.016))
# a box of tools beside the ship, and the electric truck that brings parts to her by itself
part('toolbox', lambda a: [a.box('paint', 0, 0, .08, 1.3, .6, .62, (.78, .24, .18), bev=.03).box('steel', 0, -.02, .7, 1.34, .64, .07, (.62, .18, .14)).rod('steel', (-.42, 0, .8), (.42, 0, .8), .03, IRON, 6)] + [a.box('steel', x, -.31, .16 + i * .18, .58, .02, .14, (.84, .32, .24)).box('steel', x, -.33, .23 + i * .18, .2, .02, .025, IRON) for x in (-.32, .32) for i in range(3)] + [a.cyl('dark', x, y, .06, .06, .06, WHITE, 8, 'Y') for x in (-.5, .5) for y in (-.26, .26)])
part('etruck', lambda a: [a.box('paint', 0, 0, .28, 2.5, 1.25, .16, (.93, .92, .86), bev=.05).box('plank', .12, 0, .44, 2.1, 1.1, .03, PINE).box('paint', -1.12, 0, .44, .22, 1.1, .5, (.2, .5, .56), bev=.05).box('lamp', -1.24, 0, .66, .03, .8, .07, (.8, 1, .95)).cyl('lamp', -1.12, .4, .98, .06, .12, (1, .6, .2), 8)] + [a.cyl('dark', x, y, .24, .24, .16, WHITE, 12, 'Y') for x in (-.8, .8) for y in (-.6, .6)])
part('t_mug', lambda a: a.cyl('paint', 0, 0, -.05, .058, .13, (.96, .93, .86), 10).cyl('paint', 0, 0, .075, .048, .008, (.5, .32, .2), 10).ring('paint', .075, 0, .015, .035, .011, (.96, .93, .86), 'Y', 8))
part('i_loaf', lambda a: a.ball('paint', 0, 0, 0, .15, (.86, .56, .28), (1.5, .9, .8), 2)); part('i_sack', lambda a: a.ball('strap', 0, 0, .06, .3, (.46, .43, .42), (.95, .8, 1.1), 2)); part('i_parcel', lambda a: a.box('paint', 0, 0, -.05, .42, .2, .12, (.94, .92, .86), bev=.03))
a = Asset('pl_poster'); [a.box('plank', x, 0, -.4, .22, .3, 5, OAK) for x in (-3.5, 0, 3.5)]; [a.rod('plank', (x, .1, 3), (x, 1.5, 0), .08, OAK, 5) for x in (-3.5, 3.5)]; a.box('plank', 0, 0, 1, 7.6, .16, 3.5, CREAM).box('paint', 0, 0, 4.5, 7.9, .4, .16, RED).box('paint', 0, 0, .92, 7.9, .34, .14, RED)
for s in (-1, 1):
    e = lambda k: s * (.085 + k * .012); flat = lambda c, P, k: a.poly('paint', [(x, e(k), z) for x, z in P], [tuple(range(len(P)))] if s < 0 else [tuple(range(len(P)))[::-1]], c)
    flat((.96, .78, .5), [(-3.7, 1.1), (3.7, 1.1), (3.7, 4.4), (-3.7, 4.4)], 1); flat((.98, .9, .7), [(1.9 + .62 * math.cos(t * math.pi / 9), 3.5 + .62 * math.sin(t * math.pi / 9)) for t in range(18)], 2); flat((.16, .42, .46), [(-3.7, 1.1), (3.7, 1.1), (3.7, 1.95), (-3.7, 1.95)], 2)
    flat((.72, .18, .12), [(-2.5, 1.5), (1.3, 1.5), (2.3, 2.65), (1.2, 2.35), (-2.7, 2.35)], 3); flat((.95, .92, .84), [(-1.9, 2.35), (.5, 2.35), (.3, 2.95), (-1.7, 2.95)], 3); flat((.9, .7, .3), [(-1.1, 2.95), (-.5, 2.95), (-.55, 3.8), (-1.15, 3.8)], 3); flat((.12, .16, .24), [(-1.13, 3.55), (-.53, 3.55), (-.55, 3.8), (-1.15, 3.8)], 4); flat((.93, .95, .92), [(-3.7, 1.42), (3.7, 1.3), (3.7, 1.4), (-3.7, 1.52)], 4)
    flat((.97, .93, .84), [(-1.2, 3.8), (-.6, 3.85), (-1.6, 4.2), (-2.8, 4.1), (-3.3, 3.8), (-2.2, 3.85)], 2)
done(a, 1)
# ---- somewhere warm to wait: glass on three sides, a bench, tea, and a model of a ship in a case
a = Asset('pl_front'); FR = (.86, .9, .82); a.box('concrete', 0, 0, -.4, 8.4, 5.6, .55, STONE).box('planks', 0, 0, .15, 7.8, 5, .06, PINE).box('brick', 0, 2.4, .2, 7.8, .22, 2.9, (.9, .66, .54)); [a.box('brick', s * 3.8, 0, .2, .2, 5, .8, (.9, .66, .54)).box('glass', s * 3.8, 0, 1, .06, 4.9, 1.9) for s in (-1, 1)]; [a.box('brick', s * 2.6, -2.4, .2, 2.4, .2, .8, (.9, .66, .54)).box('glass', s * 2.6, -2.4, 1, 2.4, .06, 1.9) for s in (-1, 1)]
[a.box('paint', x, y, .2, .16, .16, 2.9, FR) for x in (-3.8, -1.4, 1.4, 3.8) for y in (-2.4, 2.4)]; [a.box('paint', x, y, 1, w, d, .1, FR) for x, y, w, d in ((-2.6, -2.4, 2.4, .2), (2.6, -2.4, 2.4, .2), (-3.8, 0, .2, 4.8), (3.8, 0, .2, 4.8))]; [a.box('paint', x, -2.4, 1, .08, .12, 1.95, FR) for x in (-3, -2.2, 2.2, 3)]; [a.box('paint', s * 2.6, -2.4, 2.35, 2.4, .11, .07, FR).box('paint', s * 3.8, 0, 2.35, .11, 4.8, .07, FR) for s in (-1, 1)]; [a.box('paint', s * 3.8, -1.6 + i * .8, 1, .12, .08, 1.95, FR) for s in (-1, 1) for i in range(5)]; a.box('paint', 0, 0, 3, 8.1, 5.3, .16, FR); gable(a, 'slate', -4.1, 4.1, -2.7, 2.7, 3.14, 1.5, WHITE, 'wash', CREAM); a.box('paint', 0, -2.95, 3.0, 4.4, .1, .62, TEAL).box('bronze', 0, -3.02, 3.12, 3.9, .04, .06, (1, .9, .7)).box('bronze', 0, -3.02, 3.48, 3.9, .04, .06, (1, .9, .7))
a.box('plank', -2.7, 1.8, .2, 1.8, .5, .5, OAK).box('plank', -2.7, 2.1, .7, 1.8, .1, .6, OAK).box('plank', 2.9, 1.5, .2, 1.2, .8, .8, OAK).cyl('steel', 2.7, 1.5, 1, .13, .26, (.8, .82, .82), 10).cyl('paint', 3.1, 1.4, 1, .06, .1, CREAM, 8).cyl('paint', 3.25, 1.6, 1, .06, .1, CREAM, 8)
a.box('plank', 0, 1.5, .2, 1.9, .7, .8, OAK).box('glass', 0, 1.5, 1, 1.9, .7, .8).box('paint', 0, 1.5, 1.12, 1.4, .24, .18, RED, bev=.04).box('paint', -.15, 1.5, 1.3, .6, .18, .14, CREAM).cyl('paint', -.1, 1.5, 1.44, .06, .2, (.9, .7, .3), 8); a.cyl('plank', 3.3, -3.1, .1, .3, .4, OAK, 10).ball('leaf', 3.3, -3.1, .8, .42, WHITE, (1, 1, 1), 1).cyl('plank', -3.3, -3.1, .1, .3, .4, OAK, 10).ball('leaf', -3.3, -3.1, .8, .42, WHITE, (1, 1, 1), 1); done(a, 1.4)
# ---- the propeller foundry: a pit of sand to pour into, a furnace with a chimney through the roof, and rails for the trolley out of the east end
PB = (.86, .62, .5); PG = (.24, .4, .4); a = Asset('pl_prop'); a.box('concrete', 0, 0, -.3, 18.9, 10, .4, (.74, .7, .64))
a.box('brick', 0, 4.75, .1, 18.6, .36, 6.6, PB).box('brick', -9.15, 0, .1, .36, 9.7, 6.6, PB).box('concrete', 0, 4.75, 6.6, 18.9, .6, .16, (.9, .87, .8)); [sash(a, x, 4.66, z, 1.7, 1.7, 'x') for x in (-3.6, -.6, 2.4, 5.4, 8) for z in (1.3, 4)]; sash(a, -9.1, -2.6, 1.6, 1.6, 2, 'y')
[a.box('steel', x, -4.75, .1, .3, .3, 6.5, PG).box('concrete', x, -4.75, 0, .6, .6, .3, STONE) for x in (-9.1, -4.6, 0, 4.6, 9.1)]; a.box('steel', 9.1, 4.75, .1, .3, .3, 6.5, PG).box('steel', 0, -4.75, 6.3, 18.6, .26, .5, PG).box('steel', 9.1, 0, 6.3, .26, 9.7, .5, PG); [a.rod('steel', (x + s * .1, -4.75, 5.2), (x + s * 1.2, -4.75, 6.4), .08, PG, 5) for x, s in ((-9.1, 1), (-4.6, -1), (-4.6, 1), (0, -1), (0, 1), (4.6, -1), (4.6, 1), (9.1, -1))]
[a.box('steel', 0, y, 5.86, 18.2, .2, .26, IRON) for y in (-4.4, 4.4)]                                                                                # what the hoist runs on
a.cyl('brick', -1.4, -.5, 0, 3.15, .42, (.8, .5, .4), 28).cyl('paper', -1.4, -.5, .02, 2.86, .42, (.3, .19, .1), 28)
a.cyl('brick', -6.7, 1.9, 0, 1.6, 1.1, (.72, .46, .38), 18).cyl('steel', -6.7, 1.9, 1.1, 1.35, 4.2, (.42, .36, .34), 18).cyl('steel', -6.7, 1.9, 5.3, 1.35, .9, (.38, .33, .31), 18, r2=.62).cyl('steel', -6.7, 1.9, 6.2, .6, 5, (.36, .31, .3), 14).cyl('steel', -6.7, 1.9, 11, .74, .3, (.3, .27, .26), 14)
[a.ring('steel', -6.7, 1.9, z, 1.37, .07, (.28, .26, .26), 'Z', 18) for z in (1.6, 3, 4.6)]; a.box('ember', -5.62, 1.3, 1.5, .5, .46, .5, WHITE, rot=-.5).box('ember', -6.9, .52, .4, .7, .2, .4)
a.poly('steel', [(-5.4, 1.45, 1.35), (-5.1, 1, 1.35), (-3.3, .1, .72), (-3.6, .5, .72), (-5.4, 1.45, 1.65), (-5.1, 1, 1.65), (-3.3, .1, 1), (-3.6, .5, 1)], [(0, 1, 2, 3), (0, 3, 7, 4), (1, 5, 6, 2)], (.32, .29, .28)); [a.rod('steel', (x, y, 0), (x, y, z), .06, IRON, 5) for x, y, z in ((-4.4, .7, 1.05), (-3.7, .35, .8))]
[a.box('steel', 5.5, -.5 + s * .7, .08, 7.8, .1, .1, (.6, .56, .52)) for s in (-1, 1)]; [a.box('plank', 2 + i * .92, -.5, .06, .26, 2, .08, OAK) for i in range(9)]
a.ball('paper', -7.6, -3.3, -.1, 1.25, (.33, .21, .11), (1, .85, .62), 2); a.rod('plank', (-6.9, -3.8, .1), (-6.5, -3.4, 1.5), .035, PINE, 5)
for i in range(3):
    for j in range(4 - i): a.box('bronze', -8.3 + j * .34 + i * .17, -.9, .1 + i * .18, .28, .9, .17, (1, .9, .74))
[a.poly('plank', [(x, 4.5, 1.2), (x + .5, 4.5, 1.7), (x + .62, 4.5, 2.7), (x + .3, 4.5, 3.3), (x - .1, 4.5, 2.6)], [(4, 3, 2, 1, 0)], [PINE, OAK][i % 2]) for i, x in enumerate((-4.9, -2.3, .7, 3.7))]    # old wooden patterns of blades
a.box('plank', 7.6, 3.9, .1, 2, .8, 1, OAK).box('steel', 7.2, 3.9, 1.1, .5, .4, .2, IRON).cyl('steel', 8.1, 3.9, 1.1, .16, .3, (.8, .3, .2), 10); [a.cyl('lamp', x, 0, 5.3, .24, .3, WHITE, 10).cyl('steel', x, 0, 5.6, .36, .14, (.24, .4, .36), 12, r2=.12).rod('steel', (x, 0, 5.6), (x, 0, 6.6), .025, IRON, 4) for x in (-3.4, 4.4)]; done(a, 1.4)
a = Asset('roof_prop'); gable(a, 'corr', -9.35, 9.35, -4.8, 4.8, 6.75, 2.5, (.74, .5, .42), 'brick', PB)
for s in (-1, 1):
    for i in range(4): x = -3 + i * 3.1; q = lambda y: 6.75 - .1 + 2.6 * (1 - abs(y) / 5.25) + .1; a.poly('glass', [(x - 1, s * 4, q(4)), (x + 1, s * 4, q(4)), (x + 1, s * 1.6, q(1.6)), (x - 1, s * 1.6, q(1.6))], [(0, 1, 2, 3)] if s < 0 else [(3, 2, 1, 0)], WHITE)
[a.cyl('steel', x, 0, 9.05, .42, .8, (.5, .52, .5), 12).cyl('steel', x, 0, 9.95, .62, .3, (.44, .46, .45), 12, r2=.1) for x in (0, 5)]; done(a, 1.4)
a = Asset('gantry'); [a.box('steel', s * .5, 0, 0, .2, 8.9, .42, (.86, .66, .26)) for s in (-1, 1)]; [a.cyl('steel', s * .5, y, .06, .2, .16, IRON, 12, 'Y') for s in (-1, 1) for y in (-4.4, 4.4)]; a.box('steel', 0, -.5, .4, 1.3, 1, .4, (.3, .28, .28)).cyl('steel', -.5, -.5, .3, .26, 1, IRON, 12, 'X'); done(a, 1.4)
# four metres across, turning about x. World and pictures scale it to suit the ship
a = Asset('screw'); BZ = (1, .94, .82); a.cyl('bronze', -.02, 0, 0, .46, .9, BZ, 20, 'X').cyl('bronze', -.72, 0, 0, .12, .5, BZ, 20, 'X', r2=.45).cyl('steel', .5, 0, 0, .3, .2, IRON, 14, 'X')
for q in range(4):
    V = [[], []]
    for i in range(9):
        t = i / 8; r = .36 + 1.64 * t; th = q * math.pi / 2 + .32 * t ** 1.6; ph = math.atan2(3.1, 2 * math.pi * r); w = 1.5 * math.sin(math.pi * (.16 + .8 * t)) ** .62; T = Vector((0, -math.sin(th), math.cos(th))); X = Vector((1, 0, 0)); C = Vector((0, math.cos(th) * r, math.sin(th) * r))
        for g, s in ((0, 1), (1, -1)): V[g].append([C + (X * math.sin(ph) + T * math.cos(ph)) * (e * w) + (X * math.cos(ph) - T * math.sin(ph)) * (s * .085 * (1 - .65 * t) * (1 - (2 * e) ** 2)) for e in (-.5, -.3, -.1, .1, .3, .5)])
    for g in (0, 1):
        P = [p for r in V[g] for p in r]; F = [(i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6) for i in range(8) for j in range(5)]; a.poly('bronze', P, F if g else [f[::-1] for f in F], BZ)
export(a, sub=0, reach=2, ground=False, smooth=50)
a = Asset('bogie'); a.box('plank', 0, 0, .56, 5.2, 1.7, .2, (.62, .46, .32)); [a.box('steel', 0, y, .36, 5, .16, .24, IRON) for y in (-.6, .6)]; [a.cyl('steel', x, y, .38, .38, .16, (.36, .34, .34), 16, 'Y') for x in (-1.8, 1.8) for y in (-.72, .72)]; [a.rod('steel', (x, -.8, .38), (x, .8, .38), .07, IRON, 6) for x in (-1.8, 1.8)]
[a.poly('plank', [(s * .5, y, .76), (s * 1.5, y, .76), (s * 1.5, y, 1.5), (s * 1.2, y, 1.5), (s * .5, y + d, .76), (s * 1.5, y + d, .76), (s * 1.5, y + d, 1.5), (s * 1.2, y + d, 1.5)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (1, 5, 6, 2)], OAK) for s in (-1, 1) for y, d in ((-.7, .3), (.4, .3))]; a.ring('steel', 2.7, 0, .5, .16, .04, IRON, 'Y', 10); done(a, 1.4)
# ---- the land behind: the farm and its beasts, the mill, the quarry, and the canal between them. X is forward for anything that moves, and a place's front faces -Y
def beast(a, L, H, col, leg, r=.36, w=1):
    a.ball('cloth', 0, 0, H, r, col, (L / r / 2, .95 * w, 1.05), 2); [a.rod('plank', (x * L * .36, y * r * .5, 0), (x * L * .36, y * r * .5, H), .07, leg, 5) for x in (-1, 1) for y in (-1, 1)]
def horse(a, x, y, col=(.42, .28, .18), mane=(.16, .11, .08)):
    a.ball('cloth', x, y, 1.42, .5, col, (1.75, .82, .95), 2).rod('cloth', (x + .62, y, 1.6), (x + 1.2, y, 2.35), .23, col, 8).ball('cloth', x + 1.42, y, 2.32, .23, col, (1.6, .8, .85), 1).box('cloth', x + .82, y, 1.85, .5, .1, .5, mane, tilt=('Y', -.9)).rod('cloth', (x - .85, y, 1.6), (x - 1.1, y, .9), .08, mane, 5)
    [a.rod('cloth', (x + u, y + v, 0), (x + u, y + v, 1.3), .1, col if i % 3 else mane, 6) for i, (u, v) in enumerate(((-.62, -.2), (-.55, .2), (.6, -.2), (.68, .2)))]; a.ring('plank', x + .55, y, 1.62, .42, .08, (.3, .16, .1), 'X', 10)
a = Asset('f_team'); horse(a, 3.2, -.55); horse(a, 3.1, .55, (.55, .42, .3)); [a.rod('plank', (2.4, y, 1.2), (.4, y * .5, .7), .03, IRON, 4) for y in (-.95, -.15, .15, .95)]; a.ball('cloth', -1.5, 0, 1.12, .3, (.3, .36, .3), (.9, 1.05, 1.5)).ball('skin', -1.45, 0, 1.75, .17, (.85, .65, .5)).cyl('hat', -1.45, 0, 1.84, .27, .05, (.72, .6, .36), 10).cyl('hat', -1.45, 0, 1.88, .16, .14, (.72, .6, .36), 10)
[a.rod('cloth', (-1.5, y, .1), (-1.5, y, .8), .1, (.25, .22, .2), 6) for y in (-.14, .14)]; [a.rod('plank', (-1.4, y, 1.2), (-.1, y * .6, .75), .04, OAK, 5) for y in (-.3, .3)]; export(a, reach=2)
a = Asset('f_tractor'); a.box('paint', .75, 0, .75, 2.1, .8, .85, (.04, .2, .06), bev=.08).box('paint', -.7, 0, .7, 1.2, 1.2, .5, (.04, .2, .06)).cyl('steel', 1.2, .22, 1.6, .06, .9, IRON, 8).box('steel', 1.82, 0, .8, .06, .7, .7, (.1, .1, .1)); [a.cyl('dark', -.7, y, .85, .85, .4, WHITE, 18, 'Y').cyl('paint', -.7, y * 1.05, .85, .45, .42, (.7, .42, .03), 14, 'Y').cyl('dark', 1.35, y * .85, .48, .48, .26, WHITE, 14, 'Y').cyl('paint', 1.35, y * .87, .48, .25, .28, (.7, .42, .03), 12, 'Y') for y in (-.82, .82)]
[a.box('paint', -.72, y, 1.72, 1.2, .5, .08, (.04, .2, .06)) for y in (-.82, .82)]; driver(a, -.75, 1.15); a.ring('steel', -.05, 0, 1.75, .22, .03, IRON, 'X', 10); export(a, reach=2)
a = Asset('f_plough'); a.box('steel', -.9, 0, .55, 2.2, .12, .12, (.45, .1, .06)); [a.box('steel', -.3 - i * .55, -.6 + i * .6, .05, .5, .08, .55, (.62, .62, .6), rot=.5, tilt=('X', .4)) for i in range(3)]; a.box('steel', -.9, 0, .55, .12, 1.9, .1, (.45, .1, .06), rot=.6); [a.cyl('steel', -1.7, y, .3, .3, .08, IRON, 12, 'Y') for y in (-.7, .7)]; export(a, ao=False)
a = Asset('f_drill'); a.box('paint', -1.1, 0, .75, .9, 2.8, .6, (.5, .09, .04)).box('plank', -1.1, 0, 1.35, 1, 2.9, .06, OAK); [a.cyl('steel', -1.1, y, .55, .55, .12, (.65, .45, .1), 14, 'Y') for y in (-1.55, 1.55)]; [a.rod('steel', (-1.2, -1.2 + i * .4, .75), (-1.5, -1.2 + i * .4, .06), .04, IRON, 5) for i in range(7)]; a.box('steel', -.4, 0, .6, 1, .1, .1, IRON); export(a, ao=False)
a = Asset('f_reaper'); a.box('paint', -1.2, 0, .5, 1.4, 2.4, .3, (.5, .09, .04)).box('plank', -1.6, 0, .8, .9, 2.4, .1, OAK).box('steel', -.45, 0, .12, .2, 2.9, .1, (.7, .7, .68)); [a.cyl('steel', -1.3, y, .5, .5, .14, (.65, .45, .1), 14, 'Y') for y in (-1.35, 1.35)]; a.box('steel', -.3, 0, .6, .9, .1, .1, IRON); export(a, ao=False)
a = Asset('f_reel'); [a.box('plank', math.cos(i * 1.257) * .75, 0, math.sin(i * 1.257) * .75 - .04, .1, 2.7, .08, (.85, .72, .5)) for i in range(5)]; [a.rod('plank', (0, y, 0), (math.cos(i * 1.257) * .75, y, math.sin(i * 1.257) * .75), .03, OAK, 4) for i in range(5) for y in (-1.2, 1.2)]; export(a, ao=False)
a = Asset('f_combine'); a.box('paint', -.4, 0, .9, 4.2, 2.3, 1.9, (.5, .28, .02), bev=.12).box('glass', 1.9, 0, 1.6, 1.1, 1.9, 1.5).box('paint', 1.9, 0, 3.1, 1.3, 2.1, .12, (.5, .28, .02)).box('paint', 2.9, 0, .15, .9, 3.3, .6, (.5, .06, .03)).box('steel', -.6, 0, 2.8, 2.4, 1.7, .4, (.4, .4, .38)).rod('steel', (-.8, 1.1, 2.6), (-1.6, 3, 3.4), .16, (.5, .28, .02), 8); [a.cyl('dark', 1.3, y, .85, .85, .5, WHITE, 18, 'Y').cyl('dark', -1.8, y * .8, .5, .5, .35, WHITE, 14, 'Y') for y in (-1.25, 1.25)]; export(a, reach=2)
a = Asset('f_sheep'); beast(a, 1.15, .62, (.88, .85, .76), (.12, .1, .09), .34, 1.15); a.ball('cloth', .72, 0, .86, .17, (.14, .12, .11), (1.35, .85, 1), 1); [a.ball('cloth', .6, y, .95, .07, (.14, .12, .11), (.7, 1.6, .5), 1) for y in (-.18, .18)]; export(a, ao=False)
a = Asset('f_cow'); a.box('cloth', 0, 0, .75, 1.9, .78, .85, (.42, .2, .12), bev=.16).box('cloth', .1, 0, .9, .7, .8, .72, (.9, .86, .78), bev=.08).box('cloth', 1.25, 0, 1.2, .62, .4, .44, (.42, .2, .12), bev=.08).box('cloth', 1.55, 0, 1.2, .1, .34, .26, (.9, .8, .72)).rod('cloth', (.85, 0, 1.3), (1.1, 0, 1.45), .24, (.42, .2, .12), 7).ball('cloth', -.55, 0, .72, .2, (.85, .6, .52), (1, 1, .8), 1); [a.rod('cloth', (x, y, 0), (x, y, .85), .1, (.9, .86, .78), 6) for x in (-.75, .75) for y in (-.26, .26)]; [a.rod('plank', (1.15, y * .5, 1.62), (1.22, y, 1.8), .035, CREAM, 5) for y in (-.32, .32)]; a.rod('cloth', (-.95, 0, 1.5), (-1.05, 0, .7), .035, (.3, .15, .1), 5); export(a, ao=False)
a = Asset('f_stook'); [a.cyl('plank', math.cos(i * 1.57) * .3, math.sin(i * 1.57) * .3, 0, .2, 1.1, (.95, .74, .3), 7, r2=.26) for i in range(4)]; a.ball('plank', 0, 0, 1.2, .42, (.98, .78, .34), (1, 1, .6), 1); export(a, ao=False)
a = Asset('f_bale'); a.cyl('plank', 0, 0, .75, .75, 1.3, (.82, .7, .34), 16, 'Y'); [a.ring('plank', 0, y, .75, .76, .03, (.55, .45, .2), 'Y', 14) for y in (-.35, .35)]; export(a, ao=False)
FC = (.92, .88, .78); a = Asset('pl_farm'); a.box('concrete', 1, -8, -.4, 38, 13, .46, (.5, .44, .36))
shed2(a, -11, 0, 11, 7, 5.2, 'wash', FC, 'slate', WHITE, 2.4, 'x', 0); [sash(a, x, 3.5, z, 1.1, 1.3) for x in (-14.6, -11, -7.4) for z in (1, 3.2)]
[a.box('glass', x, -3.53, z, 1.1, .08, 1.3).box('plank', x, -3.56, z - .1, 1.3, .1, .1, CREAM).box('plank', x, -3.57, z, .07, .06, 1.3, CREAM) for x in (-14.6, -7.4) for z in (1, 3.2)]; a.box('glass', -11, -3.53, 3.2, 1.1, .08, 1.3).box('paint', -11, -3.55, .1, 1.1, .12, 2.2, (.1, .28, .08)).box('slate', -11, -4.1, 2.5, 2, 1.2, .12, WHITE); [a.box('brick', x, 0, 7, .9, .9, 2, WHITE) for x in (-15.6, -6.4)]
shed2(a, 8, 1, 17, 9, 5.6, 'plank', (.2, .12, .09), 'tile', (.95, .8, .72), 4.2, 'x', 0); a.box('dark', 8, -3.55, .1, 4.4, .1, 4.6, (.5, .45, .4)); [a.box('plank', 8 + s_ * 3.4, -3.7, .1, 2.3, .12, 4.6, (.34, .07, .04)) for s_ in (-1, 1)]; [a.rod('plank', (8 + s_ * 2.35, -3.8, .2), (8 + s_ * 4.45, -3.8, 4.6), .07, CREAM, 4) for s_ in (-1, 1)]
a.cyl('plank', 21.5, 1, .1, 2.2, 2.6, (.9, .74, .36), 18, r2=2.5).cyl('plank', 21.5, 1, 2.7, 2.7, 1.9, (.78, .62, .3), 18, r2=.2)
[a.box('concrete', x, -14.3, -.3, w, .5, 1.3, (.8, .76, .66)) for x, w in ((-12.5, 11), (12, 16))]; [a.box('concrete', x, y, -.3, .5, 13, 1.3, (.8, .76, .66)) for x, y in ((-18, -8), (20, -8))]; a.box('plank', -2.6, -10.5, .1, 3, 1.1, .7, (.5, .4, .3)).box('glass', -2.6, -10.5, .72, 2.7, .8, .06, (.5, .7, .75)); [a.cyl('steel', 14.4 + i * .75, -11.6, .06, .28, .85, (.72, .74, .74), 10, r2=.2) for i in range(4)]; done(a)
a = Asset('f_mill'); a.cyl('wash', 0, 0, -1, 3.7, 11, (.95, .92, .84), 12, r2=2.35).cyl('concrete', 0, 0, -1, 4, 1.6, (.75, .7, .6), 12).cyl('planks', 0, 0, 3.6, 4.7, .16, (.75, .62, .48), 16).ball('paint', 0, 0, 10, 2.5, (.06, .09, .11), (1, 1, .85), 2).box('plank', 2.4, 0, 10.4, 1.6, .5, .5, OAK).rod('plank', (-1.8, 0, 11), (-4.6, 0, 11.2), .12, CREAM); [a.box('plank', -4.6, math.sin(i * 1.05) * .6, 11.2 + math.cos(i * 1.05) * .6 - .3, .1, .3, 1, CREAM, tilt=('X', -i * 1.05)) for i in range(6)]
[a.rod('plank', (math.cos(i * .785) * 4.5, math.sin(i * .785) * 4.5, 3.7), (math.cos(i * .785) * 4.5, math.sin(i * .785) * 4.5, 4.8), .06, CREAM, 5).rod('plank', (math.cos(i * .785) * 4.5, math.sin(i * .785) * 4.5, 4.75), (math.cos(i * .785 + .785) * 4.5, math.sin(i * .785 + .785) * 4.5, 4.75), .05, CREAM, 5) for i in range(8)]; a.box('paint', 0, -3.5, .3, 1.3, .3, 2.3, (.34, .05, .03)); [a.box('glass', 0, y, z, .8, .12, 1, WHITE) for y, z in ((-3.02, 5.4), (-2.6, 7.6))]; done(a, 0)
a = Asset('f_sails'); [(a.rod('plank', (0, 0, 0), (0, math.cos(q) * 7.6, math.sin(q) * 7.6), .13, CREAM, 6), [a.rod('plank', (.05, math.cos(q) * r_ - math.sin(q) * .15, math.sin(q) * r_ + math.cos(q) * .15), (.25, math.cos(q) * r_ - math.sin(q) * 1.7, math.sin(q) * r_ + math.cos(q) * 1.7), .035, CREAM, 4) for r_ in (1.8, 2.8, 3.8, 4.8, 5.8, 6.8, 7.5)], a.poly('sail', [(.1, math.cos(q) * r_ - math.sin(q) * w_, math.sin(q) * r_ + math.cos(q) * w_) for r_, w_ in ((1.8, .2), (7.5, .2), (7.5, 1.65), (1.8, 1.65))], [(0, 1, 2, 3)], (.93, .86, .72))) for q in (.4, .4 + math.pi / 2, .4 + math.pi, .4 + math.pi * 1.5)]; a.cyl('steel', 0, 0, 0, .3, .7, IR, 10, 'X'); export(a, ao=False)
# the quarry: three steps of pale stone cut into the hill, a crane and a hut. The canal basin is in front of it
a = Asset('pl_quarry'); ST = [(.86, .8, .68), (.78, .72, .61), (.92, .86, .74), (.7, .66, .57)]
RK = [(.42, .36, .275), (.36, .32, .25), (.47, .41, .31), (.31, .28, .225), (.4, .335, .24)]; qr = random.Random(23)
def qbench(y, z0, z1, w, back):
    """one step of the face: rock that's come away in slabs, some standing further out than others, with a ledge on top"""
    X_ = [-w / 2]
    while X_[-1] < w / 2 - 2.5: X_.append(X_[-1] + qr.uniform(1.6, 3.4))
    X_[-1] = w / 2; cv = lambda x: x * x * .009; L_ = [z0, z0 + (z1 - z0) * .42, z1]; P_ = []
    for x in X_: o = qr.uniform(-.75, .75); P_.append([(x + qr.uniform(-.25, .25) * (k > 0), y + cv(x) + o + k * .35 + qr.uniform(-.3, .3), z + (qr.uniform(-.35, .35) if k else 0)) for k, z in enumerate(L_)])
    for p, q in zip(P_, P_[1:]):
        for k in (0, 1): c = RK[qr.randrange(5)]; a.poly('wash', [p[k], q[k], q[k + 1], p[k + 1]], [(0, 1, 2), (0, 2, 3)] if qr.random() < .5 else [(0, 1, 3), (1, 2, 3)], c)
        g_ = qr.random() < .5; a.poly('grass' if g_ else 'wash', [p[2], q[2], (q[2][0], y + back + cv(q[2][0]), q[2][2] + .1), (p[2][0], y + back + cv(p[2][0]), p[2][2] + .1)], [(0, 1, 2), (0, 2, 3)], (.97, .97, .97) if g_ else (.5, .44, .34))
    for x in X_[1:-1]:
        if qr.random() < .7: s_ = qr.uniform(.5, 1.3); a.box('wash', x, y + cv(x) - qr.uniform(.4, 1.6), z0 - .15, s_ * 1.3, s_, s_ * .8, RK[qr.randrange(5)], rot=qr.random() * 3, bev=.12 * s_)
qbench(9, -.6, 3.6, 43, 6); qbench(13.4, 3.4, 6.7, 36, 6); qbench(17.6, 6.5, 9, 27, 7)
[a.box('concrete', qr.uniform(-15, 17), qr.uniform(1, 5.5), -.1, qr.uniform(.7, 1.6), qr.uniform(.6, 1.2), qr.uniform(.5, 1), ST[qr.randrange(4)], rot=qr.random() * 3, bev=.05) for i in range(20)]
# the floor: beaten stone dust, with ruts where the carts go
F_ = [(math.cos(i * math.pi / 14) * (23 + qr.uniform(-1.4, 1.4)), 1.5 + math.sin(i * math.pi / 14) * (13 + qr.uniform(-.8, .8)), .07) for i in range(28)]; a.poly('wash', F_ + [(0, 1, .1)], [(i, (i + 1) % 28, 28) for i in range(28)], (.43, .37, .28)); a.box('wash', 0, 1, -1.5, 38, 18, 1.52, (.4, .35, .27))
[a.box('wash', 3 + s_ * .8, -4, .06, .3, 12, .03, (.33, .28, .21)) for s_ in (-1, 1)]
a.ball('grass', 0, 27.5, -1, 1, (.97, .97, .97), (31, 13, 9.6), 4).ball('grass', -23.5, 17, -1, 1, (.93, .95, .95), (9, 13, 6), 3).ball('grass', 23.5, 17, -1, 1, (.97, 1, .98), (9, 13, 5.6), 3)
shed2(a, -16, -5, 6, 4.4, 3, 'plank', (.42, .3, .2), 'corr', (.5, .36, .3), 1.4, 'x', 0); done(a)
a = Asset('u_stone'); a.box('concrete', 0, 0, 0, 1.25, .85, .7, (.92, .86, .74), bev=.06); done(a, 0, ao=False)
a = Asset('f_barge'); hx = [(-7.6, 1.3), (-6.4, 1.5), (5.4, 1.5), (7.2, .75), (7.9, .06)]; NV = (.02, .06, .11)                      # a narrowboat, water at 0
n_ = len(hx); a.poly('paint', [(x, w_ * s_, z) for s_ in (-1, 1) for z in (-.55, .85) for x, w_ in hx], [f for s_ in (0, 1) for i in range(n_ - 1) for f in [((s_ * 2 * n_ + i, s_ * 2 * n_ + i + 1, s_ * 2 * n_ + n_ + i + 1, s_ * 2 * n_ + n_ + i) if s_ == 0 else (s_ * 2 * n_ + i + 1, s_ * 2 * n_ + i, s_ * 2 * n_ + n_ + i, s_ * 2 * n_ + n_ + i + 1))]], NV).poly('paint', [(-7.6, -1.3, -.55), (-7.6, 1.3, -.55), (-7.6, 1.3, .85), (-7.6, -1.3, .85)], [(1, 0, 3, 2)], NV)
a.poly('planks', [(x, w_ * s_, .1) for s_ in (-1, 1) for x, w_ in hx], [(i, i + 1, n_ + i + 1, n_ + i) for i in range(n_ - 1)], (.6, .48, .36)); [a.box('paint', -.5, s_ * 1.48, .72, 12, .1, .16, (.6, .08, .04)) for s_ in (-1, 1)]; a.box('paint', -4.9, 0, .1, 3.4, 2.3, 1.75, (.02, .16, .08), bev=.06).box('paint', -4.9, 0, 1.85, 3.7, 2.5, .1, (.55, .4, .12)); [a.box('paint', -4.9 + o, s_ * 1.17, .95, .95, .06, .5, CREAM).box('glass', -4.9 + o, s_ * 1.2, 1.02, .75, .06, .36) for o in (-.8, .8) for s_ in (-1, 1)]
a.cyl('steel', -4.2, .6, 1.9, .1, .75, IR, 8).cyl('paint', -5.6, -.5, 1.95, .2, .35, (.6, .08, .04), 10, r2=.26).rod('plank', (-7.8, 0, 1.1), (-6.6, 0, 1.45), .05, CREAM).box('paint', -7.75, 0, -.4, .4, .08, 1.5, (.6, .08, .04)); driver(a, -7, .75, (.18, .25, .3)); export(a, reach=2)
a = Asset('f_gate'); a.box('plank', .0, 1.15, -4.4, .3, 2.3, 4.9, (.2, .16, .13)).box('plank', 0, 1.15, .42, .34, 2.4, .2, CREAM).box('plank', 0, -1.1, .62, .34, 4.6, .3, (.1, .08, .07)).box('plank', 0, -3.1, .6, .38, .7, .36, CREAM); [a.box('plank', .18, 1.15, z, .1, 2.3, .22, (.3, .24, .19)) for z in (-3.6, -2.4, -1.2, -.2)]; export(a, ao=False)      # one leaf, hinged at 0 with its beam behind
a = Asset('f_roller'); GR = (.03, .12, .06); a.cyl('steel', 2, 0, .7, .7, 1.5, (.55, .55, .53), 20, 'Y').cyl('paint', .5, 0, 1.55, .5, 2.6, GR, 16, 'X').cyl('steel', 1.6, 0, 2, .16, 1.5, IR, 10).cyl('steel', 1.6, 0, 3.4, .22, .2, (.65, .42, .1), 10).box('paint', -1.2, 0, .8, 1.5, 1.3, 1, GR); [a.cyl('steel', -.9, y, .95, .95, .42, (.55, .55, .53), 22, 'Y').cyl('paint', -.9, y * 1.02, .95, .35, .44, (.5, .06, .03), 12, 'Y') for y in (-.9, .9)]
[a.rod('steel', (x, y, 1.6), (x, y, 3.1), .04, IR, 5) for x in (-1.9, .1) for y in (-.8, .8)]; a.box('corr', -.9, 0, 3.1, 2.8, 2.2, .1, (.35, .33, .3)).box('paint', 1.95, 0, 1.45, .3, .3, .7, GR).cyl('steel', .3, -.75, 1.6, .5, .1, (.6, .4, .1), 14, 'Y'); driver(a, -1.2, 1.4); export(a, reach=2)
a = Asset('f_hut'); shed2(a, 0, 0, 3.4, 3, 2.5, 'wash', FC, 'slate', WHITE, 1.3, 'x', 0); a.box('paint', 0, -1.54, .05, .9, .1, 1.9, (.02, .07, .12)).box('brick', 1.1, 0, 3.2, .5, .5, 1, WHITE); done(a, 0)

# ---- the city over the water: what goes up when your ships call there. Seen from a mile off or from a camera among them, so each is light. All are about 24 m wide, facing the river
STONE, BUFFS = (.62, .56, .44), (.5, .4, .26)
def rows(a, w, d, z0, h, f, c=WHITE, gap=.45): [a.box('pane', 0, 0, z0 + i * f, w + .24, d + .24, f * gap, c) for i in range(int(h / f))]
def lobby(a, w, d, c): a.box('concrete', 0, 0, -1.6, w + 2, d + 2, 1.9, c)
a = Asset('c_ware'); lobby(a, 24, 16, STONE)
for x in (-6, 6): gable(a, 'slate', x - 6, x + 6, -8, 8, 13, 4, WHITE, 'brick', WHITE, axis='y', e=.3); a.box('brick', x, 0, 0, 12, 16, 13, (1, .86, .76)); [a.box('pane', x + o, -8.08, z, 1.5, .1, 1.7) for o in (-3.6, 3.6) for z in (1.6, 5, 8.4)]; [a.box('plank', x, -8.1, z, 2.2, .1, 2.4, (.16, .3, .26)) for z in (.4, 4.6, 8.8)]; a.box('steel', x, -9.2, 13.4, .3, 2.6, .3, IRON).rod('steel', (x, -10.2, 13.4), (x, -10.2, 9), .06, IRON, 4)
[a.box('pane', sg * 12.05, y, z, .1, 1.5, 1.7) for sg in (-1, 1) for y in (-5, 0, 5) for z in (1.6, 5, 8.4)]; export(a, ao=False)
a = Asset('c_house'); lobby(a, 24, 9, STONE); a.box('brick', 0, 0, 0, 24, 9, 7.6, (1, .9, .82)); gable(a, 'slate', -12, 12, -4.5, 4.5, 7.6, 3.6, WHITE, 'brick', WHITE)
[a.box('pane', x + o, sg * 4.55, z, 1.2, .1, 1.6) for x in (-9, -3, 3, 9) for o in (-1.3, 1.3) for z in (1.3, 4.8) for sg in (-1, 1) if not (z < 2 and o > 0 and sg < 0)]; [a.box('paint', x + 1.3, -4.58, .1, 1.1, .1, 2.4, c) for x, c in zip((-9, -3, 3, 9), ((.4, .04, .03), (.02, .12, .2), (.03, .2, .1), (.45, .28, .03)))]; [a.box('brick', x, 0, 9.8, 1.6, .9, 2.6) for x in (-12, -6, 0, 6, 12)]; export(a, ao=False)
a = Asset('c_shop'); lobby(a, 24, 18, STONE); a.box('brick', 0, 0, 0, 24, 18, 5, (1, .8, .66)); vault(a, 'pane', -12, 12, -9, 9, 5, 7, WHITE, 12, .2, 'pane', WHITE); [a.ring('steel', x, 0, 5, 9.05, .16, (.03, .16, .13), 'X', 36) for x in (-12, -6, 0, 6, 12)]
[a.box('sail', x, -9.9, 2.9, 3.6, 2, .1, c, tilt=('X', .35)).box('pane', x, -9.06, .6, 3, .1, 2.2) for x, c in zip((-9, -4.5, 0, 4.5, 9), ((.6, .06, .04), CREAM, (.03, .2, .2), CREAM, (.6, .06, .04)))]; export(a, ao=False)
a = Asset('c_hotel'); lobby(a, 25, 17, STONE); a.box('wash', 0, 0, 0, 24, 16, 25, (.7, .6, .46)); rows(a, 24, 16, 6.1, 20, 3.3, WHITE, .62); [a.box('pane', x, sg * 8.06, .7, 2.9, .1, 2.9) for x in (-4.8, 4.8) for sg in (-1, 1)]; a.box('pane', 0, 8.06, .7, 2.9, .1, 2.9).box('pane', 0, -8.06, .3, 3.2, .1, 3.3).box('steel', 0, -8.12, .3, .12, .08, 3.3, (.4, .28, .08)); a.box('wash', 0, 0, 4.2, 24.8, 16.8, .5, CREAM).box('wash', 0, 0, 24.6, 25.2, 17.2, .8, CREAM); [a.box('wash', x, 0, 4.6, .9, 16.5, 20, (.7, .6, .46)) for x in (-12, -7.2, -2.4, 2.4, 7.2, 12)]; [a.box('wash', x, 0, 4.6, .3, 16.4, 20, (.74, .65, .5)) for x in (-9.6, -4.8, 0, 4.8, 9.6)]; [a.box('wash', 0, y, 4.6, 24.4, .9, 20, (.7, .6, .46)) for y in (-4, 0, 4)]; [a.box('wash', 0, 0, 5 + i * 3.3, 24.5, 16.5, 1.1, (.7, .6, .46)) for i in range(6)]
hip(a, 'slate', -12, 12, -8, 8, 25.4, 5, WHITE, .3, .5); [a.cyl('wash', x, -7.4, 0, 2.7, 28, (.74, .65, .5), 12).ball('copper', x, -7.4, 28, 2.8, WHITE, (1, 1, 1.15), 2).rod('steel', (x, -7.4, 30.6), (x, -7.4, 34), .1, IRON, 4) for x in (-11.4, 11.4)]; a.box('glow', 0, -8.5, 26, 12, .2, 1.4, (1, .75, .4)).box('sail', 0, -10, 3.8, 7, 3.4, .2, (.5, .05, .04)); [a.rod('steel', (x, -11.5, .1), (x, -11.5, 3.9), .09, IRON, 6) for x in (-3.2, 3.2)]; export(a, ao=False)
a = Asset('c_office'); lobby(a, 24, 20, STONE)
for w, d, z, h in ((24, 20, 0, 20), (17, 15, 20, 14), (11, 11, 34, 9)): a.box('concrete', 0, 0, z, w, d, h, (.6, .54, .42)); rows(a, w, d, z + 1.6, h - 2, 3.4, WHITE, .5); [a.box('concrete', x, 0, z, 1, d + .5, h + .8, (.66, .6, .48)) for x in [-w / 2 + .5 + i * (w - 1) / 5 for i in range(6)]]; [a.box('concrete', 0, y, z, w + .5, 1, h + .8, (.66, .6, .48)) for y in (-d / 2 + .5, 0, d / 2 - .5)]
a.box('concrete', 0, 0, 43, 6.4, 6.4, 6, (.66, .6, .48)); a.box('pane', 0, 0, 44.4, 6.6, 6.6, 3).cyl('copper', 0, 0, 49, 4.4, 7, WHITE, 4, r2=.2, rot=math.pi / 4).rod('steel', (0, 0, 55), (0, 0, 60), .1, IRON, 4); export(a, ao=False)
# the same offices in red brick with a water tank on top, and in pale stone with a dome
a = Asset('c_office1'); lobby(a, 24, 20, STONE); RB = (.8, .56, .46)
for x, w, d, h in ((-7.5, 8.6, 19, 40), (7.5, 8.6, 19, 40), (0, 7, 13, 44)): a.box('brick', x, 0, 0, w, d, h, RB); [a.box('pane', x + o, sg * d / 2, z * 3.5 + 1.6, 1.5, .16, 1.9, WHITE) for o in (-2.2, 0, 2.2) for sg in (-1, 1) for z in range(int(h / 3.5))]; a.box('concrete', x, 0, h, w + .8, d + .8, 1, (.7, .64, .5)).box('concrete', x, 0, 4.6, w + .3, d + .3, .5, (.7, .64, .5)).box('concrete', x, 0, h - 5, w + .3, d + .3, .4, (.7, .64, .5))
[a.box('pane', sg * 11.8, -7 + q * 3.5, z * 3.5 + 1.6, .16, 1.5, 1.9, WHITE) for sg in (-1, 1) for q in range(5) for z in range(11)]; [a.rod('steel', (2.2 * math.cos(q), 2.2 * math.sin(q), 45), (2 * math.cos(q), 2 * math.sin(q), 48), .16, IRON, 4) for q in (.8, 2.4, 3.9, 5.5)]; a.cyl('plank', 0, 0, 48, 2.6, 4, (.4, .3, .2), 12).cyl('plank', 0, 0, 52, 2.9, 1.7, (.3, .24, .18), 12, r2=.1); export(a, ao=False)
a = Asset('c_office2'); lobby(a, 24, 20, STONE); PS = (.8, .74, .6); a.box('wash', 0, 0, 0, 23, 19, 34, PS); [a.box('pane', x, 0, 5.6, 1.7, 19.2, 25, WHITE) for x in [-9.6 + i * 2.75 for i in range(8)]]; [a.box('pane', 0, y, 5.6, 23.2, 1.7, 25, WHITE) for y in (-6.6, -3.3, 0, 3.3, 6.6)]; [a.box('wash', 0, 0, 8.3 + i * 3.6, 23.4, 19.4, .9, PS) for i in range(6)]
a.box('wash', 0, 0, 4.4, 23.9, 19.9, .7, CREAM).box('wash', 0, 0, 31, 24.4, 20.4, 1, CREAM).box('wash', 0, 0, 34, 18, 14, 4, PS); [a.box('pane', x, sg * 9.54, .4, 2.6, .1, 3.4, WHITE) for x in (-8, -4, 0, 4, 8) for sg in (-1, 1)]; a.cyl('wash', 0, 0, 38, 5.4, 5, PS, 16).cyl('pane', 0, 0, 39, 5.5, 3, WHITE, 16).cyl('wash', 0, 0, 43, 5.9, .6, CREAM, 16).ball('copper', 0, 0, 43.4, 5.3, WHITE, (1, 1, 1.05), 2).rod('steel', (0, 0, 48.6), (0, 0, 55), .12, IRON, 4); export(a, ao=False)
a = Asset('c_garden'); lobby(a, 24, 20, STONE)
for i in range(13): r = i * .16; a.box('pane', 0, 0, i * 4.4, 17, 14, 4, WHITE, rot=r).box('wash', 0, 0, i * 4.4 + 3.9, 20, 17, .5, CREAM, rot=r); [a.ball('leaf', (9 * math.cos(r + k) - 0), (7.6 * math.sin(r + k)), i * 4.4 + 5.2, 1.5 + (i * 7 + j) % 3 * .3, (.3, .42, .16), (1.2, 1.2, .8), 1) for j, k in enumerate((.6, 2.4, 3.8, 5.6)) if (i + j) % 3 or i > 11]
export(a, ao=False)
# flats with balconies, an office block, a tower of glass in two parts, and one that turns as it goes up
PALE = (.7, .66, .56); a = Asset('c_slab'); lobby(a, 24, 14, STONE); a.box('wash', 0, 0, 0, 22, 11, 46, PALE); [a.box('pane', x, 0, 3.4, 4.2, 11.3, 41, WHITE) for x in (-8, -2.7, 2.7, 8)]; [a.box('wash', 0, 0, z * 3.4 + 2.6, 21, 14, .3, PALE).box('wash', 0, 0, z * 3.4 + 2.9, 21, 14.1, .7, (.4, .56, .56)) for z in range(13)]; a.box('wash', -4, 0, 46, 6, 7, 3.4, PALE).cyl('wash', 6, 0, 46, 1.9, 2.6, (.5, .5, .46), 10); export(a, ao=False)
a = Asset('c_block'); lobby(a, 20, 20, STONE); a.box('pane', 0, 0, 0, 16, 16, 62, WHITE); [a.box('concrete', x, y, 0, 1.6, 1.6, 64, PALE) for x in (-8, 8) for y in (-8, 8)]; [a.box('concrete', x, sg * 8.1, 0, .5, .4, 62, PALE).box('concrete', sg * 8.1, x, 0, .4, .5, 62, PALE) for x in (-4.8, -1.6, 1.6, 4.8) for sg in (-1, 1)]; [a.box('concrete', 0, 0, z, 16.5, 16.5, 1, PALE) for z in range(5, 62, 7)]; a.box('concrete', 0, 0, 62, 17.4, 17.4, 2, PALE).box('steel', 0, 0, 64, 7, 7, 4, IRON).rod('steel', (0, 0, 68), (0, 0, 84), .22, (.5, .06, .04), 5).ball('glow', 0, 0, 84, .5, (1, .2, .12), n=1); export(a, ao=False)
a = Asset('c_block1'); lobby(a, 20, 20, STONE); BZ = (.44, .34, .24); [(a.box('pane', x, y, 0, 9, 16, h, WHITE), [a.box('wash', x, y, z, 9.3, 16.3, 1, BZ) for z in range(4, h, 4)], a.box('wash', x, y, h, 9.6, 16.6, 1.4, BZ), [a.box('wash', x + q * 4.5, y + r * 8, 0, .8, .8, h, BZ) for q in (-1, 1) for r in (-1, 1)]) for x, y, h in ((-4.6, .8, 64), (4.6, -.8, 52))]; a.box('wash', 0, 0, 0, 1.6, 12, 58, PALE).box('steel', -4.6, .8, 65, 4, 6, 3, IRON); export(a, ao=False)
a = Asset('c_glass'); lobby(a, 24, 20, STONE); [(a.box('pane', x, y, 0, w, d, h, WHITE), [a.box('wash', x, y, z, w + .3, d + .3, .5, (.62, .7, .72)) for z in range(6, h, 12)], [a.box('wash', x + q * w / 2, y + r * d / 2, 0, .7, .7, h + 2, (.62, .7, .72)) for q in (-1, 1) for r in (-1, 1)], a.box('wash', x, y, h, w + .3, d + .3, 1.6, (.62, .7, .72))) for x, y, w, d, h in ((-3.5, 1, 14, 16, 118), (6, -1, 9, 15, 88))]; a.rod('steel', (-3.5, 1, 119), (-3.5, 1, 134), .3, IRON, 5).ball('glow', -3.5, 1, 134, .6, (1, .2, .12), n=1); export(a, ao=False)
a = Asset('c_twist'); lobby(a, 24, 20, STONE); [a.box('pane', 0, 0, i * 5.6, 21 - i * .32, 14 - i * .2, 4.9, WHITE, rot=i * .07).box('wash', 0, 0, i * 5.6 + 4.9, 21.8 - i * .32, 14.8 - i * .2, .7, CREAM, rot=i * .07) for i in range(17)]; export(a, ao=False)
# what stands there anyway: the ferry's landing stage, the town hall, the pleasure pier and its wheel
a = Asset('c_stage'); a.box('plank', 0, 0, .5, 12, 30, .9, OAK).box('plank', 0, -20, .2, 34, 10, 1.1, OAK); [a.cyl('steel', x, y, -7, .5, 9, IRON, 8) for x in (-15, -5, 5, 15) for y in (-24, -16)]; a.box('wash', 0, 4, 1.4, 8, 12, 4, CREAM).box('pane', 0, 4, 2.6, 8.1, 11, 1.7); gable(a, 'copper', -4, 4, -2, 10, 5.4, 2, WHITE, 'wash', CREAM, axis='y'); [a.cyl('steel', x, -24, 1.3, .08, 3.6, IRON, 6).ball('lamp', x, -24, 5, .3, WHITE, n=1) for x in (-14, -7, 0, 7, 14)]; export(a, ao=False)
a = Asset('c_hall'); lobby(a, 30, 20, STONE); a.box('concrete', 0, 0, 0, 30, 18, 14, (.7, .64, .5)); rows(a, 30, 18, 1.4, 12, 5.6, WHITE, .5); [a.box('concrete', x, 0, 0, 1.2, 18.8, 14.4, (.74, .68, .54)) for x in range(-15, 16, 5)]; a.box('concrete', 0, -11, 0, 14, 4.6, 1.2, STONE); [a.cyl('concrete', x, -11.6, 1.2, .7, 10, (.78, .72, .58), 10) for x in (-6, -3.6, -1.2, 1.2, 3.6, 6)]; gable(a, 'concrete', -7.6, 7.6, -13, -8, 11.4, 3.4, (.7, .64, .5), 'concrete', (.7, .64, .5), axis='y', e=.1)
a.cyl('concrete', 0, 0, 14, 7, 6, (.74, .68, .54), 16).cyl('pane', 0, 0, 16, 7.1, 2.8, WHITE, 16).ball('copper', 0, 0, 20, 7.2, WHITE, (1, 1, 1.05), 3).cyl('concrete', 0, 0, 27, 1.6, 3, (.74, .68, .54), 10).ball('copper', 0, 0, 30, 1.6, WHITE, n=2).rod('steel', (0, 0, 31), (0, 0, 37), .12, IRON, 5); clock(a, 0, -9.4, 11, 1.4, 'Y'); export(a, ao=False)
a = Asset('c_pier'); a.box('plank', 0, -46, 1.6, 9, 92, .7, OAK); [a.rod('steel', (x, -y, -8), (x, -y, 1.7), .22, IRON, 6) for x in (-3.8, 3.8) for y in range(6, 92, 12)]; [a.rod('steel', (-3.8 * sg, -y, -4), (3.8 * sg, -y, 1.4), .09, IRON, 4) for sg in (1, -1) for y in range(6, 92, 12)]; a.box('plank', 0, -104, 1.6, 34, 26, .7, OAK); [a.rod('steel', (x, -y, -8), (x, -y, 1.7), .25, IRON, 6) for x in (-15, -5, 5, 15) for y in (94, 104, 114)]
a.cyl('wash', 0, -108, 2.3, 7, 5, CREAM, 14).cyl('pane', 0, -108, 3.4, 7.1, 2.4, WHITE, 14).cyl('copper', 0, -108, 7.3, 8, 3, WHITE, 14, r2=1).ball('copper', 0, -108, 10.6, 1.5, WHITE, n=2); [a.cyl('steel', sg * 4.2, -y, 2.3, .07, 3.4, IRON, 5).ball('lamp', sg * 4.2, -y, 5.9, .32, WHITE, n=1) for sg in (-1, 1) for y in range(4, 92, 11)]; [a.box('sail', x, -98, 4, 3.4, 3.4, .1, c, tilt=('X', .3)).box('plank', x, -98, 2.3, 3, 2, 1.6, CREAM) for x, c in ((-12, (.6, .06, .04)), (12, (.03, .2, .3)))]; export(a, ao=False)
a = Asset('c_wheel'); [(a.ring('steel', 0, y, 0, 20, .3, CREAM, 'Y', 32), a.ring('glow', 0, y * 1.12, 0, 20.4, .16, (1, .8, .45), 'Y', 32), [a.rod('steel', (0, y, 0), (20 * math.cos(i * math.pi / 8), y, 20 * math.sin(i * math.pi / 8)), .1, CREAM, 4) for i in range(16)]) for y in (-1.6, 1.6)]; a.cyl('steel', 0, 0, 0, 1, 5, IRON, 12, 'Y'); export(a, ao=False)
a = Asset('c_car'); a.box('paint', 0, 0, -2.6, 2.2, 2.4, 1.2, (.55, .06, .04), bev=.2).box('sail', 0, 0, -.5, 2.6, 2.8, .2, CREAM); [a.rod('steel', (x, y, -1.5), (x, y, -.4), .05, IRON, 4) for x in (-1, 1) for y in (-1, 1)]; export(a, ao=False)
a = Asset('c_legs'); [a.rod('steel', (x, y, 0), (0, y * .7, 23), .45, CREAM, 8) for x in (-9, 9) for y in (-3.4, 3.4)]; [a.rod('steel', (-5, y * .87, 10), (5, y * .87, 10), .2, CREAM, 6) for y in (-3.4, 3.4)]; export(a, ao=False)
# trams for each age
def tramcar(a, y0, L, c, two=0):
    [a.box('steel', x, 0, .25, 2.4, 1.9, .5, IRON) for x in (-L * .28, L * .28)]; a.box('paint', 0, 0, .7, L, 2.5, 1.1, c, bev=.12).box('pane', 0, 0, 1.8, L - .8, 2.44, 1.1).box('paint', 0, 0, 2.9, L, 2.56, .24, CREAM)
    if two: a.box('paint', 0, 0, 3.1, L - .6, 2.5, .8, c).box('pane', 0, 0, 3.9, L - 1.4, 2.44, 1).box('paint', 0, 0, 4.9, L - .4, 2.6, .26, CREAM)
a = Asset('c_tram0'); tramcar(a, 0, 6.4, (.4, .03, .02)); [a.box('plank', x, 0, 3.2, .5, 2, .5, OAK) for x in (-1.8, 0, 1.8)]
for y in (-.6, .6): a.ball('paint', 5.6, y, 1.45, .5, (.12, .06, .03), (1.9, .8, .95), 2).rod('paint', (6.3, y, 1.7), (6.9, y, 2.4), .2, (.12, .06, .03), 6).ball('paint', 7.05, y, 2.45, .24, (.1, .05, .03), (1.5, .8, .8), 1); [a.rod('paint', (5.6 + dx, y + dy, 1.2), (5.6 + dx, y + dy, 0), .1, (.08, .04, .02), 5) for dx in (-.65, .65) for dy in (-.2, .2)]
export(a, ao=False)
a = Asset('c_tram1'); tramcar(a, 0, 9.4, (.45, .04, .03), 1); a.rod('steel', (0, 0, 5.1), (-3, 0, 7), .06, IRON, 5); export(a, ao=False)
a = Asset('c_tram2'); [a.box('paint', x, 0, .4, 8, 2.6, 2.9, (.8, .84, .84), bev=.4).box('pane', x, 0, 1.5, 7.6, 2.66, 1.3).box('glow', x, 0, .7, 7.8, 2.68, .14, (.4, 1, .85)) for x in (-8.4, 0, 8.4)]; [a.box('steel', x, 0, .7, .6, 2.2, 2.2, (.1, .1, .1)) for x in (-4.2, 4.2)]; export(a, ao=False)
# the bridge, in parts. A length of deck is 20 m along x with the road at 0; a tower stands on the river bed with the road going through it at 60; a pier is 1 m high, to be stretched
BC = (.42, .1, .05); a = Asset('c_deck'); a.box('steel', 0, 0, -3.8, 20, 15, 3, BC).box('concrete', 0, 0, -.8, 20, 13.4, .8, (.42, .4, .37)); [a.box('steel', 0, y, 0, 20, .3, 1, BC) for y in (-7.2, 7.2)]; [a.box('paint', x, 0, .01, 3.4, .22, .02, CREAM) for x in (-7, 0, 7)]; [a.cyl('steel', -9, y, 0, .12, 7, IRON, 5).ball('lamp', -9, y * .82, 7, .42, WHITE, n=1).rod('steel', (-9, y, 7), (-9, y * .82, 7), .1, IRON, 4) for y in (-7.2, 7.2)]; export(a, ao=False)
a = Asset('c_tower'); a.box('concrete', 0, 0, -14, 22, 38, 18, (.5, .46, .38)); [a.box('steel', 0, y, 4, 8, 5.4, 154, BC).box('steel', 0, y, 156, 9.4, 6.8, 3, BC) for y in (-10.6, 10.6)]; [a.box('steel', 0, 0, z, 6.4, 18, 7, BC) for z in (48, 92, 128, 150)]; [a.ball('glow', 0, y, 161, .9, (1, .2, .12), n=1) for y in (-10.6, 10.6)]; export(a, ao=False)
a = Asset('c_leg'); [a.box('concrete', 0, y, 0, 3.4, 4.2, 1, (.52, .48, .4)) for y in (-4.6, 4.6)]; export(a, ao=False)
a = Asset('c_cap'); a.box('concrete', 0, 0, -6, 4.6, 16, 2.4, (.52, .48, .4)); export(a, ao=False)
# what crosses it: a lorry, a bus and a car
a = Asset('c_lorry'); a.box('paint', 1, 0, .8, 6.4, 2.4, 2.7, CREAM).box('paint', -2 + 6.9, 0, .7, 1.9, 2.4, 2.3, (.5, .06, .03), bev=.2).box('pane', 5.3, 0, 1.8, 1.2, 2.44, .9); [a.cyl('steel', x, y, .5, .5, .4, (.04, .04, .04), 10, 'Y') for x in (-1.2, 0, 4.7) for y in (-1, 1)]; export(a, ao=False)
a = Asset('c_bus'); a.box('paint', 0, 0, .5, 9.6, 2.5, 1.5, (.03, .22, .2), bev=.15).box('pane', 0, 0, 2, 9.4, 2.46, 1).box('paint', 0, 0, 3, 9.6, 2.5, .3, CREAM, bev=.1); [a.cyl('steel', x, y, .5, .5, .4, (.04, .04, .04), 10, 'Y') for x in (-3, 3) for y in (-1, 1)]; export(a, ao=False)
a = Asset('c_auto'); a.box('paint', 0, 0, .35, 4.2, 1.8, .75, (.45, .3, .04), bev=.18).box('pane', -.2, 0, 1.05, 2.3, 1.6, .6).box('paint', -.2, 0, 1.6, 2, 1.55, .1, (.45, .3, .04)); [a.cyl('steel', x, y, .35, .35, .3, (.04, .04, .04), 8, 'Y') for x in (-1.3, 1.3) for y in (-.8, .8)]; export(a, ao=False)
# someone out for a walk by the river, seen from a boat. The coat takes a colour of its own
a = Asset('c_folk'); a.cyl('wash', 0, 0, .75, .24, .8, WHITE, 7, r2=.17).cyl('cloth', 0, 0, 0, .17, .8, (.05, .06, .09), 6).ball('skin', 0, 0, 1.68, .15, (.75, .5, .36), n=1).cyl('cloth', 0, 0, 1.74, .18, .13, (.09, .07, .06), 7); export(a, ao=False)
# ---- in the air. The balloon and the airship point along x, and stand on their lowest point
RED = (.5, .05, .03); a = Asset('a_balloon'); GORES = 16
for i in range(GORES):
    P_ = [(.9, 6.2), (2.6, 8.4), (5, 11.4), (6.6, 14.8), (6.9, 17.6), (6, 20.6), (3.8, 22.8), (0, 23.8)]; q = lambda k, r, z: (math.cos(k * 2 * math.pi / GORES) * r, math.sin(k * 2 * math.pi / GORES) * r, z)
    a.poly('sail', [v for r, z in P_ for v in (q(i, r, z), q(i + 1, r, z))], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(P_) - 2)], (CREAM, RED, CREAM, (.03, .16, .24))[i % 4]).poly('sail', [q(i, 3.8, 22.8), q(i + 1, 3.8, 22.8), (0, 0, 23.8)], [(0, 1, 2)], RED)
a.box('plank', 0, 0, 0, 1.7, 1.7, 1.15, OAK, bev=.1).box('plank', 0, 0, 1.1, 1.85, 1.85, .14, (.4, .22, .1)); [a.rod('steel', (x * .8, y * .8, 1.2), (x * .75, y * .75, 6.3), .04, IRON, 4) for x in (-1, 1) for y in (-1, 1)]; a.ring('steel', 0, 0, 6.2, .95, .07, IRON, 'Z', 14).cyl('copper', 0, 0, 2.7, .22, .5, WHITE, 8); export(a, ao=False)
a = Asset('a_ship'); a.ball('sail', 0, 0, 12, 7, (.78, .74, .64), (5.1, 1, 1), 4)
for k in range(4):
    c, n_ = math.cos(k * math.pi / 2), math.sin(k * math.pi / 2); P_ = [(-23, 4.2), (-34.5, .8), (-35.5, 9.2), (-30, 9.2)]; a.poly('sail', [(x, c * r + dy * n_, 12 + n_ * r + dy * c) for dy in (-.18, .18) for x, r in P_], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (2, 1, 5, 6)], RED)
a.box('paint', 9, 0, 2.7, 13, 2.8, 2.6, (.03, .13, .19), bev=.5).box('pane', 9, 0, 3.6, 12.2, 2.9, .9).box('paint', 9, 0, 2.55, 9, .8, .25, IRON); [a.ball('steel', x, y, 5.8, 1, (.35, .3, .25), (1.7, .8, .8), 2).rod('steel', (x, y, 6), (x, y * .78, 8), .14, IRON).box('plank', x - 1.8, y, 3.9, .12, .3, 3.8, OAK) for x, y in ((-6, 6), (-6, -6), (-15, 5), (-15, -5))]; a.ring('sail', 12, 0, 12, 6.75, .12, RED, 'X', 32).ring('sail', -10, 0, 12, 6.75, .12, RED, 'X', 32).cyl('steel', 35.2, 0, 12, .5, 1.2, IRON, 8, 'X'); export(a, ao=False)
a = Asset('a_mast'); [a.rod('steel', (x * 2.6, y * 2.6, -1), (x * .5, y * .5, 11), .14, RED) for x in (-1, 1) for y in (-1, 1)]; [a.ring('steel', 0, 0, z, 3 * (1 - z / 14), .07, RED, 'Z', 4) for z in (2, 5, 8)]; a.cyl('steel', 0, 0, 11, .8, 1.6, IRON, 10).cyl('plank', 0, 0, 10.6, 1.8, .2, OAK, 12).ball('lamp', 0, 0, 13.1, .4, WHITE, n=1); export(a, ao=False)
a = Asset('a_jet'); a.cyl('paint', -1, 0, 3.6, 2, 32, CREAM, 18, 'X').ball('paint', 15, 0, 3.6, 2, CREAM, (2.1, 1, 1), 2).ball('paint', -17, 0, 4, 1.95, CREAM, (3.4, .9, .8), 2).box('paint', -2, 0, 3, 34, 4.06, .5, RED).cyl('pane', -.5, 0, 4.4, 1.83, 27, WHITE, 18, 'X').cyl('paint', -.5, 0, 4.9, 1.72, 27.2, CREAM, 18, 'X').box('pane', 17.3, 0, 4, 1.3, 2, .7)
for g in (-1, 1): f = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (2, 1, 5, 6)]; f = f if g > 0 else [t[::-1] for t in f]; a.poly('paint', [(x, y * g, z + dz) for dz in (.3, -.25) for x, y, z in ((5, 1.4, 2.6), (-3, 1.4, 2.6), (-10, 20, 4), (-7.5, 20, 4))], f, (.62, .6, .55)).poly('paint', [(x, y * g, z + dz) for dz in (.16, -.12) for x, y, z in ((-17, .6, 4.8), (-21.5, .6, 4.8), (-24.5, 7.6, 5.4), (-22.5, 7.6, 5.4))], f, (.62, .6, .55)).cyl('steel', -.2, 7 * g, 1.6, 1.15, 5, (.5, .5, .5), 14, 'X').cyl('paint', 1.9, 7 * g, 1.6, 1.22, 1.2, RED, 14, 'X').box('paint', -1, 7 * g, 2.2, 3, .3, 1, CREAM)
a.poly('paint', [(x, y, z) for y in (.2, -.2) for x, z in ((-14, 5.4), (-21.5, 5.4), (-25, 13), (-21.5, 13))], [(3, 2, 1, 0), (4, 5, 6, 7), (4, 7, 3, 0), (7, 6, 2, 3), (6, 5, 1, 2)], RED); export(a, ao=False)
a = Asset('a_taxi'); a.ball('paint', 0, 0, 1.5, 1.4, CREAM, (1.9, 1, .85), 3).ball('pane', .7, 0, 1.75, 1.3, WHITE, (1.5, .97, .75), 3).box('paint', 0, 0, .9, 4.6, .3, .2, RED); [a.rod('steel', (sx * 1.4, sy * .8, 1.9), (sx * 2.6, sy * 2.9, 2.6), .12, CREAM).ring('paint', sx * 2.6, sy * 2.9, 2.7, 1.35, .13, RED, 'Z', 20).cyl('steel', sx * 2.6, sy * 2.9, 2.62, 1.2, .04, (.42, .5, .5), 20) for sx in (-1, 1) for sy in (-1, 1)]; [a.rod('steel', (-1.6, y, .1), (1.6, y, .1), .09, IRON).rod('steel', (x, y, .1), (x * .8, y * .6, .8), .07, IRON) for y in (-1, 1) for x in (-1, 1)]; export(a, ao=False)
