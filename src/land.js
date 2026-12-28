/* The land behind the yard: the seasons, the farm and its mill, and the quarry with its canal and road gang. fields.js draws all of it.
   A year is ten days, about two hours of play. Every date below is a part of the year: 0 is the first day of spring, .25 summer, .5 autumn and .75 winter.
   The farm grows the village's bread, and its milk cart feeds the canteen. The quarry's stone comes down the canal, and the road gang lays it on whichever roads the carts use most. */
import * as G from './core.js'; import { GUESTS, along, curve, measure, now, pay, stopAt, way, whereCart } from './goods.js'; import { LEN, clock } from './day.js'; import { LAYOUT as L } from './layout.js';
const R = Math.random, S = () => G.S, me = () => G.S.sys.land, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[R() * a.length | 0];
export const YEAR = 10, SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const yearAt = () => { const d = S()?.sys.day; return d ? ((d.n || 0) + (d.h || 0)) / YEAR % 1 : 0; }, /* it's always summer on the warm island */ season = () => G.hooks.river() == 'isle' ? 1 : yearAt() * 4 | 0, light = () => clock() > 6 && clock() < 19.5;
const say = (a, s, t = 2.2) => { a.say = s; a.st = t; }, hop = (g, [x, z], d) => { const m = Math.hypot(x - g.x, z - g.z); if (m <= d) { g.x = x; g.z = z; return true; } g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; return false; };
const body = (id, role, look, x, z) => ({ id, role, look, mine: 1, land: 1, x, z, h: 0, hold: 0, st: 0, carry: null }), about = (g, on) => { const i = GUESTS.indexOf(g); if (on && i < 0) GUESTS.push(g); else if (!on && i >= 0) GUESTS.splice(i, 1); if (g.st > 0 && (g.st -= dt0) <= 0) g.say = null; }; let dt0 = 0;

