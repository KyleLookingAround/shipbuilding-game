# The hulls, lofted from section curves and sliced into the sections the simulation builds.
# length, beam, depth keel to deck, draught, sections, bow fullness, stern fullness, sheer at bow and stern.
# The order here is the order of SHIPS in content.js. art says which drawing in tops() or later() goes on top, when that isn't its place in the list
SHIP = [
    dict(L=5.2, B=1.7, H=.75, T=.25, n=3, bow=1.6, st=2.2, sh=(.28, .12), wood=1),
    dict(L=7.4, B=2.4, H=1.0, T=.3, n=4, bow=1.7, st=2.8, sh=(.3, .1), wood=1),
    dict(L=19, B=5.8, H=3.3, T=1.7, n=6, bow=2.0, st=3.0, sh=(1.5, .4)),
    dict(L=27, B=8.4, H=4.3, T=2.6, n=8, bow=2.2, st=3.0, sh=(1.6, .4)),
    dict(L=62, B=14, H=7.4, T=3.6, n=10, bow=3.4, st=6.0, sh=(1.8, .3)),
    dict(L=88, B=15, H=9, T=5.2, n=14, bow=4.6, st=5.0, sh=(3.0, .8)),
    dict(L=124, B=17, H=11, T=5.6, n=18, bow=3.6, st=4.0, sh=(3.0, 1.2)),
    dict(L=122, B=19, H=12, T=6.2, n=18, bow=3.8, st=6.0, sh=(2.4, .3)),
    dict(L=108, B=21, H=9, T=5.0, n=16, bow=4.0, st=7.0, sh=(3.4, .1)),
    dict(L=124, B=23, H=12, T=6.0, n=18, bow=3.8, st=6.0, sh=(2.2, .2), art=13),
    dict(L=124, B=21, H=11, T=5.4, n=18, bow=3.0, st=6.0, sh=(2.6, .2), art=14),
    dict(L=96, B=19, H=10, T=5.0, n=16, bow=2.8, st=7.0, sh=(3.4, .1), art=9),
    dict(L=104, B=23, H=9, T=3.8, n=16, bow=2.6, st=6.0, sh=(1.2, .1), art=10),
    dict(L=106, B=23, H=10, T=5.0, n=16, bow=3.4, st=7.0, sh=(1.6, .1), art=15),
    dict(L=120, B=25, H=9, T=4.4, n=18, bow=4.6, st=6.0, sh=(.5, .3), art=16),
    dict(L=124, B=19, H=11, T=5.4, n=18, bow=2.2, st=3.4, sh=(.6, .2), art=11),
    dict(L=124, B=25, H=12, T=6.0, n=18, bow=5.0, st=6.0, sh=(.4, .4), art=12),
    dict(L=92, B=22, H=11, T=5.6, n=14, bow=3.0, st=4.6, sh=(2.2, .3)),
    dict(L=86, B=20, H=8, T=4, n=14, bow=6.0, st=7.0, sh=(.5, .2)),
    dict(L=112, B=16, H=10, T=5, n=16, bow=2.2, st=2.8, sh=(3.0, 1.4))]
HULL = [(.86, .62, .24), (.12, .36, .55), (.08, .36, .32), (.07, .1, .12), (.08, .26, .5), (.42, .1, .08), (.05, .07, .1), (.1, .3, .18), (.5, .12, .1), (.12, .36, .55), (.08, .26, .5), (.75, .73, .66), (.12, .36, .55), (.06, .34, .33), (.36, .5, .26), (.75, .73, .66), (.86, .62, .24), (.72, .16, .06), (.62, .44, .1), (.05, .09, .12)]
def half(s, t, v):
    """half breadth at station t (0 stern, 1 bow), v up the side"""
    f = min(1, (1 - (1 - min(1, t * s['st'])) ** 2.2)) * (.62 + .38 * min(1, t * s['st'])); g = 1 - max(0, 1 - (1 - t) * s['bow']) ** (1.6 + 1.1 * v)
    fine = min(1, (1 - t) * s['bow'] * 1.1, .35 + t * s['st'])           # ends are V shaped, the middle is boxy
    p = .22 + .75 * (1 - fine); return s['B'] / 2 * f * g * (v ** p if v > 0 else 0)
def deck(s, t): return s['H'] + s['sh'][0] * max(0, (t - .55) / .45) ** 2 + s['sh'][1] * max(0, (.35 - t) / .35) ** 2
def hull(s, idx):
    a = Asset('ship%d' % idx); L = s['L']; nt, nv = (26, 9) if idx < 2 else (60, 13); wood = s.get('wood')
    m = 'plank' if wood else 'hull'; b = a.get(m); rows = []
    rake = lambda t, v: (t - .5) * L + (max(0, t - .86) / .14) ** 1.5 * L * .035 * (v - .4) * 2 * (1 if idx else .6) - (max(0, .08 - t) / .08) * L * .012 * v
    for i in range(nt + 1):
        t = i / nt; h = deck(s, t); r = []
        for j in range(nv + 1):
            v = (j / nv) ** 1.25; r.append((rake(t, v), half(s, t, v), v * h))
        rows.append(r)
    bul = 0 if wood else min(1.1, s['H'] * .22)                            # bulwark above the deck
    for sgn in (1, -1):
        V = [[b.verts.new((x, y * sgn, z)) for x, y, z in r] + ([b.verts.new((r[-1][0] , r[-1][1] * sgn, r[-1][2] + bul))] if bul else []) for r in rows]
        for i in range(nt):
            for j in range(len(V[0]) - 1):
                q = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]]; f = b.faces.new(q if sgn < 0 else q[::-1])
        if sgn == 1: E = V
        else:
            f = [v for v in V[0]] + [v for v in E[0]][::-1]; b.faces.new(f)     # transom
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=.004)
    bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=.002)
    if wood:                                                              # open boat: give the planking thickness
        me = bpy.data.meshes.new('w'); b.to_mesh(me); o = bpy.data.objects.new('w', me); bpy.context.collection.objects.link(o)
        md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .045; md.offset = -1; dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg).to_mesh(); b.clear(); b.from_mesh(ev); bpy.data.objects.remove(o)
        for t in (.3, .5, .72): a.box('plank', (t - .5) * L, 0, s['H'] * .62, .24, half(s, t, .6) * 2 - .06, .04, PINE)
        a.box('plank', 0, 0, .03, L * .8, .12, .06, OAK)
        for i in range(12):
            t = .12 + i * .068
            for sg in (1, -1): a.rod('plank', ((t - .5) * L, half(s, t, .1) * sg * .9, .1 * s['H']), ((t - .5) * L, half(s, t, .96) * sg - .04 * sg, .94 * s['H']), .018, OAK, 4)
    else:                                                                 # deck, rubbing strake
        d = a.get('deck'); prev = None
        for i in range(nt + 1):
            t = i / nt; y = max(.02, half(s, t, 1) - .05); x = rake(t, 1) ; z = deck(s, t) - .02; c = [d.verts.new((x, y, z)), d.verts.new((x, -y, z))]
            if prev: d.faces.new((prev[1], c[1], c[0], prev[0]))
            prev = c
    return a
