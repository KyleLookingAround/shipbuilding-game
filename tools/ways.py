# Getting about: the bicycle, the carrier tricycle, the tram and its stops, tugs and trolleys, lifts, cable cars and pods. Loaded by models.py
# everything here faces +y, which is forwards in the game. Bicycles are drawn at the same size as the people on them
CR_, TK, RB = (.93, .89, .78), (.12, .12, .13), (.3, .2, .13)
def wheel(a, x, y, r, w=.05, n=14, sp=1):   # a thin wheel, seen from both sides
    P = [(x, y + math.cos(i * 2 * math.pi / n) * R, r + math.sin(i * 2 * math.pi / n) * R) for R in (r, r - w) for i in range(n)]; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; two(a, 'steel', P, F, TK)
    if sp: [two(a, 'steel', [(x, y + math.cos(t) * (r - w) + math.sin(t) * .008, r + math.sin(t) * (r - w) - math.cos(t) * .008), (x, y + math.cos(t) * (r - w) - math.sin(t) * .008, r + math.sin(t) * (r - w) + math.cos(t) * .008), (x, y - math.cos(t) * (r - w), r - math.sin(t) * (r - w))], [(0, 1, 2)], (.55, .56, .55)) for t in (.2, 1.25, 2.3)]
def frame(a, c, back=-.5, front=.52):
    P = dict(b=(0, back, .33), k=(0, -.06, .3), s=(0, -.2, .82), h=(0, .36, .86), f=(0, front, .33)); [a.rod('paint', P[i], P[j], .026, c, 4) for i, j in ('bk', 'ks', 'sb', 'sh', 'kh', 'hf')]; a.box('steel', 0, -.22, .86, .17, .27, .06, RB).rod('steel', (0, .36, .84), (0, .33, 1), .02, TK, 4).rod('steel', (-.26, .27, 1), (.26, .27, 1), .02, TK, 4).box('steel', 0, -.06, .27, .12, .1, .1, TK)
a = Asset('y_bike'); wheel(a, 0, -.5, .33); wheel(a, 0, .52, .33); frame(a, (1, 1, 1)); export(a, ao=False)
# the box is in front, between two wheels
a = Asset('y_trike'); wheel(a, 0, -.5, .33); [wheel(a, s * .46, .82, .33) for s in (-1, 1)]; frame(a, (1, 1, 1), front=.46); a.box('planks', 0, .84, .4, .8, .86, .5, (.72, .52, .34)).box('paint', 0, .84, .88, .86, .92, .05, CR_).rod('steel', (-.46, .82, .33), (.46, .82, .33), .03, TK, 4); export(a, ao=False)
a = Asset('y_load'); [a.box('plank', x, y, z, w, d, h, c, rot=r) for x, y, z, w, d, h, c, r in ((-.18, .72, .92, .34, .36, .3, PINE, .1), (.2, .92, .92, .32, .4, .22, (.62, .3, .2), -.15), (.16, .62, .92, .24, .26, .34, (.3, .45, .44), .3))]; export(a, ao=False)
# where they're left: a rail with a little roof
a = Asset('y_rack'); a.box('concrete', 0, 0, -.07, 7.4, 1.9, .1, (.9, .87, .8)); [a.rod('steel', (-3.4, .3, z), (3.4, .3, z), .03, IRON, 5) for z in (.45, .72)]
for x in (-3.4, 0, 3.4): a.box('plank', x, .75, 0, .14, .14, 2.35, OAK).rod('plank', (x, .75, 1.7), (x, -.2, 2.42), .05, OAK, 4)
two(a, 'corr', [(-3.8, 1, 2.3), (3.8, 1, 2.3), (3.8, -.8, 2.62), (-3.8, -.8, 2.62)], [(0, 1, 2, 3)], (.42, .58, .52)); export(a, ao=False)
# ---- the tram: open sides, benches across, a cream roof. It's 7.6 m long
def tram(n, body, roof, late):
    a = Asset(n); a.box('steel', 0, 0, .16, 1.5, 5.4, .3, IRON); [a.cyl('steel', s * .7, y, .3, .3, .12, TK, 12, 'X') for s in (-1, 1) for y in (-1.7, 1.7)]; a.box('planks', 0, 0, .42, 2.1, 7.5, .1, (.8, .66, .48))
    for s in (-1, 1): a.box('paint', s * 1.03, 0, .5, .07, 6.2, .5, body).box('paint', s * 1.04, 0, .92, .1, 6.2, .06, CR_).box('paint', 0, s * 3.72, .46, 2.1, .1, .95, body).box('paint', 0, s * 3.79, .8, 1.2, .06, .34, CR_); a.cyl('glow', 0, s * 3.82, 1.22, .13, .08, (1, .9, .6), 10, 'Y')
    for y in (-3.6, -1.8, 0, 1.8, 3.6): [a.box('steel' if late else 'plank', s * 1, y, .5, .08, .08, 2.4, LIGHT if late else OAK) for s in (-1, 1)]
    for i in range(7): a.box('planks', 0, 2.55 - i * .9, .78, 1.9, .4, .07, PINE)
    if late: a.box('paint', 0, 0, 2.9, 2.3, 7.9, .24, roof, bev=.1).box('panel', 0, 0, 3.15, 1.8, 6.4, .06); [a.box('pane', 0, s * 3.7, 1.4, 1.9, .05, 1.5) for s in (-1, 1)]
    else:
        a.poly('paint', [(x, y, z) for y in (-4, 4) for x, z in ((-1.24, 2.84), (-.7, 3.06), (0, 3.14), (.7, 3.06), (1.24, 2.84))], [(i, i + 1, i + 6, i + 5) for i in range(4)], roof).poly('planks', [(x, y, z) for y in (-4, 4) for x, z in ((-1.24, 2.84), (-.7, 3.06), (0, 3.14), (.7, 3.06), (1.24, 2.84))], [(i + 5, i + 6, i + 1, i) for i in range(4)], (.8, .7, .55)); [a.box('paint', s * 1.24, 0, 2.7, .04, 8, .16, body) for s in (-1, 1)]; a.box('steel', 0, 0, 3.1, .5, .5, .2, IRON).rod('steel', (0, 0, 3.2), (0, -2.6, 4.7), .035, IRON, 4)
    export(a, ao=False)