/* ---- the farm ---- */
/* each field is ROWS strips, one trip of the team each. at = where the team turns off the lane */
export const ROWS = 12, LONG = 44, WIDE = 36, FIELDS = [{ c: 'wheat', x: 322, z: 183, at: [[296, 207.5]] }, { c: 'wheat', x: 322, z: 233, at: [[296, 207.5]] }, { c: 'veg', x: 322, z: 279, at: [[292, 207.5], [293, 256]] }, { c: 'hay', x: 262, z: 277, at: [[290, 207.5], [289, 256]] }];
const YARD = [270, 200.5], FULL = 24, BARN = 260;
/* how far on a crop is, by the date. Wheat goes in in autumn and is cut at the end of summer; potatoes go in in spring and come out in autumn */
const ripe = (c, y) => c == 'wheat' ? y < .43 ? .3 + .7 * y / .43 : y < .56 ? 1 : (y - .56) / .44 * .3 : y > .85 ? 0 : clamp((y - .08) / .42, 0, 1);
/* what a field wants doing now, if anything. The team ploughs, sows and cuts, one field at a time */
const DUE = { wheat: y => y >= .55 && y < .8, veg: y => y >= .9 || y < .2 };
const open = c => { const y = yearAt(), g = c == 'hay' ? .5 : ripe(c, y), bare = c == 'wheat' ? y >= .5 && y < .62 : c == 'veg' && (y >= .55 || y < .05); return { j: bare ? 'rest' : 'grow', k: 0, g: bare ? 0 : g, t: 0 }; };
export const wants = i => { const f = me().f[i], c = FIELDS[i].c; return f.j == 'rest' ? DUE[c]?.(yearAt()) ? 'plough' : null : f.j == 'grow' ? f.g >= 1 && !(c == 'hay' && season() == 3) ? 'reap' : null : f.j; };
const pace = () => (S().age >= G.CLEAN ? 5 : S().age ? 3.8 : 2.8);
function grow(dt, m) { const y = yearAt(); m.f.forEach((f, i) => { const c = FIELDS[i].c; f.t += dt; if (f.j == 'grow') f.g = c == 'hay' ? Math.min(1, f.g + dt / (.24 * YEAR * LEN) * (season() == 3 ? .1 : 1)) : f.g >= 1 ? 1 : ripe(c, y); }); }
/* one strip done. A strip of wheat is four sacks, one of potatoes is six crates */
function strip(i, m) { const f = m.f[i], c = FIELDS[i].c, j = wants(i); if (j == 'reap') { if (c == 'wheat') m.barn = Math.min(BARN, m.barn + 4); if (c == 'veg') m.veg = Math.min(BARN, m.veg + 6); } if (++f.k < ROWS) { if (j == 'plough') f.j = 'plough'; return; } f.k = 0; f.t = 0; if (j == 'plough') f.j = 'sow'; else if (j == 'sow') { f.j = 'grow'; f.g = 0; } else { f.j = c == 'hay' ? 'grow' : 'rest'; f.g = 0; if (c != 'hay') { m.yields++; G.EV.push(['harvest', c]); } } }
/* the team: out to the field, up one strip and down the next, and home at dusk or in a gale */
const lane = i => [YARD, ...FIELDS[i].at], end = (i, k, e) => { const F = FIELDS[i]; return [F.x + ((k % 2 ? 1 : -1) * (e ? -1 : 1)) * (LONG / 2 + 1.5), F.z - WIDE / 2 + (k + .5) * WIDE / ROWS]; };
function team(dt, m) { const T = m.team, wet = now().gale > 0, v = pace(); T.on = 0; const face = (x, z) => { if (Math.hypot(x - T.x, z - T.z) > .05) T.a = Math.atan2(-(z - T.z), x - T.x); }, to = (p, s) => { face(...p); return hop(T, p, s * dt); };
  if (T.s == 'home') { T.say = 0; if (!light() || wet) return; const todo = FIELDS.map((_, i) => [i, wants(i)]).filter(q => q[1]).sort((a, b) => 'sow plough reap'.indexOf(b[1]) - 'sow plough reap'.indexOf(a[1])); if (!todo.length) return; T.f = todo[0][0]; T.s = 'go'; T.i = 0; }
  const f = m.f[T.f], P = lane(T.f);
  if (T.s == 'go') { const Q = [...P, end(T.f, f.k, 0)]; if (to(Q[T.i], v * 1.5) && ++T.i >= Q.length) T.s = 'work'; T.job = wants(T.f); if (!T.job) { T.s = 'back'; T.i = P.length - 1; } }
  else if (T.s == 'work') { const j = wants(T.f); if (!j || (!light() || wet) && T.s2 != 1) { T.s = 'back'; T.i = P.length - 1; return; } T.job = j; T.on = 1; T.s2 = 1; if (to(end(T.f, f.k, 1), v)) { strip(T.f, m); T.s = 'turn'; T.s2 = 0; } }
  else if (T.s == 'turn') { if (!wants(T.f) || !light() || wet) { T.s = 'back'; T.i = P.length - 1; return; } if (to(end(T.f, f.k, 0), v)) T.s = 'work'; }
  else if (T.s == 'back') { if (to(P[Math.max(0, T.i)], v * 1.6) && --T.i < 0) { T.s = 'home'; T.a = 0; } } }