def rails(a, s, t0, t1, z=0, inset=.25, c=CREAM, h=1.0, n=None):
    n = n or int((t1 - t0) * s['L'] / 2.4)
    for sg in (1, -1):
        P = [((t0 + (t1 - t0) * i / n - .5) * s['L'], (half(s, t0 + (t1 - t0) * i / n, 1) - inset) * sg, deck(s, t0 + (t1 - t0) * i / n) + z) for i in range(n + 1)]
        for p in P: a.rod('paint', p, (p[0], p[1], p[2] + h), .03, c, 4)
        for p, q in zip(P, P[1:]):
            for k in (.5, 1): a.rod('paint', (p[0], p[1], p[2] + h * k), (q[0], q[1], q[2] + h * k), .022, c, 4)
def glowline(a, x, z, w, d, h, c):
    """a line of light round the outside of a cabin, and nothing across the inside"""
    for sg in (1, -1): a.box('glow', x, sg * (d - .12) / 2, z, w, .12, h, c).box('glow', x + sg * (w - .12) / 2, 0, z, .12, d - .24, h, c)
def cabin(a, x, z, w, d, h, c=CREAM, win=1, step=1.5, ww=.8, wh=.75, m='paint'):
    a.box(m, x, 0, z, w, d, h, c, bev=min(.12, h * .05))
    if win:
        for r in range(win):
            zz = z + h * (r + .55) / win - wh / 2 + (.1 if win == 1 else 0)
            for i in range(max(1, int((w - .8) / step))):
                xx = x - (max(1, int((w - .8) / step)) - 1) * step / 2 + i * step
                for sg in (1, -1): a.box('glass', xx, sg * d / 2, zz, ww, .08, wh)
            for i in range(max(1, int((d - .8) / step))):
                yy = -(max(1, int((d - .8) / step)) - 1) * step / 2 + i * step
                a.box('glass', x + w / 2, yy, zz, .08, ww, wh).box('glass', x - w / 2, yy, zz, .08, ww, wh)
def funnel(a, x, z, r, h, c=RED, rake=.12, y=0):
    a = up(x) if a.name == 't' else a
    for i, (z0, z1, col) in enumerate(((0, .7, c), (.7, .82, CREAM), (.82, 1, (.08, .09, .1)))):
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=22, radius1=r, radius2=r, depth=h * (z1 - z0)); bmesh.ops.scale(t, vec=(1.35, 1, 1), verts=t.verts)
        for v in t.verts: v.co.z += h * (z0 + z1) / 2; v.co.x -= v.co.z * rake
        a.join(a.get('paint', col), t, Matrix.Translation((x, y, z)))
def lifeboat(a, x, y, z, l=5.5):
    a = up(x) if a.name == 't' else a
    a.ball('paint', x, y, z, 1, CREAM, (l / 2, .95, .8), 2).box('paint', x, y, z + .3, l * .8, 1.5, .25, (.9, .4, .12)); a.rod('paint', (x - l * .35, y, z + 2.2), (x - l * .35, y * .82, z - .9), .07, CREAM, 5).rod('paint', (x + l * .35, y, z + 2.2), (x + l * .35, y * .82, z - .9), .07, CREAM, 5)
UP = {}                                                                   # things that lean out over other sections, such as a jib. They go up in one piece with the section they stand on
def up(x): return UP.setdefault(x, Asset('up'))
BIG = {}                                                                  # and things too long for one section: a tower, a gas tank. They go up in one piece once every section under them is in place
def big(x0, x1): return BIG.setdefault((x0, x1), Asset('big'))
def dome(a, m, x, y, z, r, c, floor):
    """a ball with nothing below the deck"""
    a.ball(m, x, y, z, r, c, (1, 1, 1), 3); b = a.get(m, c); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=.0005, plane_co=(0, 0, floor), plane_no=(0, 0, -1), clear_outer=True)
