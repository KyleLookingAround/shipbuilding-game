/* Workshops that grow. Each trade's building starts rough and gets better: a lean-to, a brick shed, a long shop, a glass hall, a grown hall. Four masons put each one up, and people carry on working inside.
   Things can be added to one: a second bay at the back, big doors with a trolley that takes parts to the ship, a gallery with a designer up on it, and a yard out front for tea. Walls get sooty, and painters with nothing to do see to them.
   An old brick shed can be kept as it is, and people come to photograph it. sheds.js draws all of this. */
import * as G from './core.js'; import { ADDS, COATS, LOOKS, TRADES } from './content.js'; import { GUESTS, pay } from './goods.js'; import { clock, LEN } from './day.js'; import { GATE, make, say, show } from './stages.js'; import { trek } from './rounds.js'; import { ready, rolls } from './gear.js'; import { season } from './land.js';
const S = () => G.S, me = () => G.S?.sys.works, R = Math.random, pick = a => a[R() * a.length | 0], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* the first four are bought when there's no money, so they start as a roof on posts. FIRST is the colour each is painted before anyone chooses */
const HUTS = ['build', 'paint', 'draw', 'cut'], FIRST = { build: 0, paint: 3, draw: 2, cut: 1, fit: 0, wire: 5, check: 4, trial: 2 };
export const SHOPS = Object.keys(FIRST), shop = k => { const m = me(); return !m || !G.owned(k) || !FIRST.hasOwnProperty(k) ? null : m.s[k] ??= { l: HUTS.includes(k) ? 0 : 1, a: {}, c: FIRST[k], w: null, d: .1, k: 0 }; },
  look = k => shop(k)?.l ?? 1, has = (k, x) => !!shop(k)?.a[x], pace = k => FIRST.hasOwnProperty(k) && me() ? LOOKS[look(k)].pace : 1;
/* where things stand, measured from the middle of a shop. f is the street end and b the back. The yard out front goes wherever there's room */
const f = k => -G.room(k).s, b = k => G.room(k).s, at = (k, u, v) => G.room(k).at(u, v);
/* a bay's as deep as there's room for: the paint shop has a lane behind it, and the cutting shed has the engine test bed */
export const DEEP = { paint: .7, cut: .62 }; const deep = (k, u) => 11 + (u - 11) * (DEEP[k] || 1);
export const FRONT = { build: [5.4, 8.1], paint: [6, 8.1], draw: [2, 8.3], cut: [5, 8.1], fit: [0, 8.2], wire: [-4, 8.2], check: [-2, -8.2, 1], trial: [0, 8.2] };
const seatAt = (k, i) => { const [u, v, back] = FRONT[k], q = [-2.5, -1.3, .5, 1.7][i], s = back ? -1 : 1; return at(k, u + q * s, v - .3 * s); };

/* ---- buying: the next look, or something to add. Each is dearer in a grander building, so it's cheaper to add things early ---- */
const dear = k => TRADES[k].k ** .3, round = n => { const e = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / e) * e; }, busy = (k, x) => me().q.some(o => o.k == k && (x == null ? o.to != null : o.add == x));
G.price.look = k => { const s = shop(k), n = s && LOOKS[s.l + 1]; return n && G.known(n) && !busy(k) ? round(n.c * dear(k)) : null; };
/* k is a shop and an addition: cut.bay */
/* a trolley is no use until the machines can make parts ahead, and they need power */
export const useless = (k, x) => x == 'doors' && !ready(k == 'cut' ? 'build' : k);
G.price.fit = q => { const [k, x] = (q || '').split('.'), s = shop(k), a = ADDS[x]; return s && a && a.for.includes(k) && !s.a[x] && !busy(k, x) && s.l >= a.look && G.known(a) && !useless(k, x) ? round(a.c[s.l] * dear(k)) : null; };
const bought = G.hooks.bought; G.hooks.bought = (t, k) => { bought(t, k); if (t == 'look') { const s = shop(k); s.k = 0; me().q.push({ k, to: s.l + 1, t: 0 }); } if (t == 'fit') { const [w, x] = k.split('.'); me().q.push({ k: w, add: x, t: 0 }); } };
/* an old shed can be kept for as long as you like, and rebuilt whenever you change your mind */
export const canKeep = k => { const s = shop(k); return !!s && s.l == 1 && S().age > 0 && !busy(k); }, keep = (k, on) => { if (canKeep(k)) shop(k).k = on ? 1 : 0; };
export const kept = () => me() ? SHOPS.filter(k => shop(k)?.k) : [];
export const paint = (k, c) => { const s = shop(k); if (s) { s.w = c == s.c && s.d < .2 ? null : c; s.wt = S().clk; } };
/* what's going up, and how far it's got: 0 to 1 */
export const TIME = { look: 48, add: 20 }, going = k => me()?.q.find(o => o.k == k), far01 = o => Math.min(1, o.t / (o.to != null ? TIME.look : TIME.add));