/* how far along its strip the team is, for drawing the part that's done */
export const along01 = () => { const T = me().team; if (!T.on) return 0; const [a] = end(T.f, me().f[T.f].k, 0), [b] = end(T.f, me().f[T.f].k, 1); return clamp((T.x - a) / (b - a), 0, 1); };
/* the miller carries grain up from the barn and flour down to the lane. The sails turn with the same wind that everything else does */
const miller = body(8070, 'miller', 1, 262, 200), BARNDOOR = [272, 190.5], MILLDOOR = [229.5, 246.5], LANE = [246, 203.6], TURN = [237, 206];
/* between the farm and the mill the miller goes by the lane, not through the hedge */
const walk = (g, to, d) => { const up = to[1] > 230 !== g.z > 214 && Math.abs(g.x - 231) > 8 || to[1] < 230 && g.z > 214; return hop(g, up ? TURN : to, d) && !up; };
export const flour = () => me()?.flour || 0, takeFlour = n => { me().flour = Math.max(0, me().flour - n); }, turning = () => S().pl.farm && me().grain > 0 && me().ground < FULL ? .25 + now().wind : .06;
function mill(dt, m) { const day = light(); about(miller, day); if (m.grain > 0 && m.ground < FULL) { m.mt += dt * (.3 + now().wind); if (m.mt > 6) { m.mt = 0; m.grain--; m.ground++; } } if (!day) return; const g = miller, v = dt * 3.6;
  if (!g.s) { if (m.barn >= 3 && m.grain < 9) { g.s = 'barn'; } else if (m.ground > 0 && m.flour < FULL) g.s = 'fetch'; else { walk(g, [231, 243.5], v); return; } }
  if (g.s == 'barn') { if (walk(g, BARNDOOR, v)) { g.n = Math.min(3, Math.floor(m.barn)); m.barn -= g.n; g.carry = g.n ? 'flour' : null; g.s = 'up'; } }
  else if (g.s == 'up') { if (walk(g, MILLDOOR, v)) { m.grain += g.n || 0; g.n = 0; g.carry = null; g.s = 'fetch'; } }
  else if (g.s == 'fetch') { if (walk(g, MILLDOOR, v)) { g.n = Math.min(4, m.ground, Math.max(0, FULL - Math.floor(m.flour))); m.ground -= g.n; g.carry = g.n ? 'flour' : null; g.s = g.n ? 'down' : null; if (g.n && R() < .2) say(g, pick(['Good wind today', 'Fine as snow', 'Mind the sails'])); } }
  else if (walk(g, LANE, v)) { m.flour += g.n; g.n = 0; g.carry = null; g.s = null; } }
/* the milk cart, down to the canteen each morning. It takes potatoes too while there are any, and there's a dinner in each part of its load */
const CART = 6.5; export const milkway = () => way('farm', me().milk.to || 'yard:chip');
function milk(dt, m) { const c = m.milk, w = milkway(), n = S().sys.day.n; if (!c.s) { /* when the barn is full, a load of corn is sold in town */ if (m.barn > 90 && c.corn !== n && clock() > 12 && clock() < 16) { c.corn = n; c.to = 'west'; c.s = 'out'; c.d = 0; c.n = 12; m.barn -= 12; return; }
  if (S().pl.canteen && c.day !== n && clock() > 6 && clock() < 11) { c.day = n; c.to = 'yard:chip'; c.s = 'out'; c.d = 0; const v = Math.min(8, m.veg); m.veg -= v; c.n = 20 + v * 4; } return; }
  if (c.s == 'out') { if (!G.hooks.gate(w, c.d) && (c.d += CART * dt) >= w.L) { c.s = 'stop'; c.t = 5; if (c.to == 'west') G.money(pay(.01), 'stop:west', 'Corn'); else m.larder = Math.min(80, m.larder + c.n); c.n = 0; } } else if (c.s == 'stop') { if ((c.t -= dt) <= 0) c.s = 'back'; } else if ((c.d -= CART * dt) <= 0) { c.s = null; c.d = 0; } }
/* a farm dinner keeps you going until the evening */
const dish = a => { const m = me(); if ((S().pl.farm || G.hooks.greens()) && m.larder > 0 && a.fed !== S().sys.day.n) { m.larder--; a.fed = S().sys.day.n; } }, rest0 = G.hooks.rested; G.hooks.dish = dish;
const full = a => (S().pl.farm || G.hooks.greens()) && a.fed === S().sys.day.n; G.hooks.rested = a => rest0(a) || full(a); G.hooks.vim = a => full(a) ? 1.1 : 1;