def tops(a, i, s):
    H, L, B = s['H'], s['L'], s['B']; X = lambda t: (t - .5) * L
    if i == 0:
        for y, r in ((-.5, .2), (.5, -.15)): a.rod('plank', (-1.4, y * .4, H + .05), (1.5, y * 1.1, H + .25), .028, PINE, 6).box('plank', 1.6, y * 1.14, H + .2, .6, .16, .025, PINE, rot=r)
    if i == 1:
        a.cyl('plank', .4, 0, .1, .055, 8.2, PINE, 10, r2=.035).rod('plank', (.35, 0, 1.7), (-3, 0, 1.75), .045, PINE, 8).rod('wash', (.2, 0, 1.86), (-2.8, 0, 1.88), .085, (.96, .94, .86), 7)
        n = 8; b = a.get('sail');
        def sail(P, Q, R, bel, c):
            b = a.get('sail', c); G = []
            for u in range(n + 1):
                G.append([])
                for v in range(n + 1 - u): p = Vector(P) * (1 - (u + v) / n) + Vector(Q) * u / n + Vector(R) * v / n; p.y += bel * 27 * (u / n) * (v / n) * (1 - (u + v) / n) + bel * .4 * math.sin(math.pi * (u + v) / n); G[-1].append(b.verts.new(p))
            for u in range(n):
                for v in range(n - u):
                    b.faces.new((G[u][v], G[u + 1][v], G[u][v + 1]))
                    if v < n - u - 1: b.faces.new((G[u + 1][v], G[u + 1][v + 1], G[u][v + 1]))
        sail((.3, 0, 1.85), (.38, 0, 8.1), (-2.9, 0, 1.9), .4, (.96, .94, .86)); sail((3.4, 0, 1.3), (.5, 0, 7), (.7, 0, 1.5), .35, (.75, .2, .13))
    if i == 2:
        cabin(a, -4.4, H, 4.6, 3.6, 2.5, (.94, .93, .88), 1, 1.2, .85, .8); a.box('paint', -4.4, 0, H + 2.5, 5, 4, .16, RED); cabin(a, -4.4, 0, .01, .01, .01, win=0)
        a.cyl('plank', 2.5, 0, H, .14, 7.5, PINE, 10, r2=.09).rod('plank', (2.5, 0, H + 1.4), (-1.6, 0, H + 5.6), .08, PINE, 8).rod('steel', (2.5, 0, H + 7.3), (8.6, 0, H + 1.6), .025, IRON, 4).rod('steel', (2.5, 0, H + 7.3), (-4.4, 0, H + 2.7), .025, IRON, 4)
        for x in (.6, 4.8): a.box('plank', x, 0, H, 1.7, 1.7, .55, OAK, bev=.05)
        a.cyl('steel', -1, 0, H + .55, .4, 1.6, IRON, 14, 'Y').cyl('paint', -5.6, .9, H + 2.6, .22, 1.3, (.1, .1, .1), 12); a.ring('paint', -2.06, 1, H + 1.5, .3, .07, (.95, .4, .15), 'X', 14)
        rails(a, s, .62, .93, .7, .1, CREAM, .5, 6)
    if i == 3:
        cabin(a, 1.8, H, 9.5, 5, 2.4, (.72, .52, .3), 1, 1.6, .6, .6); cabin(a, 3.6, H + 2.4, 4, 4, 2.4, (.95, .93, .88), 1, 1, .8, 1); a.box('paint', 3.6, 0, H + 4.8, 4.6, 4.6, .16, (.3, .32, .33))
        funnel(a, -.6, H + 2.4, .95, 4.2, RED, .04); a.cyl('steel', 5.2, 0, H + 4.9, .08, 4, CREAM, 8).box('steel', -6, 0, H, 1.2, 1.8, 1, IRON, bev=.05).cyl('steel', -6, 0, H + 1.1, .5, 1.4, IRON, 14, 'Y')
        for t in [k / 14 for k in range(1, 13)]:
            for sg in (1, -1): a.cyl('dark', X(t), half(s, t, .88) * sg + .14 * sg, deck(s, t) - .75, .42, .26, WHITE, 14, 'Y')
    if i == 4:
        cabin(a, -1, H, 48, 11.6, 3, (.94, .94, .92), 1, 1.7, 1, 1); cabin(a, -2, H + 3, 42, 10.8, 2.8, (.96, .96, .94), 1, 1.7, 1.1, 1); cabin(a, 13, H + 5.8, 7, 12.6, 2.7, (.96, .96, .94), 1, 1.1, .9, 1.2)
        a.box('deck', -7, 0, H + 5.8, 32, 10.4, .1).box('paint', -1, 5.9, H + 2.6, 48, .1, .3, (.85, .3, .15)).box('paint', -1, -5.9, H + 2.6, 48, .1, .3, (.85, .3, .15))
        funnel(a, -9, H + 5.9, 1.6, 5.4, RED, .14); a.cyl('steel', 12, 0, H + 8.5, .12, 6, CREAM, 8)
        for x in (-20, -13, 0, 6):
            for sg in (1, -1): lifeboat(a, x, 5.6 * sg, H + 7, 4.6)
        rails(a, s, .84, .97, .9); a.box('steel', -28, 0, H, 5, 9, .3, IRON)
    if i == 5:
        cabin(a, -33, H, 13, 12.6, 3, CREAM, 1, 1.9, .8, .8); cabin(a, -33.6, H + 3, 11, 11.8, 2.8, CREAM, 1, 1.9, .8, .8); cabin(a, -33.6, H + 5.8, 10, 11.4, 2.8, CREAM, 1, 1.9, .8, .8); cabin(a, -32, H + 8.6, 6.4, 14.6, 2.7, CREAM, 1, 1.2, 1, 1.1)
        funnel(a, -37, H + 8.6, 1.5, 4.8, (.1, .3, .42), .08)
        for bx in range(4): x0 = -19 + bx * 13.6; a.box('steel', x0 + 4.5, 0, H, 13, 12, .7, (.35, .16, .13)); [a.box('steel', x0 + 4.5 + d, 0, H + .7, .16, 12, .12, (.5, .28, .22)) for d in (-4, 0, 4)]
        for x in (-9.43, 22):                                             # her own derricks, stowed
            for sg in (1, -1): up(x).cyl('steel', x, sg * 6.5, H, .34, 13, (.86, .62, .3), 10, r2=.24).rod('steel', (x, sg * 6.5, H + 1.4), (x - 10.4, sg * 6.6, H + 9.4), .16, (.86, .62, .3), 6).rod('steel', (x, sg * 6.5, H + 1.4), (x + 10.4, sg * 6.6, H + 9.4), .16, (.86, .62, .3), 6).rod('steel', (x, sg * 6.5, H + 12.8), (x - 10.4, sg * 6.6, H + 9.4), .04, IRON, 4).rod('steel', (x, sg * 6.5, H + 12.8), (x + 10.4, sg * 6.6, H + 9.4), .04, IRON, 4)
            up(x).box('steel', x, 0, H + 11.6, .5, 13, .5, (.86, .62, .3))
        rails(a, s, .9, .985, 1.0); a.cyl('steel', 38, 0, H + 1, .2, 9, CREAM, 8)
    if i == 6:
        Lh = [(0, 98, 14.6, 3), (-1, 92, 14, 2.9), (-2, 86, 13.4, 2.9), (-1, 72, 12.4, 2.8), (2, 60, 11, 2.7)]; z = H
        for x, w, d, h in Lh: cabin(a, x, z, w, d, h, (.95, .94, .9), 1, 2, 1.05, 1.05); a.box('deck', x, 0, z + h, w + 1.6, d + 1.4, .12); z += h + .12
        cabin(a, 31, z - .1, 7, 15.6, 2.9, (.95, .94, .9), 1, 1.2, 1, 1.2)
        for x in (18, 1, -16): funnel(a, x, z, 2.5, 10.5, (.78, .2, .11), .17)
        for x in range(-36, 28, 8):
            for sg in (1, -1): lifeboat(a, x, 7.1 * sg, H + 10.3, 6)
        for x in (46, -46): a.cyl('steel', x, 0, H + 1, .22, 22, (.8, .62, .4), 8, r2=.1).rod('steel', (x, 0, H + 22), (18 if x > 0 else -16, 0, z + 10), .035, IRON, 4)
        rails(a, s, .9, .985, 1.1); rails(a, s, .03, .1, 1.1)
def frame(a, x, z, w, h, c=(.62, .64, .64)):    # between the hatches: posts, three walkways and a zigzag, and you can see through it
    n = 6; Y = [(k / (n - 1) - .5) * w for k in range(n)]
    for y in Y: a.box('steel', x, y, z, .42, .34, h, c)
    for k in range(3): a.box('steel', x, 0, z + h * (k + 1) / 3 - .3, .7, w + .3, .22, c)
    for y, y2 in zip(Y, Y[1:]):
        for k in range(3): a.rod('steel', (x, y if k % 2 else y2, z + h * k / 3), (x, y2 if k % 2 else y, z + h * (k + 1) / 3 - .3), .07, c, 4)
