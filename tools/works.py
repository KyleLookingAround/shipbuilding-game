# Workshops that grow: the walls and the roof of each look, what can be added to one, each trade's sign, and the scaffold. Loaded by models.py.
# The street end is at x = -W / 2 and the back at x = W / 2; world.js turns them round for the other side of the road.
# 'coat' is whatever colour the yard has painted that shop, so everything in it is white here. room_k has what's inside, wall_k the brick (or board) shed everyone had.
X0, X1, Y0, Y1 = -W / 2, W / 2, -D / 2, D / 2
GAP = 1.5                                                                # half the width of the doorway through the back wall, into a second bay
PALE, STONE, GLU = (.93, .92, .88), (.9, .87, .8), (.86, .62, .38)
def strip(a, x, y, z, w, h, n, along='x', m='glass', t=.1, c=CREAM):
    """a long window with n panes"""
    X_ = along == 'x'; a.box(m, x, y, z, w if X_ else t, t if X_ else w, h)
    for i in range(n + 1): o = -w / 2 + i * w / n; a.box('coat', x + (o if X_ else 0), y + (0 if X_ else o), z, .09 if X_ else .2, .2 if X_ else .09, h)
    for zz in (z - .07, z + h): a.box('coat', x, y, zz, w + .1 if X_ else .24, .24 if X_ else w + .1, .09)
def done(a, sub=2.6, reach=3.5, ground=False): export(a, sub=sub, ground=ground, reach=reach)
# ---- 1. a lean-to: rough posts, old canvas, open to the street
a = Asset('k_wall0'); random.seed(11)
for x in (X0, -W / 6, W / 6, X1):
    for y, h in ((Y0, 3.0), (Y1, 4.3)): a.rod('plank', (x, y, 0), (x + random.uniform(-.1, .1), y, h), .15, OAK, 7)
for y in (Y0, Y1):
    for i in range(3):
        x0 = X0 + i * W / 3
        for z in (.35, .8): a.box('plank', x0 + W / 6, y, z, W / 3 - .3, .07, .28, random.choice([OAK, (.5, .4, .3), (.7, .55, .4)]), tilt=('Y', random.uniform(-.015, .015)))
for i in range(22):
    y = Y0 + .3 + i * (D - .6) / 21
    if abs(y) > GAP: a.box('plank', X1, y, 0, .08, .5, 2.5 + random.uniform(-.25, .15) + (y - Y0) / D * 1.2, random.choice([OAK, (.52, .42, .32), (.68, .52, .37), (.45, .38, .3)]))
a.rod('plank', (X1, Y0, 2.2), (X1, Y1, 3.6), .09, OAK).rod('plank', (X0, Y0, 3), (X0, Y1, 4.3), .11, OAK)
for i in range(4): x = X0 + .6 + i * 1.8; a.poly('coat', [(x, Y1 + .06, 3.9), (x + 1.8, Y1 + .06, 3.9), (x + 1.8, Y1 + .2 + .1 * (i % 2), 1.2), (x, Y1 + .2 + .1 * ((i + 1) % 2), 1.2)], [(0, 1, 2, 3)])
a.cyl('steel', X0 - 1.6, Y0 + 1.6, .35, .42, .6, IRON, 10, r2=.5).cyl('ember', X0 - 1.6, Y0 + 1.6, .75, .4, .22, WHITE, 10)      # a brazier by the way in
for i in range(3): t = i * 2.1; a.rod('steel', (X0 - 1.6 + .4 * math.cos(t), Y0 + 1.6 + .4 * math.sin(t), 0), (X0 - 1.6 + .3 * math.cos(t), Y0 + 1.6 + .3 * math.sin(t), .5), .04, IRON, 4)
done(a, ground=True)
a = Asset('k_roof0'); n = 7
for i in range(n):
    x = X0 - .4 + i * (W + .8) / n; w = (W + .8) / n; q = [(x, Y0 - .7, 2.9), (x + w, Y0 - .7, 2.9), (x + w, 0, 3.72 - .14), (x, 0, 3.72 - .14), (x + w, Y1 + .6, 4.55), (x, Y1 + .6, 4.55)]
    a.poly('coat' if i in (1, 2, 4) else 'plank', q, [(0, 1, 2, 3), (3, 2, 4, 5)], WHITE if i in (1, 2, 4) else random.choice([(.55, .44, .34), (.66, .52, .38), (.5, .42, .36)]))