/* ---- the canal ---- */
/* it runs straight down from the quarry at TOP to the old dock at END. A lock is a box between lo and hi, and the water in it is between the levels of the two sides. The bottom one goes down to the tide */
export const CX = 372, TOP = 335, WHARF = 205, END = 54, LOCKS = [{ lo: 97, hi: 119 }, { lo: 228, hi: 250 }, { lo: 286, hi: 308 }], LEVEL = [.75, 3.9, 6.9], LOAD = 10, STACK = 30, tide = () => G.level();
const HALF = 8, below = k => k ? LEVEL[k - 1] : tide(), SPEED = 2.4, FILL = 9;
export const water = k => below(k) + (LEVEL[k] - below(k)) * me().lock[k].u, waterAt = z => z < LOCKS[0].lo ? tide() : (k => k < 0 ? LEVEL[LOCKS.findIndex((l, i) => z > l.hi && (!LOCKS[i + 1] || z < LOCKS[i + 1].lo))] : water(k))(LOCKS.findIndex(l => z >= l.lo && z <= l.hi));
const others = (m, b, f) => m.boats.some(o => o != b && f(o));
/* may a boat go into a lock? Only when there's room for it on the far side */
function room(m, b, k) { return b.dir > 0 ? k == 0 ? !others(m, b, o => o.z < LOCKS[0].lo) : k == 1 ? !others(m, b, o => o.dir > 0 && o.z < 228 && o.z > 180) : !others(m, b, o => o.dir > 0 && o.z < 286 && o.z > 238) : k == 2 ? !others(m, b, o => o.z > 308 || o.lk == 2) : k == 1 ? !others(m, b, o => o.dir < 0 && o.z > 250 && o.z < 298) : !others(m, b, o => o.dir < 0 && o.z > 119 && o.z < 160); }
function boat(b, dt, m) { const up = b.dir < 0, D = up ? 1 : -1, near = SPEED * dt;
  if (b.s) { b.t -= dt; if (b.s == 'turn') { if (b.t <= 0) { b.s = null; b.dir = -b.dir; } return; }
    if (b.s == 'load') { if (b.t <= 0) { if (b.n >= LOAD || m.stone < 1 && b.n > 5) b.s = null; else if (m.stone >= 1) { m.stone--; b.n++; b.t = 2.2; } else b.t = 1; } return; }
    if (b.s == 'drop') { if (b.t <= 0) { if (b.n > 0 && m.pad < STACK) { b.n--; m.pad++; b.t = 1.8; } else b.s = null; } return; }
    if (b.s == 'sell') { if (b.t <= 0) { if (b.n > 0) { b.n--; b.sold = (b.sold || 0) + 1; b.t = 1.6; } else { if (b.sold) G.money(pay(.0011) * b.sold, 'quarry', 'Stone'); m.shipped += b.sold || 0; b.sold = 0; b.s = 'turn'; b.t = 9; } } return; } }
  if (b.lk != null) { const k = b.lk, l = LOCKS[k], q = m.lock[k], mid = (l.lo + l.hi) / 2; /* in, shut, and up or down */
    if (q.s == 'in') { b.z += D * Math.min(near, Math.abs(mid - b.z)); if (Math.abs(b.z - mid) < .05) q.s = 'fill'; } else if (q.s == 'fill') { const to = up ? 1 : 0; q.u += clamp(to - q.u, -dt / FILL, dt / FILL); if (q.u == to) q.s = 'out'; }
    else { b.z += D * near; if (up ? b.z > l.hi + HALF + 1 : b.z < l.lo - HALF - 1) { q.b = null; q.s = null; b.lk = null; } } return; }
  /* the ends, and the wharf on the way down */
  if (up && b.z >= TOP) { b.s = 'turn'; b.t = 9; b.z = TOP; return; } if (!up && b.z >= TOP - .1 && b.n < 1) { b.s = 'load'; b.t = 1; return; } if (!up && b.z <= END) { b.z = END; b.s = 'sell'; b.t = 2; return; }
  if (!up && b.n > 0 && Math.abs(b.z - WHARF) < near + .01 && b.at != 1) { b.at = 1; if (m.pad <= STACK - LOAD) { b.s = 'drop'; b.t = 2; return; } } if (b.z < 150) b.at = 0;
  let z = b.z + D * near; if (others(m, b, o => o.dir == b.dir && o.lk == null && (o.z - b.z) * D > 0 && (o.z - z) * D < 20)) return;
  for (let k = 0; k < 3; k++) { const l = LOCKS[k], hold = up ? l.lo - HALF - 3 : l.hi + HALF + 3; if ((hold - b.z) * D < -near || (hold - z) * D > 0) continue; const q = m.lock[k], need = up ? 0 : 1; b.z = hold; if (q.b != null || !room(m, b, k)) return; if (q.u != need) { /* nobody's in it, so the keeper lets the water in or out first */ if (!others(m, b, o => o.want == k && o.wt < b.wt)) q.u += clamp(need - q.u, -dt / FILL, dt / FILL); b.want = k; b.wt ??= S().clk; return; } q.b = b.id; q.s = 'in'; b.lk = k; b.want = b.wt = null; return; }
  b.z = z; }
