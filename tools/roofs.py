# Every workshop gets its own upper half, so no two buildings share an outline. Loaded by models.py.
# The street side is at x = -side * W / 2. Everything here lifts off when you look inside.
def gable(a, m, x0, x1, y0, y1, z, h, c=WHITE, wall=None, wc=WHITE, axis='x', e=.45):
    if axis == 'x':
        ym = (y0 + y1) / 2; P = [(x0 - e, y0 - e, z - .1), (x1 + e, y0 - e, z - .1), (x1 + e, ym, z + h), (x0 - e, ym, z + h), (x1 + e, y1 + e, z - .1), (x0 - e, y1 + e, z - .1)]
        a.poly(m, P, [(0, 1, 2, 3), (3, 2, 4, 5)], c)
        if wall:
            for x in (x0, x1): a.poly(wall, [(x, y0, z), (x, y1, z), (x, ym, z + h - .12)], [(0, 1, 2)], wc)
        a.box('slate', (x0 + x1) / 2, ym, z + h - .08, x1 - x0 + 2 * e, .34, .16, (.55, .55, .56))
        for x in (x0 - e, x1 + e):                                       # barge boards
            for s, yy in ((-1, y0 - e), (1, y1 + e)): a.rod('paint', (x, yy, z - .1), (x, ym, z + h), .07, CREAM, 4)
    else:
        xm = (x0 + x1) / 2; P = [(x0 - e, y1 + e, z - .1), (x0 - e, y0 - e, z - .1), (xm, y0 - e, z + h), (xm, y1 + e, z + h), (x1 + e, y0 - e, z - .1), (x1 + e, y1 + e, z - .1)]
        a.poly(m, P, [(0, 1, 2, 3), (3, 2, 4, 5)], c)
        if wall:
            for y in (y0, y1): a.poly(wall, [(x0, y, z), (x1, y, z), (xm, y, z + h - .12)], [(0, 1, 2)], wc)
        a.box('slate', xm, (y0 + y1) / 2, z + h - .08, .34, y1 - y0 + 2 * e, .16, (.55, .55, .56))
def hip(a, m, x0, x1, y0, y1, z, h, c=WHITE, e=.45, flat=0):
    d = (y1 - y0) / 2; ym = (y0 + y1) / 2; t = 1 - flat; k = d * t
    P = [(x0 - e, y0 - e, z), (x1 + e, y0 - e, z), (x1 + e, y1 + e, z), (x0 - e, y1 + e, z), (x0 + k, y0 + k, z + h), (x1 - k, y0 + k, z + h), (x1 - k, y1 - k, z + h), (x0 + k, y1 - k, z + h)]
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] + ([(4, 5, 6, 7)] if flat else [])
    if flat: a.poly(m, P, F, c)
    else: a.poly(m, P[:4] + [(x0 + d, ym, z + h), (x1 - d, ym, z + h)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], c)
    a.box('concrete', (x0 + x1) / 2, ym, z - .22, x1 - x0 + .5, y1 - y0 + .5, .2, (.9, .88, .82))
def vault(a, m, x0, x1, y0, y1, z, h, c=WHITE, n=12, e=.4, wall=None, wc=WHITE, cs=None):
    ym = (y0 + y1) / 2; r = (y1 - y0) / 2 + e; Q = [(ym - r * math.cos(math.pi * i / n), z + h * math.sin(math.pi * i / n) ** .85) for i in range(n + 1)]
    for i in range(n): a.poly(m, [(x0 - e, *Q[i]), (x1 + e, *Q[i]), (x1 + e, *Q[i + 1]), (x0 - e, *Q[i + 1])], [(0, 1, 2, 3)], cs[i % len(cs)] if cs else c)
    if wall:
        for x in (x0, x1): a.poly(wall, [(x, ym, z)] + [(x, *q) for q in Q], [(0, i + 1, i + 2) for i in range(n)], wc)
