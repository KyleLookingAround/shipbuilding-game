# ideas: one workshop in five looks, and what people could ride. Street side faces -y here, so it looks at the camera
BR, BR2, ST, LG = (.95, .62, .5), (.78, .5, .42), (.3, .38, .42), (.86, .87, .84)
def tree1(a, x, y, h=2.4, r=.9, c=(.3, .5, .2)): a.cyl('plank', x, y, 0, .5, .7, (.7, .45, .3), 10, r2=.6).cyl('plank', x, y, .6, .09, h * .5, OAK, 6).ball('leaf', x, y, h * .5 + .9, r, c, (1, 1, 1.1), 2)
def meadow(a, x, y, z, n, w, d, sd=3):
    import random; q = random.Random(sd)
    for i in range(n): a.ball('leaf', x + (q.random() - .5) * w, y + (q.random() - .5) * d, z, .28 + q.random() * .3, q.choice([(.35, .5, .2), (.45, .56, .24), (.7, .62, .3), (.8, .5, .45)]), (1.3, 1.3, .7), 1)
def sign(a, x, y, z, w, c=(.1, .25, .3)): a.box('paint', x, y, z, w, .16, 1.1, c).box('paint', x, y - .1, z + .3, w * .8, .06, .5, CREAM)
def lad(a, x, y, z=0, c=(.45, .4, .3)): a.cyl('cloth', x, y, z, .17, .85, (.2, .22, .28), 7).cyl('cloth', x, y, z + .8, .24, .62, c, 8, r2=.2).ball('skin', x, y, z + 1.6, .16, (.85, .62, .48)).cyl('cloth', x, y, z + 1.68, .19, .1, (.3, .26, .22), 8)
# 1 lean-to
a = Asset('z_1'); L = 15; a.box('planks', 0, 0, -.1, L, 7, .14)
for i in range(6): x = -L / 2 + .3 + i * (L - .6) / 5; a.box('plank', x, 3.2, 0, .24, .24, 3.9, OAK).box('plank', x, -3.2, 0, .24, .24, 2.7, OAK)
for z in (0, .75, 1.5, 2.25, 3): a.box('plank', 0, 3.35, z, L, .1, .68, (.6 + z * .03, .46, .32))
for i in range(9):
    x = -L / 2 - .4 + i * (L + .8) / 9; a.poly('wash', [(x, 3.7, 4.05), (x + (L + .8) / 9, 3.7, 4.05), (x + (L + .8) / 9, -3.9, 2.75), (x, -3.9, 2.75)], [(0, 1, 2, 3)], (.86, .8, .64) if i % 2 else (.78, .7, .54))
for x in (-4.6, 0, 4.4): bench(a, x, 1, 3, 1)
stack(a, 'plank', -5, -4.8, 4, 1.2, 4, .22, PINE); barrel(a, 7.6, -2.6); barrel(a, 7.9, -3.4); a.cyl('steel', 5, -4.6, 0, .45, .7, IRON, 10); [lad(a, x, y, c=c) for x, y, c in ((-4, -.4, (.7, .55, .3)), (1.2, -.3, (.35, .45, .5)), (3, -4.4, (.6, .35, .25)))]; export(a, ao=False)
# 2 brick shed, about what there is now
def bricks(a, x0, x1, y0, y1, h, c, n, gap=None):
    for y in (y0, y1):
        w = (x1 - x0) / n
        for i in range(n):
            x = x0 + w * (i + .5)
            if gap and y == y0 and gap[0] <= i < gap[1]: a.box('brick', x, y, h - 1, w, .35, 1, c); continue
            a.box('brick', x, y, 0, w, .35, 1.1, c).box('brick', x, y, 3, w, .35, h - 3, c).box('brick', x - w / 2, y, 1.1, w * .32, .35, 1.9, c).box('brick', x + w / 2, y, 1.1, w * .32, .35, 1.9, c); window(a, x, y, 1.15, w * .68, 1.85)
    for x in (x0, x1): a.box('brick', x, (y0 + y1) / 2, 0, .35, y1 - y0, h, c)