/* quarrymen cut a stone every quarter of a minute in daylight, and carry it to the crane. One keeper looks after the locks, and walks to whichever has a boat in it */
const cutters = [0, 1, 2].map(i => body(8072 + i, 'quarry', i, 328 + i * 9, 336)), keeper = body(8075, 'lock', 2, 365, 230), FACE = i => [322 + i * 10, 333.4], EDGE = [356, 344];
function dig(dt, m) { const day = light(); cutters.forEach((g, i) => { about(g, day); if (!day) return; g.t ??= i * 6; const v = dt * 3.4; if (g.s == 'carry') { g.work = 0; if (hop(g, [EDGE[0] - i * 1.2, EDGE[1] + i * .8], v)) { m.stone = Math.min(STACK, m.stone + 1); g.carry = null; g.s = null; } return; } if (!hop(g, FACE(i), v)) { g.work = 0; return; } g.work = m.stone < STACK ? 1 : 0; g.face = Math.PI; if (m.stone < STACK && (g.t += dt) > 13) { g.t = 0; g.s = 'carry'; g.carry = 'stone'; g.face = null; if (R() < .12) say(g, pick(['Stand clear', 'Good clean break', 'That’s a corner stone'])); } });
  about(keeper, true); const k = m.lock.findIndex(q => q.b != null && q.s != 'out'); if (k >= 0) keeper.k = k; const l = LOCKS[keeper.k ?? 1]; hop(keeper, [CX - 4.6, m.lock[keeper.k ?? 1].s == 'fill' ? l.lo + 1 : l.hi + 1], dt * 4.2); }