def later(a, i, s):
    H, L, B = s['H'], s['L'], s['B']; W_ = (.95, .96, .97); G_ = (.55, .95, 1); rr = random.Random(i); CC_ = [(.68, .16, .1), (.12, .36, .46), (.8, .5, .14), (.32, .42, .38), (.72, .72, .68), (.2, .28, .5)]
    if i == 7:                                                            # feeder container ship, bridge aft
        for bx in range(6):
            x0 = -30 + bx * 14
            frame(a, x0 - .4, H, B - 2, 9); a.box('steel', x0 + 6.4, 0, H, 13, B - 2, .5, (.35, .2, .17))
        for r in range(6): cabin(a, -42, H + r * 2.9, 11, 14 - (r > 4), 2.8, W_, 1, 1.9, .9, .9)
        cabin(a, -41, H + 17.4, 9, B + 1, 2.7, W_, 1, 1.2, 1, 1.2); funnel(a, -51, H, 2.3, 17, (.12, .32, .5), 0); a.cyl('steel', -41, 0, H + 20, .25, 7, W_, 8).box('paint', -41, 0, H + 24, 3.4, .3, .5, W_); rails(a, s, .9, .97, 1); lifeboat(a, -47, 6.8, H + 9, 6); a.cyl('steel', 55, 0, H + 1, .2, 11, W_, 8)
    if i == 8:                                                            # heavy lifter: long open deck, two huge cranes
        for r in range(5): cabin(a, 41, H + r * 2.9, 12, 16, 2.8, W_, 1, 1.9, .9, .9)
        cabin(a, 40, H + 14.5, 10, B + 1, 2.8, W_, 1, 1.2, 1, 1.2); a.cyl('paint', 41, 0, H + 18.6, 5.6, .3, (.2, .5, .3), 24)
        a.box('deck', -10, 0, H + .1, 78, B - 1.6, .15)
        for x, d in ((14, -1), (-30, 1)):
            y = 7.4; a.cyl('steel', x, y, H, 2.1, 13, (.95, .72, .12), 20).box('paint', x, y, H + 13, 5, 4.6, 4.4, (.95, .72, .12), bev=.2).box('glass', x + d * 2, y - 2, H + 13.6, 1.4, 1, 1.6); lattice(up(x), (x + d * 2, y, H + 14), (x + d * 34, y - 6, H + 26), 1.8, (.95, .72, .12), 12); up(x).rod('steel', (x + d * 33, y - 6, H + 26), (x + d * 33, y - 6, H + 9), .08, IRON, 4)
        [funnel(a, 32, H, 1.5, 12, (.2, .5, .3), 0, y) for y in (-6.5, 6.5)]; rails(a, s, .92, .98, 1)
    if i == 9:                                                            # turbine installer: four legs, a ring crane, blades on deck
        for x in (-34, 16):
            for y in (-7.4, 7.4): lattice(a, (x, y, H - 1), (x, y, H + 32), 2.6, (.95, .78, .2), 14); a.box('paint', x, y, H, 5, 3.6, 4.4, (.95, .78, .2), bev=.15)
        for r in range(4): cabin(a, 32, H + r * 2.9, 14, 15, 2.8, W_, 1, 1.9, .9, .9)
        cabin(a, 32, H + 11.6, 11, B, 2.8, W_, 1, 1.2, 1, 1.2); a.cyl('concrete', 40, 0, H + 14.6, 7, .4, (.2, .45, .3), 24); a.box('deck', -14, 0, H + .1, 58, B - 1.8, .15)
        a.cyl('steel', -24, 0, H, 3, 9, W_, 22).box('paint', -24, 0, H + 9, 7, 6, 5, (.1, .45, .4), bev=.3); lattice(up(-24), (-22, 0, H + 13), (18, 0, H + 38), 2, (.1, .45, .4), 16); up(-24).rod('steel', (-26, 0, H + 24), (18, 0, H + 38), .12, IRON, 5).rod('steel', (-26, 0, H + 14), (-26, 0, H + 24), .4, (.1, .45, .4), 6)
    if i == 10:                                                           # hydrogen ferry: white, wide, glassy, tanks on the roof
        cabin(a, -2, H, 88, B - 2.2, 4.6, W_, 0); a.box('glass', -2, 0, H + 1.4, 84, B - 2, 2.2); glowline(a, -2, H + .5, 88.1, B - 2.05, .16, (.4, 1, .8)); cabin(a, -4, H + 4.6, 76, B - 4, 3.6, W_, 0); a.box('glass', -4, 0, H + 5.4, 72, B - 3.8, 1.9)
        a.box('paint', 24, 0, H + 8.2, 14, B + 1, 2.8, W_, bev=.8).box('glass', 27, 0, H + 8.8, 9, B + 1.1, 1.4)
        for j in range(5): a.cyl('paint', -12 - j * 0, -6 + j * 3, H + 9.7, 1.25, 26, (.35, .75, .7) if j % 2 else W_, 18, 'X')
        for j in range(4): a.box('panel', -36 + j * 4.6, 0, H + 8.4, 4, B - 6, .12, WHITE, tilt=('Y', .1))
        a.cyl('steel', 22, 0, H + 11, .2, 5, W_, 8).box('paint', 22, 0, H + 14, .3, 4, .4, W_)
    if i == 11:                                                           # wing sails, no bridge, no people
        a.box('paint', 0, 0, H, 104, B - 3, 1.4, W_, bev=.4)
        for j in range(5):
            x = -40 + j * 19; up(x).cyl('steel', x, 0, H + 1.4, 1.7, 2, (.6, .64, .68), 20); q = [(x - 3.2, -.35), (x + .6, -1.05), (x + 3, 0), (x + .6, 1.05), (x - 3.2, .35)]; P = [(px, py, H + 3.4) for px, py in q] + [(x + (px - x) * .72, py * .6, H + 36) for px, py in q]; up(x).poly('wash', P, [(k, (k + 1) % 5, (k + 1) % 5 + 5, k + 5) for k in range(5)] + [(5, 6, 7, 8, 9)], WHITE).box('panel', x, 0, H + 8, 3, 2.02, 18, WHITE)
        glowline(a, 0, H + .7, 104.2, B - 2.9, .18, G_); a.ball('wash', 52, 0, H + 2.4, 2.2, WHITE, (1.5, 1.6, .8), 3).box('glow', 54.4, 0, H + 2.4, .8, 3, .3, G_)
    if i == 12:                                                           # a town afloat: terraces, trees, domes
        a.box('concrete', 0, 0, H, 108, B - 1.6, 1, (.93, .95, .95), bev=.3).box('leaf', 0, 0, H + 1, 104, B - 3.4, .12, (.75, 1, .65))
        for j, (x, w, n) in enumerate(((-40, 14, 4), (-22, 15, 7), (-2, 16, 9), (19, 15, 6), (38, 13, 3))):
            for f in range(n): r = 1 - f / n * .5; big(x - w / 2, x + w / 2).box('wash', x, 0, H + 1 + f * 3.1, w * r, (B - 5) * r, .7, WHITE, bev=.2, rot=f * .06).box('pane', x, 0, H + 1.7 + f * 3.1, w * r - 1.4, (B - 6.4) * r, 2.4, WHITE, rot=f * .06).box('leaf', x, 0, H + 1.72 + f * 3.1, w * r - .1, (B - 5.2) * r, .28, (.7, 1, .6), rot=f * .06)
        big(-10, 6).ball('glass', -2, 0, H + 30, 4.4, WHITE, (1, 1, .8), 3).ring('glow', -2, 0, H + 30, 4.7, .2, G_, 'Z', 28); [up(x).ball('clear', x, 0, H + 1, 4, WHITE, (1, 1, .8), 3).ring('wash', x, 0, H + 1.1, 3.98, .14, WHITE, 'Z', 24) for x in (-31, 9, 29, 48)]; [up(x).cyl('plank', x + p, q, H + 1, .1, 1, OAK, 6).ball('leaf', x + p, q, H + 2.4, .85, (.8, 1, .65), (1, 1, 1.1), 1) for x in (-31, 9, 29, 48) for p, q in ((-1.3, .9), (1.2, 1), (.1, -1.4))]; glowline(a, 0, H + .3, 108.1, B - 1.5, .22, G_)
        for j in range(22): x, y = rr.uniform(-50, 50), rr.choice([-1, 1]) * rr.uniform(8, 10); y = math.copysign(min(abs(y), half(s, x / L + .5, 1) - 1.9), y); a.cyl('plank', x, y, H + 1, .12, 1.4, OAK, 6).ball('leaf', x, y, H + 3, 1.2, (.85, 1, .75), (1, 1, 1.1), 1)
    if i == 13:                                                           # gas carrier: four great round tanks, bridge aft
        TK, PIPE = (.95, .91, .8), (.62, .66, .66)
        for j in range(4):
            x = 41 - j * 20.4; T = big(x - 9.4, x + 9.4); T.cyl('paint', x, 0, H - .1, 9.7, 2.6, (.72, .22, .13), 36).cyl('paint', x, 0, H + 12.4, 1.5, 1.3, (.72, .22, .13), 16); dome(T, 'paint', x, 0, H + 3.4, 9.3, TK, H + .5)
            for sg in (1, -1): T.rod('steel', (x - 6, sg * 7.8, H), (x - 1.2, sg * 1, H + 13), .12, IRON, 4).rod('steel', (x - 5, sg * 8.2, H), (x - .2, sg * 1.2, H + 13), .12, IRON, 4)
        w = big(-36, 50); w.box('steel', 7, 0, H + 13.6, 86, 1.7, .22, (.78, .8, .78)); [w.rod('steel', (-36, y, H + 14.8), (50, y, H + 14.8), .06, CREAM, 4) for y in (-.8, .8)]; [w.rod('steel', (-34 + k * 4.2, y, H + 13.7), (-34 + k * 4.2, y, H + 14.8), .05, CREAM, 4) for k in range(20) for y in (-.8, .8)]
        for y, r in ((-10.2, .34), (-9.4, .24), (10.2, .34), (9.4, .24)): a.cyl('steel', 4, y, H + 1.1, r, 84, PIPE, 10, 'X')
        for r in range(6): cabin(a, -46, H + r * 2.9, 13 - (r > 3) * 2, 18 - (r > 4) * 3, 2.8, W_, 1, 1.9, .9, .9)
        cabin(a, -44.6, H + 17.4, 9, B + .6, 2.7, W_, 1, 1.2, 1, 1.2); funnel(a, -55, H, 2.6, 18, (.12, .36, .38), 0); a.cyl('steel', -45, 0, H + 20, .25, 7, W_, 8).box('paint', -45, 0, H + 24, 3.6, .3, .5, W_)
        [lifeboat(a, -50, 9 * sg, H + 9.4, 6.4) for sg in (1, -1)]; a.cyl('steel', 57, 0, H + 1.4, .22, 10, W_, 8); rails(a, s, .9, .98, 1)
    if i == 14:                                                           # cruise ship: a street of balconies, a pool, a slide and a winged funnel
        a.box('wash', -3, 0, H, 104, B - .9, 1.1, WHITE); n = 8
        for r in range(n):
            z = H + 1.1 + r * 2.75; x0, x1 = -55 + max(0, r - 3) * 2.6, 47 - r * 1.9; m, w, d = (x0 + x1) / 2, x1 - x0, B - (3.6 if r in (1, 2) else 1.7)
            a.box('pane', m, 0, z + .3, w - 1.8, d - 1.9, 2.3).box('wash', m, 0, z + 2.45, w, d, .34, WHITE)
            if r not in (1, 2): [a.box('wash', x0 + 1.6 + k * 3.3, sg * (d / 2 - .55), z, .16, 1.1, 2.5, WHITE) for k in range(int((w - 2) / 3.3)) for sg in (1, -1)]; [a.box('paint', m, sg * (d / 2 - .06), z + .1, w - 1.4, .07, .75, (.45, .74, .78)) for sg in (1, -1)]
        for k in range(11):
            for sg in (1, -1): lifeboat(a, -44 + k * 7.6, sg * (B / 2 - 1.5), H + 5.2, 5.6)
        T_ = H + 1.1 + n * 2.75; a.box('glass', 38, 0, T_ - 5.4, 6, B + 1.6, 2.1).box('wash', 38, 0, T_ - 3.3, 7, B + 2.2, .4, WHITE)
        a.box('deck', -6, 0, T_ + .02, 66, B - 4.4, .12).box('paint', 10, 0, T_ + .1, 15, 7, .35, (.2, .68, .78)).box('wash', 10, 0, T_ + .06, 16.4, 8.4, .3, WHITE); [a.box('sail', -4 + k * 2.6, sg * 6.4, T_ + .2, 1.8, .8, .3, [(.95, .5, .2), WHITE][k % 2]) for k in range(12) for sg in (1, -1)]
        P = [(-9 + math.cos(k * .62) * 3.4, math.sin(k * .62) * 3.4, T_ + 8 - k * .42) for k in range(18)]; [a.rod('paint', p, q, .5, (.88, .25, .14), 7) for p, q in zip(P, P[1:])]; a.cyl('steel', -9, 0, T_, .4, 8.6, W_, 8)
        for sg in (1, -1): a.poly('paint', [(-36, sg * 2.2, T_), (-24, sg * 2.2, T_), (-31, sg * 6.6, T_ + 9.5), (-39, sg * 6.6, T_ + 9.5)], [(0, 1, 2, 3)], (.88, .25, .14))
        a.box('paint', -30, 0, T_, 11, 5.4, 6.4, (.88, .25, .14), bev=.7).box('paint', -31, 0, T_ + 6.2, 8.6, 4.4, 1.5, (.1, .16, .22), bev=.4); a.ball('glass', 26, 0, T_ - 1.2, 5.6, WHITE, (1.5, 1.2, .8), 3); a.cyl('steel', 34, 0, T_ - 3, .22, 9, W_, 8).ball('wash', 34, 0, T_ + 3, 1.3, WHITE, (1, 1, 1), 2); rails(a, s, .9, .985, 1.1)
    if i == 15:                                                           # sea sweeper: arms out over the water, a belt up the middle, and a bin for each kind of thing
        TE, YL = (.05, .42, .44), (.96, .72, .1); a.box('deck', 0, 0, H + .02, 88, B - 1.8, .12)
        for sg in (1, -1): a.box('steel', 40, sg * 9.4, H - .2, 13, 1.1, 1.4, YL); lattice(a, (45, sg * 8.6, H + 1.2), (34, sg * 26, H - 1.6), 1.6, YL, 9); a.box('steel', 40.4, sg * 17, H - 6.4, 1, 17, 4.6, (.2, .24, .26), rot=sg * .56); a.rod('steel', (39, sg * 7, H + 9.6), (35.2, sg * 24, H - .4), .1, IRON, 4)
        a.cyl('steel', 39, 7, H, .5, 10, YL, 10).cyl('steel', 39, -7, H, .5, 10, YL, 10).box('steel', 39, 0, H + 9.6, 1, 15, .9, YL); a.poly('steel', [(51, -3, H - .6), (51, 3, H - .6), (24, 3, H + 8.4), (24, -3, H + 8.4), (51, -3, H - 1.4), (51, 3, H - 1.4), (24, 3, H + 7.6), (24, -3, H + 7.6)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2)], (.2, .23, .25)); [a.box('paint', 49 - k * 2.4, 0, H + .3 + k * .8, .3, 5.8, .5, YL, tilt=('Y', .32)) for k in range(10)]
        for j, c in enumerate(((.12, .4, .62), (.9, .5, .12), (.3, .56, .3), (.86, .84, .76))):
            x = 17 - j * 11.4; a.box('steel', x, 0, H + .1, 10.4, B - 6, .2, (.2, .24, .26)); [a.box('corr', x, sg * (B - 6.3) / 2, H + .1, 10.4, .3, 6.4, c) for sg in (1, -1)]; [a.box('steel', x + d, 0, H + .1, .5, B - 5.6, 6.9, (.3, .36, .38)) for d in (-5.2, 5.2)]
        big(-25, 25).box('steel', 0, 0, H + 8.6, 50, 1.8, .4, (.78, .8, .78)); [a.box('steel', x, 0, H + .1, .7, .7, 8.6, YL) for x in (22.9, 11.4, 0, -11.4, -22.9)]
        for r in range(4): cabin(a, -37, H + r * 2.9, 14 - (r > 2) * 2, B - 5, 2.8, W_, 1, 1.9, .9, .9)
        cabin(a, -36, H + 11.6, 10, B + .6, 2.7, W_, 1, 1.2, 1, 1.2); a.box('panel', -37, 0, H + 14.5, 9, B - 4, .12, WHITE).cyl('concrete', -48, 0, H + 5.4, 5.2, .35, TE, 24).cyl('steel', -48, 0, H, .8, 5.4, W_, 10).cyl('steel', -33, 0, H + 14.4, .22, 6, W_, 8).box('paint', -33, 0, H + 18, .3, 4, .4, W_); [funnel(a, -45, H, 1.1, 10, TE, 0, y) for y in (-7, 7)]; [lifeboat(a, -41, 8.6 * sg, H + 6.2, 6) for sg in (1, -1)]; rails(a, s, .9, .97, 1)
    if i == 16:                                                           # floating farm: glasshouses, an orchard, salt beds, round fish pens and two windmills
        a.box('concrete', -1, 0, H, 108, B - 1.8, .9, (.92, .93, .9), bev=.25)
        for j in range(3):
            x = 34 - j * 17
            for sg in (1, -1): vault(a, 'clear', x - 7.4, x + 7.4, sg * 5.8 - 4.9, sg * 5.8 + 4.9, H + 1.4, 4, WHITE, 10, .1, 'clear', WHITE); [vault(a, 'wash', x + k * 2.46 - .08, x + k * 2.46 + .08, sg * 5.8 - 4.9, sg * 5.8 + 4.9, H + 1.4, 4.04, WHITE, 10, .12) for k in range(-3, 4)]; a.box('wash', x, sg * 5.8, H + .9, 15, 10, .5, WHITE); [a.box('leaf', x, sg * 5.8 + q * 2.3, H + 1.4, 13.6, 1.3, 1.5, [(.8, 1, .5), (.6, .95, .5), (1, .85, .5)][(j + q) % 3]) for q in (-1, 0, 1)]; [a.box('wash', x + k * 5, sg * 5.8, H + 1.3, .2, 9.9, 1.2, WHITE) for k in (-1, 0, 1)]
        for j in range(2): [a.box('wash', -17 - j * 11, sg * 5.8, H + .9, 9.6, 9.8, .5, WHITE).box('leaf', -17 - j * 11, sg * 5.8, H + 1.36, 9, 9.2, .12, (.8, 1, .6)) for sg in (1, -1)]; [a.cyl('plank', -20.4 - j * 11 + k * 3.4, y, H + 1.4, .16, 1.6, OAK, 6).ball('leaf', -20.4 - j * 11 + k * 3.4, y, H + 4, 1.5, (.8, 1, .6), (1, 1, 1), 1).ball('paint', -19.9 - j * 11 + k * 3.4, y + .9, H + 3.7, .3, (.95, .5, .12), (1, 1, 1), 1) for k in range(3) for y in (-8.6, -5.4, -2.6, 2.6, 5.4, 8.6)]
        for sg in (1, -1): a.cyl('paint', 48.6, sg * 5, H + .9, 4, 1.6, (.12, .42, .5), 24).cyl('glass', 48.6, sg * 5, H + 2.4, 3.7, .14, WHITE, 24)
        for sg in (1, -1):
            a.cyl('wash', -38.4, sg * 8.4, H, .7, 20, WHITE, 14, r2=.4).box('wash', -38.4, sg * 8.4, H + 19.6, 2.6, 1.1, 1.1, WHITE, bev=.2)
            for k in range(3): q = k * 2.094 + sg * .5; a.rod('wash', (-36.8, sg * 8.4, H + 20.2), (-36.8, sg * 8.4 + math.cos(q) * 7, H + 20.2 + math.sin(q) * 7), .2, WHITE, 6)
        for r in range(4): cabin(a, -47, H + .9 + r * 2.9, 11 - r * .8, 15 - r * 1.6, 2.8, [(.96, .94, .86), (.93, .82, .6)][r % 2], 1, 1.9, .9, .9)
        cabin(a, -46, H + 12.5, 7.4, 11, 2.6, W_, 1, 1.2, 1, 1.2); a.box('panel', -46.6, 0, H + 15.2, 6.4, 9, .12, WHITE).cyl('steel', -44, 0, H + 15.2, .2, 5, W_, 8); glowline(a, -1, H + .3, 108.1, B - 1.7, .2, G_); rails(a, s, .92, .98, 1)
    if i == 17:                                                           # icebreaker: a high bridge well forward, a crane, and a deck for a helicopter
        CR = (.95, .9, .78); a.box('deck', -6, 0, H + .02, 74, B - 2.4, .12)
        for r in range(5): cabin(a, 12 - r * .4, H + r * 2.9, 24 - r * 2.6, B - 4 - r * 1.1, 2.8, CR, 1, 1.9, .9, .9)
        cabin(a, 13, H + 14.5, 9, B + 1.6, 2.9, CR, 1, 1.2, 1, 1.2); a.box('paint', 12, 0, H + 17.4, 6, 8, .5, (.72, .16, .06), bev=.1); a.cyl('steel', 10, 0, H + 17.6, .3, 9, W_, 8).box('paint', 10, 0, H + 22, .3, 5, .5, W_).ball('wash', 14, 3, H + 18.6, 1.1, WHITE)
        [funnel(a, -6, H, 2, 14, (.72, .16, .06), 0, y) for y in (-5.4, 5.4)]; a.cyl('concrete', -33, 0, H + 2.6, 9, .4, (.2, .42, .34), 28).ring('paint', -33, 0, H + 3.05, 6, .16, W_, 'Z', 28); [a.box('paint', -33, s * 1.6, H + 3, 5, .7, .06, W_) for s in (-1, 1)]; a.box('paint', -33, 0, H + 3, .8, 3, .06, W_); [a.cyl('steel', -33 + math.cos(k) * 7, math.sin(k) * 7, H, .3, 2.7, IRON, 7) for k in (.8, 2.3, 4, 5.5)]
        a.cyl('steel', 34, 0, H + .6, 1, 5, (.95, .72, .12), 14); lattice(up(34), (34, 0, H + 6), (18, 5, H + 11), 1, (.95, .72, .12), 9); a.box('corr', 29, -4, H + .4, 6, 2.5, 2.5, (.12, .36, .46)).box('corr', 29, 4, H + .4, 6, 2.5, 2.5, (.32, .42, .38))
        [lifeboat(a, -2, 9.4 * sg, H + 5.4, 6.4) for sg in (1, -1)]; [a.box('steel', x, sg * (half(s, x / L + .5, 1) - .4), H - 2.4, 3.2, .5, .5, (.5, .1, .05)) for x in range(-34, 36, 5) for sg in (1, -1)]; rails(a, s, .02, .98, 1)
    if i == 18:                                                           # bucket dredger: a ladder of buckets down through the middle, a gantry to hold it, and chutes over the side
        YL, IR, RD = (.86, .56, .1), (.3, .33, .34), (.55, .14, .08); a.box('deck', 0, 0, H + .02, 78, B - 2, .12)
        for sg in (1, -1):
            for x in (-3, 9): a.box('steel', x, sg * 5.4, H, 1.1, 1.1, 21, YL); a.rod('steel', (x, sg * 5.4, H + 1), (3 - (x - 3), sg * 5.4, H + 20), .22, YL, 5)
            for z in (7, 14, 20.4): a.box('steel', 3, sg * 5.4, H + z, 13, .9, .8, YL)
            a.box('steel', 28, sg * 4.6, H, 1, 1, 13, YL); a.poly('steel', [(-2, sg * 2.6, H + 14), (3, sg * 2.6, H + 14), (2.4, sg * 12.6, H + 5), (-1.4, sg * 12.6, H + 5)], [(0, 1, 2, 3)], RD)
            lattice(up(20), (2, sg * 2.4, H + 18.4), (39, sg * 2.4, H - 1.6), 1.3, IR, 13)
        for z in (14, 20.4): a.box('steel', 3, 0, H + z, 13, 11.4, .8, YL)
        a.box('steel', 28, 0, H + 12.4, 1, 10, 1, YL); a.cyl('steel', 2, -2.6, H + 18.4, 1.7, 5.2, IR, 8, 'Y'); [up(20).rod('steel', (28, y, H + 13), (36, y, H), .1, IRON, 4) for y in (-2, 2)]
        for k in range(17): t = k / 16; x, z = 3 + t * 37, H + 20 - t * 19.6; up(20).box('steel', x, 0, z, 1.5, 3.4, 1.3, [(.62, .36, .16), (.5, .3, .15)][k % 2], tilt=('Y', .49), bev=.1); up(20).box('steel', x - 1, 0, z - 3, 1.4, 3, 1, (.4, .25, .14), tilt=('Y', .49))
        for r in range(2): cabin(a, -26, H + r * 2.9, 22 - r * 7, 14 - r * 2, 2.8, (.93, .86, .7), 1, 1.9, .9, .9)
        cabin(a, -21, H + 5.8, 7, 11, 2.7, W_, 1, 1.2, 1, 1.2); funnel(a, -33, H + 2.6, 1.3, 15, RD, 0); a.cyl('steel', -22, 0, H + 8.4, .2, 6, W_, 8); [a.cyl('steel', x, y, H, .9, 1.4, RD, 12, 'Z') for x in (-41, 36) for y in (-6, 6)]; lifeboat(a, -34, 8.2, H + 3.2, 5); rails(a, s, .02, .9, 1)
    if i == 19:                                                           # clipper: three masts, each with five square sails, and three more running down to the bow
        OK, CV = (.6, .42, .24), (.96, .9, .76); a.box('deck', 0, 0, H + .02, 96, B - 2.4, .12); a.box('plank', 0, 0, H + .1, .1, .1, .1, OK)
        for x, w in ((-34, 13), (6, 12), (30, 9)): a.box('wash', x, 0, H + .1, w, 6.6, 2.6, CV).box('plank', x, 0, H + 2.7, w + .8, 7.4, .25, OK); [a.box('glass', x - w / 2 + 1.6 + k * 2.6, sg * 3.32, H + 1, 1.1, .06, 1) for k in range(int(w / 2.6)) for sg in (1, -1)]
        for x, h in ((-33, 39), (-3, 45), (27, 42)):
            u = up(x); br = lambda dx, y, z, c_=math.cos(.62), s_=math.sin(.62): (x + dx * c_ - y * s_, y * c_ + dx * s_, z); u.cyl('plank', x, 0, H, .75, h * .55, OK, 10, r2=.55).cyl('plank', x + .3, 0, H + h * .5, .5, h * .5, OK, 8, r2=.16); n = 5; z = H + 7
            for k in range(n):
                t = h * (.21 - k * .022); w = 11.6 - k * 1.75; w2 = w - 1.6; u.rod('plank', br(.8, -w - .5, z), br(.8, w + .5, z), .2, OK, 6); Q = []
                for a_ in range(5): f = a_ / 4 * 2 - 1; Q += [br(1 + 1.9 * (1 - f * f) * b * (2 - b) * 1.3, f * (w + (w2 - w) * b), z + .2 + (t - .7) * b) for b in (0, .5, 1)]
                u.poly('sail', Q, [(c * 3 + b, c * 3 + 3 + b, c * 3 + 4 + b, c * 3 + 1 + b) for c in range(4) for b in (0, 1)], CV if k % 2 else (.98, .94, .84)); z += t
            [u.rod('rope', (x, 0, H + h * .72), (x - 3, sg * (B / 2 - .7), H + .4), .05) for sg in (1, -1)]; [u.rod('rope', (x, 0, H + h * .72), (x - 5.4, sg * (B / 2 - .8), H + .4), .05) for sg in (1, -1)]
        u = up(50); u.rod('plank', (50, 0, H + 3.4), (69, 0, H + 9), .42, OK, 8)
        for k, (p, q, r) in enumerate((((67, 0, H + 8.6), (29, 0, H + 36), (47, 1.5, H + 10)), ((61, 0, H + 6.8), (29, 0, H + 28), (42, 1.5, H + 7)), ((55, 0, H + 5.2), (29, 0, H + 21), (37, 1.4, H + 5)))): u.poly('sail', [p, q, r], [(0, 1, 2)], (.97, .92, .8))
        u = up(-34); u.rod('plank', (-34, 0, H + 6), (-52, 0, H + 7.6), .28, OK, 7).rod('plank', (-34, 0, H + 19), (-47, 0, H + 26), .22, OK, 6).poly('sail', [(-34, 0, H + 6.4), (-51, .3, H + 8), (-46, .9, H + 25.4), (-34, 0, H + 18.8)], [(0, 1, 2, 3)], CV)
        [lifeboat(a, -18, 5.4 * sg, H + 1.6, 5.6) for sg in (1, -1)]; rails(a, s, .02, .98, .6)
