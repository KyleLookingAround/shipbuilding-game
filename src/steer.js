/* How things on the water keep out of each other's way. The simulation says where each boat means to be. This moves it over, as drawn, when something bigger is there: a small boat goes round a ship at anchor, and passes behind one that's under way.
   Everything afloat calls steer() once a frame, which is also how the others know where it is. tide() starts each frame. It changes nothing in the simulation. */
const AT = new Map(); let frame = 0, step = 0, born = 0; const ease = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
export function tide(dt) { frame++; step = dt; if (frame % 300 == 0) for (const [k, q] of AT) if (frame - q.f > 2) AT.delete(k); }
/* where it is, which way it points, and its length and width. stay: it never gives way. skip: something it means to go alongside, by the start of its name */
export function steer(id, x, z, a, L, B, { stay, skip } = {}) {
  let me = AT.get(id), fresh = !me || frame - me.f > 1; if (!me) AT.set(id, me = { ox: 0, oz: 0, side: {}, born: born++ }); if (fresh) { me.ox = me.oz = me.v = 0; me.nx = x; me.nz = z; me.side = {}; }
  const d = Math.max(.001, step), far = Math.hypot(x - me.nx, z - me.nz); if (far > 60) fresh = true; me.v = fresh ? 0 : me.v + (far / d - me.v) * .2; if (far > .001) { me.vx = (x - me.nx) / d; me.vz = (z - me.nz) / d; } me.nx = x; me.nz = z;
  let ox = 0, oz = 0; /* nobody goes sideways into the quay */ const room = x > -170 && x < 350 ? ease((-z - 60) / 30) : 1;
  if (!stay && room) for (let go = 0; go < 2; go++) for (const [k, q] of AT) {
    if (q == me || frame - q.f > 1 || skip && k.startsWith(skip)) continue; if (!q.stay && !(q.L > L * 1.1 || q.L > L * .9 && q.born < me.born)) continue;
    const X = x + ox - q.x, Z = z + oz - q.z; if (Math.abs(X) + Math.abs(Z) > q.L * 1.5 + L + 160) { delete me.side[k]; delete me.side[k + '>']; continue; }
    const f = [Math.cos(q.a), -Math.sin(q.a)], s = [Math.sin(q.a), Math.cos(q.a)], c = Math.abs(Math.cos(a - q.a)), n = Math.abs(Math.sin(a - q.a)), u = X * f[0] + Z * f[1], v = X * s[0] + Z * s[1], hu = q.L / 2 + (c * L + n * B) / 2 + 4, hv = q.B / 2 + (n * L + c * B) / 2 + 3;
    /* crossing her path it goes round the end of her, by the stern if she's moving. Otherwise it moves over to one side */
    const cross = n > .7, need = cross ? hu : hv, off = cross ? u : v, gap = cross ? Math.abs(v) - hv : Math.abs(u) - hu, reach = Math.max(26, need * 1.5), want = need * (1 - ease(gap / reach)), way = k + (cross ? '>' : ''); if (want <= 0) { delete me.side[way]; continue; }
    const on = me.side[way] ??= cross && q.v > 1.5 ? -Math.sign(q.vx * f[0] + q.vz * f[1]) || 1 : Math.sign(off) || 1; if (off * on >= want) continue; const m = want * on - off, w = cross ? f : s; ox += w[0] * m; oz += w[1] * m; }
  ox *= room; oz *= room; const ex = ox - me.ox, ez = oz - me.oz, e = Math.hypot(ex, ez), most = (3 + me.v * .8) * d, k = fresh || e <= most ? 1 : most / e; me.ox += ex * k; me.oz += ez * k; me.x = x + me.ox; me.z = z + me.oz;
  /* she points a little the way she's really going */ let r = 0; if (!fresh && me.v > 1) { const sx = ex * k / d, sz = ez * k / d; r = Math.max(-.6, Math.min(.6, Math.atan2(-(sx * Math.sin(a) + sz * Math.cos(a)), me.v + 2))); } me.r = (me.r || 0) + (r - (me.r || 0)) * Math.min(1, d * 2);
  Object.assign(me, { a, L, B, stay, f: frame }); return [me.x, me.z, a + me.r]; }
/* everything that's afloat now, for checking */
export const afloatNow = () => [...AT].filter(([, q]) => frame - q.f < 2).map(([k, q]) => ({ k, x: q.x, z: q.z, a: q.a, L: q.L, B: q.B }));
