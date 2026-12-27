/* Getting about. Nobody on foot goes faster than 8.4 metres a second, so anyone in a hurry rides something you can see.
   Before setting off, each person works out which way is quickest: walk, get on their bicycle, or go to a stop for the tram or a cable car. They know the timetable, because trams and cabins go by the clock.
   So each has its own use. Bicycles are for a job, and tricycles for fetching. Anyone in no hurry walks or hops on a tram: to work, to dinner, and home again.
   core.js asks through three hooks: ways() plans the path, carry() moves someone along the part they ride, and rung() is how slow climbing is. A point on a path that's ridden to has a fourth number, which says what on. */
import * as G from './core.js';
const S = () => G.S, me = () => G.S.sys.ride, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const long = (P, f) => { let n = 0, q = f; for (const p of P) { n += far(p, q) / (p[3]?.m == 'mud' ? G.SLOW : 1); q = p; } return n; }, road = () => G.ROADS[S().road];

/* ---- bicycles. Everyone has one, once the street's hard enough. It's left in a rack if there's one close by, and leaning wherever they got off if not. x and z are on the street, r is the way the rack faces and the last number is how far to the side it stands ---- */
export const SLOTS = 9, RACKS = [[-90, -4.7, 0, 3.4], [-118, -4.7, 0, 3.4], [-37, -4.7, 0, 3.4], [6, -4.7, 0, 3.2], [.8, 8.6, 1.5, 4.9], [-8.6, 31.6, 1.9, 5.4], [35, 24, .42, -5.4], [53.4, 35.4, 1.2, 5.4], [61.6, 48.6, .1, -5.2], [48.4, 81, -.9, -5.4], [-13.6, 50, 1.55, 5.4], [87, -17, 1.5, 3.6]].map(([x, z, r, o], i) => ({ i, r, x: x + Math.sin(r) * o, z: z + Math.cos(r) * o }));
const nearest = p => RACKS.reduce((b, r) => far([r.x, r.z], p) < far([b.x, b.z], p) ? r : b);
function park(a, home) { const r = nearest([a.x, a.z]); if (home || far([r.x, r.z], [a.x, a.z]) < 10) { const u = new Set(G.AG.filter(o => o != a && o.bike && o.bike.rack == r.i).map(o => o.bike.n)); let n = 0; while (u.has(n)) n++; if (n < SLOTS) { const d = (n - (SLOTS - 1) / 2) * .75, c = Math.cos(r.r), k = Math.sin(r.r); a.bike = { x: r.x + d * c, z: r.z - d * k, r: r.r, rack: r.i, n, t: a.push > 0 }; return; } if (home) return; } a.bike = { x: a.x + ((a.id * 7 % 5) - 2) * .35, z: a.z + .8 + (a.id * 3 % 4) * .3, r: a.id * 2.4 % 3.14, rack: -1, t: a.push > 0 }; }