/* ---- four masons. They come in at the gate, put up scaffold, and work their way round. In the dark they go home ---- */
const gang = [0, 1, 2, 3].map(i => make(8400 + i, 'mason', i, ...GATE)), HOURS = [6, 20.5];
const spot = (o, i) => { const u = [-9, -3, 4, 9.5], n = (o.t / 7 | 0) + i; return o.to != null ? at(o.k, u[(n * 3 + i) % 4], (i + n) % 2 ? 8.6 : -8.6) : o.add == 'bay' ? at(o.k, b(o.k) * deep(o.k, [12, 18.6, 14.6, 18.6][i]), [-6.4, 2.6, 6.4, -2.6][i]) : o.add == 'front' ? at(o.k, FRONT[o.k][0] + [-3.6, -1, 1.5, 3.6][i], FRONT[o.k][1] + (FRONT[o.k][2] ? -1.8 : 1.8)) : o.add == 'doors' ? at(o.k, f(o.k) * (12.8 + i % 2), [-5, -2.4, 2.4, 5][i]) : at(o.k, [-4, -1.4, 1.4, 4][i], -2.8); };
function masons(dt, m) {
  const t = clock(), day = t > HOURS[0] && t < HOURS[1], o = day && m.q[0];
  if (!o) { for (const g of gang) if (GUESTS.includes(g)) { g.work = false; g.carry = null; if (trek(g, GATE, dt, 6.5)) show(g, false); } return; }
  let n = 0; gang.forEach((g, i) => { if (!GUESTS.includes(g)) { [g.x, g.z] = [GATE[0] - i * 2, GATE[1] + i % 2]; g.goal = null; show(g, true); } const p = spot(o, i); g.carry = null; g.work = false; if (trek(g, p, dt, 7)) { g.work = true; g.t = ['build', 'cut', 'paint', 'build'][(i + (o.t / 9 | 0)) % 4]; const r = G.room(o.k); g.face = Math.atan2(r.x - g.x, r.z - g.z); n++; if (!g.say && R() < dt * .03) say(g, pick(['Pass us that brick', 'Mind the ladder', 'Is that level?', 'Up a touch', 'They want windows here', 'Nice bit of wood, this'])); } else if (far([g.x, g.z], p) > 9) g.carry = i % 2 ? 'plank' : 'plate'; });
  /* with several jobs waiting they work faster, and nobody waits for ever: a mason who can't get there doesn't stop it */
  o.t += dt * (n ? .4 + .15 * n : .12) * (1 + .5 * (m.q.length - 1));
  if (far01(o) < 1) return; m.q.shift(); const s = shop(o.k); if (o.to != null) { s.l = o.to; s.d = 0; if (s.w != null) { s.c = s.w; s.w = null; } } else s.a[o.add] = 1;
  say(gang[0], pick(['There. That’ll see us out', 'All yours', 'Mind the paint'])); G.EV.push(['works', o.k, o.to ?? null, o.add || null]);
}

