# What people use of an evening: the bandstand, a table for a party, flags, rods, a football and what the band plays. Loaded by models.py
# Things somebody holds are drawn at that person's feet, facing -y
NAVY, SAGE, ROSE, GOLD = (.16, .3, .42), (.42, .56, .44), (.8, .36, .32), (.9, .68, .26); FLAGS = [ROSE, CREAM, NAVY, GOLD, SAGE]
def flags(a, p, q, sag, n):
    P = [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n - sag * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]
    for i, (u, v) in enumerate(zip(P, P[1:])):
        a.rod('strap', u, v, .015, CREAM, 3); s = [u[k] + (v[k] - u[k]) * .15 for k in range(3)]; t = [u[k] + (v[k] - u[k]) * .85 for k in range(3)]
        a.poly('sail', [s, t, ((s[0] + t[0]) / 2, (s[1] + t[1]) / 2, (s[2] + t[2]) / 2 - .42)], [(0, 1, 2), (2, 1, 0)] if 0 else [(0, 1, 2)], FLAGS[i % 5]); b = [(x, y + .012, z) for x, y, z in (s, t, ((s[0] + t[0]) / 2, (s[1] + t[1]) / 2, (s[2] + t[2]) / 2 - .42))]; a.poly('sail', b, [(2, 1, 0)], FLAGS[i % 5])
# the bandstand: eight iron posts, a tiled hat, and two steps up on the side the dancers are
a = Asset('n_stand'); a.cyl('concrete', 0, 0, 0, 3.3, .5, (.8, .72, .6), 8, rot=math.pi / 8).cyl('plank', 0, 0, .5, 3.1, .1, PINE, 8, rot=math.pi / 8)
for i in range(8):
    t = i * math.pi / 4 + math.pi / 8; x, y = math.cos(t) * 2.85, math.sin(t) * 2.85; u = t + math.pi / 4; X, Y = math.cos(u) * 2.85, math.sin(u) * 2.85
    a.cyl('paint', x, y, .6, .075, 3, SAGE, 8).ball('paint', x, y, 3.55, .13, GOLD, n=1); a.rod('paint', (x, y, 3.5), (X, Y, 3.5), .06, SAGE, 6)
    if i != 3: a.rod('paint', (x, y, 1.45), (X, Y, 1.45), .035, CREAM, 5).rod('paint', (x, y, .85), (X, Y, .85), .03, CREAM, 5); [a.rod('paint', (x + (X - x) * f, y + (Y - y) * f, .85), (x + (X - x) * f, y + (Y - y) * f, 1.45), .02, CREAM, 4) for f in (.25, .5, .75)]
    a.poly('slate', [(math.cos(t) * 3.5, math.sin(t) * 3.5, 3.55), (math.cos(u) * 3.5, math.sin(u) * 3.5, 3.55), (0, 0, 5.1)], [(0, 1, 2)], (.36, .5, .5) if i % 2 else (.8, .74, .62)); a.poly('plank', [(math.cos(t) * 3.5, math.sin(t) * 3.5, 3.53), (math.cos(u) * 3.5, math.sin(u) * 3.5, 3.53), (0, 0, 5.05)], [(2, 1, 0)], CREAM)