/* ---- things that run to a timetable. Each goes round a loop of points, stopping where the third or fourth number says, and where it is depends only on the clock ---- */
const T = G.LAYOUT.nodes, side = (P, o) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = far(a, b) || 1; return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o, ...p.slice(2)]; });
/* a smooth line through some points. The corners are rounded off, and the stops stay where they are */
function bend(P, n = 5) { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); O.push(k ? [f(0), f(1)] : [...b]); } } O.push([...P.at(-1)]); return O; }
export class Line { constructor(o) { Object.assign(this, o); this.D = [0]; const P = this.P; for (let i = 1; i < P.length; i++) this.D.push(this.D[i - 1] + far(P[i], P[i - 1])); this.L = this.D.at(-1); this.stops = []; let t = 0, last = 0; P.forEach((p, i) => { if (p[2] == null) return; if (this.stops.length) t += (this.D[i] - last) / this.v + this.ease; last = this.D[i]; this.stops.push({ k: p[2], s: this.D[i], x: p[0], z: p[1], t0: t, t1: t += this.wait }); }); /* the last stop is the first one again */ this.C = this.stops.pop().t0; /* people wait on the platform beside it */ for (const s of this.stops) { const c = this.at(s.s + .1); s.r = c.r; s.x += Math.cos(c.r) * (this.out || 0); s.z -= Math.sin(c.r) * (this.out || 0); } this.ks = [...new Set(this.stops.map(s => s.k))]; this.gap = this.C / this.n; }
  /* how far round it is, u seconds after leaving the start */
  s(u) { u = (u % this.C + this.C) % this.C; const Q = this.stops, n = Q.length; let i = 0; while (i < n - 1 && Q[i + 1].t0 <= u) i++; const a = Q[i]; if (u <= a.t1) return a.s; const e = i < n - 1 ? Q[i + 1].s : this.L, T1 = i < n - 1 ? Q[i + 1].t0 : this.C; if (u >= T1) return e; const f = (u - a.t1) / (T1 - a.t1), w = clamp(this.ease / (T1 - a.t1), .02, .5); /* pulls away, runs steadily and slows down */ const g = f < w ? f * f / (2 * w) : f > 1 - w ? 1 - w - (1 - f) ** 2 / (2 * w) : f - w / 2; return a.s + (e - a.s) * g / (1 - w); }
  /* it points from its back wheels to its front ones, so it swings round a corner instead of snapping */
  at(s) { const c = this.on1(s); if (this.base) { const L = this.L, b = this.on1(((s - this.base) % L + L) % L), f = this.on1((s + this.base) % L); c.r = Math.atan2(-(f.x - b.x), -(f.z - b.z)); c.x = c.x * .5 + (f.x + b.x) * .25; c.z = c.z * .5 + (f.z + b.z) * .25; } return c; }
  on1(s) { const { P, D } = this; let a = 0, b = D.length - 1; while (b - a > 1) { const m = a + b >> 1; if (D[m] <= s) a = m; else b = m; } const f = (s - D[a]) / (D[b] - D[a] || 1), p = P[a], q = P[b]; return { x: p[0] + (q[0] - p[0]) * f, z: p[1] + (q[1] - p[1]) * f, r: Math.atan2(-(q[0] - p[0]), -(q[1] - p[1])), y: this.up ? this.up(s) : .35 }; }
  tau(k, t = S().clk) { return t + k * this.gap; }
  car(k, t) { return this.at(this.s(this.tau(k, t))); }
  /* the first one you could catch from stop i to stop j, if you're there in w seconds: when it leaves, which one, and when it arrives */
  next(i, j, w = 0) { const t = S().clk; let best = null; for (const a of this.stops) if (a.k == i) { const d = ((a.t1 - .3 - t) % this.gap + this.gap) % this.gap, c = d + Math.max(0, Math.ceil((w - d) / this.gap)) * this.gap; for (const b of this.stops) if (b.k == j) { const e = c + ((b.t0 - a.t1 + .3) % this.C + this.C) % this.C; if (!best || e < best.e) best = { on: t + c, k: ((Math.round((a.t1 - .3 - t - c) / this.gap) % this.n) + this.n) % this.n, off: t + e, e, a, b }; } } return best; }
  stop(k) { return this.stops.find(s => s.k == k); }
  /* the nearest stop to somewhere */
  near(p) { let b = null, bd = 1e9; for (const s of this.stops) { const d = Math.hypot(s.x - p[0], s.z - p[1]); if (d < bd) { bd = d; b = s; } } return b; } }
/* the tram goes one way round, past every workshop door and through the village, on one side of the street */
const TRAM = [[-3, 19, 'gate'], [15, 20], [35, 24, 'cut'], [52, 33], [60, 49, 'wire'], [58, 66], [47, 82, 'check'], [30, 90], [18, 94, 'office'], [21, 107], [14, 132, 'village'], [-14, 150, 'green'], [-60, 158, 'west'], [-110, 150], [-118, 111, 'far'], [-109.6, 100.8], [-98, 93.8], [-79, 91.6], [-65, 88.4, 'shops'], [-52.6, 67], [-52.4, 52], [-48, 43.6], [-30, 43], [-14, 47, 'power'], [-9, 33], [-3, 19, 'gate']];
/* the cable cars. They come down to the ground at each station and climb over the roofs between them */
const ROPE = [[35, 97, 'check'], [73, 43.5, 'wire'], [22, -1.7, 'slip'], [-45, -1.7, 'quay'], [-92, -1.7, 'pads'], [-122, -1.7, 'pier']], HIGH = 15, HALF = 1.75;
export const LINES = {
  tram: new Line({ k: 'tram', P: side(bend(TRAM), 2.7), out: 2.4, base: 2.6, v: 17, wait: .9, ease: .8, n: 6, seats: 14, on: () => S().road >= 4 }),
  cable: new Line({ k: 'cable', half: HALF, P: [...ROPE.map(p => [p[0], p[1] + HALF, p[2]]), ...[...ROPE].reverse().map(p => [p[0], p[1] - HALF, p[2]]), [ROPE[0][0], ROPE[0][1] + HALF, ROPE[0][2]]], v: 19, wait: .5, ease: .4, n: 16, seats: 6, on: () => !!S().pl.cable, up(s) { const Q = this.stops; let i = 0; while (i < Q.length - 1 && Q[i + 1].s <= s) i++; const a = Q[i].s, b = Q[i + 1]?.s ?? this.L, l = b - a, e = Math.min(24, l * .4), u = Math.min(s - a, b - s), top = HIGH * Math.min(1, l / 46); if (l < 8) return .4; /* steeply up to the first pole, then a sag to the next */ const q = clamp(u / e, 0, 1); return .4 + top * (q < 1 ? q * q * (3 - 2 * q) * .5 + q * .5 : 1 - .11 * Math.sin(Math.PI * clamp((s - a - e) / (l - 2 * e || 1), 0, 1))); } }) };
