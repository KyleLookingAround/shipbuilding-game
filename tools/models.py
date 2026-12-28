"""Slipway models, built in Blender. X = east, Y = north, Z = up, metres.
Every asset is written to models.bin or later.bin (see pack.py) as one mesh per material, with box-projected UVs and baked ambient occlusion."""
import array, bpy, bmesh, hashlib, math, json, base64, os, pickle, random, sys
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
random.seed(4)
U = .14                                   # one simulation unit in metres
OUT = {}
WHITE = (1, 1, 1)

class Asset:
    def __init__(s, name): s.name = name; s.bm = {}
    def get(s, m, c=WHITE):
        k = (m, c)
        if k not in s.bm: s.bm[k] = bmesh.new()
        return s.bm[k]
    def box(s, m, x, y, z, w, d, h, c=WHITE, rot=0, bev=0, tilt=None):
        """centre x,y, base z"""
        b = s.get(m, c); t = bmesh.new()
        bmesh.ops.create_cube(t, size=1); bmesh.ops.scale(t, vec=(w, d, h), verts=t.verts)
        if bev: bmesh.ops.bevel(t, geom=t.edges[:], offset=bev, segments=1, affect='EDGES')
        M = Matrix.Translation((x, y, z + h / 2)) @ Matrix.Rotation(rot, 4, 'Z')
        if tilt: M = M @ Matrix.Rotation(tilt[1], 4, tilt[0])
        s.join(b, t, M); return s
    def cyl(s, m, x, y, z, r, h, c=WHITE, n=14, axis='Z', r2=None, rot=0):
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
        M = Matrix.Translation((x, y, z + (h / 2 if axis == 'Z' else 0))) @ Matrix.Rotation(rot, 4, 'Z')
        if axis == 'X': M = M @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        if axis == 'Y': M = M @ Matrix.Rotation(math.pi / 2, 4, 'X')
        s.join(s.get(m, c), t, M); return s
    def ball(s, m, x, y, z, r, c=WHITE, sc=(1, 1, 1), n=2):
        t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=n, radius=r)
        s.join(s.get(m, c), t, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((*sc, 1))); return s
    def rod(s, m, a, b, r, c=WHITE, n=6):
        a, b = Vector(a), Vector(b); d = b - a
        t = bmesh.new(); bmesh.ops.create_cone(t, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d.length)
        s.join(s.get(m, c), t, Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); return s
    def poly(s, m, pts, faces, c=WHITE):
        b = s.get(m, c); v = [b.verts.new(p) for p in pts]
        for f in faces: b.faces.new([v[i] for i in f])
        return s
    def ring(s, m, x, y, z, R, r, c=WHITE, axis='X', n=20):
        pts = []
        for i in range(n + 1):
            a = i * 2 * math.pi / n
            pts.append((x, y + math.cos(a) * R, z + math.sin(a) * R) if axis == 'X' else (x + math.cos(a) * R, y, z + math.sin(a) * R) if axis == 'Y' else (x + math.cos(a) * R, y + math.sin(a) * R, z))
        for p, q in zip(pts, pts[1:]): s.rod(m, p, q, r, c, 5)
        return s
    @staticmethod
    def join(b, t, M):
        t.transform(M); me = bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); b.from_mesh(me); bpy.data.meshes.remove(me)

HEMI = []
for i in range(28):
    z = (i + .5) / 28; a = i * 2.39996; r = math.sqrt(1 - z * z); HEMI.append(Vector((math.cos(a) * r, math.sin(a) * r, z)))