a = Asset('z_2'); bricks(a, -8.5, 8.5, -4.5, 4.5, 4.1, BR, 6, (2, 3)); a.box('concrete', 0, 0, -.1, 18, 10, .14); gable(a, 'slate', -8.5, 8.5, -4.5, 4.5, 4.1, 3, (.8, .84, .9), 'brick', BR); stackpot(a, 6, 2, 5, 3.4, BR2, 2); stackpot(a, -6.4, 2, 5, 2.6, BR2, 1); sign(a, 1, -4.75, 3.1, 5.4); a.box('planks', -1.45, -4.7, 0, 2.6, .12, 3, (.2, .42, .42)); stack(a, 'plank', 6, -6.2, 3.6, 1.1, 4, .22, PINE); [lad(a, x, -6, c=c) for x, c in ((-3.6, (.7, .55, .3)), (3, (.35, .45, .5)))]; export(a, ao=False)
# 3 long shop
a = Asset('z_3'); X = 14.5; bricks(a, -X, X, -6, 6, 5.4, BR, 10, (3, 5)); a.box('concrete', 0, 0, -.1, 30, 13, .14); sawtooth(a, 'corr', -X, X, -6, 6, 5.4, 5, 2.7, (.42, .56, .62), 'brick', BR)
for i in range(11): a.box('brick', -X + i * 2.9, -6.25, 0, .5, .3, 5.6, BR2)
a.box('steel', -2.9, -6.6, 4.3, 11, .16, .22, IRON).box('corr', -7.1, -6.7, .1, 2.8, .14, 4.2, (.75, .3, .18)).box('corr', 1.3, -6.7, .1, 2.8, .14, 4.2, (.75, .3, .18))
for x in (-4.6, -2.6): a.box('steel', x - .7, -9, .02, .14, 7, .12, IRON).box('steel', x + .1, -9, .02, .14, 7, .12, IRON)
a.box('steel', -4.3, -9.6, .3, 3, 3.4, .4, IRON); stack(a, 'steel', -4.3, -9.6, 2.7, 3, 4, .14, (.5, .44, .42)); a.cyl('brick', 12, 3, 5, 1, 9, BR2, 12, r2=.75).cyl('brick', 12, 3, 13.8, .95, .6, (.9, .8, .6), 12); sign(a, 7.6, -6.55, 4.3, 9, (.68, .2, .12))
for x in (-12, -10.6, 5, 6.4): a.cyl('steel', x, -8, 0, .05, 1, IRON, 6)
[lad(a, x, y, c=c) for x, y, c in ((-7.5, -8.4, (.75, .4, .2)), (-1.4, -9.4, (.75, .4, .2)), (3, -8, (.3, .42, .55)), (9, -8.4, (.75, .4, .2)))]; export(a, ao=False)
# 4 glass hall
a = Asset('z_4'); a.box('concrete', 0, 0, -.1, 32, 15, .16).box('pane', 0, 0, .3, 29, 11.4, 7.6).box('concrete', 0, 0, 3.9, 29.6, 12, .4, LG)
for i in range(11):
    for y in (-5.85, 5.85): a.box('steel', -14.5 + i * 2.9, y, 0, .22, .34, 8, LG)
vault(a, 'steel', -14.5, 14.5, -5.7, 5.7, 7.9, 3.2, (.86, .88, .88), 14, .9, 'pane', WHITE)
for i in range(9):
    for s in (0, 1): t = .62 + s * .3; a.box('panel', -12.4 + i * 3.1, -4.4 + s * 2.2, 10.05 + s * .75, 2.7, 1.9, .14, tilt=('X', .5 - s * .2))