/* ---- the roads ---- */
/* every road in pieces about 24 metres long. A piece is 1 when it's fresh and wears down as carts go over it */
let PIECES = null; export const pieces = () => PIECES ??= L.roads.flatMap(r => { const P = curve(r.p, 4), o = []; for (let i = 0; i < P.length - 1; i += 6) { const q = P.slice(i, i + 7); if (q.length > 1) { const mid = q[q.length >> 1]; o.push({ P: q, w: r.w, x: mid[0], z: mid[1] }); } } return o; });
const WEAR = 170, near = (x, z) => { let b = -1, d = 380; pieces().forEach((p, i) => { const e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < d) { d = e; b = i; } }); return b; };
const gang = [0, 1].map(i => body(8076 + i, 'road', i + 1, 352, 209)), HOME = 'canal', CARRY = 6, LAY = 5, ROLL = 11; export const SMOOTH = 1.35;
function traffic(dt, m) { if ((m.rt += dt) < .5) return; m.rt = 0; for (const c of now().carts) { if (!c.s || c.s == 2 || c.s == 4) continue; const [x, z] = whereCart(c), i = near(x, z); if (i != c.pc && i >= 0) { c.pc = i; m.use[i] = (m.use[i] || 0) + 1; if (m.road[i] > 0) m.road[i] = Math.max(0, m.road[i] - 1 / WEAR); } c.sm = m.road[i] > 0 ? 1 : 0; } }
function roller(dt, m) { const r = m.roll, day = light(); gang.forEach((g, i) => { about(g, r.s != 'home'); });
  if (r.s == 'home') { if (m.ut !== S().sys.day.n) { m.ut = S().sys.day.n; for (const i in m.use) if ((m.use[i] = Math.round(m.use[i] * 5) / 10) < .5) delete m.use[i]; } if ((r.t -= dt) > 0 || !day || m.pad < CARRY) return; m.pad -= CARRY; r.n = CARRY; r.s = 'pick'; r.at = HOME; }
  if (r.s == 'pick') { let b = -1, bs = .5; const here = whereRoll(); if (r.n > 0 && day) pieces().forEach((p, i) => { const s = (m.use[i] || 0) * (1 - (m.road[i] || 0)) / (60 + Math.hypot(p.x - here[0], p.z - here[1])); if ((m.road[i] || 0) < .3 && s > bs / 100) { b = i; bs = s * 100; } }); r.to = b < 0 ? HOME : 'r' + b; if (b >= 0) stopAt(r.to, [pieces()[b].x, pieces()[b].z]); r.p = b; r.d = 0; r.s = 'go'; }
  if (r.s == 'go') { if (r.p >= 0) stopAt(r.to, [pieces()[r.p].x, pieces()[r.p].z]); if (r.at != HOME) { const q = pieces()[+r.at.slice(1)]; stopAt(r.at, [q.x, q.z]); } const w = way(r.at, r.to); if (r.at == r.to || (r.d += dt * 5) >= w.L) { r.at = r.to; r.d = 0; r.t = r.p < 0 ? 15 : 0; r.s = r.p < 0 ? 'home' : 'lay'; if (r.p < 0) { m.pad += r.n; r.n = 0; } } }
  else if (r.s == 'lay') { if ((r.t += dt) > LAY) { r.t = 0; r.s = 'roll'; } } else if (r.s == 'roll') { if ((r.t += dt) > ROLL) { m.road[r.p] = 1; m.laid++; r.n--; r.t = 0; r.s = 'pick'; if (R() < .15) say(gang[0], pick(['Smooth as a table', 'Next one', 'Keep off till it’s dry'])); } }
  const [x, z, a] = whereRoll(); gang.forEach((g, i) => { const o = r.s == 'go' ? 3.4 + i * 1.5 : 2.6 + i * 1.6, s = i ? 1.7 : -1.7; hop(g, [x - Math.cos(a) * o + Math.sin(a) * s, z + Math.sin(a) * o + Math.cos(a) * s], dt * 6.4); g.work = r.s == 'lay' ? 1 : 0; g.carry = r.s == 'lay' ? null : 'shovel'; g.t = 'cut'; }); }
/* where the roller is and which way it points. It goes back and forth over the piece it's on */
export function whereRoll() { const r = me().roll; if (r.s == 'go') { const w = way(r.at, r.to), [x, z, a] = along(w, r.d); return [x + Math.sin(a) * 1.35, z + Math.cos(a) * 1.35, a]; } if ((r.s == 'roll' || r.s == 'lay') && r.p >= 0) { const w = pieces()[r.p].m ??= measure(pieces()[r.p].P), f = r.s == 'lay' ? 0 : (1 - Math.cos(r.t / ROLL * Math.PI * 4)) / 2; return along(w, f * w.L); } const q = r.at && r.at != HOME && pieces()[+r.at.slice(1)]; return q ? [q.x, q.z, 0] : [351, 210.5, 0]; }
export const mended = () => { const U = Object.keys(me().use).filter(i => me().use[i] > 1), n = U.filter(i => me().road[i] > 0).length; return [n, U.length]; };
const bump = G.hooks.smooth; G.hooks.smooth = c => bump(c) * (S().pl.quarry && c.sm ? SMOOTH : 1);