def q16(a):
    lo, hi = a.min(0), a.max(0); s = np.maximum(hi - lo, 1e-5) / 65535
    return base64.b64encode(np.round((a - lo) / s).astype('<u2').tobytes()).decode(), [round(float(v), 5) for v in lo], [float('%.6g' % v) for v in s]
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache'); os.makedirs(CACHE, exist_ok=True); SHADE = 1   # raise SHADE after changing anything in export()
def export(a, name=None, ao=True, sub=0, reach=5, ground=True, smooth=35, bvh=None):
    """merge by material, split long edges so shading has somewhere to live, bake AO, write"""
    name = name or a.name
    # working out the shading is the slow part, so a shape that hasn't changed since last time is read back from tools/.cache
    k = None if bvh else hashlib.sha1(repr((SHADE, ao, sub, reach, ground, smooth)).encode())
    if k:
        for (m, c), b in a.bm.items():
            b.verts.index_update(); k.update(repr((m, tuple(c))).encode()); k.update(array.array('d', [q for v in b.verts for q in v.co]).tobytes()); k.update(array.array('i', [q for f in b.faces for q in (len(f.verts), *(v.index for v in f.verts))]).tobytes())
        k = os.path.join(CACHE, k.hexdigest())
        if os.path.exists(k): OUT[name] = pickle.load(open(k, 'rb')); return
    if sub:
        for (m, c), b in a.bm.items():
            for _ in range(4):
                E = [e for e in b.edges if e.calc_length() > sub * 1.5]
                if not E: break
                bmesh.ops.subdivide_edges(b, edges=E, cuts=1, use_grid_fill=True)
    if ao and not bvh: bvh = tree(a, ground)
    by = {}
    for (m, c), b in a.bm.items():
        bmesh.ops.triangulate(b, faces=b.faces); me = bpy.data.meshes.new('e'); b.to_mesh(me)
        if len(me.polygons) == 0: continue
        me.set_sharp_from_angle(angle=math.radians(smooth))
        nl = len(me.loops); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        vi = np.empty(nl, 'i4'); me.loops.foreach_get('vertex_index', vi)
        no = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
        fn = np.empty(len(me.polygons) * 3, 'f4'); me.polygons.foreach_get('normal', fn); fn = np.repeat(fn.reshape(-1, 3), 3, 0)
        p = co[vi]; ax = np.abs(fn).argmax(1)
        uv = np.where((ax == 0)[:, None], p[:, [1, 2]], np.where((ax == 1)[:, None], p[:, [0, 2]], p[:, [0, 1]]))
        occ = np.ones(nl, 'f4')
        if ao:
            seen = {}
            for i in range(nl):
                key = (vi[i], *(np.round(no[i] * 4).astype(int)))
                if key not in seen:
                    n = Vector(no[i]).normalized(); T = n.to_track_quat('Z', 'Y').to_matrix(); o = Vector(p[i]) + n * .03; h = 0
                    for d in HEMI:
                        hit = bvh.ray_cast(o, T @ d, reach)
                        if hit[0] is not None: h += (1 - hit[3] / reach) * (.35 + .65 * d.z)
                    seen[key] = max(.18, 1 - 1.7 * h / len(HEMI))
                occ[i] = seen[key]
        col = np.clip(np.array(c)[None] * occ[:, None] * 255, 0, 255)
        by.setdefault(m, []).append((p, no, uv, col)); bpy.data.meshes.remove(me)
    out = []
    for m, L in by.items():
        p, no, uv, col = (np.concatenate([l[i] for l in L]) for i in range(4))
        p = p[:, [0, 2, 1]] * [1, 1, -1]; no = no[:, [0, 2, 1]] * [1, 1, -1]
        key = np.concatenate([np.round(p * 500), np.round(no * 60), np.round(uv * 200), np.round(col / 3)], 1).astype('i4')
        _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        P, po, ps = q16(p[first]); T, to, ts = q16(uv[first])
        idx = inv.astype('<u2' if len(first) < 65536 else '<u4')
        out.append(dict(m=m, p=P, po=po, ps=ps, t=T, to=to, ts=ts, n=base64.b64encode(np.round(np.clip(no[first], -1, 1) * 127).astype('i1').tobytes()).decode(),
                        c=base64.b64encode(col[first].astype('u1').tobytes()).decode(), i=base64.b64encode(idx.tobytes()).decode(), w=2 if idx.dtype.itemsize == 2 else 4))
    if k: pickle.dump(out, open(k, 'wb'))
    OUT[name] = out; print(name, sum(len(base64.b64decode(o['i'])) // o['w'] // 3 for o in out))
def tree(a, ground=True):
    V, F = [], []
    for b in a.bm.values():
        b.verts.index_update(); o = len(V); V += [v.co.copy() for v in b.verts]; F += [[v.index + o for v in f.verts] for f in b.faces]
    if ground: o = len(V); V += [Vector((x, y, -.01)) for x, y in ((-90, -90), (90, -90), (90, 90), (-90, 90))]; F.append([o, o + 1, o + 2, o + 3])
    return BVHTree.FromPolygons(V, F)

# ---------------------------------------------------------------- workshops
W, D, Hh = 158 * U, 88 * U, 4.2
lx = lambda x: (x - 79) * U
ly = lambda y: -(y - 44) * U
OAK, PINE, IRON, RED, TEAL, CREAM = (.62, .45, .3), (.9, .72, .5), (.36, .38, .4), (.72, .16, .1), (.1, .36, .38), (.95, .9, .78)
SKIN = {'build': 'plank', 'paint': 'corr', 'draw': 'brick', 'cut': 'corr', 'canteen': 'wash', 'fit': 'brick', 'power': 'brick', 'wire': 'wash', 'school': 'wash', 'check': 'wash', 'office': 'wash', 'trial': 'plank'}
TINT = {'build': (.42, .33, .27), 'paint': (.5, .66, .66), 'cut': (.42, .55, .58), 'wire': (.86, .9, .88), 'trial': (.93, .95, .94), 'draw': (1, .8, .68), 'canteen': (1, .98, .92), 'fit': (.8, .56, .48), 'power': (.72, .56, .5), 'school': (.8, .74, .62), 'check': (.74, .76, .76), 'office': (.96, .88, .7)}
def window(a, x, y, z, w, h, along='x', bars=3, m='paint', c=CREAM):
    dx, dy = (w, .12) if along == 'x' else (.12, w)
    a.box('glass', x, y, z, dx * (1 if along == 'x' else 1.6), dy * (1.6 if along == 'x' else 1), h)
    for i in range(bars + 1):
        o = -w / 2 + i * w / bars
        a.box(m, x + (o if along == 'x' else 0), y + (0 if along == 'x' else o), z, .07 if along == 'x' else .3, .3 if along == 'x' else .07, h, c)
    for zz in (z - .06, z + h / 2, z + h): a.box(m, x, y, zz, w + .1 if along == 'x' else .3, .3 if along == 'x' else w + .1, .07, c)
def bench(a, x, y, w, d, h=.95, c=OAK):
    a.box('plank', x, y, h - .1, w, d, .1, c)
    for sx in (-1, 1):
        for sy in (-1, 1): a.box('plank', x + sx * (w / 2 - .12), y + sy * (d / 2 - .1), 0, .12, .12, h - .1, c)
def stack(a, m, x, y, w, d, n, t, c, gap=.03):
    for i in range(n): a.box(m, x + random.uniform(-.1, .1), y + random.uniform(-.06, .06), .15 + i * (t + gap), w, d, t, c, rot=random.uniform(-.03, .03))
    for o in (-.35, .35): a.box('plank', x + o * w, y, 0, .15, d, .15, OAK)
def barrel(a, x, y, c=OAK, r=.32, h=.9): a.cyl('plank', x, y, 0, r * .9, h, c, 12).cyl('steel', x, y, .18, r * .95, .06, IRON, 12).cyl('steel', x, y, h - .25, r * .95, .06, IRON, 12)
def lattice(a, p, q, w, c, n):
    p, q = Vector(p), Vector(q); d = (q - p); L = d.length; d.normalize(); s = d.orthogonal().normalized(); t = d.cross(s)
    if abs(d.z) < .5: s, t = Vector((0, 1, 0)) if abs(d.x) > .5 else Vector((1, 0, 0)), Vector((0, 0, 1))
    C = [s * w / 2 * i + t * w / 2 * j for i, j in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for o in C: a.rod('steel', p + o, q + o, .11, c, 5)
    for i in range(n):
        u, v = p + d * L * i / n, p + d * L * (i + 1) / n
        for j in range(4): a.rod('steel', u + C[j], v + C[(j + 1) % 4], .055, c, 4)
exec(open(__file__.replace('models.py', 'roofs.py')).read())
BLIND = {'school': (1, 2, 3), 'office': (0, 1, 2), 'check': (0, 1, 2, 3, 4)}
TRADE = 'build paint draw cut fit wire check trial'.split()
def shed(k, side):
    """side -1: west of the road, open to the east. +1: the other way round"""
    a = Asset('wall_' + k); room = Asset('room_' + k); m, c = SKIN[k], TINT[k]; t = .3; own = dict(m='coat', c=WHITE) if k in TRADE else {}    # the window frames and the beam over the door are whatever colour the shop's painted
    room.box('planks' if k in ('draw', 'school', 'office', 'canteen', 'check') else 'concrete', 0, 0, -.12, W, D, .16)
    for y in (D / 2, -D / 2):
        a.box(m, 0, y, 0, W, t, 1.1, c); a.box(m, 0, y, 3.1, W, t, Hh - 3.1, c)
        for i in range(6): a.box(m, -W / 2 + W * i / 5 * .93 + W * .035, y, 1.1, 1.5, t, 2, c)
        for i in range(5):       # no window where something stands or hangs against the back wall
            x = -W / 2 + W * (i + .5) / 5 * .93 + W * .035
            if y > 0 and i in BLIND.get(k, ()): a.box(m, x, y, 1.1, W / 5 * .93 - 1.4, t, 2, c)
            else: window(a, x, y, 1.15, W / 5 * .93 - 1.5, 1.9, **own)
    if k in TRADE:           # a doorway through the back, for a second bay
        for s in (-1, 1): a.box(m, side * W / 2, s * (D / 4 + .75), 0, t, D / 2 - 1.5, Hh, c)
        a.box(m, side * W / 2, 0, 2.9, t, 3, Hh - 2.9, c)
    else: a.box(m, side * W / 2, 0, 0, t, D, Hh, c)
    for y in (-D / 2, -D / 6, D / 6, D / 2): a.box('steel' if m == 'corr' else m, -side * W / 2, y, 0, .45, .45, Hh, IRON if m == 'corr' else c)
    a.box(own['m'] if own else 'steel', -side * W / 2, 0, Hh - .5, .3, D, .5, own['c'] if own else (.3, .34, .36))
    for y in (-D / 2, D / 2): a.box('concrete', 0, y, Hh, W + .3, .45, .14)
    export(a, sub=1.6, name='wall_' + k); a = room
    X, Y = lx, ly
    if k == 'build':
        for i in range(3): bench(a, X(24 + i * 36), Y(50), 3, .9)
        stack(a, 'plank', X(22), Y(20), 5, 1.4, 6, .12, PINE); stack(a, 'plank', X(66), Y(18), 5, 1.2, 4, .12, OAK)
        a.box('plank', X(118), Y(30), .45, 4, .16, .16, PINE); [a.box('plank', X(118) + x, Y(30), .3, .16, 1.1, .16, OAK).box('plank', X(118) + x, Y(30) - .42, 0, .14, .14, .32, OAK).box('plank', X(118) + x, Y(30) + .42, 0, .14, .14, .32, OAK) for x in (-1.3, 1.3)]
        for i in range(9): a.rod('plank', (X(118) - 1.8 + i * .45, Y(30) - .75 * math.sin((i + .6) / 9.2 * math.pi), 1.1), (X(118) - 1.8 + i * .45, Y(30), .55), .04, PINE).rod('plank', (X(118) - 1.8 + i * .45, Y(30) + .75 * math.sin((i + .6) / 9.2 * math.pi), 1.1), (X(118) - 1.8 + i * .45, Y(30), .55), .04, PINE)
        barrel(a, X(150), Y(12)); barrel(a, X(145), Y(20))
    if k == 'paint':
        cs = [RED, (.1, .42, .36), (.85, .66, .2), (.1, .3, .6), (.9, .9, .88), (.13, .17, .2)]
        for r in range(2):
            a.box('plank', X(40), Y(8), .9 + r * .8, 9, .7, .08, OAK)
            for i in range(18): a.cyl('paint', X(40) - 4.2 + i * .5, Y(8), .98 + r * .8, .18, .36, cs[(i + r * 2) % 6], 10)
        for i in range(8): a.cyl('paint', X(100 + (i % 4) * 7), Y(14 + i // 4 * 7), 0, .34, .85, cs[i % 6], 12)
        for i in range(3): bench(a, X(24 + i * 36), Y(48), 2.2, .8)
    if k == 'draw':
        for n in range(7):  # the copier stands where an eighth would
            x, y = X(24 + n % 4 * 36), Y(50 if n < 4 else 74)
            a.box('plank', x, y, .95, 2, 1.2, .07, PINE, tilt=('X', .28)).box('paper', x, y + .02, 1.0, 1.6, .95, .02, (.75, .86, .95), tilt=('X', .28))
            a.box('steel', x - .7, y, 0, .08, .7, .95, IRON).box('steel', x + .7, y, 0, .08, .7, .95, IRON)
            a.rod('steel', (x + .9, y + .4, 1), (x + .9, y + .2, 1.9), .025, IRON).cyl('lamp', x + .7, y + .1, 1.8, .16, .14, WHITE, 10, r2=.05)
        a.box('plank', X(20), Y(9), 0, 3, 1, 1.1, OAK, bev=.03).box('plank', X(60), Y(9), 0, 3, 1, 1.1, OAK, bev=.03)
        for i in range(12): a.cyl('paper', X(20) - 1.2 + i % 6 * .45, Y(9), 1.2 + i // 6 * .2, .08, .9, (.8, .88, .95), 8, 'Y')
    if k == 'cut':
        for x in (24, 60, 96): a.box('steel', X(x), Y(48), 0, 3, 1.1, .9, (.3, .42, .4), bev=.04).cyl('steel', X(x) + .3, Y(48), .95, .5, .05, (.8, .82, .84), 24, 'Y')
        for i in range(3): stack(a, 'steel', X(20 + i * 40), Y(14), 4.4, 2, 7, .05, (.45, .4, .38), .04)
        for i in range(6): a.box('steel', X(146), Y(12 + i * 4), 0, 1.6, .06, 2.2, (.5, .45, .42), tilt=('X', .12))
    if k == 'fit':
        for i in range(2):
            x = X(28 + i * 48); a.box('steel', x, Y(18), .35, 4, 1.5, 1.1, (.22, .4, .36), bev=.08).box('concrete', x, Y(18), 0, 4.6, 2, .35)
            for j in range(4): a.cyl('steel', x - 1.4 + j * .93, Y(18), 1.45, .3, .8, RED, 12).cyl('steel', x - 1.4 + j * .93, Y(18), 2.25, .36, .1, IRON, 12)
            a.cyl('steel', x + 2.25, Y(18), .9, .8, .22, IRON, 24, 'X')
        for r in range(4):
            for i in range(5): a.cyl('paint', X(126), Y(8 + i * 3.2), .3 + r * .42, .14, 6, (.62, .38, .24), 10, 'X')
        for i in range(3): bench(a, X(24 + i * 36), Y(48), 2.4, .8, c=IRON)
    if k == 'wire':
        for i in range(6):
            x, y = X(18 + i % 3 * 24), Y(12 + i // 3 * 16)
            for s in (-.45, .45): a.cyl('plank', x, y + s, .9, .9, .08, PINE, 20, 'Y')
            a.cyl('paint', x, y, .9, .55, .8, [RED, (.12, .12, .13), (.12, .3, .6)][i % 3], 18, 'Y')
        a.box('steel', X(120), Y(8), 0, 6, .7, 2.4, (.3, .36, .36), bev=.04)
        for i in range(8): a.box('lamp', X(120) - 2.5 + i * .7, Y(8) - .37, 1.7, .22, .04, .14, (1, .8, .35)).cyl('paint', X(120) - 2.5 + i * .7, Y(8) - .4, 1.3, .12, .06, CREAM, 12, 'Y')
        for i in range(3): bench(a, X(24 + i * 36), Y(48), 2.4, .8)
    if k == 'canteen':
        for r in (50, 74):
            for x in (30, 78, 126):
                a.box('plank', X(x), Y(r) , .72, 5.4, .8, .08, PINE).box('plank', X(x), Y(r) + .8, .42, 5.4, .3, .07, OAK).box('plank', X(x), Y(r) - .8, .42, 5.4, .3, .07, OAK)
                for s in (-2.2, 2.2): a.box('plank', X(x) + s, Y(r), 0, .1, 1.7, .72, OAK)
                for j in range(4): a.cyl('paint', X(x) - 1.8 + j * 1.2, Y(r) + .2 * (-1) ** j, .8, .06, .12, CREAM, 8)
        a.box('plank', X(60), Y(14), 0, 11, .8, 1.1, (.35, .5, .48)).box('plank', X(60), Y(14), 1.1, 11.2, 1, .07, OAK)
        a.cyl('steel', X(34), Y(14), 1.17, .28, .7, (.75, .76, .75), 14).cyl('steel', X(42), Y(14), 1.17, .28, .7, (.75, .76, .75), 14)
    if k == 'power':
        for i in range(2):
            x = X(30 + i * 40); a.cyl('steel', x, Y(34), 1.6, 1.5, 6, (.24, .26, .27), 22, 'Y').box('brick', x, Y(34), 0, 3.4, 5.4, 1.1, (.8, .6, .52))
            a.box('ember', x, Y(56) + .03, .7, .9, .1, .7, WHITE).cyl('steel', x, Y(30), 3, .35, .8, IRON, 12)
        a.box('steel', X(118), Y(40), 0, 5, 2, .6, (.22, .4, .36)).cyl('steel', X(104), Y(40), 1.7, 1.7, .4, IRON, 28, 'X').cyl('steel', X(126), Y(40), 1.4, .9, 2, (.22, .4, .36), 18, 'X')
        for i in range(30): a.ball('coal', X(20 + random.random() * 40), Y(76 + random.random() * 8), .2, .35 + random.random() * .3, WHITE, n=1)
    if k == 'school':
        a.box('plank', X(79), Y(4), 1.2, 9, .12, 2.2, OAK).box('paint', X(79), Y(4) - .08, 1.3, 8.6, .06, 2, (.1, .2, .17))
        for r in range(3):
            for i in range(4): bench(a, X(28 + i * 34), Y(34 + r * 18), 3.2, .7, .8, PINE); a.box('plank', X(28 + i * 34), Y(41 + r * 18), .42, 3, .3, .06, OAK)
    if k == 'check':
        for i in range(4): bench(a, X(24 + i * 36), Y(50), 2.2, .9, .8, OAK); a.box('paper', X(24 + i * 36), Y(50), .82, .5, .35, .04)
        for i in range(5):
            a.box('plank', X(18 + i * 30), Y(7), 0, 3.4, .6, 2.4, OAK)
            for j in range(3): a.box('paper', X(18 + i * 30), Y(7) - .32, .3 + j * .75, 3, .05, .45, [(.7, .6, .45), (.5, .3, .25), (.35, .42, .45)][j])
    if k == 'office':
        a.box('paint', X(60), Y(4), 1.1, 11, .1, 2.4, CREAM)
        for i in range(9): a.box('paint', X(60) - 4 + i * .8 + (i % 3) * .4, Y(4) - .07, 1.3 + i * .23, 1.8, .05, .14, [TEAL, RED, (.8, .6, .2)][i % 3])
        for i in range(4): bench(a, X(24 + i * 36), Y(56), 2.4, 1, .8, OAK); a.box('paper', X(24 + i * 36), Y(56), .82, .8, .55, .04).box('plank', X(24 + i * 36), Y(66), 0, .5, .5, .5, OAK)
    if k == 'trial':
        a.ring('plank', X(30), Y(16), 1.5, .8, .06, OAK, 'Y', 18)
        for i in range(4): a.rod('plank', (X(30) - .95 * math.cos(i * .785), Y(16), 1.5 - .95 * math.sin(i * .785)), (X(30) + .95 * math.cos(i * .785), Y(16), 1.5 + .95 * math.sin(i * .785)), .035, OAK)
        a.box('plank', X(30), Y(16) + .15, 0, .4, .4, 1.5, OAK)
        for i in range(3): a.box('paint', X(74), Y(8 + i * 7), 0, 3.6, 1, .6, [(.85, .3, .12), CREAM, (.85, .3, .12)][i], bev=.1)
        for i in range(7): a.ring('paint', side * (W / 2 - .24), -3.6 + i * 1.2, 1.9, .42, .09, (.9, .35, .15), 'X', 14)
        for i in range(4): bench(a, X(24 + i * 36), Y(50), 2.2, .9, .8)
    export(a, sub=1.6)
    roof(k, m, c, side)
import itertools
SPOT = dict(build=0, paint=1, draw=0, cut=1, canteen=0, fit=1, power=0, wire=1, school=0, check=1, office=0, trial=1)
for k, s in SPOT.items(): shed(k, 1 if s else -1)

# ---------------------------------------------------------------- machines (origin at their place on the workshop floor)
def machine(k, f):
    a = Asset('mach_' + k); f(a); export(a, sub=.8, reach=2)
YEL = (.9, .62, .12); GRN = (.16, .38, .32)
machine('paint', lambda a: a.box('steel', 0, 0, .35, 2.2, 1.2, 1.1, RED, bev=.1).cyl('steel', -.6, 0, 1.45, .4, .7, RED, 14).cyl('dark', -.8, -.6, .3, .3, .16, WHITE, 14, 'Y').cyl('dark', .8, -.6, .3, .3, .16, WHITE, 14, 'Y').ring('dark', 1.4, 0, .5, .45, .05, WHITE, 'X', 14))
machine('draw', lambda a: a.box('steel', 0, 0, 0, 3, 1.4, 1.1, GRN, bev=.06).cyl('steel', 0, .1, 1.25, .25, 2.8, IRON, 14, 'X').box('paper', 0, -.6, 1.12, 2.4, .9, .03, (.35, .55, .85)))
machine('cut', lambda a: a.box('steel', -1.7, 0, 0, .5, 1.6, 3, GRN, bev=.05).box('steel', 1.7, 0, 0, .5, 1.6, 3, GRN, bev=.05).box('steel', 0, 0, 2.5, 3.6, 1.2, .8, GRN, bev=.05).box('steel', 0, 0, 0, 3.4, 2, .9, IRON).cyl('steel', 2.1, 0, 2.6, .8, .2, IRON, 24, 'X'))
machine('fit', lambda a: a.box('steel', 0, 0, 0, 3.4, 1.6, .9, YEL, bev=.05).cyl('steel', -.5, 0, .9, .7, .35, IRON, 24).cyl('steel', .8, -.3, .9, .3, .45, IRON, 16).rod('paint', (-2.2, -.75, 1.1), (.2, -.75, 1.1), .1, (.62, .38, .24), 10).rod('paint', (.2, -.75, 1.1), (1.2, .4, 1.1), .1, (.62, .38, .24), 10))
machine('wire', lambda a: a.box('steel', 0, 0, 0, 3.4, 1.8, .3, IRON).box('steel', -1.3, 0, .3, .25, 1.4, 1.6, YEL).box('steel', 1.3, 0, .3, .25, 1.4, 1.6, YEL).cyl('paint', 0, 0, 1.4, .75, 2.3, RED, 22, 'X').cyl('steel', 1.55, 0, 1.4, .95, .14, IRON, 24, 'X'))
machine('check', lambda a: a.box('paint', 0, .3, 0, 2.6, 1.2, 1.9, CREAM, bev=.08).box('screen', -.3, -.32, 1, 1.4, .06, .75).box('steel', 1.9, 0, 0, .5, .5, 2.4, IRON).box('paint', 1.4, -.2, 2.1, 1.4, .6, .5, CREAM, bev=.06).cyl('lamp', .8, -.34, 1.5, .1, .06, (1, .2, .1), 10, 'Y'))
machine('trial', lambda a: [a.box('steel', 0, 0, 0, 4, 1.8, .45, IRON), a.box('steel', -.3, 0, .45, 2.6, 1.2, 1.2, RED, bev=.08), a.cyl('steel', 1.5, 0, 1, .8, .25, IRON, 24, 'X')] + [a.cyl('steel', -1.2 + i * .6, 0, 1.65, .2, .5, IRON, 12) for i in range(4)])

# ---------------------------------------------------------------- the yard: gantry crane, train, clutter, fences
CR = (.16, .42, .44)
a = Asset('crane')                       # portal gantry spanning the berth north to south, runs along x
for y in (-17, 17):
    for x in (-4, 4): lattice(a, (x, y, 1), (x * .45, y, 38), 1.1, CR, 12); a.box('steel', x, y, 0, 2, 1, 1.1, (.3, .32, .33), bev=.08)
    a.box('steel', 0, y, 1.1, 9, .6, .7, CR)
for x in (-1.9, 1.9): lattice(a, (x, -24, 39), (x, 24, 39), 1.9, CR, 18)
a.box('paint', 0, -14, 34.4, 3, 3, 2.6, CREAM, bev=.08).box('glass', 0, -14, 35.2, 3.1, 3.1, 1.2)
export(a, ground=False, ao=False)
a = Asset('trolley'); a.box('steel', 0, 0, 0, 3.6, 2.4, .7, YEL, bev=.05); export(a, ao=False)
a = Asset('hook'); a.box('steel', 0, 0, 0, .7, .7, 1, YEL, bev=.08).ring('steel', 0, 0, -.3, .3, .09, IRON, 'Y', 12); export(a, ao=False)
a = Asset('load'); a.box('steel', 0, 0, 0, 1, 1, .12, (.48, .42, .4)).box('steel', 0, 0, -.3, .06, 1, .3, (.48, .42, .4)).box('steel', .35, 0, -.3, .04, 1, .3, (.48, .42, .4)).box('steel', -.35, 0, -.3, .04, 1, .3, (.48, .42, .4)); export(a, ao=False)
LOC = (.1, .34, .24); a = Asset('loco')
a.box('steel', 0, 0, .75, 8.4, 2.3, .35, (.12, .12, .13)).cyl('steel', 1.4, 0, 2.1, .85, 5, LOC, 24, 'X').cyl('steel', 4, 0, 2.1, .9, .4, (.12, .12, .13), 24, 'X').cyl('steel', 3.4, 0, 2.8, .26, 1.1, (.12, .12, .13), 14, r2=.34).cyl('paint', 1.4, 0, 2.85, .36, .55, (.85, .62, .2), 14, r2=.25)
for x in (-.4, 1.2, 2.8): a.cyl('paint', x, 0, 2.1, .87, .1, (.85, .62, .2), 24, 'X')
a.box('steel', -2.5, 0, 1.1, 2.4, 2.4, 1.1, LOC).box('steel', -3.6, 0, 1.1, .12, 2.4, 2.4, LOC).box('steel', -1.35, 0, 2.2, .12, 2.4, 1.3, LOC).box('steel', -2.5, 0, 3.5, 3, 2.7, .12, (.14, .15, .16))
for s in (-1.15, 1.15): a.box('steel', -1.45, s, 2.2, .2, .1, 1.3, LOC).box('steel', -3.5, s, 2.2, .2, .1, 1.3, LOC).box('steel', 1.3, s * .85, 1.1, 5, .5, .7, LOC, bev=.05)
a.box('steel', 4.3, 0, .8, .2, 2.4, .4, RED).cyl('steel', 4.5, .8, 1, .2, .3, IRON, 12, 'X').cyl('steel', 4.5, -.8, 1, .2, .3, IRON, 12, 'X').cyl('lamp', 4.25, 0, 3, .14, .2, (1, .9, .6), 10, 'X')
export(a, sub=1.2, reach=2)
a = Asset('wheel'); a.cyl('steel', 0, 0, 0, .52, .13, (.5, .14, .1), 20, 'Y').cyl('steel', 0, 0, 0, .58, .05, (.7, .7, .72), 20, 'Y').cyl('steel', 0, 0, 0, .15, .3, IRON, 10, 'Y'); export(a, ao=False)
a = Asset('wagon'); a.box('plank', 0, 0, .95, 7, 2.4, .16, OAK).box('steel', 0, 0, .7, 6.6, 1.8, .25, (.15, .15, .16))
for s in (-1.2, 1.2): a.box('plank', 0, s, 1.1, 7, .1, .35, (.5, .35, .25))
for s in (-3.5, 3.5): a.box('plank', s, 0, 1.1, .1, 2.4, .35, (.5, .35, .25)); a.cyl('steel', s * 1.03, .8, .85, .18, .3, IRON, 10, 'X').cyl('steel', s * 1.03, -.8, .85, .18, .3, IRON, 10, 'X')
export(a, sub=1.2, reach=2)
a = Asset('steelload'); stack(a, 'steel', 0, 0, 5.6, 1.9, 5, .06, (.45, .4, .38)); export(a, reach=1)
a = Asset('engload'); a.box('steel', 0, 0, .1, 2.6, 1.3, 1, (.22, .4, .36), bev=.08)
for j in range(4): a.cyl('steel', -.9 + j * .6, 0, 1.1, .22, .5, RED, 12)
export(a, reach=1.5)
a = Asset('clutter')
stack(a, 'plank', -4, 0, 5, 1.3, 7, .12, PINE); stack(a, 'steel', 3, .3, 4, 2, 6, .05, (.5, .42, .38))
for i in range(3):
    for j in range(3 - i): a.cyl('paint', 8.6, -1 + j * .62 + i * .31, .3 + i * .54, .3, 5, (.6, .38, .25), 12, 'X')
for x, y in ((-8, .5), (-8.6, -.2), (-7.8, -.7), (12.4, .6), (12.6, -.3)): barrel(a, x, y)
for x, y, z in ((-10.4, 0, 0), (-10.2, .1, .9), (-11.6, .3, 0), (14.4, 0, 0)): a.box('plank', x, y, z, 1.1, 1.1, .9, PINE, rot=x, bev=.03)
export(a, sub=1.2, reach=2)
a = Asset('mess')
for i in range(9): a.box(random.choice(['plank', 'steel']), random.uniform(-6, 6), random.uniform(-2, 2), .02 + i * .004, random.uniform(.8, 2.4), .22, .09, random.choice([PINE, OAK, (.5, .42, .38), RED]), rot=random.uniform(0, 3))
for i in range(3): a.cyl('paint', random.uniform(-6, 6), random.uniform(-2, 2), .2, .2, .5, random.choice([RED, TEAL, YEL]), 10, 'X', rot=random.uniform(0, 3))
export(a, ao=False)
a = Asset('fence')
for i in range(8):
    x = -W / 2 + i * W / 7
    for y in (-D / 2, D / 2): a.box('plank', x, y, 0, .14, .14, 1.2, OAK)
for i in range(4):
    y = -D / 2 + (i + .5) * D / 4
    for x in (-W / 2, W / 2): a.box('plank', x, y, 0, .14, .14, 1.2, OAK)
for y in (-D / 2, D / 2):
    for z in (.5, 1): a.box('plank', 0, y, z, W, .05, .12, PINE)
for x in (-W / 2, W / 2):
    for z in (.5, 1): a.box('plank', x, 0, z, .05, D, .12, PINE)
export(a, ao=False)
def tuft(a, x, y, h, c=(1.05, 1.02, .5)):      # a clump of weeds
    for i in range(6):
        r = i * 1.05 + x * 3; u, v, w = math.cos(r) * h * .32, math.sin(r) * h * .32, .06 + h * .05
        a.poly('leaf', [(x - v * w * 3, y + u * w * 3, 0), (x + v * w * 3, y - u * w * 3, 0), (x + u, y + v, h * (.7 + (i % 3) * .2))], [(0, 1, 2)], (c[0] * (.8 + (i % 3) * .16), c[1] * (.86 + (i % 2) * .2), c[2]))
for n in (0, 1):                        # a plot nobody has built on yet: marked out with pegs and string, and what the last people left behind
    random.seed(40 + n); a = Asset('plot%d' % n); X, Y = 8.6, 4.4
    P = [(-X, -Y), (X, -Y), (X, Y), (-X, Y), (-X * .1, -Y), (-X * .1, Y)]; [a.box('plank', x, y, 0, .09, .09, .62, PINE).box('paint', x, y, .5, .11, .11, .14, RED) for x, y in P]
    for p, q in ((0, 1), (1, 2), (2, 3), (3, 0), (4, 5)): a.rod('paper', (*P[p], .42), (*P[q], .42), .018, (.93, .9, .8), 4)
    for i in range(46):                 # weeds round the edges, thinner in the middle
        x, y = random.uniform(-10.4, 10.4), random.uniform(-5.6, 5.6)
        if abs(x) < 7 and abs(y) < 3.4 and random.random() < .7: continue
        tuft(a, x, y, random.uniform(.5, 1.35), random.choice([(1.05, 1.02, .5), (.8, 1, .45), (1.5, 1.2, .6)]))
    sx = -1 if n else 1
    for i in range(3):                  # bricks, some of them fallen off the pile
        for j in range(4 - i): a.box('brick', sx * (5.2 + j * .62 + i * .3), -1.6, i * .34, .58, 1.1, .33, (.95, .9, .86), rot=(random.random() - .5) * .08)
    for i in range(7): a.box('brick', sx * 5 + random.uniform(-1.6, 2.4), .4 + random.uniform(-.7, .8), 0, .44, .2, .15, (.95, .86, .8), rot=random.uniform(0, 3))
    a.cyl('wash', sx * -5.4, 1.4, 0, 1.7, .95, (.82, .72, .5), 14, r2=.12).rod('plank', (sx * -4.8, .9, .3), (sx * -4.1, .4, 1.5), .035, OAK, 6)
    [a.box('plank', sx * (-2.2 + i * .07), -2.2 + i * .34, .02 + i * .03, 3.4, .28, .09, (.7, .64, .55), rot=(random.random() - .5) * .2) for i in range(4)]; barrel(a, sx * 7.4, 2.9, (.6, .5, .4))
    if n: a.box('plank', -.6, 2.1, .02, 1.5, .8, .4, (.62, .52, .42)).ring('steel', -.6, 1.66, .42, .4, .05, IRON, 'Y', 14).rod('plank', (.1, 1.9, .4), (1.2, 1.8, .1), .04, OAK, 5).rod('plank', (.1, 2.3, .4), (1.2, 2.4, .1), .04, OAK, 5)
    export(a, ao=False)
random.seed(11); a = Asset('wreck')      # what was in the dry dock before anyone mended the gate: a sailing ship, forty years rotten. Bow to +X, the water at 0
WL, WB = 44, 9.6; ST = [(-.5, .7, 5.6), (-.42, .9, 5), (-.25, 1, 4.3), (0, 1, 4), (.22, .97, 4.2), (.36, .74, 4.8), (.45, .38, 5.4), (.5, .05, 6)]; BLK = (.2, .19, .18)
def side(t, k):        # half her width and the height of the side, t along her and k up it from the keel (0) to the rail (1)
    j = max(i for i in range(len(ST) - 1) if ST[i][0] <= t + 1e-9); p, q = ST[j], ST[j + 1]; f = (t - p[0]) / (q[0] - p[0]); w = p[1] + (q[1] - p[1]) * f; h = p[2] + (q[2] - p[2]) * f; return w * WB / 2 * (.16 + .84 * min(1, k * 1.55) ** .55) * (1 - .06 * max(0, k - .7)), -2.6 + (h + 2.6) * k
NS, NK = 22, 9; gone = {(s_, i, k) for s_ in (-1, 1) for i in range(NS) for k in range(3, NK) if (3 < i < 8 and k > 4 + (i + s_) % 3 and s_ > 0) or (12 < i < 16 and k > 6 and s_ < 0) or random.random() < .045}
for s_ in (-1, 1):
    for i in range(NS):
        for k in range(NK):
            if (s_, i, k) in gone: continue
            t0, t1, k0, k1 = i / NS - .5, (i + 1) / NS - .5, k / NK, (k + 1) / NK; c = random.uniform(.72, 1.05); (w0, z0), (w1, z1), (w2, z2), (w3, z3) = side(t0, k0), side(t1, k0), side(t1, k1), side(t0, k1)
            a.poly('plank', [(t0 * WL, s_ * w0, z0), (t1 * WL, s_ * w1, z1), (t1 * WL, s_ * w2, z2), (t0 * WL, s_ * w3, z3)], [(0, 1, 2, 3)], tuple(v * c for v in ((.2, .27, .15) if k < 4 else (.2, .19, .175) if k < 7 else (.27, .255, .235))))
    for i in range(1, NS):              # her ribs, which show where the planks have gone
        P = [side(i / NS - .5, k / 6) for k in range(2, 7)]; [a.rod('plank', (WL * (i / NS - .5), s_ * (p[0] - .2), p[1]), (WL * (i / NS - .5), s_ * (q[0] - .2), q[1]), .15, (.24, .2, .165), 4) for p, q in zip(P, P[1:])]
for i in range(NS):                     # what's left of the deck
    if i in (4, 5, 6, 13): continue
    t = (i + .5) / NS - .5; w, z = side(t, .86); a.box('plank', t * WL, 0, z - .1, WL / NS * .98, w * 1.92, .14, (.3, .285, .26), rot=(random.random() - .5) * .02)
w, z = side(-.5, 1); a.poly('plank', [(-WL / 2, -side(-.5, .2)[0], side(-.5, .2)[1]), (-WL / 2, side(-.5, .2)[0], side(-.5, .2)[1]), (-WL / 2, w, z), (-WL / 2, -w, z)], [(0, 1, 2, 3)], (.27, .24, .2)); [a.box('dark', -WL / 2 - .04, y, 3.2, .06, .8, .8) for y in (-1.9, 0, 1.9)]
a.cyl('plank', 7, 0, 2, .42, 7.4, (.25, .23, .2), 10, r2=.36).cyl('plank', -8, 0, 2, .42, 2.6, (.25, .23, .2), 10).rod('plank', (-7.6, .4, 4.3), (-3, 5.6, 4.4), .34, (.25, .23, .2), 8).rod('plank', (WL / 2 - 1, 0, 5.4), (WL / 2 + 5, 0, 7.2), .22, (.25, .23, .2), 8).rod('plank', (7, -3.4, 7.6), (7, 3, 8.3), .16, (.25, .23, .2), 6).rod('paper', (7, 0, 9.2), (WL / 2 + 4.6, 0, 7.1), .03, BLK, 4).rod('paper', (7, .1, 9.2), (0, 4.6, 4), .03, BLK, 4)
export(a, ao=False)
a = Asset('lamp'); a.cyl('steel', 0, 0, 0, .16, .6, (.12, .2, .2), 10, r2=.1).cyl('steel', 0, 0, .6, .07, 4.2, (.12, .2, .2), 8).box('lamp', 0, 0, 4.8, .4, .4, .55, (1, .93, .75)).cyl('steel', 0, 0, 5.35, .4, .3, (.12, .2, .2), 8, r2=.05).box('steel', 0, 0, 4.3, .9, .06, .06, (.12, .2, .2)); export(a, ao=False)
a = Asset('bollard'); a.cyl('steel', 0, 0, 0, .28, .7, IRON, 12, r2=.22).cyl('steel', 0, 0, .7, .36, .22, IRON, 12); export(a, reach=1)
a = Asset('trestle'); a.box('plank', 0, 0, 0, 1, 1, .5, OAK, bev=.02).box('plank', 0, 0, .5, .7, .8, .5, OAK, bev=.02); export(a, reach=1)
a = Asset('stage')                      # one bay of staging, 1 wide by 1 high, stretched to suit the ship. Three lifts, each in its own pieces, because stagers put it up bit by bit
for l in range(3):
    lo, hi, f = l / 3, (l + 1) / 3, 1 if l % 2 else -1
    for x in (-.5, .5):
        for y in (-.5, .5): a.rod('plank', (x, y, lo), (x, y, hi), .035, PINE, 5)
    a.rod('plank', (.5 * f, -.5, lo + .02), (-.5 * f, -.5, hi - .01), .02, PINE, 4)
    for y in (-.33, 0, .33): a.box('plank', 0, y, hi - .02, 1, .31, .02, PINE)
export(a, ao=False)

a = Asset('stage2')                     # the same in steel tube, from the big ships on, with a red board along the edge of each lift
for l in range(3):
    lo, hi, f = l / 3, (l + 1) / 3, 1 if l % 2 else -1; T = (.7, .73, .74)
    for x in (-.5, .5):
        for y in (-.5, .5): a.rod('steel', (x, y, lo), (x, y, hi), .018, T, 6)
    a.rod('steel', (.5 * f, -.5, lo + .02), (-.5 * f, -.5, hi - .01), .012, T, 5)
    for y in (-.5, .5): a.rod('steel', (-.5, y, hi - .14), (.5, y, hi - .14), .011, T, 5) if l else None
    a.box('steel', 0, 0, hi - .02, 1, .98, .018, (.8, .62, .38)).box('steel', 0, .49, hi, 1, .02, .05, (.85, .3, .14))
export(a, ao=False)

# ---------------------------------------------------------------- the town and the harbour
def house(name, w, n, c, h=5.4, roofc=WHITE):
    a = Asset(name); d = 7.5
    a.box('brick', 0, 0, 0, w * n, d, h, c)
    for i in range(n):
        x = -w * n / 2 + w * (i + .5)
        for y, s in ((-d / 2, -1), (d / 2, 1)):
            for z, ww in ((.9, 1.4), (3.4, 1.4)): a.box('glass', x + .9, y, z, ww, .14, 1.4).box('paint', x + .9, y, z - .12, ww + .3, .26, .12, CREAM).box('paint', x + .9, y, z + 1.4, ww + .3, .2, .16, CREAM).box('paint', x + .9, y, z, .07, .2, 1.4, CREAM)
            a.box('glass', x - .9, y, 3.4, 1, .14, 1.4).box('paint', x - .9, y, 0, 1, .16, 2.2, random.choice([RED, TEAL, (.1, .2, .35), (.15, .15, .15)]))
        if i % 1 == 0: a.box('brick', x + w / 2 - .3, 0, h + 1.8, .6, 1.4, 1.9, c).cyl('paint', x + w / 2 - .3, .35, h + 3.7, .13, .35, (.75, .45, .33), 7).cyl('paint', x + w / 2 - .3, -.35, h + 3.7, .13, .35, (.75, .45, .33), 7)
    X = w * n / 2; P = [(-X - .2, -d / 2 - .3, h - .1), (X + .2, -d / 2 - .3, h - .1), (X + .2, 0, h + 2.7), (-X - .2, 0, h + 2.7), (X + .2, d / 2 + .3, h - .1), (-X - .2, d / 2 + .3, h - .1)]
    a.poly('slate', P, [(0, 1, 2, 3), (3, 2, 4, 5)], roofc)
    for x in (-X, X): a.poly('brick', [(x, -d / 2, h), (x, d / 2, h), (x, 0, h + 2.6)], [(0, 1, 2)], c)
    export(a, sub=3, reach=3)
house('terrace1', 5, 6, (1, .85, .78)); house('terrace2', 5, 6, (.82, .7, .66), 5.6, (.85, .88, .95)); house('terrace3', 6, 4, (1.0, .95, .85), 5.8)
def mill(name, w, d, fl, c, chim):
    """a cotton mill: rows of windows between brick piers, stone along the top, a stair tower with the water tank, and a banded chimney"""
    a = Asset(name); H = fl * 3.6; a.box('brick', 0, 0, 0, w, d, H + .9, c).box('concrete', 0, 0, 0, w + .3, d + .3, .7, (.7, .67, .62)).box('concrete', 0, 0, H - .1, w + .6, d + .6, .35, (.95, .9, .8)).box('concrete', 0, 0, H + .9, w + .5, d + .5, .25, (.95, .9, .8)).box('slate', 0, 0, H + .9, w - 1, d - 1, .32)
    for f in range(fl):
        z = 1 + f * 3.6
        for y in (-d / 2, d / 2):
            a.box('concrete', 0, y, z - .18, w - .6, .3, .16, (.95, .9, .8))
            for i in range(int(w / 3)): x = -w / 2 + 1.5 + i * 3; a.box('glass', x, y, z, 1.8, .16, 2.2).box('paint', x, y, z, .1, .24, 2.2, CREAM).box('paint', x, y, z + 1.45, 1.8, .24, .1, CREAM).box('concrete', x, y, z + 2.2, 2.2, .28, .26, (.95, .9, .8))
        for x in (-w / 2, w / 2):
            for i in range(int(d / 3)): y = -d / 2 + 1.5 + i * 3; a.box('glass', x, y, z, .16, 1.8, 2.2).box('paint', x, y, z, .24, .1, 2.2, CREAM).box('concrete', x, y, z + 2.2, .28, 2.2, .26, (.95, .9, .8)).box('concrete', x, y, z - .18, .28, 2.2, .16, (.95, .9, .8))
    for i in range(int(w / 12) + 1): [a.box('brick', -w / 2 + i * w / int(w / 12), y, 0, .8, .7, H, c) for y in (-d / 2, d / 2)]
    # the roof's worked on too: rows of north lights, and vents
    n = int((w - 14) / 6)
    for i in range(n): x = -w / 2 + 11 + i * 6; a.poly('slate', [(x, -d / 2 + 2, H + .9), (x + 4.6, -d / 2 + 2, H + .9), (x, -d / 2 + 2, H + 3), (x, d / 2 - 2, H + .9), (x + 4.6, d / 2 - 2, H + .9), (x, d / 2 - 2, H + 3)], [(2, 1, 4, 5)]).poly('brick', [(x, -d / 2 + 2, H + .9), (x + 4.6, -d / 2 + 2, H + .9), (x, -d / 2 + 2, H + 3), (x, d / 2 - 2, H + .9), (x + 4.6, d / 2 - 2, H + .9), (x, d / 2 - 2, H + 3)], [(0, 1, 2), (3, 5, 4)], c).box('glass', x - .02, 0, H + 1, .1, d - 4.4, 1.9)
    x = -w / 2 + 3.6; y = -d / 2 - 1.2; a.box('brick', x, y, 0, 6.4, 6.4, H + 6, c).box('concrete', x, y, H + 3, 6.9, 6.9, .3, (.95, .9, .8)).box('concrete', x, y, H + 6, 7, 7, .35, (.95, .9, .8)).cyl('slate', x, y, H + 6.3, 4.7, 3.6, WHITE, 4, r2=.05, rot=math.pi / 4)
    for f in range(fl + 1): a.box('glass', x, y - 3.2, 1.6 + f * 3.6, 1.2, .2, 2.1).box('concrete', x, y - 3.2, 3.7 + f * 3.6, 1.7, .3, .25, (.95, .9, .8)).box('concrete', x, y - 3.2, 1.42 + f * 3.6, 1.7, .3, .18, (.95, .9, .8))
    if chim: a.box('concrete', w / 2 + 4, 0, 0, 5.4, 5.4, 1, (.7, .67, .62)).cyl('brick', w / 2 + 4, 0, .8, 2.3, 41, c, 16, r2=1.35); [a.cyl('brick', w / 2 + 4, 0, z, r, h, (.62, .5, .45), 16) for z, r, h in ((30, 1.72, .5), (38.6, 1.6, .5), (40.4, 1.9, 1.6))]
    export(a, sub=5, reach=3)
mill('mill', 48, 18, 5, (.95, .74, .66), True)
a = Asset('church'); st = (.86, .83, .76); dr = (1.12, 1.07, .95); DK = (.16, .15, .14)
def ch_arch(w, h, n=5):
    """a pointed window: its outline, from the bottom left"""
    s = h - w * .87; L = [(-w / 2, 0), (w / 2, 0), (w / 2, s)] + [(w / 2 - w + w * math.cos(k * math.pi / 3 / n), s + w * math.sin(k * math.pi / 3 / n)) for k in range(1, n + 1)]; return L + [(-x, z) for x, z in L[-2:1:-1]]
def ch_light(a, x, y, z, w, h, side, m='glass', c=WHITE, bars=True):
    """one in a wall: dressed stone round it and glass in it. side is the way the wall faces: +y, -y, +x or -x"""
    d, u = {'y': ((0, 1), (-1, 0)), '-y': ((0, -1), (1, 0)), 'x': ((1, 0), (0, 1)), '-x': ((-1, 0), (0, -1))}[side]
    for g, o, mm, cc in ((.24, .05, 'concrete', dr), (0, .09, m, c)): P = ch_arch(w + g * 2, h + g * 2.2); a.poly(mm, [(x + u[0] * q + d[0] * o, y + u[1] * q + d[1] * o, z - g + v) for q, v in P], [tuple(range(len(P)))], cc)
    if bars: a.box('concrete', x + d[0] * .1, y + d[1] * .1, z, .13, .13, h - w * .3, dr)
def ch_gable(a, m, x, w, z, r, s, c): a.poly(m, [(x, -w / 2, z), (x, w / 2, z), (x, 0, z + r)], [(0, 1, 2) if s > 0 else (0, 2, 1)], c)
def ch_pitch(a, x0, x1, w, z, r, o=.35, c=WHITE): k = o * r / (w / 2); a.poly('slate', [(x0, -w / 2 - o, z - k), (x1, -w / 2 - o, z - k), (x1, 0, z + r), (x0, 0, z + r), (x1, w / 2 + o, z - k), (x0, w / 2 + o, z - k)], [(0, 1, 2, 3), (3, 2, 4, 5)], c).box('concrete', (x0 + x1) / 2, 0, z + r - .08, x1 - x0, .3, .2, dr)
a.box('concrete', 0, 0, 0, 20.5, 9.5, .7, dr).box('concrete', 0, 0, 0, 20, 9, 5.6, st); [ch_gable(a, 'concrete', s * 10, 9, 5.6, 5.2, s, st) for s in (-1, 1)]; ch_pitch(a, -10.2, 10.2, 9, 5.7, 5.2)
a.box('concrete', 13, 0, 0, 6.4, 6.8, .7, dr).box('concrete', 13, 0, 0, 6, 6.4, 4.4, st); ch_gable(a, 'concrete', 16, 6.4, 4.4, 3.8, 1, st); ch_pitch(a, 10, 16.3, 6.4, 4.5, 3.8); ch_light(a, 16, 0, 1.7, 2, 3.9, 'x'); a.box('concrete', 16.1, 0, 8.3, .22, .22, 1.3, dr).box('concrete', 16.1, 0, 8.9, .22, .8, .22, dr)
for i in range(5):
    x = -7.6 + i * 3.8
    for y, s in ((-4.5, '-y'), (4.5, 'y')):
        if not (i == 0 and s == 'y'): ch_light(a, x, y, 1.6, 1.25, 3.3, s)
        if i: a.box('concrete', x - 1.9, y * 1.06, 0, .6, .8, 3.6, st).box('concrete', x - 1.9, y * 1.03, 3.6, .6, .5, 1, st)
[ch_light(a, 13, s * 3.2, 1.5, 1, 2.4, 'y' if s > 0 else '-y') for s in (-1, 1)]
a.box('concrete', -7.6, 5.9, 0, 3, 2.8, 2.7, st); a.poly('concrete', [(-9.1, 7.3, 2.7), (-6.1, 7.3, 2.7), (-7.6, 7.3, 4.5)], [(0, 2, 1)], st).poly('slate', [(-9.4, 4.4, 2.4), (-9.4, 7.6, 2.4), (-7.6, 7.6, 4.6), (-7.6, 4.4, 4.6), (-5.8, 7.6, 2.4), (-5.8, 4.4, 2.4)], [(0, 1, 2, 3), (3, 2, 4, 5)]); ch_light(a, -7.6, 7.3, 0, 1.4, 2.5, 'y', 'planks', (.8, .6, .45), False)
# the tower: a step in at each stage, a clock, slats where the bells are, and a small spire behind the battlements
T = -12.9
for z, w, h in ((0, 6, .8), (.8, 5.6, 6.2), (7, 5.3, 5), (12, 5.1, 3.6)): a.box('concrete', T, 0, z, w, w, h, dr if z == 0 else st)
[a.box('concrete', T, 0, z, w, w, .28, dr) for z, w in ((6.9, 5.9), (11.9, 5.6), (15.5, 5.6))]; [a.box('concrete', T + sx * 2.6, sy * 2.6, 0, .8, .8, 9.5, st).box('concrete', T + sx * 2.42, sy * 2.42, 15.7, .7, .7, 1.5, dr).cyl('concrete', T + sx * 2.42, sy * 2.42, 17.2, .42, 1, dr, 4, r2=.03, rot=math.pi / 4) for sx in (-1, 1) for sy in (-1, 1)]
for k in range(3):
    for s in (-1, 1): a.box('concrete', T - 1.2 + k * 1.2, s * 2.6, 15.7, .62, .3, .85, dr).box('concrete', T + s * 2.6, -1.2 + k * 1.2, 15.7, .3, .62, .85, dr)
for s, x, y in (('y', T, 2.55), ('-y', T, -2.55), ('-x', T - 2.55, 0), ('x', T + 2.55, 0)):
    [ch_light(a, x + (q if 'y' in s else 0), y + (q if 'x' in s else 0), 12.7, .85, 2.3, s, 'planks', (.55, .5, .45), False) for q in (-.85, .85)]
    if s != 'x': u = 'Y' if 'y' in s else 'X'; k = 1.045; X, Y = T + (x - T) * k, y * k; a.cyl('paint', X, Y, 9.6, 1.05, .16, (.92, .88, .76), 20, axis=u).cyl('paint', X, Y, 9.6, .12, .24, DK, 8, axis=u); a.box('paint', X + (.02 if u == 'X' else 0) * (1 if x > T else -1), Y + (.1 * (1 if y > 0 else -1) if u == 'Y' else 0), 9.6, .1 if u == 'Y' else .22, .1 if u == 'X' else .06, .85, DK).box('paint', X + (.25 if u == 'Y' else 0), Y + (.1 * (1 if y > 0 else -1) if u == 'Y' else .25), 9.55, .55 if u == 'Y' else .22, .55 if u == 'X' else .06, .1, DK)
ch_light(a, T - 2.8, 0, .8, 1.7, 3.2, '-x', 'planks', (.8, .6, .45), False); ch_light(a, T, 2.8, 3.4, .8, 2.2, 'y', bars=False); ch_light(a, T, -2.8, 3.4, .8, 2.2, '-y', bars=False)
a.cyl('slate', T, 0, 15.7, 2.3, 7.2, WHITE, 8, r2=.04).cyl('bronze', T, 0, 22.7, .04, 1.5, WHITE, 5).box('bronze', T + .25, 0, 23.7, .9, .05, .22, (1.3, 1, .5)).ball('bronze', T, 0, 22.9, .16, (1.3, 1, .5), n=1)
export(a, sub=1.5, reach=3)
# the yard round it: a low wall, a roofed gate, the path, stones that have leaned over the years, and two old yews
a = Asset('kirkyard'); X, Y = 25, 16
def ch_wall(a, p, q, c=(.82, .8, .74)): L = math.dist(p, q); r = math.atan2(q[1] - p[1], q[0] - p[0]); m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); a.box('concrete', *m, -.6, L, .42, 1.55, c, rot=r).box('concrete', *m, .95, L + .1, .58, .16, dr, rot=r)
G = -7.6; [ch_wall(a, p, q) for p, q in (((-X, Y), (G - 1.5, Y)), ((G + 1.5, Y), (X, Y)), ((X, Y), (X, -Y)), ((X, -Y), (-X, -Y)), ((-X, -Y), (-X, Y)))]
[a.box('concrete', G + s * 1.5, Y, -.5, .7, .7, 1.9, dr).box('plank', G + s * 1.35, Y - .8, 0, .2, .2, 2.5, (.55, .42, .3)).box('plank', G + s * 1.35, Y + .8, 0, .2, .2, 2.5, (.55, .42, .3)) for s in (-1, 1)]
a.poly('slate', [(G - 2, Y - 1.4, 2.35), (G - 2, Y + 1.4, 2.35), (G, Y + 1.4, 3.9), (G, Y - 1.4, 3.9), (G + 2, Y + 1.4, 2.35), (G + 2, Y - 1.4, 2.35)], [(0, 1, 2, 3), (3, 2, 4, 5)]); [a.poly('plank', [(G - 1.6, Y + s * 1.2, 2.5), (G + 1.6, Y + s * 1.2, 2.5), (G, Y + s * 1.2, 3.7)], [(0, 2, 1) if s > 0 else (0, 1, 2)], (.75, .6, .45)) for s in (-1, 1)]
a.box('concrete', G, 11.6, -.1, 1.9, 8.8, .17, (.8, .78, .72)).box('concrete', G, Y + 5.6, -.5, 2.2, 11.4, .55, (.8, .78, .72)).box('concrete', -10.8, 9.1, -.1, 7, 1.5, .165, (.8, .78, .72))
g = random.Random(5)
for i in range(46):
    x, y = -22 + (i % 12) * 4 + g.uniform(-.6, .6), (13.2, 10.2, -8.2, -12)[i // 12] + g.uniform(-.4, .4)
    if abs(x - G) < 2 and y > 0 or -15 < x < -6 and 7 < y < 11 or g.random() < .16: continue
    c = [(.8, .8, .78), (.66, .68, .64), (.9, .85, .74), (.6, .62, .62)][g.randrange(4)]; h = g.uniform(.65, 1.15); k = g.randrange(4); r = g.uniform(-.12, .12); tl = ('X', g.uniform(-.12, .12))
    if k == 0: a.box('concrete', x, y, -.1, .22, .16, h + .5, c, rot=r, tilt=tl).box('concrete', x, y, h * .72, .72, .15, .2, c, rot=r)
    else: a.box('concrete', x, y, -.2, .66, .14, h + .2, c, rot=r, tilt=tl).cyl('concrete', x, y, h - .01, .33 if k == 1 else .24, .13, c, 10, axis='Y', rot=r)
    if g.random() < .2: a.ball('paint', x, y + .5, .1, .14, [(.8, .2, .15), (.95, .85, .4), (.9, .88, .85)][g.randrange(3)], n=1)
for x, y, s in ((-19.5, -4, 1), (20, 9.6, .85)):
    a.cyl('plank', x, y, -.2, .42 * s, 2, (.42, .3, .22), 8, r2=.3 * s)
    for q in range(9): t = q * 2.4; r = (1.5 - q * .12) * s; a.ball('leaf', x + math.cos(t) * r * .8, y + math.sin(t) * r * .8, (1.7 + q * .42) * s, (1.55 - q * .08) * s, (.34, .42, .34), (1, 1, .8), 1)
[v.co.__iadd__(Vector((random.Random(int(v.co.x * 97 + v.co.y * 53)).uniform(-.16, .16), 0, 0))) for (m, c), b in a.bm.items() if m == 'leaf' for v in b.verts]
export(a, sub=5, reach=3)
# the old battery on the island: a round tower at each corner, guns along the front, and grass on the walls where nobody walks now
a = Asset('fort'); st = (.86, .83, .76); FX, FY = 17, 12
for s in (-1, 1):
    a.box('concrete', 0, s * FY, -1, 2 * FX, 3.2, 6.4, st).box('concrete', 0, s * (FY + 1.35), 5.4, 2 * FX, .6, .9, dr).box('grass', 0, s * FY - s * .3, 5.3, 2 * FX - 4, 2, .14, (1.05, 1, .9)).box('concrete', s * FX, 0, -1, 3.2, 2 * FY, 6.4, st).box('concrete', s * (FX + 1.35), 0, 5.4, .6, 2 * FY, .9, dr).box('grass', s * FX - s * .3, 0, 5.3, 2, 2 * FY - 4, .14, (1.05, 1, .9))
    for i in range(7): a.box('concrete', -12 + i * 4, s * (FY + 1.35), 6.3, 2.1, .6, .8, st)
    for i in range(5): a.box('concrete', s * (FX + 1.35), -8 + i * 4, 6.3, .6, 2.1, .8, st)
    for t in (-1, 1):
        x, y = s * FX, t * FY; a.cyl('concrete', x, y, -1, 4.6, 8.6, st, 16, r2=4.1).cyl('concrete', x, y, 7.4, 4.5, .4, dr, 16).cyl('concrete', x, y, 7.8, 4.2, .15, (.7, .68, .62), 16)
        for i in range(8): q = i * math.pi / 4; a.box('concrete', x + math.cos(q) * 4.15, y + math.sin(q) * 4.15, 7.8, .55, 1.7, 1.25, st, rot=q)
        for i in range(3): q = (0 if s > 0 else math.pi) + t * s * (i - .2) * .7; a.box('dark', x + math.cos(q) * 4.36, y + math.sin(q) * 4.36, 3.4, .12, .32, 1.5, rot=q)
a.box('concrete', 0, 0, -.3, 2 * FX - 3, 2 * FY - 3, .4, (.72, .7, .64)).box('concrete', -4, 2, 0, 13, 6, 3.6, st); a.poly('slate', [(-10.8, -1.3, 3.5), (2.8, -1.3, 3.5), (2.8, 2, 6.1), (-10.8, 2, 6.1), (2.8, 5.3, 3.5), (-10.8, 5.3, 3.5)], [(0, 1, 2, 3), (3, 2, 4, 5)]); [a.poly('concrete', [(x, -1, 3.6), (x, 5, 3.6), (x, 2, 6)], [(0, 1, 2) if x > 0 else (0, 2, 1)], st) for x in (-10.5, 2.5)]; [a.box('glass', -9 + i * 2.6, -1.02, 1.1, 1, .1, 1.5) for i in (0, 1, 3, 4)]; a.box('planks', -3.8, -1.05, 0, 1.2, .12, 2.3, (.8, .6, .45))
a.box('planks', 5, -FY - 1.62, 0, 3.2, .14, 3.6, (.8, .6, .45)).box('concrete', 5, -FY - 1.6, 3.6, 4.2, .4, .5, dr); [a.box('concrete', 5 + s * 1.9, -FY - 1.6, 0, .6, .4, 3.7, dr) for s in (-1, 1)]
for i in range(5): x = -10 + i * 4; a.cyl('steel', x, FY + .1, 6.15, .3, 2.7, (.2, .22, .23), 10, axis='Y', r2=.2).box('planks', x, FY - .7, 5.4, .75, 1.6, .5, (.7, .5, .35)); [a.cyl('planks', x + s * .5, FY - .2, 5.75, .32, .16, (.6, .42, .3), 10, axis='X') for s in (-1, 1)]
a.cyl('paint', 10, 4, 0, .13, 13, CREAM, 8, r2=.07).poly('sail', [(10.1, 4, 12.6), (13, 4.2, 12.3), (13, 4.2, 10.6), (10.1, 4, 10.8)], [(0, 1, 2, 3)], (.7, .16, .12)); export(a, sub=5, reach=3)
a = Asset('tree'); a.cyl('plank', 0, 0, 0, .28, 3, (.4, .3, .22), 8, r2=.16)
for x, y, z, r in ((0, 0, 4.6, 2), (1.2, .4, 3.9, 1.4), (-1.1, .6, 4, 1.5), (.2, -1.2, 3.8, 1.4), (.3, .5, 6, 1.3)): a.ball('leaf', x, y, z, r, WHITE, (1, 1, .85), 1)
rnd = random.Random(2)
for (m, c), b in a.bm.items():
    if m == 'leaf':
        for v in b.verts: v.co += Vector((rnd.uniform(-.22, .22), rnd.uniform(-.22, .22), rnd.uniform(-.2, .2)))
export(a, reach=2.5, smooth=180)
a = Asset('light'); a.cyl('paint', 0, 0, 0, 2.6, 15, (.95, .94, .9), 22, r2=1.7).cyl('paint', 0, 0, 5, 2.27, 3.2, RED, 22, r2=2.08).cyl('steel', 0, 0, 15, 2.3, .3, IRON, 22).cyl('glass', 0, 0, 15.3, 1.3, 2.2, WHITE, 12).cyl('lamp', 0, 0, 15.6, .6, 1.4, (1, .95, .8), 10).cyl('paint', 0, 0, 17.5, 1.6, 1.3, RED, 16, r2=.1); export(a, sub=2.5, reach=3)

# ---------------------------------------------------------------- people, in parts so they can walk and work
def part(name, f): a = Asset(name); f(a); export(a, ao=False, smooth=70)
RINGS = [(.0, .17, .125), (.12, .185, .13), (.3, .2, .135), (.46, .225, .14), (.54, .2, .125), (.6, .09, .08)]
def girth(z): p, q = next((p, q) for p, q in zip(RINGS, RINGS[1:]) if z <= q[0] + 1e-6); f = (z - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f
def band(a, z0, z1, c, out=.007, n=16):   # goes round the body and follows its shape
    P = [(math.cos(i * 2 * math.pi / n) * (girth(z)[0] * 1.02 + out), math.sin(i * 2 * math.pi / n) * (girth(z)[1] * 1.02 + out), z) for z in (z0, z1) for i in range(n)]; a.poly('strap', P, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))], c)
def over(a, x, w, z0, c, out=.008):       # up the front, over the shoulder and down the back
    def y(u, z): rx, ry = girth(z); return ry * math.sqrt(max(0, 1 - (u / rx) ** 2)) + out
    Z = [z0, .3, .4, .47, .54]; Z = [z for z in Z if z >= z0]; L = [(u, y(u, z), z) for z in Z for u in (x - w / 2, x + w / 2)]; T = [(u, 0, .605) for u in (x - w / 2, x + w / 2)]; B = [(u, -y(u, z), z) for z in reversed(Z) for u in (x - w / 2, x + w / 2)]; P = L + T + B; F = [(k, k + 1, k + 3, k + 2) for k in range(0, len(P) - 2, 2)]; a.poly('strap', P, F, c).poly('strap', P, [f[::-1] for f in F], c)
def torso(a):
    b = a.get('cloth'); rings = RINGS; n = 12; V = []
    for z, rx, ry in rings: V.append([b.verts.new((math.cos(i * 2 * math.pi / n) * rx, math.sin(i * 2 * math.pi / n) * ry, z)) for i in range(n)])
    for r, s in zip(V, V[1:]):
        for i in range(n): b.faces.new((r[i], r[(i + 1) % n], s[(i + 1) % n], s[i]))
    b.faces.new(V[0][::-1]); b.faces.new(V[-1]); band(a, 0, .045, (.2, .15, .12))
part('p_torso', torso)
part('p_brace', lambda a: [over(a, x, .034, .04, (.42, .2, .14)) for x in (-.085, .085)])
part('p_vest', lambda a: [band(a, .235, .285, (.95, .96, .88)), *[over(a, x, .042, .28, (.95, .96, .88)) for x in (-.09, .09)]])
def coat(a):          # for the winter: a heavy coat to the knee, and a scarf with one end hanging down
    b = a.get('cloth'); n = 14; V = []
    for z, rx, ry in [(-.36, .235, .215), (-.18, .222, .19), (.0, .2, .155), (.12, .205, .152), (.3, .222, .16), (.46, .246, .165), (.55, .215, .148), (.62, .11, .1)]: V.append([b.verts.new((math.cos(i * 2 * math.pi / n) * rx, math.sin(i * 2 * math.pi / n) * ry, z)) for i in range(n)])
    for r, s in zip(V, V[1:]):
        for i in range(n): b.faces.new((r[i], r[(i + 1) % n], s[(i + 1) % n], s[i]))
    a.cyl('hat', 0, 0, .585, .125, .075, WHITE, 12, r2=.105).box('hat', .07, .165, .28, .075, .03, .32, WHITE)
part('p_coat', coat)
part('p_head', lambda a: a.ball('skin', 0, 0, .14, .115, WHITE, (.92, 1, 1.12), 2).cyl('skin', 0, 0, -.03, .055, .1, WHITE, 8))
part('p_hat', lambda a: a.ball('hat', 0, 0, .2, .128, WHITE, (1, 1.05, .8), 2).cyl('hat', 0, .03, .185, .16, .025, WHITE, 14))
part('p_leg', lambda a: a.cyl('trouser', 0, 0, -.42, .068, .42, (.2, .23, .27), 8, r2=.085).cyl('trouser', 0, 0, -.8, .055, .4, (.2, .23, .27), 8, r2=.068).box('trouser', 0, .04, -.86, .11, .27, .09, (.12, .1, .09), bev=.02))
part('p_arm', lambda a: a.cyl('cloth', 0, 0, -.3, .045, .32, WHITE, 8, r2=.06).cyl('cloth', 0, .02, -.56, .038, .28, WHITE, 8, r2=.046).ball('hand', 0, .03, -.6, .05, (.85, .65, .5), n=1))
part('i_plan', lambda a: a.box('paper', 0, 0, 0, .7, .45, .02, (.6, .78, .95)))
part('i_plate', lambda a: a.box('steel', 0, 0, 0, 1.7, .7, .05, (.55, .5, .48)))
part('i_plank', lambda a: a.box('plank', 0, 0, 0, 2.4, .25, .07, PINE))
part('i_pipe', lambda a: a.cyl('paint', 0, 0, 0, .07, 2.6, (.66, .42, .28), 8, 'X'))
part('i_reel', lambda a: a.cyl('plank', 0, .15, 0, .26, .04, PINE, 14, 'Y').cyl('plank', 0, -.15, 0, .26, .04, PINE, 14, 'Y').cyl('paint', 0, 0, 0, .17, .28, RED, 12, 'Y'))
part('i_tin', lambda a: a.cyl('paint', 0, 0, -.15, .14, .3, TEAL, 12))
part('i_clip', lambda a: a.box('plank', 0, 0, 0, .28, .38, .02, OAK).box('paper', 0, 0, .02, .24, .32, .01))
part('i_bad', lambda a: a.box('paper', 0, 0, 0, .5, .36, .03, (.95, .2, .12)))
part('gull', lambda a: a.ball('paint', 0, 0, 0, .16, WHITE, (.8, 2.2, .8), 1).poly('paint', [(0, .15, .05), (0, -.15, .05), (.9, -.12, .2), (.9, .05, .2), (1.6, -.3, .05)], [(0, 1, 2, 3), (3, 2, 4)], (.85, .87, .9)).poly('paint', [(0, .15, .05), (0, -.15, .05), (-.9, -.12, .2), (-.9, .05, .2), (-1.6, -.3, .05)], [(3, 2, 1, 0), (4, 2, 3)], (.85, .87, .9)))

if 'noships' not in sys.argv: exec(open(__file__.replace('models.py', 'ships.py')).read())
exec(open(__file__.replace('models.py', 'harbour.py')).read())
exec(open(__file__.replace('models.py', 'ocean.py')).read())
exec(open(__file__.replace('models.py', 'ways.py')).read())
exec(open(__file__.replace('models.py', 'river.py')).read())
exec(open(__file__.replace('models.py', 'village.py')).read())
exec(open(__file__.replace('models.py', 'gangs.py')).read())
exec(open(__file__.replace('models.py', 'cottages.py')).read())
exec(open(__file__.replace('models.py', 'rivers.py')).read())
exec(open(__file__.replace('models.py', 'works.py')).read())
exec(open(__file__.replace('models.py', 'museum.py')).read())
# the first age ships with the game; everything later is fetched quietly while you play
def late(k): return k[0] in 'htlu' and k[1:].split('_')[0].isdigit() and int(k[1:].split('_')[0]) > 6 or k.startswith('ribs') and int(k[4:]) > 6 or k in LATE or k.startswith('ex_') or k[:2] in ('r_', 'f_', 'c_', 'a_', 'o_', 'n_', 'q_', 'h_', 'e_') and k != 'e_palm' or k[:2] == 'k_' and k not in EARLY or k in ('u_stone', 'pl_quarry', 'u_reel')
LATE = 'y_tram2 y_tug y_trol y_crate y_mast y_cage y_pole y_cab y_stn y_shade y_pod legs2 crawler etruck mach_sim v1 v2 hulk u_chip u_scrap u_kelp pl_steel pl_breaker pl_museum pl_kelp sts boxes p_box pl_boxes pl_radar dish pl_wind blades pl_drones drone pl_twin pl_chips solar pl_bots pl_fusion pl_space rocket kit1 kit2 kit3 city3a pl_hall arm u_panel pl_landing pier gangway launch'.split()
EARLY = 'k_wall0 k_roof0 k_front k_post k_scaf k_shut k_bay1 k_bayr1 k_m_draw k_m_cut k_m_build k_m_fit k_m_wire k_m_paint k_m_check k_m_trial'.split()
import pack
for name, D in (('models', {k: v for k, v in OUT.items() if not late(k)}), ('later', {k: v for k, v in OUT.items() if late(k)})): pack.pack(D, name)