a.box('steel', -8, -8, 4, 9, 4, .18, LG); [a.rod('steel', (x, -9.9, 0), (x, -9.9, 4), .08, LG, 6) for x in (-12.3, -8, -3.7)]; [a.box('steel', x, -9.95, 4.2, .05, .05, 1, LG) for x in [-12.4 + i * .55 for i in range(17)]]; a.box('steel', -8, -9.95, 5.2, 9, .07, .07, LG)
for i in range(12): a.box('steel', -3.1 + i * .42, -8.6, 3.9 - i * .33, .44, 1.5, .08, LG)
for x in (4, 7.4, 10.8, 14): tree1(a, x, -8.4)
sign(a, 9, -6.1, 6, 8, (.1, .4, .42)); [lad(a, x, y, z, c) for x, y, z, c in ((-10, -8.4, 4.2, (.9, .55, .15)), (-6.4, -8.8, 4.2, (.25, .5, .55)), (2.6, -9.4, 0, (.9, .55, .15)), (6, -10, 0, (.9, .55, .15)))]; export(a, ao=False)
# 5 grown hall
a = Asset('z_5'); a.box('concrete', 0, 0, -.1, 35, 17, .16, (.93, .9, .84)); WD = (.86, .6, .38)
for i in range(5):
    x = -14 + i * 7; h = 7.2 + 2.4 * math.sin(math.pi * i / 4); N = 12; r = 6.6 + .9 * math.sin(math.pi * i / 4); Q = [(-r * math.cos(math.pi * k / N), h * math.sin(math.pi * k / N) ** .72) for k in range(N + 1)]
    for e in (-2.6, 2.6): [a.rod('plank', (x + e, *Q[k]), (x + e, *Q[k + 1]), .24, WD, 6) for k in range(N)]
    for k in range(N): a.poly('leaf' if 3 < k < 11 else 'pane', [(x - 2.5, *Q[k]), (x + 2.5, *Q[k]), (x + 2.5, *Q[k + 1]), (x - 2.5, *Q[k + 1])], [(0, 1, 2, 3)], (.36, .5, .24) if 3 < k < 11 else WHITE)
    a.box('pane', x, 0, 0, 5, r * 1.7, h * .62)
    for k in range(4, 10): meadow(a, x, Q[k][0], Q[k][1] + .1, 7, 4.6, 1.4, i * 20 + k)
    if i < 4: a.box('pane', x + 3.5, 0, 0, 1.9, r * 1.7, h * .8); a.box('plank', x + 3.5, 0, h * .8, 2, r * 1.75, .3, WD)