/* where someone sits: how far along, and to which side */
export const seatIn = { tram: n => [3.44 - n % 7 * 1.215, n % 2 ? .72 : -.72], cable: n => [n % 3 * 1.2 - 1.2, n % 2 ? .6 : -.6] };
const sit = a => { const r = a.ride, o = LINES[r.m], c = o.car(r.k), [f, w] = seatIn[r.m](r.n || 0), s = Math.sin(c.r), k = Math.cos(c.r); a.x = c.x - s * f + k * w; a.z = c.z - k * f - s * w; a.h = c.y; a.face = c.r; };

/* ---- pods. One comes when it's called ---- */
export const PODS = []; const SPOT = i => { const [x, z] = [[-104, -8.8], [-52, 1.8], [-30, 1.8], [12, 3.4], [46, -8.4], [70, -8.6], [40, 31.5], [57, 27], [66, 42], [64.6, 57], [55, 76], [-20, 52], [-14.6, 27], [30, 96]][i % 14]; return [x, z]; }, POD = 24;
function pods(dt) { const n = S().pl.pods ? 14 : 0; while (PODS.length < n) { const [x, z] = SPOT(PODS.length); PODS.push({ i: PODS.length, x, z, r: 0, h: 0, who: null, idle: 9, v: 0 }); } PODS.length = Math.min(PODS.length, n);
  for (const p of PODS) { const a = p.who; if (a && (a.ride?.pod != p || !G.AG.includes(a))) { p.who = null; p.idle = 0; continue; } if (a?.ride.on) { p.x = a.x; p.z = a.z; p.r = a.face ?? p.r; continue; }
    p.idle += dt; const to = a ? [a.x, a.z] : p.idle > 5 ? SPOT(p.i) : null; if (!to) continue; const d = far([p.x, p.z], to), v = (a ? 26 : 9) * dt; if (d > .5) p.r = Math.atan2(-(to[0] - p.x), -(to[1] - p.z)); if (d <= v) { [p.x, p.z] = to; if (a) { a.ride.on = true; a.ride.since = S().clk; } } else { p.x += (to[0] - p.x) * v / d; p.z += (to[1] - p.z) * v / d; } } }

