"""Packs models small: python3 tools/pack.py (models.py runs this itself).
One gzipped file: the length of the list, the list (every mesh's material, counts, corner and step), then every mesh's numbers laid end to end, one kind at a time.
Numbers are stored as the difference from the one before, low bytes together and high bytes together, because that squeezes best. Texture places aren't stored: they are the position seen along x, y or z, and one byte says which. src/pack.js reads it back."""
import base64, gzip, json, numpy as np, os, struct
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/assets/'
FINE = .001  # nothing needs placing closer than a millimetre
def zigzag(d): return ((d << 1) ^ (d >> 63)).astype(np.uint64)
def planes(u, n): return b''.join(((u >> (8 * i)) & 255).astype(np.uint8).tobytes() for i in range(n))
def steps(a, wrap): d = np.diff(a, axis=0, prepend=np.zeros((1,) + a.shape[1:], np.int64)); h = wrap // 2; return zigzag((d + h) % wrap - h)
def pack(D, name):
    raw = lambda s, t: np.frombuffer(base64.b64decode(s), t).astype(np.int64); head = {'ships': D.get('ships'), 'm': {}}; S = {k: [] for k in 'panci'}
    for k, L in D.items():
        if k == 'ships': continue
        head['m'][k] = []
        for o in L:
            P = raw(o['p'], '<u2').reshape(-1, 3) * o['ps'] + o['po']; T = raw(o['t'], '<u2').reshape(-1, 2) * o['ts'] + o['to']; x, y, z = P.T
            E = [np.abs(np.stack(c, 1) - T).max(1) for c in ((-z, y), (x, y), (x, -z))]; assert np.min(E, 0).max() < .02, k + ': a texture place that isn’t its position'
            s = np.maximum(o['ps'], FINE); i = raw(o['i'], '<u2' if o['w'] == 2 else '<u4')
            S['p'].append(steps(np.round((P - o['po']) / s).astype(np.int64), 65536)); S['a'].append(np.argmin(E, 0)); S['n'].append(steps(raw(o['n'], 'i1').reshape(-1, 3), 256)); S['c'].append(steps(raw(o['c'], 'u1').reshape(-1, 3), 256)); S['i'].append(zigzag(np.diff(i, prepend=0)))
            head['m'][k].append([o['m'], len(P), len(i), *o['po'], *[float('%.6g' % v) for v in s]])
    p, a, n, c, i = (np.concatenate(S[k]) for k in 'panci'); assert i.max() < 1 << 24; H = json.dumps(head, separators=(',', ':')).encode()
    out = gzip.compress(struct.pack('<I', len(H)) + H + b''.join(planes(p[:, j], 2) for j in range(3)) + planes(a.astype(np.uint64), 1) + b''.join(planes(n[:, j], 1) for j in range(3)) + b''.join(planes(c[:, j], 1) for j in range(3)) + planes(i, 3), 9, mtime=0)
    open(HERE + name + '.bin', 'wb').write(out); print(name, len(p), 'points', round(len(out) / 1e6, 2), 'MB')