# what she carries once she's working. She's built and launched without it
def load(a, i, s):
    H, L, B = s['H'], s['L'], s['B']; rr = random.Random(5 if i == 5 else i); CS = [(.68, .16, .1), (.12, .36, .46), (.8, .5, .14), (.32, .42, .38), (.72, .72, .68), (.2, .28, .5)]
    if i == 5:
        for bx in range(4):
            for cx in range(2):
                for cy in range(5):
                    for cz in range(rr.choice([2, 3, 3]) - (bx == 3)): a.box('corr', -17.6 + bx * 13.6 + cx * 6.3, -4.9 + cy * 2.46, H + .82 + cz * 2.5, 6.05, 2.38, 2.44, rr.choice(CS))
    if i == 7:
        for bx in range(6):
            for cy in range(7 if bx < 5 else 3):
                n = rr.choice([3, 4, 4, 5]) - (bx > 4)
                for cz in range(n): a.box('corr', -23.6 + bx * 14, (cy - (3 if bx < 5 else 1)) * 2.5, H + .5 + cz * 2.6, 12.2, 2.42, 2.55, rr.choice(CS))
    if i == 8: a.cyl('steel', -12, -2.5, H + 3.6, 3.3, 22, (.72, .72, .7), 24, 'X').box('steel', -20, -2.5, H, 1.4, 5, 2, (.4, .3, .27)).box('steel', -5, -2.5, H, 1.4, 5, 2, (.4, .3, .27)); a.box('corr', -44, -3, H, 12.2, 2.5, 2.6, CS[0]).box('corr', -44, 2, H, 12.2, 2.5, 2.6, CS[1])
    if i == 9:
        for j in range(3): a.cyl('wash', -4 + j * 6, 0, H, 2, 17, WHITE, 18, r2=1.6)
        for j in range(4): a.box('wash', -6, -5.4 + j * .1, H + 1 + j * 1.6, 44, 1.8 - j * .1, .4, WHITE, bev=.15)
    if i == 11:
        for j in range(4): a.box('corr', -30.5 + j * 19, 0, H + 1.4, 11.5, B - 5, 4.4, [(.9, .92, .94), (.3, .7, .72)][j % 2])
    if i == 15:
        for j, c in enumerate(((.12, .4, .62), (.9, .5, .12), (.3, .56, .3), (.86, .84, .76))): [a.box('sail', 17 - j * 11.4, 0, H + .3 + q * 2, 9.8, B - 6.7, 2, tuple(v * (.7 + q * .12) for v in c)) for q in range(3)]; [a.ball('paint' if k % 2 else 'plank', 17 - j * 11.4 + rr.uniform(-3.6, 3.6), rr.uniform(-6.4, 6.4), H + 6.4, rr.uniform(.9, 1.7), c, (1.2, 1, .5), 1) for k in range(9)]