/* ---- the woods ---- */
/* the trees by the sawmill. One comes down for every few logs that are sawn, and a sapling goes in where it stood */
export const TREES = 26, LOGS = 4, GROW = 1.6 * LEN; const men = [0, 1].map(i => body(8078 + i, 'wood', i + 2, 0, 230));
const TREE = i => { const p = G.placeAt('forest'), a = i * 2.4, r = 15 + i * 37 % 17; return [p.x + Math.cos(a) * r * 1.5 * (i % 2 ? 1 : -1), p.z + 8 + Math.abs(Math.sin(a)) * r]; }; export const treeAt = TREE;
function woods(dt, m) { const at = now().at.forest; m.trees.forEach((t, i) => { if (t < 1) m.trees[i] = Math.min(1, t + dt / GROW); }); if (at && at.out > m.saw) m.logs += at.out - m.saw; m.saw = at?.out || 0; const day = light(); men.forEach((g, i) => about(g, day)); if (!day) return; const g = men[0], v = dt * 3.6;
  if (g.k == null) { if (m.logs < LOGS) { men.forEach((o, i) => { o.work = 0; hop(o, G.placeAt('forest').at(9 + i * 1.6, -3), v); }); return; } let b = -1; m.trees.forEach((t, i) => { if (t >= 1 && (b < 0 || R() < .2)) b = i; }); if (b < 0) return; m.logs -= LOGS; g.k = b; g.t0 = 0; }
  const [x, z] = TREE(g.k); let here = true; men.forEach((o, i) => { const ok = hop(o, [x + (i ? 1.1 : -1.1), z - .5], v); o.t = 'cut'; o.work = ok ? 1 : 0; o.face = i ? -1.57 : 1.57; here &&= ok; }); if (here && (g.t0 += dt) > 9) { m.trees[g.k] = 0; m.felled++; men.forEach(o => { o.work = 0; o.face = null; }); say(men[R() * 2 | 0], pick(['Timber!', 'Mind your heads', 'And one more in its place'])); g.k = null; } }
/* which tree is being cut, and how far through they are */
export const falling = () => men[0].k == null ? null : [men[0].k, clamp((men[0].t0 || 0) / 9, 0, 1)];

/* ---- all of it ---- */
G.systems.push({ id: 'land', fresh: () => ({ f: FIELDS.map(f => ({ j: 'rest', k: 0, g: 0, t: 0 })), set: 0, barn: 0, veg: 0, grain: 0, ground: 0, flour: 0, mt: 0, yields: 0, larder: 0, team: { s: 'home', x: YARD[0], z: YARD[1], a: 0, f: 0, i: 0 }, milk: { s: null, d: 0, n: 0 },
  stone: 0, pad: 0, boats: [], lock: LOCKS.map(() => ({ u: 1, b: null, s: null })), shipped: 0, road: {}, use: {}, rt: 0, laid: 0, roll: { s: 'home', at: 'canal', n: 0, d: 0, t: 0, p: -1 }, trees: Array.from({ length: TREES }, () => 1), saw: 0, logs: 0, felled: 0 }),
  step(dt, m) { const pl = S().pl; dt0 = dt; if (m.last !== season()) { if (m.last != null) G.EV.push(['season', season()]); m.last = season(); }
    /* bought with whatever would be in the ground on that date, and last year's corn in the barn */
    if (pl.farm) { if (!m.set) { m.set = 1; m.f = FIELDS.map(f => open(f.c)); m.barn = 36; m.veg = 40; } grow(dt, m); team(dt, m); mill(dt, m); milk(dt, m); } else { about(miller, false); }
    if (pl.quarry) { if (!m.boats.length) { m.boats = [{ id: 0, z: TOP, dir: 1, n: 0 }, { id: 1, z: 170, dir: -1, n: 0 }, { id: 2, z: END, dir: -1, n: 0 }]; m.stone = 12; m.pad = 12; } dig(dt, m); for (const b of m.boats) boat(b, dt, m); roller(dt, m); } else for (const g of [...cutters, keeper, ...gang]) about(g, false);
    traffic(dt, m); if (pl.forest) woods(dt, m); else men.forEach(g => about(g, false)); } });