def sawtooth(a, m, x0, x1, y0, y1, z, n, h, c, wall, wc):
    w = (x1 - x0) / n
    for i in range(n):
        p = x0 + i * w; P = [(p, y0 - .4, z), (p + w, y0 - .4, z + h), (p + w, y1 + .4, z + h), (p, y1 + .4, z), (p + w, y0 - .4, z), (p + w, y1 + .4, z)]
        a.poly(m, P[:4], [(0, 1, 2, 3)], c).poly('glass', [P[4], P[5], P[2], P[1]], [(0, 1, 2, 3)]).poly(wall, [P[0], P[4], P[1]], [(0, 1, 2)], wc).poly(wall, [P[3], P[2], P[5]], [(0, 1, 2)], wc)
        for j in range(8): a.box('paint', p + w + .03, y0 + j * (y1 - y0) / 7, z, .08, .1, h, CREAM)
def stackpot(a, x, y, z, h=2, c=WHITE, pots=2):
    a.box('brick', x, y, z, .8, .9 if pots > 1 else .7, h, c).box('brick', x, y, z + h - .25, .95, 1.05 if pots > 1 else .85, .25, c)
    for i in range(pots): a.cyl('paint', x, y - .22 * (pots - 1) + i * .44, z + h, .13, .45, (.72, .38, .26), 8, r2=.1)
def sash(a, x, y, z, w=1.1, h=1.6, along='x', c=CREAM):
    window(a, x, y, z, w, h, along, 2); a.box('concrete', x, y, z - .2, w + .3 if along == 'x' else .36, .36 if along == 'x' else w + .3, .14, (.9, .87, .8))