for y, z in ((Y0 - .4, 3.05), (0, 3.68), (Y1 + .3, 4.6)): a.rod('plank', (X0 - .5, y, z), (X1 + .5, y, z), .07, OAK, 5)
for x in (-7, 3.5): a.box('corr', x, 2, 4, 1.7, 2.4, .05, (.62, .4, .3), tilt=('X', .12))
done(a)
# ---- 3. a long shop: brick to the waist, steel windows from end to end, sliding doors
def door(a, x, y, w, h, z=0):
    a.box('coat', x, y, z + .08, .14, w, h)
    for s in (-1, 1): a.box('paint', x - .1, y + s * (w / 2 - .12), z + .08, .08, .2, h, PALE).box('paint', x - .1, y, z + (.1 if s < 0 else h - .14), .08, w, .2, PALE)
    a.rod('paint', (x - .1, y - w / 2 + .1, z + .2), (x - .1, y + w / 2 - .1, z + h - .1), .07, PALE, 4)
a = Asset('k_wall2'); B2 = (.86, .62, .52)
for y in (Y0, Y1):
    a.box('brick', 0, y, 0, W, .3, 1, B2).box('concrete', 0, y, 1, W + .1, .42, .12, STONE); strip(a, 0, y, 1.2, W - 1, 2.35, 16); a.box('coat', 0, y, 3.66, W, .26, .54)
    for i in range(6): a.box('brick', X0 + .3 + i * (W - .6) / 5, y, 0, .6, .5, Hh, B2)
for s in (-1, 1): a.box('brick', X1, s * (D / 4 + GAP / 2), 0, .3, D / 2 - GAP, Hh, B2).box('brick', X0, s * (Y1 - .9), 0, .35, 1.8, Hh, B2)
a.box('brick', X1, 0, 2.9, .3, 2 * GAP, Hh - 2.9, B2).box('steel', X0, 0, Hh - .55, .35, D, .55, (.3, .34, .36)); door(a, X0 - .28, 3, 3.1, 3.5); door(a, X0 - .28, -3, 3.1, 3.5); a.rod('steel', (X0 - .3, Y0, 3.75), (X0 - .3, Y1, 3.75), .07, IRON, 6)
done(a, ground=True)
def r2a(a):                                                              # a saw edge, with the glass to the north
    n = 5; w = W / n
    for i in range(n):
        p = X0 + i * w; h = 2.7; P = [(p, Y0 - .4, Hh), (p + w, Y0 - .4, Hh + h), (p + w, Y1 + .4, Hh + h), (p, Y1 + .4, Hh), (p + w, Y0 - .4, Hh), (p + w, Y1 + .4, Hh)]
        a.poly('roofing', P[:4], [(0, 1, 2, 3)]).poly('glass', [P[4], P[5], P[2], P[1]], [(0, 1, 2, 3)]).poly('brick', [P[0], P[4], P[1]], [(0, 1, 2)], B2).poly('brick', [P[3], P[2], P[5]], [(0, 1, 2)], B2)
        for j in range(8): a.box('paint', p + w + .03, Y0 + j * D / 7, Hh, .08, .1, h, CREAM)
        a.rod('paint', (p + w, Y0 - .4, Hh + h), (p + w, Y1 + .4, Hh + h), .1, CREAM, 5)
def r2b(a):                                                              # a long low roof with a raised lantern down the middle
    gable(a, 'roofing', X0, X1, Y0, Y1, Hh, 2.4, WHITE, 'brick', B2)
    for y in (-1.9, 1.9): a.box('glass', 0, y, Hh + 1.6, W - 3, .12, 1.7); [a.box('paint', X0 + 1.5 + i * (W - 3) / 12, y, Hh + 1.6, .1, .2, 1.7, CREAM) for i in range(13)]
    gable(a, 'roofing', X0 + 1.5, X1 - 1.5, -1.9, 1.9, Hh + 3.3, 1, WHITE, 'plank', CREAM, 'x', .35)
    for x in (-6, 0, 6): a.cyl('steel', x, 0, Hh + 4.2, .35, .9, (.6, .62, .62), 10).cyl('steel', x, 0, Hh + 5.1, .6, .4, (.5, .52, .52), 10, r2=.1)
def r2c(a):                                                              # two round roofs side by side
    for y0, y1 in ((Y0, 0), (0, Y1)):
        vault(a, 'roofing', X0, X1, y0, y1, Hh, 2.7, WHITE, 10, .15, 'glass'); a.box('glass', 0, (y0 + y1) / 2, Hh + 2.55, W - 4, 1.5, .35)
        for x in (X0 - .16, X1 + .16): [a.rod('paint', (x, (y0 + y1) / 2 + math.cos(t) * D / 4, Hh), (x, (y0 + y1) / 2 + math.cos(t) * D / 4, Hh + 2.7 * math.sin(t) ** .85), .06, CREAM, 4) for t in (.7, 1.2, math.pi / 2, 1.94, 2.44)]
    a.box('coat', 0, 0, Hh - .02, W + .5, .5, .4)