const JOB = { plough: 'Ploughing', sow: 'Sowing', reap: 'Harvesting' }, CROP = { wheat: 'the wheat', veg: 'the potatoes', hay: 'the hay' }, pl = (n, s) => `${n} ${s}${n == 1 ? '' : 's'}`;
const status = G.hooks.status; Object.assign(G.hooks, { status: k => { if (k != 'farm' && k != 'quarry') return status(k); const m = me(); if (k == 'farm') { const T = m.team, s = season(); return `${SEASONS[s]}. ${T.s != 'home' && T.job ? `${JOB[T.job]} ${CROP[FIELDS[T.f].c]}.` : ['The wheat is coming up.', 'The wheat is turning gold.', 'Next year’s wheat goes in now.', 'The fields are resting.'][s]}<br>${pl(Math.floor(m.barn), 'sack')} of grain in the barn, ${pl(m.ground + Math.floor(m.flour), 'sack')} of flour milled.<br>${m.milk.s == 'out' && m.milk.to != 'west' ? 'The milk cart is on its way to the canteen.' : `${pl(m.larder, 'farm dinner')} left in the canteen.`}`; }
  const [a, n] = mended(), q = m.boats.filter(b => b.lk != null).length; return `${pl(m.stone, 'stone')} at the quarry, ${m.pad} at the road gang’s wharf.<br>${q ? `${q == 1 ? 'One boat' : `${q} boats`} in the locks.` : `${pl(m.boats.length, 'boat')} on the canal.`}<br>${a} of the ${n} stretches of road your carts use are mended.${m.roll.s == 'home' ? '' : ' The road gang is out.'}`; } });
/* everything out there that moves, in words, for tapping */
const NAMES = ['Primrose', 'Bluebell', 'Kingfisher'];
export function working() { const m = me(), o = []; if (!m) return o; if (S().pl.quarry) { m.boats.forEach((b, i) => o.push({ id: 'narrow' + i, m: 'quarry', n: NAMES[i], x: CX, z: b.z, h: waterAt(b.z), t: `Narrowboat. ${b.s == 'load' ? 'Loading stone at the quarry.' : b.s == 'drop' ? 'Landing stone for the road gang.' : b.s == 'sell' ? 'Unloading at the old dock, where her stone is sold.' : b.s == 'turn' ? 'Turning round.' : b.lk != null ? m.lock[b.lk].s == 'fill' ? `In a lock, going ${b.dir > 0 ? 'down' : 'up'}.` : 'Going through a lock.' : b.want != null ? 'Waiting for the lock.' : b.dir > 0 ? `On her way down with ${pl(b.n, 'stone')}.` : 'On her way back up to the quarry.'}` }));
    const [x, z] = whereRoll(), r = m.roll; o.push({ id: 'roller', m: 'quarry', n: 'The steam roller', x, z, h: 1, t: r.s == 'home' ? m.pad < CARRY ? 'Waiting for more stone.' : light() ? mended()[0] < mended()[1] * .8 ? 'Loading up with stone.' : 'Nothing needs mending just now.' : 'Done for the day.' : r.s == 'go' ? r.p < 0 ? 'On its way back to the wharf.' : `On its way to mend a road, with ${pl(r.n, 'load')} of stone.` : r.s == 'lay' ? 'The road gang is spreading stone.' : 'Rolling the stone flat. Carts will go a third faster here.' }); }
  if (S().pl.farm && m.set) { const T = m.team, c = m.milk; o.push({ id: 'team', m: 'farm', n: S().age ? 'The tractor' : 'The horses', x: T.x, z: T.z, h: 1, t: T.s == 'home' ? 'In the farmyard. No field needs anything today.' : T.job ? `${JOB[T.job]} ${CROP[FIELDS[T.f].c]}. ${pl(m.f[T.f].k, 'strip')} of ${ROWS} done.` : 'On the way home.' }); if (c.s) { const [x, z] = along(milkway(), c.d); o.push({ id: 'milk', m: 'farm', n: c.to == 'west' ? 'The corn cart' : 'The milk cart', x, z, h: 1, t: c.s == 'back' ? 'On its way back to the farm.' : c.to == 'west' ? 'Taking corn to be sold in town.' : c.s == 'stop' ? 'Unloading at the canteen.' : 'Taking milk, eggs and potatoes to the canteen.' }); } } return o; }