/* ---- soot, and painters. Coal smoke darkens every wall. In spring, or when a new colour has been chosen, a painter with nothing to do goes round it with a brush ---- */
const soil = [.055, .03, .02, .008, .004, .002]; /* how much of the way to black in a day, in each age */
export const grubby = k => { const s = shop(k); return !!s && !busy(k) && (s.w != null || s.d > .3 && season() == 0); };
const side = (k, i) => { const v = i < 3 ? 7.1 : -7.1; return at(k, [-7, 0, 7, 5, -3][i], v); };
const spare = G.hooks.spare; G.hooks.spare = a => {
  if (a.role == 'paint' && !a.bot && !(a.brush > S().clk)) { a.brush = S().clk + 2; const k = SHOPS.find(k => grubby(k) && !G.AG.some(o => o != a && o.q.some(q => q.t == 'coat' && q.k == k))); if (k) { a.q = [0, 1, 2, 3, 4].flatMap(i => [{ t: 'go', to: side(k, i) }, { t: 'coat', k, i, left: 4 }]); a.by = null; return true; } }
  return spare(a);
};
const task = G.hooks.task; G.hooks.task = (a, s, dt) => {
  if (s.t == 'coat') { a.work = true; a.t = 'paint'; a.use = 'work'; const r = G.room(s.k); if (!a.say && R() < dt * .04) { a.say = pick(['Two coats, this wants', 'That’s better already', 'Mind, it’s wet', 'Which colour did they say?']); a.st = 2; } if ((s.left -= dt) <= 0) { a.q.shift(); const h = shop(s.k); if (h && s.i == 4) tidy(h); else if (h) h.on = (s.i + 1) / 5; } return true; }
  return task(a, s, dt);
};
const tidy = s => { if (s.w != null) s.c = s.w; s.w = null; s.d = 0; s.on = 0; me().fresh = (me().fresh || 0) + 1; };
function weather(dt) { for (const k of SHOPS) { const s = shop(k); if (!s) continue; s.d = Math.min(1, s.d + dt / LEN * soil[S().age]); /* if the painters are never free, someone does it anyway */ if (s.w != null && S().clk - (s.wt || 0) > LEN * 1.5) tidy(s); if (s.on && !G.AG.some(a => a.q.some(q => q.t == 'coat' && q.k == k))) s.on = 0; } }

/* ---- a designer on the gallery. Anyone from that shop who finds a mistake in a drawing calls up from the floor, and it's put right there and then ---- */
const clerks = Object.fromEntries(ADDS.gallery.for.map((k, i) => [k, make(8420 + i, 'draw', i, 0, 0)]));
export const upstairs = k => has(k, 'gallery') && look(k) > 1 && clock() > 7 && clock() < 19 ? clerks[k] : null;
function galleries(dt) { for (const k in clerks) { const g = clerks[k]; if (!show(g, !!upstairs(k))) continue; g.hold = Math.max(0, (g.hold || 0) - dt); if (g.did) { me().put = (me().put || 0) + g.did; g.did = 0; } const s = S().clk + g.id * 7, u = Math.sin(s * .13) > .2 ? -2 : 1.2 + Math.sin(s * .4); [g.x, g.z] = at(k, u, -4.35); g.h = 2.89; g.foot = at(k, u, -2.9); g.work = u == -2; g.t = 'draw'; g.face = G.room(k).r + (g.work ? Math.PI : 0); } }
G.hooks.clerk = upstairs;

/* ---- the yard out front: four can sit there with a mug of tea, or with their dinner when it isn't winter or blowing a gale. It saves them the walk to the canteen ---- */
const DRY = () => season() != 3 && !(S().sys.goods?.gale > 0);
/* 0 is no room, 1 is on the way and 2 is sat down */
const perch = (a, dt, v, go) => {
  if (a.perch != null && !(a.perched > S().clk - 1)) a.perch = null; if (a.perch == null) { const u = G.AG.filter(o => o != a && o.role == a.role && o.perched > S().clk - 1).map(o => o.perch); a.perch = [0, 1, 2, 3].find(i => !u.includes(i)) ?? null; if (a.perch == null) return 0; } a.perched = S().clk;
  if (!go(a, seatAt(a.role, a.perch), dt, v)) return 1; a.sit = true; a.cup = true; a.face = G.room(a.role).r + (FRONT[a.role][2] ? Math.PI : 0); return 2; };
const tea = G.hooks.tea; G.hooks.tea = (a, k, dt, v, go) => {
  if (k == 'canteen' && !a.mug && has(a.role, 'front') && DRY()) { const q = perch(a, dt, v, go); if (q == 1) return false; if (q) { me().sat = (me().sat || 0) + 1; return true; } }
  return tea(a, k, dt, v, go); };
const tin = G.hooks.packed; G.hooks.packed = (a, dt, v, go) => {
  const q = tin(a, dt, v, go), n = S().sys.day.n; if (q || !go || !has(a.role, 'front')) return q; if (a.sat === n) return -1; if (!DRY() || a.sk) return 0;
  const p = perch(a, dt, v, go); a.use = a.why = 'idle'; if (!p) return 0; if (p == 1) return 1; a.tired = false; a.bench = (a.bench ?? 8) - dt; if (!a.say && R() < dt * .12) say(a, pick(['Best seat in the yard', 'Mind the flowers', 'Kettle’s hot', 'You can see her from here', 'Budge up']), 2);
  if (a.bench > 0) return 1; a.bench = a.perch = null; a.cup = false; a.sat = n; me().sat = (me().sat || 0) + 1; G.hooks.dish(a); return -1; };