def islands(b):
    seen = set()
    for v in list(b.verts):
        if v in seen: continue
        st = [v]; seen.add(v); I = []
        while st:
            q = st.pop(); I.append(q)
            for e in q.link_edges:
                o = e.other_vert(q)
                if o not in seen: seen.add(o); st.append(o)
        yield I
FOLLOW = {'paint': .35, 'wash': .35, 'concrete': .35, 'deck': .35, 'steel': .35, 'glass': .28, 'glow': .28, 'panel': .4, 'pane': 1.25, 'leaf': 1.25}   # how far in from her side each stops
def trim(a, s):
    """deckhouses follow her sides where she narrows to the bow and stern, so no corner sticks out through the plating. A bridge as wide as she is may still hang over"""
    side = lambda v: half(s, min(1, max(0, v.x / s['L'] + .5)), min(1, max(.02, v.z / deck(s, min(1, max(0, v.x / s['L'] + .5))))))
    for (m, c), b in a.bm.items():
        if m not in FOLLOW: continue
        for I in list(islands(b)):
            P = [v.co for v in I]; w = max(abs(p.y) for p in P); x0, x1 = min(p.x for p in P), max(p.x for p in P); y0, y1 = min(p.y for p in P), max(p.y for p in P); z0, z1 = min(p.z for p in P), max(p.z for p in P)
            if w > s['B'] / 2 - .35 or max(abs(p.y) - side(p) for p in P) < .02 - FOLLOW[m]: continue
            if m == 'steel' and (x1 - x0 < 4.9 or z1 - s['H'] > 2): continue
            if y0 * y1 > 0 and x1 - x0 < 3 and y1 - y0 > .3:                # something small at the side moves in whole
                d = max(0, max(abs(p.y) - side(p) for p in P) + .4); [setattr(v.co, 'y', v.co.y - math.copysign(d, v.co.y)) for v in I]; continue
            G = list({f for v in I for f in v.link_faces}); G = I + list({e for f in G for e in f.edges}) + G; 
            for k in range(math.ceil(x0 / 2 + .02), math.floor(x1 / 2 - .02) + 1):
                x = k * 2                                                  # everything is bent at the same places, so walls and windows stay in line
                if side(Vector((x, 0, z0))) < w + FOLLOW[m] + .6: G = bmesh.ops.bisect_plane(b, geom=[g for g in G if g.is_valid], dist=.0005, plane_co=(x, 0, 0), plane_no=(1, 0, 0))['geom']
            for v in G:
                if isinstance(v, bmesh.types.BMVert): q = max(.05, side(v.co) - FOLLOW[m]); v.co.y = max(-q, min(q, v.co.y)) if y0 * y1 < 0 else math.copysign(abs(v.co.y) - max(0, w - q), v.co.y)
        bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=.002)