def clock(a, x, y, z, r, axis): a.cyl('paint', x, y, z, r, .12, CREAM, 20, axis).ring('steel', x, y, z, r, .06, IRON, axis, 20)
def roof(k, m, c, side):
    r = Asset('roof_' + k); X0, X1, Y0, Y1 = -W / 2, W / 2, -D / 2, D / 2; f = -side * W / 2; b = -f; s = -side      # f = street end, b = back
    if k == 'build':                                                      # a great tarred bow roof, open to the slip
        vault(r, 'corr', X0, X1, Y0, Y1, Hh, 4.6, (.62, .3, .22), 14, .7, 'plank', c); r.box('plank', 0, 0, Hh + 4.35, W + 1.6, 1.8, .7, (.4, .3, .24))
        for i in range(8): r.box('glass', X0 + 2 + i * 2.6, 0, Hh + 5.05, 1.8, 1.5, .1)
        gable(r, 'corr', b - 5 if b > 0 else b, b if b > 0 else b + 5, Y0 - 4.6, Y0, 2.6, 1, (.5, .28, .22), 'plank', c, 'x', .3); r.box('plank', (b - 2.5 if b > 0 else b + 2.5), Y0 - 2.3, 0, 4.8, 4.4, 2.6, c)
    if k == 'paint':                                                      # patched together from every colour in the shop
        cs = [(.75, .3, .2), (.2, .5, .52), (.85, .65, .25), (.85, .83, .76), (.3, .42, .6), (.45, .55, .35)]; n = 14; w = (W + .9) / n
        for i in range(n):
            x = X0 - .45 + i * w
            for j in range(2): r.poly('corr', [(x, Y0 - .5 if j == 0 else 0, Hh + (0 if j == 0 else 1.5)), (x + w, Y0 - .5 if j == 0 else 0, Hh + (0 if j == 0 else 1.5)), (x + w, .3 if j == 0 else Y1 + .5, Hh + (1.6 if j == 0 else 3.1)), (x, .3 if j == 0 else Y1 + .5, Hh + (1.6 if j == 0 else 3.1))], [(0, 1, 2, 3)], cs[(i * 5 + j * 2 + i // 3) % 6])
        r.box('corr', 0, Y1, Hh, W, .2, 3, c); 
        for x in (X0, X1): r.poly('corr', [(x, Y0, Hh), (x, Y1, Hh), (x, Y1, Hh + 3)], [(0, 1, 2)], c)
        for i in range(3): r.cyl('steel', X0 + 4 + i * 6, 2.4, Hh + 1.8, .3, 2.6, (.55, .56, .56), 12).cyl('steel', X0 + 4 + i * 6, 2.4, Hh + 4.4, .5, .5, (.5, .5, .5), 12, r2=.1)
        r.box('paint', f + s * .3, 0, Hh + .2, .15, 7, 1.3, (.1, .25, .3)); [r.box('paint', f + s * .4, -3 + i * .75, Hh + .45, .06, .5, .8, cs[i % 6]) for i in range(9)]
    if k == 'draw':                                                       # tall windows, mansard, a long glass lantern
        for y in (Y0, Y1):
            r.box('brick', 0, y, Hh, W, .3, 3.2, c)
            for i in range(7): sash(r, X0 + 1.7 + i * 3.1, y, Hh + .6, 1.3, 2)
        for x in (X0, X1): r.box('brick', x, 0, Hh, .3, D, 3.2, c); [sash(r, x, -4 + i * 2.7, Hh + .6, 1.2, 2, 'y') for i in range(4)]
        hip(r, 'slate', X0, X1, Y0, Y1, Hh + 3.4, 2.6, (.85, .88, .95), .5, .55); r.box('glass', 0, 0, Hh + 6, 13, 3.4, 1.3); gable(r, 'glass', -6.5, 6.5, -1.7, 1.7, Hh + 7.3, .9, WHITE, None, WHITE, 'x', .1)
        for i in range(9): r.box('paint', -6.4 + i * 1.6, 0, Hh + 6, .1, 3.5, 1.3, CREAM)
        for y in (-4, 4): stackpot(r, b, y, Hh + 2.6, 4, c, 2)
    if k == 'cut':
        sawtooth(r, 'corr', X0, X1, Y0, Y1, Hh, 5, 2.4, (.42, .52, .56), 'corr', c); r.box('steel', b * .6, Y1 + 1.6, 0, 3, 2.6, 6.8, (.4, .44, .44), bev=.05).cyl('steel', b * .6, Y1 + 1.6, 6.8, .5, 3, IRON, 14)
        r.box('plank', f + s * 3.2, 0, Hh - .5, 6, D - 1, .18, (.5, .4, .32)); [r.box('steel', f + s * 5.9, y, 0, .22, .22, Hh - .4, IRON) for y in (Y0 + 1, 0, Y1 - 1)]
    if k == 'canteen':                                                    # whitewash, red tiles, a striped awning
        hip(r, 'tile', X0, X1, Y0, Y1, Hh + .1, 3.4, WHITE, .7); stackpot(r, -3, 1.5, Hh + 1.6, 3.2, (.95, .85, .8), 3); stackpot(r, 6, -1.5, Hh + 1.6, 2.6, (.95, .85, .8), 2)
        for i in range(12): r.poly('sail', [(f, Y0 + i * D / 12, 3.3), (f, Y0 + (i + 1) * D / 12, 3.3), (f + s * 3.4, Y0 + (i + 1) * D / 12, 2.4), (f + s * 3.4, Y0 + i * D / 12, 2.4)], [(0, 1, 2, 3)], (.8, .2, .16) if i % 2 else (.96, .94, .88))
        for y in (Y0 + .2, Y1 - .2): r.rod('steel', (f + s * 3.3, y, 0), (f + s * 3.3, y, 2.4), .05, IRON)
        for x in (-6, 0, 6): r.box('wash', x, Y0 + 1.4, Hh + .3, 1.9, 2, 1.6, WHITE).box('glass', x, Y0 + .36, Hh + .6, 1.2, .1, 1.1); [gable(r, 'tile', x - .95, x + .95, Y0 + .4, Y0 + 3.6, Hh + 1.9, .9, WHITE, 'wash', WHITE, 'y', .2) for x in (-6, 0, 6)]
    if k == 'fit':                                                        # twin gabled engine hall, tall and serious
        for y in (Y0, Y1): r.box('brick', 0, y, Hh, W, .35, 2.4, c); [r.box('brick', X0 + i * W / 6, y + (.25 if y > 0 else -.25), 0, .7, .5, Hh + 2.6, (.7, .58, .54)) for i in range(7)]
        for x in (X0, X1): r.box('brick', x, 0, Hh, .35, D, 2.4, c)
        for y0, y1 in ((Y0, 0), (0, Y1)):
            gable(r, 'slate', X0, X1, y0, y1, Hh + 2.4, 2.9, (.8, .8, .84), 'brick', c); r.box('plank', 0, (y0 + y1) / 2, Hh + 4.9, 14, 1.2, .8, (.42, .4, .38)); gable(r, 'slate', -7, 7, (y0 + y1) / 2 - .7, (y0 + y1) / 2 + .7, Hh + 5.7, .5, (.8, .8, .84), None, WHITE, 'x', .2)
            for x in (X0 - .05, X1 + .05): r.cyl('glass', x, (y0 + y1) / 2, Hh + 3.5, .8, .25, WHITE, 18, 'X').ring('concrete', x, (y0 + y1) / 2, Hh + 3.5, .85, .12, (.9, .86, .78), 'X', 18)
    if k == 'power':                                                      # parapet, round-headed windows, tank, tall stack
        for y in (Y0, Y1):
            r.box('brick', 0, y, Hh, W, .4, 3.6, c).box('concrete', 0, y, Hh + 3.6, W + .5, .6, .35, (.85, .82, .74))
            for i in range(6): x = X0 + 2 + i * 3.6; r.box('glass', x, y, Hh + .3, 1.9, .5, 1.7).cyl('glass', x, y, Hh + 2, .95, .5, WHITE, 16, 'Y')
        for x in (X0, X1): r.box('brick', x, 0, Hh, .4, D, 3.6, c).box('concrete', x, 0, Hh + 3.6, .6, D + .5, .35, (.85, .82, .74))
        vault(r, 'corr', X0 + .5, X1 - .5, Y0 + .6, Y1 - .6, Hh + 2.9, 2.2, (.5, .54, .54), 10, 0)
        r.cyl('brick', b * .62, 2.6, 0, 1.7, 29, (.85, .62, .52), 22, r2=1.05).cyl('brick', b * .62, 2.6, 27.6, 1.3, .6, (.95, .88, .75), 22).cyl('brick', b * .62, 2.6, 28.8, 1.35, .7, (.45, .38, .35), 22)
        [r.cyl('steel', b * .62, 2.6, 6 + i * 5, 1.62 - i * .12, .12, IRON, 22) for i in range(4)]
    if k == 'wire':                                                       # clean lines: flat roof, a glass band, a mast
        r.box('wash', 0, 0, Hh, W, D, .5, (.86, .9, .88)).box('glass', 0, 0, Hh + .5, W - 4, D - 4, 1.4).box('wash', 0, 0, Hh + 1.9, W - 3, D - 3, .35, (.86, .9, .88)).box('paint', 0, Y0 - .1, Hh, W + .2, .2, .55, TEAL).box('paint', 0, Y1 + .1, Hh, W + .2, .2, .55, TEAL)
        lattice(r, (b * .7, 2, Hh + 2.2), (b * .7, 2, Hh + 13), .9, (.72, .2, .14), 9)
        for h in (6, 8.5, 11): r.box('steel', b * .7, 2, Hh + h, .16, 4.6, .14, IRON); [r.cyl('wash', b * .7, 2 + o, Hh + h + .1, .16, .45, WHITE, 10) for o in (-2, -1.2, 1.2, 2)]
    if k == 'school':                                                     # stone gables and a bell
        gable(r, 'slate', X0, X1, Y0, Y1, Hh, 4.6, (.75, .8, .85), 'wash', c); 
        for x in (-6.5, 0, 6.5):
            gable(r, 'slate', x - 1.8, x + 1.8, Y0 - .3, 0, Hh + .1, 3.2, (.75, .8, .85), 'wash', c, 'y', .3); r.box('wash', x, Y0 - .1, Hh, 3.6, .4, .3, c); sash(r, x, Y0 - .2, Hh + .2, 1.4, 1.7)
        r.box('wash', f - s * 1.2, 0, Hh + 4.2, 1.9, 1.9, 1.6, c); [r.box('wash', f - s * 1.2 + i * .8, j * .8, Hh + 5.8, .25, .25, 1.4, c) for i in (-1, 1) for j in (-1, 1)]
        r.cyl('steel', f - s * 1.2, 0, Hh + 6, .5, .7, (.72, .55, .25), 14, r2=.2).cyl('slate', f - s * 1.2, 0, Hh + 7.2, 1.7, 2.2, (.75, .8, .85), 4, r2=.05, rot=math.pi / 4)
    if k == 'check':                                                      # surveyors like a view: an octagon with a copper cap
        hip(r, 'slate', X0, X1, Y0, Y1, Hh + .1, 3, (.7, .75, .8), .5); x = f - s * 2.6; r.cyl('wash', x, 0, 0, 3.1, Hh + 5, c, 8, rot=math.pi / 8)
        for i in range(8): a_ = i * math.pi / 4; r.box('glass', x + math.cos(a_) * 2.9, math.sin(a_) * 2.9, Hh + 2.3, .3, 1.5, 1.9, WHITE, a_)
        r.cyl('concrete', x, 0, Hh + 5, 3.5, .4, (.9, .87, .8), 8, rot=math.pi / 8).cyl('copper', x, 0, Hh + 5.4, 3.3, 1.8, WHITE, 8, r2=1.9, rot=math.pi / 8).cyl('copper', x, 0, Hh + 7.2, 1.9, 1.6, WHITE, 8, r2=.1, rot=math.pi / 8).cyl('steel', x, 0, Hh + 8.7, .06, 2.4, IRON, 6).box('paint', x + .5, 0, Hh + 10.6, 1, .06, .4, (.8, .6, .2))
        stackpot(r, b * .7, 0, Hh + 1.8, 3, c, 2)
    if k == 'office':                                                     # the grand one: two storeys, clock tower, flag
        for y in (Y0, Y1):
            r.box('wash', 0, y, Hh, W, .35, 3.6, c).box('concrete', 0, y, Hh - .1, W + .3, .6, .25, (.95, .92, .85))
            for i in range(8): sash(r, X0 + 1.5 + i * 2.72, y, Hh + .8, 1.2, 2)
        for x in (X0, X1): r.box('wash', x, 0, Hh, .35, D, 3.6, c); [sash(r, x, -4.2 + i * 2.8, Hh + .8, 1.2, 2, 'y') for i in range(4)]
        hip(r, 'slate', X0, X1, Y0, Y1, Hh + 3.8, 3, (.6, .66, .74), .6, .45); [stackpot(r, x, y, Hh + 4.4, 3.2, (.9, .84, .74), 3) for x, y in ((-8, 3), (8, -3))]
        x = f - s * 3; r.box('wash', x, 0, Hh, 4.2, 4.2, 9.6, c, bev=.05).box('concrete', x, 0, Hh + 9.6, 4.9, 4.9, .45, (.95, .92, .85))
        for sg in (-1, 1): clock(r, x + sg * 2.15, 0, Hh + 7.8, 1.25, 'X'); clock(r, x, sg * 2.15, Hh + 7.8, 1.25, 'Y')
        r.cyl('copper', x, 0, Hh + 10, 2.7, 1.2, WHITE, 8, r2=1.5, rot=math.pi / 8).cyl('wash', x, 0, Hh + 11.2, 1.3, 1.6, c, 8).cyl('copper', x, 0, Hh + 12.8, 1.5, 2.6, WHITE, 8, r2=.06, rot=math.pi / 8).cyl('steel', x, 0, Hh + 15.2, .06, 3.6, IRON, 6).box('sail', x + 1.1, 0, Hh + 17.4, 2.1, .05, 1.2, (.12, .32, .4))
    if k == 'trial':                                                      # white boards, a lookout, signal flags
        gable(r, 'copper', X0, X1, Y0, Y1, Hh, 2.6, WHITE, 'plank', c); x = b * .55; r.box('plank', x, 0, Hh, 5, 5, 5.2, c).box('glass', x, 0, Hh + 5.2, 5.2, 5.2, 1.7).box('paint', x, 0, Hh + 6.9, 6.4, 6.4, .3, CREAM); hip(r, 'copper', x - 2.8, x + 2.8, -2.8, 2.8, Hh + 7.2, 1.8, WHITE, .5)
        for i in range(4): r.box('paint', x + (-2.6 if i & 1 else 2.6), (-2.6 if i & 2 else 2.6), Hh + 5.2, .2, .2, 1.7, CREAM)
        r.cyl('plank', f + s * 2.5, 3.5, 0, .16, 15, PINE, 10, r2=.08).rod('plank', (f + s * 2.5, 1, 11), (f + s * 2.5, 6, 11), .08, PINE)
        for i in range(7): r.box('sail', f + s * (2.4 - i * .1) , 3.4 - i * .42, 13.4 - i * 1.3, .05, .6, .7, [RED, (.95, .8, .2), (.12, .3, .6), CREAM][i % 4])
    export(r, sub=2.6, ground=False, reach=3.5)