for k, f in dict(a=r2a, b=r2b, c=r2c).items(): a = Asset('k_roof2' + k); f(a); done(a)
# ---- 4. a glass hall: two floors, white steel, trees in tubs, the sun on its roof
WST = (.95, .96, .95)
a = Asset('k_wall3')
for y in (Y0, Y1):
    a.box('concrete', 0, y, 0, W, .4, .45, PALE); a.box('clear', 0, y, .45, W, .06, Hh - .45)
    for i in range(9): a.box('paint', X0 + i * W / 8, y, 0, .16, .34, Hh, WST)
    for z in (1.7, 2.95): a.box('paint', 0, y, z, W, .12, .07, WST)
    a.box('coat', 0, y, Hh - .3, W + .3, .5, .3)
for s in (-1, 1):
    for x in (X0, X1): a.box('clear', x, s * (D / 4 + GAP / 2), 0, .06, D / 2 - GAP, Hh).box('paint', x, s * GAP, 0, .2, .2, Hh, WST).box('paint', x, s * (Y1 - .05), 0, .24, .24, Hh, WST).box('paint', x, s * (D / 4 + GAP / 2), 0, .1, .1, Hh, WST)
for x in (X0, X1): a.box('coat', x, 0, Hh - .3, .5, D + .3, .3).box('paint', x, 0, 3, .2, 2 * GAP, .14, WST)
def tub(a, x, y, h=2.6, r=1.0):
    a.cyl('coat', x, y, 0, .55, .75, WHITE, 12, r2=.68).cyl('plank', x, y, .6, .09, h - 1, OAK, 6)
    for i in range(4): t = i * 2.4 + x; a.ball('leaf', x + .4 * r * math.cos(t), y + .4 * r * math.sin(t), h - .2 + .28 * (i % 3), r * .62, ((.8, .95, .6), (.66, .82, .5))[i % 2], n=1)
for y in (Y0 + .7, Y1 - .7): tub(a, X0 - 1.3, y)
done(a, ground=True)
def upper(a, z=Hh, h=2.9, inset=1.2):
    x0, x1, y0, y1 = X0 + inset, X1 - inset, Y0 + inset, Y1 - inset
    a.box('concrete', 0, 0, z, W + .3, D + .3, .22, PALE)
    for y in (y0, y1):
        a.box('glass', 0, y, z + .2, x1 - x0, .1, h)
        for i in range(11): a.box('paint', x0 + i * (x1 - x0) / 10, y, z + .2, .1, .22, h, WST)
    for x in (x0, x1):
        a.box('glass', x, 0, z + .2, .1, y1 - y0, h)
        for i in range(5): a.box('paint', x, y0 + i * (y1 - y0) / 4, z + .2, .22, .1, h, WST)
    for y in (Y0, Y1): a.box('paint', 0, y, z + 1.15, W + .2, .06, .06, WST); [a.rod('paint', (X0 + i * W / 14, y, z + .2), (X0 + i * W / 14, y, z + 1.15), .03, WST, 4) for i in range(15)]
    return z + .2 + h
def sun(a, x, y, z, w, d, t): a.box('panel', x, y, z, w, d, .07, tilt=('X', t)); a.box('paint', x, y, z - .05, w + .12, d + .12, .06, WST, tilt=('X', t))
def r3a(a):                                                              # a wing of a roof, tipped towards the sun
    z = upper(a); P = [(X0 - .9, Y0 - .9, z + .2), (X1 + .9, Y0 - .9, z + .2), (X1 + .9, Y1 + .6, z + 2.6), (X0 - .9, Y1 + .6, z + 2.6)]
    a.poly('coat', P, [(0, 1, 2, 3)]).poly('coat', [(x, y, q - .3) for x, y, q in P], [(3, 2, 1, 0)])
    for i in range(4): j = (i + 1) % 4; a.poly('coat', [P[i], P[j], (P[j][0], P[j][1], P[j][2] - .3), (P[i][0], P[i][1], P[i][2] - .3)], [(0, 1, 2, 3)])
    t = math.atan2(2.4, D + 1.5)
    for i in range(5):
        for j in range(3): y = Y0 + 1.6 + j * 3.6; a.box('panel', X0 + 2.2 + i * 4.4, y, z + .3 + (y - Y0 + .9) * 2.4 / (D + 1.5), 4, 3.2, .08, tilt=('X', t))
    for x in (-8, 0, 8):
        for y, q in ((Y0 + 1.2, z + .3), (Y1 - 1.2, z + 2)): a.rod('paint', (x, y, z - .3), (x, y, q), .1, WST, 6)