def cut(src, x0, x1, first, last, top=None):
    """a slice of an asset, with plated ends that stop just under the deck"""
    o = Asset('slice')
    for k, b in src.bm.items():
        c = b.copy()
        for x, n, skip in ((x0, (-1, 0, 0), first), (x1, (1, 0, 0), last)):
            if skip: continue
            g = c.verts[:] + c.edges[:] + c.faces[:]
            r = bmesh.ops.bisect_plane(c, geom=g, dist=.0005, plane_co=(x, 0, 0), plane_no=n, clear_outer=True)
            if k[0] == 'hull':
                E = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
                V = sorted({v for e in E for v in e.verts}, key=lambda v: (v.co.y < 0, v.co.z if v.co.y >= 0 else -v.co.z))
                C = []
                for v in V:
                    c_ = Vector((v.co.x, v.co.y, min(v.co.z, top(x) - .05) if top else v.co.z))
                    if not C or (c_ - C[-1]).length > .02: C.append(c_)
                if len(C) > 3:
                    q = o.get('bulk'); vs = [q.verts.new(Vector((v.x + .03 * (1 if n[0] < 0 else -1), v.y * .985, v.z + (.06 if v.z < 1 else 0)))) for v in C]
                    try: q.faces.new(vs)
                    except ValueError: pass
        if len(c.faces): o.bm[k] = c
    return o