a.box('glow', 0, -8.2, .04, 34, .16, .06).box('plank', -14, -8.2, 0, 4, 2, .5, WD); [tree1(a, x, -9, 3.2, 1.2, (.75, .45, .4)) for x in (-9, 9.4)]
[lad(a, x, y, c=c) for x, y, c in ((-4, -9.4, (.85, .86, .84)), (0.6, -9, (.2, .55, .55)), (5, -9.6, (.85, .86, .84)))]; export(a, ao=False)
# what people ride
def bike(a, x, y, c, ax=1): [a.ring('steel', x + s * .52, y, .34, .33, .035, (.12, .12, .13), 'Y', 16) for s in (-1, 1)]; P = [(-.52, .34), (-.12, .34), (.34, .8), (-.24, .84)]; [a.rod('paint', (x + P[i][0], y, P[i][1]), (x + P[j][0], y, P[j][1]), .03, c, 5) for i, j in ((0, 1), (1, 2), (2, 3), (3, 0), (1, 3))]; a.rod('paint', (x + .34, y, .8), (x + .52, y, .34), .03, c, 5).box('steel', x - .26, y, .9, .26, .14, .06, (.3, .18, .1)).rod('steel', (x + .32, y - .24, .98), (x + .32, y + .24, .98), .025, IRON, 5)
a = Asset('y_bikes'); a.box('concrete', 0, 0, -.08, 7, 3, .1); [a.box('steel', 0, 0, .02 + z, 5.6, .06, .06, ST) for z in (0, .5)]; [bike(a, -2.4 + i * .95, (i % 2) * .1, c) for i, c in enumerate([(.7, .16, .1), (.1, .36, .38), (.85, .6, .2), (.2, .3, .2), (.7, .16, .1)])]; a.box('plank', 0, .9, 0, .16, .16, 2.6, OAK).box('plank', -2.8, .9, 0, .16, .16, 2.6, OAK).box('plank', 2.8, .9, 0, .16, .16, 2.6, OAK).poly('corr', [(-3.2, 1.3, 2.55), (3.2, 1.3, 2.55), (3.2, -1.2, 2.95), (-3.2, -1.2, 2.95)], [(0, 1, 2, 3)], (.4, .55, .5)); bike(a, 1.4, -2, (.1, .36, .38)); lad(a, 1.15, -2, .5, (.7, .55, .3)); export(a, ao=False)
a = Asset('y_tram'); [a.box('steel', 0, y, 0, 15, .14, .12, IRON) for y in (-1.1, .3)]; tramcar(a, 0, 8, (.62, .16, .1)); a.box('concrete', 1, -3.2, 0, 7, 1.7, .3).box('plank', -1.8, -3.8, .3, .14, .14, 2.6, OAK).box('plank', 3.8, -3.8, .3, .14, .14, 2.6, OAK).box('slate', 1, -3.5, 2.9, 6.6, 1.9, .16, (.7, .75, .8)); sign(a, 1, -4.4, 2.6, 2.6, (.68, .2, .12)); [lad(a, x, -3.2, .3, c) for x, c in ((-1, (.7, .55, .3)), (.4, (.35, .45, .5)), (2.6, (.3, .5, .3)))]; export(a, ao=False)
a = Asset('y_tug'); a.box('paint', 5, 0, .35, 2.2, 1.3, .7, (.9, .6, .12), bev=.1).box('steel', 4.6, 0, 1, .12, 1.1, 1.1, IRON); lad(a, 5, 0, .75, (.85, .4, .15))
for i in range(3): x = 1.8 - i * 3; a.box('steel', x, 0, .4, 2.4, 1.3, .12, ST).box('plank', x, 0, .52, 1.8, 1, .7 if i % 2 else .45, (PINE, (.62, .3, .2), (.2, .42, .42))[i]).rod('steel', (x + 1.2, 0, .45), (x + 1.8, 0, .45), .05, IRON, 5); [a.cyl('steel', x + e, y, .2, .2, .12, (.1, .1, .1), 10, 'Y') for e in (-.8, .8) for y in (-.6, .6)]
[a.cyl('steel', 5 + e, y, .28, .28, .16, (.1, .1, .1), 10, 'Y') for e in (-.7, .7) for y in (-.65, .65)]; export(a, ao=False)
a = Asset('y_lift'); lattice(a, (0, 0, 0), (0, 0, 13), 1.3, (.92, .7, .2), 9); a.box('steel', 0, -1.5, 6, 1.9, 1.5, .1, IRON).box('steel', 0, -1.5, 8.2, 1.9, 1.5, .1, (.72, .16, .1)); [a.box('steel', x, y, 6, .06, .06, 2.2, (.72, .16, .1)) for x in (-.9, 0, .9) for y in (-2.2, -.8)]; [lad(a, x, -1.5, 6.1, c) for x, c in ((-.45, (.9, .55, .15)), (.4, (.25, .5, .55)))]; [a.box('planks', 2.6, .4, z, 3.6, 1.8, .14, PINE) for z in (4, 8, 12)]; a.box('steel', 2.6, 1.6, 0, 6, .3, 13, (.55, .24, .18)); export(a, ao=False)
a = Asset('y_cable'); [a.rod('steel', (x, 0, 0), (x * .3, 0, 9), .22, LG, 8) for x in (-1.4, 1.4)]; a.box('steel', 0, 0, 9, .8, 4.4, .4, LG); [a.rod('steel', (-11, y, 9.8), (11, y, 9.8), .045, IRON, 5) for y in (-1.9, 1.9)]
for x, y, c in ((-6, -1.9, (.72, .16, .1)), (6, 1.9, (.1, .4, .42))): a.rod('steel', (x, y, 9.8), (x, y, 8.6), .07, IRON, 5).box('paint', x, y, 6.2, 2.7, 1.9, 2.4, c, bev=.3).box('pane', x, y, 7.1, 2.74, 1.94, 1); 
export(a, ao=False)
a = Asset('y_pod'); a.box('concrete', 0, 0, 0, 12, 2.4, .12, LG).box('glow', 0, 0, .12, 12, .2, .05); a.ball('paint', 1, 0, 1.25, 1.15, (.92, .93, .9), (1.75, .95, .95), 3).ball('pane', 1.5, 0, 1.45, 1.1, WHITE, (1.4, .9, .92), 3); a.ball('paint', -4, 0, 1.25, 1.15, (.92, .93, .9), (1.75, .95, .95), 3).ball('pane', -3.5, 0, 1.45, 1.1, WHITE, (1.4, .9, .92), 3); lad(a, 4.4, -.6, .1, (.2, .55, .55)); export(a, ao=False)
