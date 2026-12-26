# Seven hulls, lofted from section curves and sliced into the sections the simulation builds.
# length, beam, depth keel to deck, draught, sections, bow fullness, stern fullness, sheer at bow and stern
SHIP = [
    dict(L=5.2, B=1.7, H=.75, T=.25, n=3, bow=1.6, st=2.2, sh=(.28, .12), wood=1),
    dict(L=7.4, B=2.4, H=1.0, T=.3, n=4, bow=1.7, st=2.8, sh=(.3, .1), wood=1),
    dict(L=19, B=5.8, H=3.3, T=1.7, n=6, bow=2.0, st=3.0, sh=(1.5, .4)),
    dict(L=27, B=8.4, H=4.3, T=2.6, n=8, bow=2.2, st=3.0, sh=(1.6, .4)),
    dict(L=62, B=14, H=7.4, T=3.6, n=10, bow=3.4, st=6.0, sh=(1.8, .3)),
    dict(L=88, B=15, H=9, T=5.2, n=14, bow=4.6, st=5.0, sh=(3.0, .8)),
    dict(L=124, B=17, H=11, T=5.6, n=18, bow=3.6, st=4.0, sh=(3.0, 1.2))]
HULL = [(.86, .62, .24), (.12, .36, .55), (.08, .36, .32), (.07, .1, .12), (.08, .26, .5), (.42, .1, .08), (.05, .07, .1)]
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
    for i, (z0, z1, col) in enumerate(((0, .7, c), (.7, .82, CREAM), (.82, 1, (.08, .09, .1)))):
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=22, radius1=r, radius2=r, depth=h * (z1 - z0)); bmesh.ops.scale(t, vec=(1.35, 1, 1), verts=t.verts)
        for v in t.verts: v.co.z += h * (z0 + z1) / 2; v.co.x -= v.co.z * rake
        a.join(a.get('paint', col), t, Matrix.Translation((x, y, z)))
def lifeboat(a, x, y, z, l=5.5):
    a.ball('paint', x, y, z, 1, CREAM, (l / 2, .95, .8), 2).box('paint', x, y, z + .3, l * .8, 1.5, .25, (.9, .4, .12)); a.rod('paint', (x - l * .35, y, z + 2.2), (x - l * .35, y * .82, z - .9), .07, CREAM, 5).rod('paint', (x + l * .35, y, z + 2.2), (x + l * .35, y * .82, z - .9), .07, CREAM, 5)
def tops(a, i, s):
    H, L, B = s['H'], s['L'], s['B']; X = lambda t: (t - .5) * L
    if i == 0:
        for y, r in ((-.5, .2), (.5, -.15)): a.rod('plank', (-1.4, y * .4, H + .05), (1.5, y * 1.1, H + .25), .028, PINE, 6).box('plank', 1.6, y * 1.14, H + .2, .6, .16, .025, PINE, rot=r)
    if i == 1:
        a.cyl('plank', .4, 0, .1, .055, 8.2, PINE, 10, r2=.035).rod('plank', (.35, 0, 1.7), (-3, 0, 1.75), .045, PINE, 8)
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
        funnel(a, -37, H + 8.6, 1.5, 4.8, (.1, .3, .42), .08); cs = [(.68, .16, .1), (.12, .36, .46), (.8, .55, .16), (.35, .42, .4), (.72, .72, .68), (.2, .28, .5)]; rr = random.Random(5)
        for bx in range(4):
            x0 = -19 + bx * 13.6; a.box('steel', x0 + 4.5, 0, H, 13, 12, .7, (.35, .16, .13))
            for cx in range(2):
                for cy in range(5):
                    for cz in range(rr.choice([2, 3, 3]) - (bx == 3)): a.box('corr', x0 + 1.4 + cx * 6.3, -4.9 + cy * 2.46, H + .7 + cz * 2.5, 6.05, 2.38, 2.44, rr.choice(cs))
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
def cut(src, x0, x1, first, last):
    """a slice of an asset, with plated ends"""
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
                if len(V) > 3:
                    q = o.get('bulk'); vs = [q.verts.new(v.co + Vector((.02 * (1 if n[0] < 0 else -1), 0, 0))) for v in V]
                    try: q.faces.new(vs)
                    except ValueError: pass
        if len(c.faces): o.bm[k] = c
    return o
for i, s in enumerate(SHIP):
    h = hull(s, i); t = Asset('t'); tops(t, i, s); t.bm = {k: b for k, b in t.bm.items() if len(b.faces)}
    whole = Asset('w'); whole.bm = {**h.bm};
    for k, b in t.bm.items(): whole.bm[(k[0] + '_', k[1])] = b
    T = tree(whole, False); X = s['L'] * .56
    for j in range(s['n']):
        x0, x1 = -s['L'] / 2 + j * s['L'] / s['n'], -s['L'] / 2 + (j + 1) * s['L'] / s['n']; f, l = j == 0, j == s['n'] - 1
        c = cut(h, x0, x1, f, l)
        # paint: antifouling below the waterline, a white line, then the hull colour
        export(c, 'h%d_%d' % (i, j), bvh=T, reach=2.5, smooth=40)
        c = cut(t, x0, x1, f, l)
        if c.bm: export(c, 't%d_%d' % (i, j), bvh=T, reach=3, smooth=40)
    r = Asset('ribs%d' % i); w = .05 if i < 2 else .12 + s['B'] * .008; m, c = ('plank', PINE) if i < 2 else ('steel', (.5, .33, .27))
    r.box(m, 0, 0, 0, s['L'] * .9, w * 2, w * 2.4, c); n = s['n'] * (3 if i < 4 else 2)
    for k in range(1, n):
        t0 = k / n; P = [(half(s, t0, (q / 6) ** 1.3) * .97, (q / 6) ** 1.3 * deck(s, t0)) for q in range(7)]
        for sg in (1, -1):
            for (y, z), (y2, z2) in zip(P, P[1:]): r.rod(m, ((t0 - .5) * s['L'], y * sg, z), ((t0 - .5) * s['L'], y2 * sg, z2), w * .55, c, 4)
    export(r, ao=False)
OUT['ships'] = [dict(L=s['L'], B=s['B'], H=s['H'], T=s['T'], n=s['n'], hull=HULL[i], wood=s.get('wood', 0)) for i, s in enumerate(SHIP)]