for i, s in enumerate(SHIP):
    UP.clear(); BIG.clear(); h = hull(s, i); t = Asset('t'); art = s.get('art', i); (tops if art < 7 else later)(t, art, s); trim(t, s) if i > 1 else None; t.bm = {k: b for k, b in t.bm.items() if len(b.faces)}
    whole = Asset('w'); whole.bm = {**h.bm};
    for k, b in t.bm.items(): whole.bm[(k[0] + '_', k[1])] = b
    for b_, u in enumerate(BIG.values()):
        for k, b in u.bm.items(): whole.bm[(k[0] + '_b%d' % b_, k[1])] = b
    T = tree(whole, False); X = s['L'] * .56
    for u in UP.values(): u.bm = {k: b for k, b in u.bm.items() if len(b.faces)}
    for j in range(s['n']):
        x0, x1 = -s['L'] / 2 + j * s['L'] / s['n'], -s['L'] / 2 + (j + 1) * s['L'] / s['n']; f, l = j == 0, j == s['n'] - 1
        c = cut(h, x0, x1, f, l, None if s.get('wood') else lambda x: deck(s, x / s['L'] + .5))
        # paint: antifouling below the waterline, a white line, then the hull colour
        export(c, 'h%d_%d' % (i, j), bvh=T, reach=2.5, smooth=40)
        c = cut(t, x0, x1, f, l)
        for x, u in UP.items():
            if x0 <= x < x1:
                for k, b in u.bm.items():
                    if k in c.bm: me = bpy.data.meshes.new('u'); b.to_mesh(me); c.bm[k].from_mesh(me); bpy.data.meshes.remove(me)
                    else: c.bm[k] = b
        if c.bm: export(c, 't%d_%d' % (i, j), bvh=T, reach=3, smooth=40)
    for j, u in enumerate(BIG.values()): export(u, 'u%d_%d' % (i, j), bvh=T, reach=3, smooth=40)
    s['up'] = [(max(0, int((x0 / s['L'] + .5) * s['n'] + .02)), min(s['n'] - 1, int((x1 / s['L'] + .5) * s['n'] - .02))) for x0, x1 in BIG]
    l = Asset('l'); load(l, art, s)
    if l.bm:
        for k, b in l.bm.items(): whole.bm[(k[0] + '_l', k[1])] = b
        export(l, 'l%d_0' % i, bvh=tree(whole, False), reach=3, smooth=40)
    r = Asset('ribs%d' % i); w = .05 if i < 2 else .12 + s['B'] * .008; m, c = ('plank', PINE) if i < 2 else ('steel', (.5, .33, .27))
    r.box(m, 0, 0, 0, s['L'] * .9, w * 2, w * 2.4, c); n = s['n'] * (3 if i < 4 else 2)
    for k in range(1, n):
        t0 = k / n; P = [(half(s, t0, (q / 6) ** 1.3) * .97, (q / 6) ** 1.3 * deck(s, t0)) for q in range(7)]
        for sg in (1, -1):
            for (y, z), (y2, z2) in zip(P, P[1:]): r.rod(m, ((t0 - .5) * s['L'], y * sg, z), ((t0 - .5) * s['L'], y2 * sg, z2), w * .55, c, 4)
    export(r, ao=False)
OUT['ships'] = [dict(L=s['L'], B=s['B'], H=s['H'], T=s['T'], n=s['n'], up=s['up'], hull=HULL[i], wood=s.get('wood', 0)) for i, s in enumerate(SHIP)]