a.ball('paint', 0, 0, 5.2, .16, GOLD, n=1).ball('lamp', 0, 0, 3.6, .17, n=1).rod('steel', (0, 0, 3.7), (0, 0, 5), .02, IRON, 4); a.box('concrete', -3.45, 0, 0, .8, 1.9, .3, (.8, .72, .6)); export(a)
# a trestle table with a cloth on it, plates, a jug, and a cake that can be a big one
a = Asset('n_table'); a.box('sail', 0, 0, .78, 2.7, 1.1, .05, CREAM); [a.box('sail', 0, s * .56, .5, 2.7, .03, .3, CREAM) for s in (-1, 1)]; [a.box('plank', x, 0, 0, .09, .9, .78, OAK) for x in (-1, 1)]
[a.cyl('wash', x, y, .83, .13, .02, (.86, .9, .9), 10) for x in (-1.1, -.7, .75, 1.1) for y in (-.33, .33)]; a.cyl('paint', -.45, .1, .83, .1, .26, NAVY, 10); [a.cyl('glass', x, y, .83, .045, .12, WHITE, 7) for x, y in ((-.9, 0), (.95, 0), (.55, -.3))]; export(a, ao=False)
a = Asset('n_cake'); a.cyl('wash', 0, 0, 0, .3, .03, WHITE, 16).cyl('paint', 0, 0, .03, .22, .17, (.98, .9, .84), 16).ring('paint', 0, 0, .19, .21, .025, ROSE, 'Z', 14); [a.cyl('paint', math.cos(t) * .13, math.sin(t) * .13, .2, .012, .1, (NAVY, ROSE, GOLD)[i % 3], 5).ball('lamp', math.cos(t) * .13, math.sin(t) * .13, .33, .022, n=1) for i in range(6) for t in (i * 1.047,)]; export(a, ao=False)
a = Asset('n_tier'); [a.cyl('paint', 0, 0, z, r, .24, c, 18).ring('paint', 0, 0, z + .23, r - .01, .025, ROSE, 'Z', 16) for z, r, c in ((0, .42, (.98, .93, .88)), (.24, .3, (.98, .9, .84)), (.48, .18, (.98, .93, .88)))]; [a.cyl('paint', math.cos(i * .785) * .1, math.sin(i * .785) * .1, .72, .012, .12, (NAVY, ROSE, GOLD)[i % 3], 5).ball('lamp', math.cos(i * .785) * .1, math.sin(i * .785) * .1, .87, .024, n=1) for i in range(8)]; export(a, ao=False)
for i, (c, r) in enumerate(((ROSE, CREAM), (NAVY, GOLD), (SAGE, ROSE))): a = Asset(f'n_gift{i}'); a.box('paint', 0, 0, 0, .34, .26, .2, c, bev=.01).box('paint', 0, 0, -.002, .05, .265, .206, r).box('paint', 0, 0, -.002, .345, .05, .206, r).ball('paint', .04, 0, .22, .05, r, (1.3, .7, .6), 1).ball('paint', -.04, 0, .22, .05, r, (1.3, .7, .6), 1); export(a, ao=False)
# flags between two poles on the green, a shorter string for the front of a cottage, and lamps for dancing by
a = Asset('n_flags'); [a.cyl('plank', x, 0, 0, .06, 3.5, PINE, 7).ball('steel', x, 0, 3.55, .1, GOLD, n=1) for x in (-4, 4)]; flags(a, (-4, 0, 3.4), (4, 0, 3.4), .7, 14); export(a, ao=False)
a = Asset('n_string'); flags(a, (-2.7, 0, 0), (2.7, 0, 0), .45, 10); export(a, ao=False)
a = Asset('n_lamps'); [a.cyl('plank', x, 0, 0, .07, 4, PINE, 7) for x in (-5, 5)]; P = [(-5 + i, 0, 3.9 - .8 * 4 * (i / 10) * (1 - i / 10)) for i in range(11)]; [a.rod('strap', p, q, .018, IRON, 3) for p, q in zip(P, P[1:])]; [a.ball('lamp', p[0], 0, p[2] - .14, .11, n=1) for p in P[1:-1]]; export(a, ao=False)
# coats for a goal, a ball, and a rod with its line in the water
a = Asset('n_coat'); a.ball('strap', 0, 0, .1, .36, (.2, .26, .3), (1.2, .9, .42), 2).ball('strap', .2, .12, .2, .2, (.5, .34, .24), (1.3, .8, .5), 2); export(a, ao=False)
a = Asset('n_ball'); a.ball('paint', 0, 0, 0, .17, (.66, .42, .24), n=2); export(a, ao=False)
a = Asset('n_rod'); a.rod('plank', (.2, -.25, .95), (.24, -1.3, 1.75), .028, OAK, 6).rod('plank', (.24, -1.3, 1.75), (.28, -2.9, 2.75), .014, PINE, 5).rod('strap', (.28, -2.9, 2.75), (.3, -3.9, -3.3), .008, CREAM, 3).ball('paint', .3, -3.9, -3.25, .09, ROSE, n=1); a.cyl('steel', .28, -.5, 1.05, .06, .05, IRON, 8, 'X'); a.box('plank', .75, .1, 0, .42, .3, .26, (.55, .42, .26), bev=.03); export(a, ao=False)
# the band: a squeezebox, a fiddle and a drum
a = Asset('n_band0'); [a.box('paint', x, -.32, 1.02, .1, .24, .34, ROSE, bev=.02) for x in (-.2, .2)]; [a.box('strap', -.13 + i * .052, -.32, 1.04, .03, .2, .3, CREAM if i % 2 else IRON) for i in range(6)]; export(a, ao=False)
a = Asset('n_band1'); a.ball('plank', .16, -.24, 1.36, .13, (.6, .3, .14), (.75, 1.5, .4), 2).rod('plank', (.16, -.36, 1.37), (.2, -.68, 1.42), .02, OAK, 5).rod('plank', (-.12, -.5, 1.5), (.42, -.2, 1.44), .008, CREAM, 4); export(a, ao=False)
a = Asset('n_band2'); a.cyl('paint', 0, -.5, .28, .3, .4, ROSE, 16).ring('steel', 0, -.5, .3, .3, .025, GOLD, 'Z', 16).ring('steel', 0, -.5, .67, .3, .025, GOLD, 'Z', 16).cyl('sail', 0, -.5, .68, .28, .012, CREAM, 16); [a.rod('steel', (0, -.5, .3), (math.cos(t) * .3, -.5 + math.sin(t) * .3, 0), .02, IRON, 4) for t in (.5, 2.6, 4.7)]; export(a, ao=False)
# an arch of flowers, a scatter of petals, and a pram
a = Asset('n_arch'); P = [(math.cos(t) * 1.3, 0, 1.3 + math.sin(t) * 1.3) for t in (i * math.pi / 12 for i in range(13))]; P = [(1.3, 0, 0), *P, (-1.3, 0, 0)]; [a.rod('plank', p, q, .05, CREAM, 6) for p, q in zip(P, P[1:])]
for i in range(44): t = i / 43 * (len(P) - 1); k = min(int(t), len(P) - 2); f = t - k; p, q = P[k], P[k + 1]; a.ball('leaf' if i % 3 == 0 else 'paint', p[0] + (q[0] - p[0]) * f + math.sin(i * 7) * .07, math.cos(i * 5) * .12, p[2] + (q[2] - p[2]) * f + math.cos(i * 3) * .05, .13, (SAGE, ROSE, CREAM)[i % 3], n=1)
export(a, ao=False)
a = Asset('n_petal'); [a.box('paint', math.sin(i * 2.4) * .5, math.cos(i * 3.7) * .5, (i * .618 % 1) * .9, .07, .05, .012, (ROSE, CREAM, GOLD)[i % 3], rot=i, tilt=('X', i * .7)) for i in range(14)]; export(a, ao=False)
a = Asset('n_pram'); a.ball('paint', 0, -.95, .82, .34, NAVY, (.8, 1.3, .62), 2).ball('paint', 0, -1.2, .98, .3, NAVY, (.85, .7, .9), 2).ball('wash', 0, -.82, .96, .16, CREAM, (1, 1.5, .5), 1); [a.ring('steel', x, y, .26, .24, .02, CREAM, 'X', 14) for x in (-.26, .26) for y in (-1.25, -.65)]; [a.rod('steel', (x, -.62, .8), (x, -.3, 1.02), .018, CREAM, 5).rod('steel', (x, -1.25, .26), (x, -.65, .7), .018, IRON, 4).rod('steel', (x, -.65, .26), (x, -1.25, .7), .018, IRON, 4) for x in (-.24, .24)]; a.rod('steel', (-.24, -.3, 1.02), (.24, -.3, 1.02), .022, CREAM, 6); export(a, ao=False)
# the allotments: a bed with a board round it, what's in it, a spade and a shed
a = Asset('n_bed'); a.box('plank', 0, 0, 0, 2.9, 1.7, .16, (.62, .48, .34)).box('strap', 0, 0, .05, 2.72, 1.52, .15, (.13, .085, .055)); [a.rod('strap', (-1.25, y, .2), (1.25, y, .2), .1, (.16, .1, .07), 5) for y in (-.5, 0, .5)]; export(a, ao=False)
a = Asset('n_veg')
for i in range(8):
    for j, y in enumerate((-.5, 0, .5)):
        x = -1.15 + i * .33 + (j % 2) * .1; c = ((.36, .5, .24), (.46, .58, .3), (.3, .46, .3))[j]
        if j == 1: a.cyl('plank', x, y, 0, .018, .95, PINE, 4).ball('leaf', x, y, .42, .17, c, (1, 1, 1.9), 1).ball('paint', x + .1, y - .1, .5, .05, (.84, .34, .24), n=1)
        else: a.ball('leaf', x, y, .13, .2, c, (1, 1, .8), 1)
export(a, ao=False)
a = Asset('n_spade'); a.rod('plank', (.05, -.42, 1.02), (.05, -.72, .26), .022, OAK, 6).rod('plank', (-.05, -.41, 1.03), (.15, -.41, 1.03), .02, OAK, 5).box('steel', .05, -.79, .0, .2, .03, .32, IRON, tilt=('X', -.36)); export(a, ao=False)
a = Asset('n_shed'); a.box('plank', 0, 0, 0, 2.2, 1.8, 2, SAGE).box('dark', 0, .92, .1, .8, .03, 1.7).box('plank', 0, .94, .1, .76, .04, 1.66, CREAM); [a.box('slate', 0, s * .56, 2.02, 2.5, 1.3, .07, tilt=('X', s * -.5)) for s in (-1, 1)]; a.cyl('plank', 1.45, .5, 0, .34, .95, OAK, 12).cyl('glass', 1.45, .5, .9, .29, .03, WHITE, 12); export(a)