/* ---- which way is quickest? ---- */
const TWIST = 1.22; /* how much longer a short walk is than a straight line */
const OWN = [7, 9.2, 11, 12.5, 13.5, 14.5, 15]; /* a foreman's own bicycle goes with them, and can cope with mud */
const flag = (P, g, ok = () => true) => { const O = P.map((p, i) => p[2] > .3 || p[3] || i == P.length - 1 && P.length > 1 && far(p, P[i - 1]) < 5 || !ok(p, P[i - 1]) ? p : [p[0], p[1], p[2] || 0, g]); return O; };
/* the walkway runs along the quay and round the green */
const BELT = [['q0', 'q1'], ['q1', 'q2'], ['q2', 'q3'], ['q3', 'q4'], ['q2', 'a'], ...'abcdefghijklmnb'.split('').map((k, i, A) => [k, A[i + 1]]).filter(e => e[1])].map(([a, b]) => { const p = T[a], q = T[b], dx = q[0] - p[0], dz = q[1] - p[1]; return [p[0], p[1], dx, dz, dx * dx + dz * dz]; });
export const onBelt = (x, z) => BELT.some(([a, b, dx, dz, n]) => { const t = clamp(((x - a) * dx + (z - b) * dz) / n, 0, 1); return Math.hypot(x - a - dx * t, z - b - dz * t) < 1.6; });
const time = (P, f, w) => { let n = 0, q = f; for (const p of P) { const g = p[3]; n += far(p, q) / (g?.m == 'belt' ? road().belt : g?.m == 'bike' ? road().bike : g?.m == 'own' ? OWN[S().road] : g?.m == 'mud' ? w * G.SLOW : w); q = p; } return n; };
function ways(a, to, v) { const s = road(); if (!a.role || a.role == 'truck' || a.role == 'owner' || a.role == 'tug') return null; const from = [a.x, a.z, a.h || 0], w = Math.min(v, G.RUN), r = a.ride, d = far(from, to);
  if (r) { if (r.on && LINES[r.m]) { /* aboard already: get off at whichever stop is best for the new place */ const o = LINES[r.m], u = o.tau(r.k); let b = null; for (const s of o.stops) { const e = ((s.t0 - u) % o.C + o.C) % o.C; if (e < .15) continue; const t = e + far([s.x, s.z], to) * TWIST / w; if (!b || t < b.t) b = { t, e, s }; } r.leg = { m: r.m, i: r.leg.i, j: b.s.k }; r.off = S().clk + b.e; r.b = b.s; return [[b.s.x, b.s.z, 0, r.leg], ...G.route([b.s.x, b.s.z], to, a.lane)]; }
    /* in a pod, or on a bicycle, they just turn round */ if (r.on && (r.m == 'pod' || r.m == 'bike') && d > 14) { r.leg = { m: r.m }; return flag(G.route(from, to, a.lane), r.leg); } off(a); }
  const pedal = s.bike && !a.bot && (a.b || a.run) && !(a.free || a.in); if (d < (pedal ? 12 : 24)) return null; let P = G.route(from, to, a.lane), g = null;
  if (a.role == 'man' || a.role == 'you' && G.has('bike')) P = flag(P, { m: 'own' }); else { let best = time(P, from, w); if (s.belt) { const Q = flag(P, { m: 'belt' }, (p, q) => onBelt(p[0], p[1]) && (!q || onBelt(q[0], q[1]))), t = time(Q, from, w); if (t < best) { best = t; P = Q; } } if (pedal) { const Q = flag(G.route(from, to, a.lane, 1), { m: 'bike' }), t = time(Q, from, w) + .4; if (t < best) P = Q; } }
  let best = time(P, from, w) * .97;
  /* with nothing to hurry for, they'd sooner sit down */ const easy = a.b || a.run ? 1 : .6;
  for (const k in LINES) { const o = LINES[k]; if (!o.on()) continue; const i = o.near(from), j = o.near(to); if (i.k == j.k) continue; const x = far([i.x, i.z], from) * TWIST / w, y = far([j.x, j.z], to) * TWIST / w; if ((x + y) * easy > best) continue; const c = o.next(i.k, j.k, x); if (c && (c.e + y) * easy < best) { best = (c.e + y) * easy; g = [k, c.a, c.b]; } }
  if (PODS.length) { const p = PODS.filter(p => !p.who).sort((p, q) => far([p.x, p.z], from) - far([q.x, q.z], from))[0]; if (p) { const x = far([p.x, p.z], from) / 26 + .4 + long(P, from) / POD + 1; if (x < best) return flag(P, { m: 'pod' }); } }
  if (!g) return P; const [m, i, j] = g; const u = (a.id % 5 - 2) * .85; return [...G.route(from, [i.x - Math.sin(i.r) * u, i.z - Math.cos(i.r) * u], a.lane), [j.x, j.z, 0, { m, i: i.k, j: j.k }], ...G.route([j.x, j.z], to, a.lane)]; }