def r3b(a):                                                              # a fan of glass ridges, with trees between
    z = upper(a, h=2.4); a.box('coat', 0, 0, z, W - 1.6, D - 1.6, .3); n = 4
    for i in range(n):
        x = X0 + 1.4 + i * (W - 2.8) / n; w = (W - 2.8) / n - .5
        gable(a, 'panel', x, x + w, Y0 + 1.6, Y1 - 1.6, z + .3, 1.9, WHITE, 'glass', WHITE, 'y', .1)
    for x in (X0 + .7, X1 - .7):
        for y in (Y0 + .7, Y1 - .7): a.cyl('coat', x, y, Hh + .2, .4, .5, WHITE, 10).ball('leaf', x, y, Hh + 1.5, .75, (.72, .9, .55), n=1)
def r3c(a):                                                              # a drum of glass on top, and panels round it
    z = upper(a, h=2.3); a.box('coat', 0, 0, z, W - 1.4, D - 1.4, .35).cyl('glass', 0, 0, z + .3, 3.6, 2.6, WHITE, 20).cyl('coat', 0, 0, z + 2.9, 4.1, .35, WHITE, 24).cyl('panel', 0, 0, z + 3.25, 3.5, .12, WHITE, 24)
    for i in range(20): t = i * math.pi / 10; a.box('paint', 3.65 * math.cos(t), 3.65 * math.sin(t), z + .3, .1, .1, 2.6, WST)
    for s in (-1, 1):
        for i in range(3): sun(a, s * 7.4, -3 + i * 3, z + .75, 5.6, 2.3, .28)
for k, f in dict(a=r3a, b=r3b, c=r3c).items(): a = Asset('k_roof3' + k); f(a); done(a)
# ---- 5. a grown hall: bent timber and glass, with a meadow on top
MEAD = [(.95, 1.05, .8), (1.05, 1.02, .72), (.85, 1, .78)]
a = Asset('k_wall4')
for y in (Y0, Y1):
    s = 1 if y > 0 else -1; a.box('clear', 0, y, .5, W, .06, Hh - .5).box('plank', 0, y + s * .35, 0, W - 1, .8, .55, GLU)
    for i in range(26): x = X0 + .9 + i * (W - 1.8) / 25; a.ball('leaf', x, y + s * .35, .62, .32, random.choice([(.8, .95, .6), (1, 1, .6), (.7, .85, .55)]), (1, 1, .8), n=1); i % 4 or a.ball('paint', x + .2, y + s * .5, .92, .1, random.choice([(.95, .75, .3), (.9, .45, .4), (.95, .93, .85), (.6, .5, .8)]), n=1)
    for i in range(7):
        x = X0 + i * W / 6; Q = [(x, y + s * (.75 - .75 * math.sin(t * math.pi / 12)), Hh * t / 6) for t in range(7)]
        for p, q in zip(Q, Q[1:]): a.rod('plank', p, q, .16, GLU, 6)
for x in (X0, X1):
    for s in (-1, 1):
        a.box('clear', x, s * (D / 4 + GAP / 2), 0, .06, D / 2 - GAP, Hh); Q = [(x, s * (GAP + .1 + 1.6 * (1 - math.cos(t * math.pi / 12))), Hh * math.sin(t * math.pi / 12)) for t in range(7)]
        for p, q in zip(Q, Q[1:]): a.rod('plank', p, q, .13, GLU, 6)
    a.box('coat', x, 0, Hh - .25, .4, D + .2, .28)
for y in (Y0, Y1): a.box('coat', 0, y, Hh - .25, W + .3, .4, .28)
done(a, ground=True)
def hill(a, f, n=22, m=10, e=1.1):
    """a meadow over a curved roof. f gives the height at (x, y) from 0 to 1 each way"""
    G_ = [[(X0 - e + i * (W + 2 * e) / n, Y0 - e + j * (D + 2 * e) / m, Hh + f(i / n, j / m)) for j in range(m + 1)] for i in range(n + 1)]
    for i in range(n):
        for j in range(m): a.poly('grass', [G_[i][j], G_[i + 1][j], G_[i + 1][j + 1], G_[i][j + 1]], [(0, 1, 2, 3)], MEAD[(i * 3 + j) % 3])
    E = [G_[i][0] for i in range(n + 1)] + [G_[n][j] for j in range(1, m + 1)] + [G_[i][m] for i in range(n - 1, -1, -1)] + [G_[0][j] for j in range(m - 1, -1, -1)]
    for p, q in zip(E, E[1:]): a.poly('coat', [p, q, (q[0], q[1], q[2] - .45), (p[0], p[1], p[2] - .45)], [(0, 1, 2, 3)]); a.rod('plank', p, q, .09, GLU, 4)
    for i in range(1, n):                                                # what shows under the edge: glass down to the wall
        for j, y in ((0, Y0), (m, Y1)):
            if X0 <= G_[i][j][0] <= X1 - W / n: h = min(G_[i][1 if j == 0 else m - 1][2], G_[i + 1][1 if j == 0 else m - 1][2]) - .3; h > Hh + .1 and a.box('glass', (G_[i][j][0] + G_[i + 1][j][0]) / 2, y, Hh, W / n + .3, .08, h - Hh)
    for x, i in ((X0, 1), (X1, n - 1)):
        for j in range(m): h = min(G_[i][j][2], G_[i][j + 1][2]) - .3; h > Hh + .1 and a.box('glass', x, max(Y0, min(Y1, (G_[i][j][1] + G_[i][j + 1][1]) / 2)), Hh, .08, D / m + .2, h - Hh)
    for q in range(70):
        i, j = random.randint(1, n - 1), random.randint(1, m - 1); p = G_[i][j]; a.ball('leaf' if q % 3 else 'paint', p[0] + random.uniform(-.4, .4), p[1] + random.uniform(-.4, .4), p[2] + .08, .3 if q % 3 else .14, random.choice([(.8, 1, .6), (1, 1, .55)]) if q % 3 else random.choice([(.95, .75, .3), (.9, .45, .4), (.95, .93, .85), (.6, .5, .8)]), n=1)
    return G_