tram('y_tram', (.56, .13, .1), CR_, 0); tram('y_tram2', (.1, .42, .44), (.94, .95, .93), 1)
a = Asset('y_stop'); a.box('concrete', -.1, 0, -.05, 1.7, 4.6, .2, (.86, .83, .76)).cyl('steel', 0, 2, .1, .05, 2.6, IRON, 8).cyl('paint', .03, 2, 2.7, .36, .07, (.62, .15, .11), 18, 'X').cyl('paint', .03, 2, 2.7, .24, .09, CR_, 18, 'X').box('plank', -.7, -.5, .5, .38, 2.2, .07, PINE); [a.box('steel', -.7, y, .1, .32, .07, .42, IRON) for y in (-1.4, .4)]; export(a, ao=False)
# ---- the trolley round
a = Asset('y_tug'); a.box('paint', 0, 0, .3, 1.24, 2.1, .62, (.92, .64, .12), bev=.09).box('steel', 0, -1.06, .3, 1.1, .1, .4, IRON).box('steel', 0, -.42, .92, .9, .42, .1, RB).box('steel', 0, -.68, .92, .9, .1, .5, RB).rod('steel', (0, .5, .9), (0, .26, 1.28), .03, IRON, 5).ring('steel', 0, .24, 1.3, .17, .02, TK, 'Z', 10).cyl('glow', 0, .98, .62, .1, .1, (1, .9, .6), 8, 'Y').cyl('steel', -.5, -.9, .9, .03, 1.3, IRON, 5).cyl('glow', -.5, -.9, 2.2, .08, .16, (1, .6, .15), 8); [a.cyl('steel', s * .62, y, .26, .26, .16, TK, 12, 'X') for s in (-1, 1) for y in (-.68, .68)]; export(a, ao=False)
a = Asset('y_trol'); a.box('steel', 0, 0, .38, 1.24, 2, .1, (.45, .5, .52)).rod('steel', (0, 1, .42), (0, 1.5, .42), .04, IRON, 4); [a.cyl('steel', s * .56, y, .2, .2, .1, TK, 10, 'X') for s in (-1, 1) for y in (-.7, .7)]; [a.rod('steel', (s * .56, -.94, .45), (s * .56, -.94, 1.2), .03, IRON, 4) for s in (-1, 1)]; a.rod('steel', (-.56, -.94, 1.2), (.56, -.94, 1.2), .03, IRON, 4); export(a, ao=False)
a = Asset('y_crate'); [a.box('plank', x, y, .48, w, d, h, c, rot=r) for x, y, w, d, h, c, r in ((-.28, .42, .52, .7, .5, PINE, .05), (.3, .5, .46, .6, .36, (.62, .3, .2), -.08), (-.22, -.42, .6, .62, .34, (.3, .45, .44), 0), (.34, -.36, .4, .7, .56, (.85, .72, .4), .1))]; export(a, ao=False)
# ---- lifts up the staging: a mast beside the ladder, and a cage
a = Asset('y_mast'); [a.box('steel', x, 0, 0, .1, .1, 4, (.92, .7, .2)) for x in (-.3, .3)]; [a.rod('steel', (s * -.3, 0, z), (s * .3, 0, z + 1), .03, (.92, .7, .2), 4) for z, s in ((0, 1), (1, -1), (2, 1), (3, -1))]; export(a, ao=False)
a = Asset('y_cage'); a.box('steel', 0, 0, 0, 1.5, 1.4, .1, IRON).box('paint', 0, 0, 2.6, 1.56, 1.46, .1, (.72, .17, .1)); [a.box('steel', x, y, 0, .06, .06, 2.6, (.72, .17, .1)) for x in (-.72, .72) for y in (-.67, .67)]; [a.box('steel', x, 0, z, .03, 1.3, .05, (.72, .17, .1)) for x in (-.72, .72) for z in (.5, 1.05)]; export(a, ao=False)
# ---- the cable cars
a = Asset('y_pole'); [a.rod('steel', (0, s * 1.5, 0), (0, s * .3, 15), .24, LIGHT, 8) for s in (-1, 1)]; a.box('concrete', 0, 0, -.2, 1.6, 4.4, .5, (.86, .84, .78)).box('steel', 0, 0, 7, .3, 1.8, .3, LIGHT).box('steel', 0, 0, 15, .5, 3.4, .4, LIGHT); [a.cyl('steel', 0, s * 1.1, 15.5, .3, .16, (.72, .17, .1), 12, 'Y') for s in (-1, 1)]; export(a, ao=False)
a = Asset('y_cab'); a.box('paint', 0, 0, .05, 1.6, 2.5, .75, (1, 1, 1), bev=.16).box('pane', 0, 0, .78, 1.52, 2.42, 1.35).box('paint', 0, 0, 2.1, 1.62, 2.54, .2, (1, 1, 1), bev=.08); [a.box('steel', x, y, .7, .07, .07, 1.5, LIGHT) for x in (-.76, .76) for y in (-1.2, 0, 1.2)]; a.rod('steel', (0, 0, 2.2), (0, 0, 3.3), .06, IRON, 6).box('steel', 0, 0, 3.24, .16, .9, .16, IRON); export(a, ao=False)
a = Asset('y_stn'); a.box('concrete', 0, 0, -.1, 6, 8, .3, (.92, .89, .82)); [a.box('steel', s * 2.85, 0, .1, .3, .42, 4.9, LIGHT) for s in (-1, 1)]; a.box('steel', 0, 0, 4.72, 6, .42, .34, LIGHT); a.cyl('steel', 0, 0, 3.9, 1.15, .2, (.72, .17, .1), 20).cyl('steel', 0, 0, 4, .12, .8, IRON, 10); export(a, ao=False)
# ---- pods
a = Asset('y_shade'); [a.rod('steel', (s * 2.85, y, .1), (s * 2.85, y, 3.4), .09, LIGHT, 8) for s in (-1, 1) for y in (-2.9, 2.9)]   # the ropes and the cabins come down through the middle, so there's a roof on each side. Only where the line runs straight
[a.box('paint', s * 2.72, 0, 3.4, 1.1, 7, .13, (.94, .95, .93), tilt=('Y', s * -.12), bev=.04).box('panel', s * 2.74, 0, 3.54, .84, 6.4, .04, tilt=('Y', s * -.12)) for s in (-1, 1)]; export(a, ao=False)
a = Asset('y_pod'); a.ball('paint', 0, 0, .95, .92, (.95, .96, .94), (.92, 1.6, .92), 3).ball('pane', 0, .34, 1.12, .84, WHITE, (.96, 1.42, .96), 3).ring('glow', 0, 0, .34, .7, .045, (.5, .95, 1), 'Z', 18); export(a, ao=False)