/* ---- people who like old buildings. They walk in, take a picture, and buy a postcard of it on the way out ---- */
const fans = [0, 1, 2, 3].map(i => make(8440 + i, 'guest', i, ...GATE));
function admirers(dt, m) {
  const L = kept(), t = clock(), open = L.length && t > 9 && t < 17.5; fans.forEach((g, i) => {
    if (!GUESTS.includes(g)) { if (!open || i >= Math.min(4, L.length + (S().age > 2 ? 1 : 0)) || (g.rest = (g.rest ?? i * 9) - dt) > 0) return; Object.assign(g, { x: GATE[0], z: GATE[1], goal: null, at: pick(L), s: 'come', eyes: false }); g.spot = at(g.at, R() * 14 - 7, (R() < .5 ? 1 : -1) * (8.6 + R() * 1.4)); show(g, true); }
    if (g.s == 'come' && trek(g, g.spot, dt, 5)) { g.s = 'look'; g.hold = 7 + R() * 5; const r = G.room(g.at); g.face = Math.atan2(r.x - g.x, r.z - g.z); g.eyes = true; if (R() < .6) say(g, pick(['They don’t build them like that now', 'Look at that brickwork', 'My gran worked in there', 'Hold still. Got it']), 3); }
    else if (g.s == 'look' && (g.hold -= dt) <= 0) { g.s = 'home'; g.hold = 0; g.eyes = false; G.money(pay(.006), 'works:' + g.at, 'A postcard'); m.seen = (m.seen || 0) + 1; }
    else if (g.s == 'home' && trek(g, GATE, dt, 5)) { show(g, false); g.rest = 14 + R() * 26; } });
}

/* ---- what each building is worth to the people in it ---- */
const power = G.hooks.power; G.hooks.power = t => power(t) * pace(t);
/* two more benches, and tools for two more people */
G.hooks.bay = k => has(k, 'bay') ? 2 : 0;
/* the benches in the second bay, and the doorway through to them */
G.hooks.bench = (k, i) => ({ to: at(k, b(k) * deep(k, 14), i % 2 ? 1.9 : -1.9), via: at(k, b(k) * 10, 0) });
/* the trolley waits on its rails, inside the doors */
G.hooks.dock = k => has(k, 'doors') ? { at: at(k, f(k) * 12.6, 0), by: at(k, f(k) * 9.4, 1.2) } : null;
/* somebody drives the trolley, until the age when it drives itself */
const drivers = {}; function driving() { for (const c of rolls) { const g = drivers[c.r] ??= make(8450 + SHOPS.indexOf(c.r), 'rig', SHOPS.indexOf(c.r) % 4, 0, 0), on = S().age < 3 && (c.s != 'idle' || clock() > 7 && clock() < 19); if (!show(g, on)) continue; const dx = c.x - (g.px ?? c.x), dz = c.z - (g.pz ?? c.z); g.px = c.x; g.pz = c.z; if (Math.hypot(dx, dz) > .02) g.face = Math.atan2(dx, dz); g.x = c.x; g.z = c.z; g.h = .56; g.still = true; } for (const k in drivers) if (!rolls.some(c => c.r == k)) show(drivers[k], false); }
/* everything there is to say about a shop, in words */
export const about = k => { const s = shop(k); if (!s) return ''; const o = going(k), L = []; if (o) L.push(`${o.to != null ? `The masons are building the ${LOOKS[o.to].n.toLowerCase()}` : `The masons are putting in the ${ADDS[o.add].n.toLowerCase()}`}, and they’re ${far01(o) < .05 ? me().q[0] == o ? 'just starting' : 'busy on another first' : Math.round(far01(o) * 100) + '% done'}.`); if (s.w != null) L.push(s.on ? `A painter is doing the walls ${COATS[s.w].n.toLowerCase()}.` : `A painter will do the walls ${COATS[s.w].n.toLowerCase()} when there’s one free.`); else if (s.d > .45) L.push('The walls are black with soot. A painter will see to them in spring.'); return L.join(' '); };
G.systems.push({ id: 'works', /* a yard that was here before this was: everything in it is brick already */ fresh: () => ({ s: {}, q: [], old: 1 }), step(dt, m) { if (m.old) { m.old = 0; if (S().clk > 20) for (const k of SHOPS) { const s = shop(k); if (s) s.l = 1; } } masons(dt, m); weather(dt); galleries(dt); driving(); admirers(dt, m); } });