def r4a(a): hill(a, lambda u, v: .4 + 4.4 * math.sin(math.pi * v) ** .8 * (.72 + .28 * math.sin(math.pi * u)))                     # one long back
def r4b(a):                                                              # two hills with a dip between, and an eye of glass on each
    f = lambda u, v: .5 + (1.4 + 2.6 * abs(math.sin(2 * math.pi * u))) * math.sin(math.pi * v) ** .7; hill(a, f)
    for u in (.25, .75): x = X0 + u * W; a.cyl('coat', x, 0, Hh + f(u, .5) - .1, 1.7, .5, WHITE, 18).ball('glass', x, 0, Hh + f(u, .5) + .3, 1.45, WHITE, (1, 1, .5))
def r4c(a):                                                              # rising from the street to a prow at the back
    f = lambda u, v: .4 + 5.6 * u ** 1.6 * (1 - .55 * (2 * v - 1) ** 2) + .7 * math.sin(math.pi * v); hill(a, f)
for k, f in dict(a=r4a, b=r4b, c=r4c).items(): a = Asset('k_roof4' + k); f(a); done(a)
# ---- things to add. A second bay goes on the back, five and a half metres deep, with two more benches
BW, BD = 5.6, 9.6; BX = X1 + BW / 2 + .1
SK = {1: ('brick', (.86, .62, .52)), 2: ('brick', B2), 3: ('concrete', PALE), 4: ('plank', GLU)}
for i in (1, 2, 3, 4):
    m, c = SK[i]; low = 1.0 if i < 3 else .45; a = Asset('k_bay%d' % i); a.box('concrete', BX, 0, -.12, BW, BD, .16)
    for y in (-BD / 2, BD / 2): a.box(m, BX, y, 0, BW, .26, low, c); strip(a, BX, y, low + .1, BW - .5, 3.1 - low, 4, 'x', 'glass' if i < 3 else 'clear') if i < 3 else a.box('clear', BX, y, low, BW, .06, 3.2 - low); [a.box('paint' if i > 2 else m, BX + o * BW / 2, y, 0, .3, .4, 3.3, c if i != 3 else WST) for o in (-1, 1)]
    x = BX + BW / 2; a.box(m, x, 0, 0, .26, BD, low, c)
    for y in (-3.2, 0, 3.2): strip(a, x, y, low + .1, 2.7, 3.1 - low, 3, 'y', 'glass') if i < 3 else a.box('clear', x, y, low, .06, 3.2, 3.2 - low)
    for y in (-1.6, 1.6): a.box('paint' if i > 2 else m, x, y, 0, .32, .4, 3.3, c if i != 3 else WST)
    for y in (-3, 3): bench(a, BX + .4, y, 3.4, 1, .95, OAK if i < 3 else (.9, .8, .65)); a.box('coat', BX - .4, y, .95, .7, .4, .3).box('steel', BX + 1.2, y, .95, .5, .5, .45, (.4, .5, .5), bev=.03)
    a.box('plank', BX + 2.2, 0, 0, .7, 1.8, 1.5, OAK); [a.box('coat', BX + 2.2, -.55 + j * .55, .25 + q * .5, .72, .4, .22) for j in range(3) for q in range(3)]
    done(a, ground=True); a = Asset('k_bayr%d' % i); z = 3.3
    if i == 1: a.poly('roofing', [(X1 + .1, -BD / 2 - .4, z + 1.5), (X1 + .1, BD / 2 + .4, z + 1.5), (X1 + BW + .6, BD / 2 + .4, z - .1), (X1 + BW + .6, -BD / 2 - .4, z - .1)], [(0, 1, 2, 3)]); [a.poly('brick', [(X1 + .1, y, z), (X1 + BW + .1, y, z), (X1 + .1, y, z + 1.45)], [(0, 1, 2)], c) for y in (-BD / 2, BD / 2)]
    if i == 2: [(a.poly('roofing', [(X1 + .1, y, z), (X1 + BW + .5, y, z), (X1 + BW + .5, y + BD / 2, z + 1.6), (X1 + .1, y + BD / 2, z + 1.6)], [(0, 1, 2, 3)]), a.box('glass', BX, y + BD / 2, z, BW, .08, 1.6), [a.poly('brick', [(x, y, z), (x, y + BD / 2, z), (x, y + BD / 2, z + 1.6)], [(0, 1, 2)], c) for x in (X1 + .1, X1 + BW + .1)]) for y in (-BD / 2, 0)]
    if i == 3: a.box('coat', BX + .2, 0, z, BW + .8, BD + .6, .3); [sun(a, BX - 1.4 + j * 2.8, 0, z + .75, 2.4, BD - 1.6, .16) for j in range(2)]
    if i == 4:
        n = 8; Z = lambda t: z + 1.7 * math.sin(math.pi * t) + .1
        for j in range(n): y, q = -BD / 2 - .5 + j * (BD + 1) / n, -BD / 2 - .5 + (j + 1) * (BD + 1) / n; a.poly('grass', [(X1, y, Z(j / n)), (X1 + BW + .7, y, Z(j / n)), (X1 + BW + .7, q, Z((j + 1) / n)), (X1, q, Z((j + 1) / n))], [(0, 1, 2, 3)], MEAD[j % 3]).poly('glass', [(X1 + BW + .1, y, z), (X1 + BW + .1, q, z), (X1 + BW + .1, q, Z((j + 1) / n)), (X1 + BW + .1, y, Z(j / n))], [(0, 1, 2, 3)]).rod('plank', (X1 + BW + .7, y, Z(j / n)), (X1 + BW + .7, q, Z((j + 1) / n)), .1, GLU, 4)
    done(a)