/* getting off before the end. A bicycle's left where they stopped */
function off(a) { const r = a.ride; if (!r) return; if (r.m == 'bike') park(a); if (r.pod) r.pod.who = null; if (LINES[r.m] && r.on) a.h = 0; a.ride = null; }
const done = (a, m, d) => { const D = me().day; (D.trips ??= {})[m] = (D.trips[m] || 0) + 1; (D.m ??= {})[m] = (D.m[m] || 0) + d; };
/* the riding itself. Gives back the seconds left over */
function carry(a, g, left) { const m = g.m; if (LINES[m]) { if (a.ride?.leg != g) { off(a); const c = LINES[m].next(g.i, g.j, .05); a.ride = { m, leg: g, on: false, at: c.on, k: c.k, off: c.off, b: c.b }; } return 0; }
  if (m == 'bike' && a.ride?.leg != g) { off(a); a.bike = null; a.ride = { m, leg: g, on: true, up: .15 }; }
  if (m == 'pod' && a.ride?.leg != g) { off(a); const p = PODS.filter(p => !p.who).sort((p, q) => far([p.x, p.z], [a.x, a.z]) - far([q.x, q.z], [a.x, a.z]))[0]; if (!p) { for (const q of a.path) if (q[3] == g) q.length = 3; return left; } a.ride = { m, leg: g, on: false, pod: p }; p.who = a; }
  if (m == 'pod' && !a.ride.on) return 0; if (m == 'belt' || m == 'own') { if (a.ride?.leg != g) { off(a); a.ride = { m, leg: g, on: true }; } }
  if (a.ride.up > 0) { a.ride.up -= left; return 0; }
  const [x, z] = a.path[0], v = m == 'bike' ? road().bike || 9 : m == 'pod' ? POD : m == 'own' ? OWN[S().road] : road().belt || 9, d = far([x, z], [a.x, a.z]), s = v * left; if (d > .2) a.face = Math.atan2(-(x - a.x), -(z - a.z));
  if (d > s) { a.x += (x - a.x) * s / d; a.z += (z - a.z) * s / d; a.ride.d = (a.ride.d || 0) + s; return 0; } a.x = x; a.z = z; a.h = 0; a.ride.d = (a.ride.d || 0) + d; a.path.shift(); if (a.path[0]?.[3] != g) { done(a, m, a.ride.d); if (m == 'bike') park(a); if (a.ride.pod) { a.ride.pod.who = null; a.ride.pod.idle = 0; } a.ride = null; } return left - d / v; }

/* ---- the trolley round. Two tugs go round the yard, and leave small parts wherever the next jobs will want them ---- */
export const TUGS = []; const CIRCUIT = [[20, 22, 14], [-2, 10, 13], [-36, -4.7, 24], [-92, -4.7, 34], [-8, -4.7, 24], [24, -4.7, 24], [35, 24, 15], [52, 33, 16], [60, 49, 16]], HOLD = 18;
function tugs(dt) { const n = S().pl.trolley ? 2 : 0; while (TUGS.length < n) TUGS.push({ role: 'tug', id: 950 + TUGS.length, x: 20, z: 22, h: 0, lane: 1.6, i: TUGS.length * 5, t: 0, load: HOLD, tail: [] }); TUGS.length = Math.min(TUGS.length, n);
  for (const c of TUGS) { if ((c.t -= dt) > 0) continue; const [x, z, r] = CIRCUIT[c.i]; const px = c.x, pz = c.z; if (G.go(c, [x, z], dt, 9)) { const k = c.i ? G.leave([x, z], r, Math.min(4, c.load)) : 0; if (!c.i) c.load = HOLD; else { c.load -= k; me().day.left = (me().day.left || 0) + k; } c.t = c.i ? k ? 1.6 : .5 : 2.2; c.i = (c.i + 1) % CIRCUIT.length; }
    /* where the trolleys are: on the way it came */ if (far([px, pz], [c.x, c.z]) > .01) { const q = c.tail[0]; if (!q || far(q, [c.x, c.z]) > .6) { c.tail.unshift([c.x, c.z]); if (c.tail.length > 26) c.tail.pop(); } } } }