a = Asset('k_shut'); door(a, X1 + .16, 0, 2 * GAP + .1, 2.9); done(a, ground=True)                                                    # what fills the doorway until there's a bay behind it
# big doors, pushed back, with a rail in the ground for the trolley and a buffer inside
a = Asset('k_doors')
for s in (-1, 1): door(a, X0 - .55, s * (Y1 - .2), 3, 3.9)
a.box('steel', X0 - .5, 0, 4, .3, D + 2.4, .3, (.86, .66, .24)); a.box('coat', X0 - .75, 0, 4.3, 1.5, D + 1, .12)
for s in (-.45, .45): a.box('steel', X0 + .3, s, .02, 6.4, .1, .09, (.62, .6, .56))
for x in range(7): a.box('planks', X0 - 2.6 + x, 0, .01, .35, 1.7, .06, OAK)
a.box('coat', X0 + 3.6, 0, .1, .3, 1.5, .55)
done(a, ground=True)
# a gallery across the long wall, with stairs, a drawing board and a lamp
a = Asset('k_gal'); y0, y1, z = Y1 - 2.5, Y1 - .3, 2.75
a.box('plank', 0, (y0 + y1) / 2, z, 9, y1 - y0, .14, (.82, .66, .48))
for x in (-4.4, 0, 4.4): a.box('coat', x, y0 + .08, 0, .16, .16, z)
for h in (.55, 1.05): a.rod('coat', (-4.5, y0, z + .1 + h), (4.5, y0, z + .1 + h), .045, WHITE, 5)
for i in range(13): a.rod('coat', (-4.5 + i * .75, y0, z + .1), (-4.5 + i * .75, y0, z + 1.15), .025, WHITE, 4)
for i in range(9): a.box('plank', 4.7 + i * .3, y1 - .55, z - .3 - i * .3, .34, .95, .07, OAK)
for s in (y1 - 1.05, y1 - .1): a.rod('coat', (4.5, s, z + .05), (7.35, s, .05), .06, WHITE, 4).rod('coat', (4.5, s, z + 1), (7.35, s, 1), .035, WHITE, 4)
a.box('plank', -2, y1 - .7, z + .9, 2, 1.1, .07, PINE, tilt=('X', .28)).box('paper', -2, y1 - .72, z + .97, 1.6, .85, .02, (.75, .86, .95), tilt=('X', .28))
for x in (-2.7, -1.3): a.box('steel', x, y1 - .6, z + .1, .08, .6, .9, IRON)
a.box('plank', 2, y1 - .5, z + .1, 2.2, .8, 1, OAK); [a.cyl('paper', 1.2 + i * .4, y1 - .5, z + 1.2, .08, .8, (.8, .88, .95), 8, 'Y') for i in range(5)]
a.cyl('lamp', -1.2, y1 - .5, z + 1.9, .16, .14, WHITE, 10, r2=.05).rod('steel', (-1.2, y1 - .1, z + .1), (-1.2, y1 - .1, z + 2), .025, IRON, 4)
done(a, ground=True)
# a yard out front: benches, a tap, flowers
a = Asset('k_front'); a.box('concrete', 0, 0, .0, 7, 2.6, .05, (.95, .9, .82))
for x in (-1.9, 1.1): a.box('plank', x, .5, .34, 2.3, .42, .07, OAK).box('plank', x, .74, .64, 2.3, .06, .3, OAK, tilt=('X', -.15)); [a.box('coat', x + o, .5, 0, .09, .42, .34).box('coat', x + o, .72, .32, .08, .06, .62) for o in (-.95, .95)]
a.cyl('coat', 3, .5, 0, .1, 1.05, WHITE, 8).rod('steel', (3, .5, .95), (3, .1, .95), .045, (.75, .6, .3), 6).rod('steel', (3, .1, .95), (3, .1, .8), .045, (.75, .6, .3), 6).cyl('steel', 3, .1, .02, .26, .3, (.62, .66, .66), 12, r2=.3)
for x in (-3.2, 2.55):
    a.box('coat', x, -.75, 0, .9 if x > 0 else .6, .6, .5)
    for i in range(5): t = i * 1.3; a.ball('leaf', x + .22 * math.cos(t), -.75 + .16 * math.sin(t), .6, .2, (.8, .95, .6), n=1).ball('paint', x + .28 * math.cos(t + .6), -.75 + .2 * math.sin(t + .6), .82, .09, [(.9, .4, .35), (.95, .78, .3), (.95, .92, .85)][i % 3], n=1)
a.cyl('steel', -.4, .55, .3, .24, .3, IRON, 10, r2=.28).cyl('ember', -.4, .55, .5, .22, .12, WHITE, 10).ball('steel', -.4, .55, .84, .2, (.5, .52, .52), (1, 1, .85), n=2).rod('steel', (-.24, .55, .86), (-.02, .55, 1), .035, (.5, .52, .52), 5); [a.rod('steel', (-.4 + .2 * math.cos(t), .55 + .2 * math.sin(t), 0), (-.4 + .2 * math.cos(t), .55 + .2 * math.sin(t), .32), .03, IRON, 4) for t in (0, 2.1, 4.2)]     # a kettle
done(a, ground=True, sub=0)
# ---- each trade's sign, two metres high. It hangs over the door, and stands on the roof of the bigger ones
BR = (.86, .66, .28)
def m_draw(a): a.poly('coat', [(-1, -.08, 0), (1, -.08, 0), (-1, -.08, 1.9)], [(0, 1, 2)]).poly('coat', [(-1, .08, 0), (1, .08, 0), (-1, .08, 1.9)], [(0, 1, 2)]); a.rod('paint', (.9, 0, .35), (-.5, 0, 1.75), .13, BR, 6).rod('paint', (-.5, 0, 1.75), (-.72, 0, 1.97), .08, (.4, .3, .25), 6)
def m_cut(a):
    a.cyl('paint', 0, 0, 1, .82, .1, (.72, .76, .77), 24, 'Y').cyl('coat', 0, 0, 1, .4, .16, WHITE, 16, 'Y')
    for i in range(14): t = i * math.pi / 7; a.poly('paint', [(.8 * math.cos(t), 0, 1 + .8 * math.sin(t)), (1.02 * math.cos(t + .12), 0, 1 + 1.02 * math.sin(t + .12)), (.8 * math.cos(t + .3), 0, 1 + .8 * math.sin(t + .3))], [(0, 1, 2)], (.82, .84, .84))
def m_build(a): a.rod('plank', (-.7, 0, .1), (.35, 0, 1.45), .1, PINE, 7).box('steel', .42, 0, 1.3, 1.25, .34, .42, (.45, .48, .5), tilt=('Y', .66), bev=.05); a.rod('plank', (.7, .1, .1), (-.35, .1, 1.45), .1, PINE, 7).box('coat', -.42, .1, 1.3, 1.1, .3, .38, WHITE, tilt=('Y', -.66), bev=.05)
def m_fit(a):
    a.ring('coat', 0, 0, 1, .66, .14, WHITE, 'Y', 18).cyl('paint', 0, 0, 1, .22, .2, BR, 12, 'Y')
    for i in range(10): t = i * math.pi / 5; a.box('coat', .88 * math.cos(t), 0, 1 + .88 * math.sin(t) - .12, .24, .24, .24, tilt=('Y', -t))
    for i in range(5): t = i * math.pi * .4; a.rod('coat', (0, 0, 1), (.66 * math.cos(t), 0, 1 + .66 * math.sin(t)), .06, WHITE, 5)