/* ---- where the day goes. Everyone's seconds, and where their feet fell, from midnight to midnight ---- */
export const CELL = 3, FEET = new Map(), KINDS = ['work', 'fetch', 'walk', 'wait', 'talk', 'idle'];
const zone = (x, z) => { if (z < -3) return x < -100 ? 'pier' : x < -70 ? 'pads' : x > 80 ? 'trial' : 'ship'; let b = 'yard', bd = 17; for (const k in G.ROOMS) { const r = G.ROOMS[k], d = Math.hypot(r.x - x, r.z - z); if (d < bd) { bd = d; b = k; } } for (const k of ['stores', 'loft', 'pub', 'street', 'dock']) if (S().pl[k]) { const r = G.placeAt(k), d = Math.hypot(r.x - x, r.z - z); if (d < Math.min(bd, 12)) { bd = d; b = k; } } return z > 112 && b == 'yard' ? 'home' : b; };
export const nameOf = k => ({ ship: 'the ship', pads: 'the pads over the creek', pier: 'the pier', yard: 'the yard', home: 'the village' })[k] || 'the ' + (G.label(k) || k).toLowerCase();
let every = 0; function count(dt) { if ((every += dt) < .5) return; const t = every, D = me().day; every = 0; for (const a of G.AG) { if (a.off || a.free || a.role == 'you' || a.role == 'owner') continue; const mv = a.path?.length > 0 && !(a.hold > 0), ri = a.ride && a.ride.m != 'own' && a.ride.on, k = a.work ? 'work' : ri ? 'ride' : a.ride && !a.ride.on ? 'wait' : a.run ? 'fetch' : a.b && mv ? 'walk' : a.use == 'work' ? 'work' : a.use == 'talk' ? 'talk' : a.use == 'wait' ? 'wait' : 'idle'; D.use[k] = (D.use[k] || 0) + t;
    const c = a.day ??= { n: D.n }; if (c.n != D.n) a.day = { n: D.n }; a.day[k] = (a.day[k] || 0) + t; if (mv && !ri) { const q = a.was, m = q ? Math.min(20, far(q, [a.x, a.z])) : 0; a.day.m = (a.day.m || 0) + m; D.foot = (D.foot || 0) + m; const f = Math.round(a.x / CELL) * 1000 + Math.round(a.z / CELL); FEET.set(f, (FEET.get(f) || 0) + 1); } a.was = [a.x, a.z];
    /* which walk takes longest, from where to where */ if (mv && (k == 'walk' || k == 'fetch' || k == 'ride' || k == 'wait') && a.to) { if (a.trek != a.to) { a.trek = a.to; a.frm = zone(a.x, a.z); a.dst = zone(a.to[0], a.to[1]); } if (a.frm != a.dst) { const e = a.frm + '>' + a.dst; D.way[e] = (D.way[e] || 0) + t; } } }
  for (const [f, n] of FEET) if (R() < .004) { if (n < 2) FEET.delete(f); else FEET.set(f, n * .8); } }
export const longest = (D = me().last || me().day) => Object.entries(D.way || {}).sort((a, b) => b[1] - a[1]);
const fresh = n => ({ n, use: {}, trips: {}, m: {}, way: {}, foot: 0 });

Object.assign(G.hooks, { ways, carry, rung: () => S().pl.hoist ? .16 : .5, trod: k => { const m = me(); m.worn[k] = Math.min(1, (m.worn[k] || 0) + .002); } });
G.systems.push({ id: 'ride', fresh: () => ({ worn: {}, day: fresh(0) }), step(dt, m) {
  if ((m.tick = (m.tick || 0) + dt) > 1) { m.tick = 0; const n = S().sys.day.n; if (m.day.n != n) { if (Object.keys(m.day.use).length) m.last = m.day; m.day = fresh(n); }
    /* a bicycle nobody's using goes back to the rack by its owner's workshop */ if (road().bike) for (const a of G.AG) if (G.TRADES[a.role] && !a.bot && a.ride?.m != 'bike' && (!a.bike || !a.bike.back && far([a.bike.x, a.bike.z], [a.x, a.z]) > 25 && R() < .06)) { const r = G.ROOMS[a.role], o = { id: a.id, x: r.x, z: r.z, bike: null }; a.bike = null; park(o, 1); a.bike = o.bike || { x: 0, z: 0, gone: 1 }; a.bike.back = 1; } }
  pods(dt); tugs(dt); const seats = {}; for (const a of G.AG) { const r = a.ride; if (!r) continue; if (a.off) { off(a); continue; }
    if (LINES[r.m]) { if (!r.on) { if (a.path?.[0]?.[3] != r.leg) { a.ride = null; continue; } if (S().clk < r.at) continue; const o = LINES[r.m], n = G.AG.filter(q => q != a && q.ride?.on && q.ride.m == r.m && q.ride.k == r.k).map(q => q.ride.n); if (n.length >= o.seats) { a.ride = null; continue; } let i = 0; while (n.includes(i)) i++; r.n = i; r.on = true; r.t = S().clk; }
      if (S().clk >= r.off) { const o = LINES[r.m]; done(a, r.m, (S().clk - r.t) * o.v * .8); a.x = r.b.x; a.z = r.b.z; a.h = 0; if (a.path?.[0]?.[3] == r.leg) a.path.shift(); a.ride = null; } else sit(a); }
    else if (a.path?.[0]?.[3] != r.leg) { if (r.m == 'bike' && !(r.lost > 1.5)) r.lost = (r.lost || 0) + dt; else off(a); } else r.lost = 0; }
  count(dt); } });