def m_wire(a): P = [(.35, 2), (-.55, .95), (-.05, .95), (-.4, 0), (.6, 1.18), (.08, 1.18)]; [a.poly('coat' if y < 0 else 'paint', [(x, y, z) for x, z in P], [(0, 1, 2, 5), (2, 3, 4, 5)], WHITE if y < 0 else BR) for y in (-.09, .09)]; [a.poly('paint', [(P[i][0], -.09, P[i][1]), (P[(i + 1) % 6][0], -.09, P[(i + 1) % 6][1]), (P[(i + 1) % 6][0], .09, P[(i + 1) % 6][1]), (P[i][0], .09, P[i][1])], [(0, 1, 2, 3)], BR) for i in range(6)]
def m_paint(a): a.cyl('coat', -.25, 0, 0, .55, 1.05, WHITE, 14).cyl('paint', -.25, 0, 1.05, .58, .08, PALE, 14).rod('plank', (.75, 0, 1.95), (.2, 0, 1.15), .08, PINE, 6).box('paint', .1, 0, .85, .34, .2, .4, BR, tilt=('Y', .6))
def m_check(a): a.rod('paint', (-.85, 0, .95), (.75, 0, 1.6), .2, BR, 10).rod('coat', (.4, 0, 1.46), (.95, 0, 1.68), .27, WHITE, 10); [a.rod('coat', (0, 0, 1.2), (o, w, 0), .06, WHITE, 5) for o, w in ((-.55, .3), (.55, .3), (0, -.55))]
def m_trial(a): a.ring('plank', 0, 0, 1, .62, .1, OAK, 'Y', 18).cyl('paint', 0, 0, 1, .18, .22, BR, 10, 'Y'); [a.rod('coat', (.15 * math.cos(t), 0, 1 + .15 * math.sin(t)), (.98 * math.cos(t), 0, 1 + .98 * math.sin(t)), .06, WHITE, 5) for t in [i * math.pi / 4 for i in range(8)]]
for k, f in dict(draw=m_draw, cut=m_cut, build=m_build, fit=m_fit, wire=m_wire, paint=m_paint, check=m_check, trial=m_trial).items(): a = Asset('k_m_' + k); f(a); done(a, sub=0)
a = Asset('k_post'); a.rod('steel', (0, 0, 0), (0, 0, 4.9), .09, IRON, 7).rod('steel', (0, 0, 4.7), (-1.6, 0, 4.7), .05, IRON, 5).rod('steel', (0, 0, 4), (-.7, 0, 4.7), .035, IRON, 4).ball('paint', 0, 0, 4.95, .14, BR, n=1); done(a, sub=0)     # and the post it hangs from
a = Asset('k_plaque'); a.box('paint', 0, 0, 1.5, .95, .08, .7, (.12, .3, .36), bev=.03).box('paint', 0, -.05, 1.94, .7, .04, .07, BR).box('paint', 0, -.05, 1.78, .6, .04, .05, PALE).box('paint', 0, -.05, 1.66, .7, .04, .05, PALE).rod('steel', (0, .06, 0), (0, .06, 1.6), .05, IRON, 5); done(a, sub=0)     # kept, and proud of it
# ---- while it's being rebuilt
a = Asset('k_scaf'); random.seed(5); PO = (.78, .62, .36)
for s in (-1, 1):
    for i in range(8): x = X0 - .6 + i * (W + 1.2) / 7; [a.rod('plank', (x, s * (Y1 + q), 0), (x, s * (Y1 + q), 7.4), .07, PO, 5) for q in (.6, 1.7)]
    for z in (2.2, 4.4, 6.6): a.box('plank', 0, s * (Y1 + 1.15), z, W + 1.6, 1, .08, (.8, .66, .46)); a.rod('plank', (X0 - .8, s * (Y1 + 1.75), z + 1), (X1 + .8, s * (Y1 + 1.75), z + 1), .05, PO, 4)
    for i in (0, 2, 4, 6): x = X0 - .6 + i * (W + 1.2) / 7; a.rod('plank', (x, s * (Y1 + 1.75), .1), (x + (W + 1.2) / 7, s * (Y1 + 1.75), 4.4), .05, PO, 4)
    a.rod('plank', (-3 * s, s * (Y1 + 2.2), 0), (-4.4 * s, s * (Y1 + 1.6), 5.2), .06, PO, 5).rod('plank', (-2.5 * s, s * (Y1 + 2.2), 0), (-3.9 * s, s * (Y1 + 1.6), 5.2), .06, PO, 5)
stack(a, 'brick', X0 + 3, Y0 - 3.6, 2, 1.2, 4, .22, (.86, .6, .5)); stack(a, 'plank', X0 + 7, Y0 - 3.8, 4, 1, 5, .12, PINE)
done(a, sub=0, ground=True)
random.seed(4)
