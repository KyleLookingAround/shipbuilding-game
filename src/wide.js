/* The river beyond the yard: the ferry, the barge from the old docks, the pilot, the dredger and the lifeboat. Each is a real boat with somewhere to go, and what it does for you happens when it gets there.
   WAYS are the ways they follow and ply() moves a boat along one, there and back. Boats that go where they like are steered by helm(). river.js draws them. Everything keeps out of the way of big ships. */
import * as G from './core.js'; import { AT, BOXES, GOODS, SHIPS } from './content.js'; import { GUESTS, callAt, visitAt, along, curve, land, measure, need, pay, unit, rowing } from './goods.js'; import { LANES, anchor, course, sailed } from './voyages.js'; import { make, say, show } from './stages.js'; import { open as asking } from './orders.js'; import { clock } from './day.js'; import { trek } from './rounds.js'; import { registered } from './lives.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S.sys.wide, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const LANDING = [128, -62], CITY = [66, -1405], ISLAND = [-226, -548], WAYS = {
  ferry: [[128, -76], [140, -78], [156, -104], [172, -134], [214, -196], [250, -330], [240, -520], [160, -900], [84, -1300], CITY],
  isle: [[128, -76], [140, -78], [156, -104], [172, -134], [214, -196], [250, -330], [210, -500], [40, -640], [-120, -610], [-218, -570]],
  mine: [[128, -73.4], [147, -75], [170, -100], [204, -134], [240, -178], [264, -260], [264, -380], [246, -540], [170, -900], [98, -1300], [80, -1398]],
  barge: [[-68.4, 13], [-69.4, 0], [-72.7, -15], [-72.7, -48], [-71, -70], [-71, -96], [-80, -132], [-104, -178], [-130, -192], [-190, -191], [-330, -190], [-436, -168]] };
const LINES = {}, line = k => LINES[k] ??= measure(curve(WAYS[k], 6));
/* the way over to the city, for your own ferries */
export const crossing = () => line('mine');

/* ---- keeping out of the way ---- */
/* every big ship that's moving or at anchor, as [x, z, half her length] */
let big = [], bigAt = -9; function ships() { if (Math.abs(S().clk - bigAt) < .5) return big; bigAt = S().clk; big = []; S().fleet.slice(0, LANES.length).forEach((f, i) => { if (!f.away && f.sea == null) { const x = sailed(f, i); big.push([x, course(i, x)[0], SHIPS[f.ship].L / 2]); } }); const q = S().quay; if (q && (G.atSea(q) || G.calling(q))) { const t = G.trip(q); if (t) big.push([t.x, t.z, SHIPS[q.ship].L / 2]); } const { visit: v, call: c } = S().sys.goods; if (v) { const [x, z] = visitAt(v); big.push([x, z, 62]); } if (c && c.s != 'work') { const [x, z] = callAt(c); big.push([x, z, SHIPS[c.ship].L / 2]); } return big; }
export const blocked = (x, z, half = 8) => ships().some(([X, Z, l]) => Math.abs(x - X) < l + half + 8 && Math.abs(z - Z) < half + 16);
/* along a line and back. It slows down to stop, waits at each end, and stops for a ship crossing its bows, though not for ever */
export function ply(v, w, V, stay, dt) { if (v.wait > 0) { v.wait -= dt; v.s = 0; if (v.wait > 0) return 0; v.dir = v.d > w.L / 2 ? -1 : 1; return 0; }
  const left = v.dir > 0 ? w.L - v.d : v.d, [x, z] = along(w, v.d + v.dir * 46), stop = v.held < 20 && blocked(x, z) && !blocked(...along(w, v.d)); v.held = stop ? (v.held || 0) + dt : Math.max(0, (v.held || 0) - dt * .3); const to = stop ? 0 : V * Math.min(1, .12 + left / 70); v.s = (v.s || 0) + clamp(to - (v.s || 0), -dt * 5, dt * 2); v.d = clamp(v.d + v.dir * v.s * dt, 0, w.L); if (left > .6) return 0; v.d = v.dir > 0 ? w.L : 0; v.wait = stay; return v.dir; }
/* where a boat on a line is and which way it points. It goes out bow first, and comes back bow first too */
export const pose = (v, w) => { const [x, z, a] = along(w, v.d); return [x, z, a + (v.dir < 0 ? Math.PI : 0)]; };
/* steer for a point: turn towards it and go, slowing down to arrive. Returns how far there is to go */
export function helm(b, x, z, V, dt) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < 2) { b.v = 0; return d; } let e = (Math.atan2(-dz, dx) - b.a) % (Math.PI * 2); e = e > Math.PI ? e - Math.PI * 2 : e < -Math.PI ? e + Math.PI * 2 : e; b.a += clamp(e, -dt * 1.5, dt * 1.5); const to = V * Math.min(1, .1 + d / 40) * Math.max(.15, Math.cos(e)); b.v = (b.v || 0) + clamp(to - (b.v || 0), -dt * 8, dt * 5); b.x += Math.cos(b.a) * b.v * dt; b.z -= Math.sin(b.a) * b.v * dt; if (d < 9) { b.x += dx * Math.min(1, dt * 1.2); b.z += dz * Math.min(1, dt * 1.2); } return d; }

/* ---- people off the ferry: a walk to something of yours, then back for the next boat ---- */
const WALK = [LANDING, [127, -52], [112, -35.5], [92, -30]], SEE = { pub: [38, 131], fish: [-84, 83], street: [-66, 96], museum: [-111, 44] }, LOOK = [[8, -9], [-24, -9], [38, -9], [-52, -9.5]], day = []; let yard = null;
/* from: off the ferry, or off the train at the yard's station */
const STATION = [[-131, 7.4], [-147.5, 6.5], [-147.5, -4]];
export function comeOff(n, from) { const p = S().pl, K = Object.keys(SEE).filter(k => p[k]); for (let i = 0; i < n && day.length < 20; i++) { const k = i % 3 && K.length ? pick(K) : null, o = R() * 2 - 1, to = k ? [SEE[k][0] + R() * 4 - 2, SEE[k][1] + R() * 3] : pick(LOOK), way = from ? STATION : WALK, foot = from ? [-140, -4.7] : [86, -5], path = [...way.slice(1).map(q => [q[0] + o, q[1]]), ...G.route(foot, k == 'museum' ? SEE.fish : to, o).map(q => [q[0], q[1]]), ...k == 'museum' ? [[-115, 84], [-115, 60], [-111, 44]] : []], g = { id: 9950 + i + day.length, role: 'guest', mine: 1, k, x: way[0][0] + o * 3, z: way[0][1], h: 0, by: from, look: R() * 4 | 0, hold: 0, st: 0, carry: null, s: 'go', w: i * 1.5, back: [...path].reverse(), path }; g.back.push([way[0][0] + o * (from ? 9 : 2), way[0][1] - 1 + R() * (from ? 1 : 2)]); day.push(g); GUESTS.push(g); } }
const drop = g => { const i = GUESTS.indexOf(g); if (i >= 0) GUESTS.splice(i, 1); };
function stroll(dt, m) { for (let i = day.length; i--;) { const g = day[i]; if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; if (g.w > 0) { g.w -= dt; continue; } if (g.s == 'see') { if ((g.hold -= dt) <= 0) { g.s = 'home'; g.path = g.back; } continue; } if (g.s == 'wait') { if (g.by ? !S().sys.line?.pass || S().sys.line.pass.s == 'yard' : m.ferry.some(v => v.wait > 1 && v.d < 1)) { drop(g); day.splice(i, 1); } continue; }
    let d = 4.3 * dt; while (d > 0 && g.path.length) { const [x, z] = g.path[0], q = Math.hypot(x - g.x, z - g.z); if (q <= d) { g.x = x; g.z = z; d -= q; g.path.shift(); } else { g.x += (x - g.x) / q * d; g.z += (z - g.z) / q * d; d = 0; } } g.h = clamp((-54.6 - g.z) / 4, 0, 1) * (-2.6 + G.tideNow() * 1.65); if (g.path.length) continue;
    if (g.s == 'home') { g.s = 'wait'; continue; } g.s = 'see'; g.hold = 8 + R() * 10; if (g.k) G.money(pay(.008), g.k, g.k == 'pub' ? 'A round' : g.k == 'fish' ? 'Fish supper' : g.k == 'street' ? 'Shopping' : 'Ticket'); else if (R() < .5) say(g, pick(['You can see it from our side', 'Bigger than it looks from the water', 'My brother works here', 'Is that the ship?']), 3); } }

/* ---- the ferry ---- */
/* the last ferry you built works the river, once you've built one. Until then it's an old one */
export const ferryName = i => { const L = registered().filter(e => e.k == AT.ferry); return L.length > i ? L[L.length - 1 - i].n : ['Old Faithful', 'Second Best'][i]; };
function ferries(m, dt) { const n = S().pl.ferry || 0; while (m.ferry.length < n) m.ferry.push({ d: 0, dir: 1, wait: 14, s: 0, n: 4, k: m.ferry.length ? 'isle' : 'ferry' }); if (S().sys.goods.gale > 0) { for (const v of m.ferry) if (v.wait > 0 && v.wait < 2) v.wait = 2; }
  for (const v of m.ferry) { const at = ply(v, line(v.k), 15, 16, dt); if (at < 0) { const o = S().sys.orders, t = clock(); G.money(pay(.0016) * v.n, 'ferry', 'Fares'); comeOff(Math.min(6, v.n)); if (asking() && t > 7.5 && t < 17 && R() < .6) o.sea = 1; m.trips = (m.trips || 0) + 1; v.n = 0; } if (at > 0) v.n = 0; if (v.wait > 0 && v.wait < 9 && !v.n) v.n = v.d > 1 ? (clock() > 21 || clock() < 5 ? 1 : 3 + G.hooks.crowd()) + (R() * 4 | 0) : 1 + (R() * 3 | 0); } }

/* ---- the barge, its crane and its porters ---- */
export const CARGO = ['plate', 'engine', 'timber', 'chip', 'rope'], HOLD = 12, HOOK = [-62.4, 11], HEAP = [-57, 9.5]; const DEAL = .65, ITEM = { timber: 'plank', plate: 'plate', engine: 'pipe', chip: 'box', rope: 'box' }, porters = [0, 1, 2].map(i => make(8076 + i, 'crew', i + 1, -55, 3)), STAND = [HEAP[0] + 2, 3], rest = i => [HEAP[0] + 4.6, 1 + i * 2];
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), pile = g => { const [x, z] = G.LAYOUT.piles['yard:' + g], n = Math.hypot(x + 50, z + 3); return [x + (-50 - x) / n * 3, z + (-3 - z) / n * 3]; };
G.hooks.barged = g => !!S().pl.wharf && CARGO.includes(g); G.hooks.afloat = g => { const m = me(); return !m || !S().pl.wharf ? 0 : (m.stack[g] || 0) + (m.barge?.g == g ? m.barge.n : 0) + porters.reduce((n, p) => n + (p.g == g ? p.n : 0), 0); };
/* what the yard is shortest of, when the barge is ready to load */
function wanting() { let best = null, most = 1.5; for (const g of CARGO) { const w = need(g); if (w && w.like - w.have > most) { most = w.like - w.have; best = g; } } return best && [best, Math.min(HOLD, Math.ceil(most))]; }
/* two loads at a time, and whatever the yard has least of goes first */
const first = m => Object.keys(m.stack).filter(q => m.stack[q] > 0).sort((a, b) => S().sys.goods.yard[a] - S().sys.goods.yard[b])[0];
/* how far out the creek starts, along her way. Rowing boats wait while she's in it, and she waits for any that are */ const MOUTH = 95; { const old = G.hooks.creek; G.hooks.creek = () => { const v = S().pl.wharf && me()?.barge; return old() || !!v && (!!v.row || v.d > 0 && v.d <= MOUTH && !(v.wait > 0)); }; }
function barge(m, dt) { const on = !!S().pl.wharf; if (!on) { m.barge = null; } else { const v = m.barge ??= { d: line('barge').L, dir: 1, wait: 3, s: 0, n: 0, g: null, t: 0 }, w = line('barge');
    if (v.d >= w.L && !v.n) { v.wait = 5; const q = (m.look = (m.look || 0) - dt) <= 0 && (m.look = 1.5, wanting()); if (q) { [v.g, v.n] = q; } }
    else if (v.d <= 0 && v.n) { v.wait = 4; if (sum(m.stack) < 20 && (v.t += dt) > 1.8) { v.t = 0; v.n--; v.o = (v.o || 0) + 1; m.stack[v.g] = (m.stack[v.g] || 0) + 1; if (!v.n) { const c = Math.round(unit(v.g) * v.o * DEAL); v.o = 0; S().cash = Math.max(0, S().cash - c); S().sys.goods.bill += c; G.EV.push(['money', -c, 'wharf', GOODS[v.g].n]); } } }
    /* she only fits under the footbridge when the tide is down a bit, so she waits for it on either side */
    else { const by = v.dir > 0 ? v.d < 1 && !(v.wait > 0) : v.d < MOUTH + 4 && v.d > MOUTH; v.low = by && G.tideNow() > .45; v.row = by && !v.low && rowing(); if (!v.low && !v.row) ply(v, w, 11, 5, dt); else v.s = 0; } }
  porters.forEach((g, i) => { if (!on) { if (GUESTS.includes(g)) { show(g, false); g.goal = null; g.g = null; } return; } if (!GUESTS.includes(g)) { [g.x, g.z] = rest(i); g.goal = null; g.v = null; if (g.g) { m.stack[g.g] += g.n; g.g = null; } g.carry = null; g.s = 'rest'; show(g, true); }
    if (g.s == 'rest') { const q = first(m); if (q) { if (trek(g, STAND, dt, 5)) { g.n = Math.min(2, m.stack[q]); m.stack[q] -= g.n; g.g = q; g.carry = ITEM[q]; g.s = 'go'; } } else trek(g, rest(i), dt, 5); }
    else if (g.s == 'go') { if (trek(g, pile(g.g), dt, 4.8)) { land(g.g, g.n); g.g = null; g.carry = null; g.s = 'back'; if (R() < .15) say(g, pick(['Off the barge', 'Cheap as chips', 'Plenty more in the hold'])); } } else if (trek(g, rest(i), dt, 5.6)) g.s = 'rest'; }); }

/* ---- the pilot ---- */
/* lies at the island until one of your ships comes in, then goes out to her and stays alongside until she's anchored. A ship with a pilot doesn't have to feel her way in */
function pilot(m, dt) { if (!S().pl.pilot) { m.pilot = null; return; } const b = m.pilot ??= { x: ISLAND[0], z: ISLAND[1], a: 0, v: 0, f: null }, F = S().fleet, inbound = (f, i) => f && !f.away && i < LANES.length && f.t < G.hooks.passage(i) * .41; let i = F.findIndex(f => f.name == b.f); if (i < 0 || !inbound(F[i], i)) { if (i >= 0) F[i].pil = 0; i = F.findIndex((f, i) => inbound(f, i) && sailed(f, i) > -560 && !f.pil); b.f = i < 0 ? null : F[i].name; }
  if (i < 0) { helm(b, ...ISLAND, 17, dt); return; } const f = F[i], x = sailed(f, i), half = SHIPS[f.ship].L / 2; f.pil = 1; const d = helm(b, x + half * .5 + 8, course(i, x + half * .5 + 8)[0] - SHIPS[f.ship].B / 2 - 9, 34, dt); b.on = d < 26; }
/* silt slows ships coming in. A pilot knows where the deep water is, which is half the trouble gone and more */
G.hooks.going = f => (1 - .35 * (me()?.silt || 0) * (f.pil ? .3 : 1)) * (f.pil ? 1.45 : 1);
G.hooks.depth = ship => ship < AT.cargo ? 1 : 1 - .4 * (me()?.silt || 0);

/* ---- mud, and the dredger ---- */
/* big ships need a deep channel, and from 1968 it slowly fills with mud. The river board sends its old dredger when it's bad. Your own never lets it get that far, and sells the gravel */
export const DIG = [[196, -150], [-250, -270], [20, -585], [330, -190], [-40, -148]], TIP = [326, -60], AWAY = [-1300, -640];
function dredge(m, dt) { const mine = !!S().pl.dredge; if (S().age >= BOXES) m.silt = Math.min(1, m.silt + dt / 1500); if (!m.dig) { if (!mine && m.silt < .95) return; m.dig = { x: mine ? TIP[0] : AWAY[0], z: mine ? TIP[1] : AWAY[1], a: 0, v: 0, s: 'go', i: 0, n: 0, own: mine ? 1 : 0 }; if (!mine) G.EV.push(['silt']); } const b = m.dig; if (mine && !b.own) { b.own = 1; b.s = 'go'; }
  if (b.s == 'go') { if (helm(b, ...DIG[b.i], 9, dt) < 4) { b.s = 'dig'; b.t = 0; } }
  else if (b.s == 'dig') { b.t += dt; b.v = .6; b.x += Math.cos(b.a) * .5 * dt; b.z -= Math.sin(b.a) * .5 * dt; m.silt = Math.max(0, m.silt - dt / 260); b.n = Math.min(1, b.n + dt / 70); if (b.own ? b.n >= 1 : b.t > 45) { b.i = (b.i + 1) % DIG.length; b.s = b.own ? 'tip' : m.silt > .15 ? 'go' : 'off'; } else if (b.t > 35) { b.i = (b.i + 1) % DIG.length; b.s = 'go'; } }
  else if (b.s == 'tip') { if (helm(b, ...TIP, 9, dt) < 5) { b.n = Math.max(0, b.n - dt / 14); m.gravel = Math.min(1, (m.gravel || 0) + dt / 40); if (b.n <= 0) { b.s = 'go'; G.money(pay(.014), 'dredge', 'Gravel'); } } }
  else if (helm(b, ...AWAY, 12, dt) < 30) m.dig = null; m.gravel = Math.max(0, (m.gravel || 0) - dt / 400); }

/* ---- the lifeboat ---- */
/* in most gales a small ship gets into trouble out in the river. The lifeboat goes out to her, takes her in tow and brings her in behind the island. Her owners pay for that, and her crew find the pub */
export const SLIP = [-172, -162], SHELTER = [-150, -470];
function rescue(m, dt) { const gale = S().sys.goods.gale; if (!S().pl.lifeboat) { m.life = m.wreck = null; return; } const b = m.life ??= { x: SLIP[0], z: SLIP[1], a: Math.PI / 2, v: 0, s: 'in' };
  if (b.s == 'in' && !m.wreck && gale > 30 && !m.tried) { m.tried = 1; if (R() < .75) { m.wreck = { x: 40 + R() * 260, z: -640 - R() * 220, a: R() * 6, t: 0, hue: R() * 9 | 0 }; b.s = 'out'; G.EV.push(['rescue', 0]); } } if (!(gale > 0)) m.tried = 0; const w = m.wreck;
  if (w && !w.tow && b.s != 'back') { w.x += dt * 1.4; w.t += dt; w.a += Math.sin(w.t * .4) * dt * .12; }
  if (b.s == 'out') { if (!w) b.s = 'back'; else if (helm(b, w.x - 16, w.z + 6, 24, dt) < 9 && (b.t = (b.t || 0) + dt) > 4) { b.t = 0; b.s = 'tow'; w.tow = 1; } }
  else if (b.s == 'tow') { const d = helm(b, ...SHELTER, 13, dt), q = Math.hypot(b.x - w.x, b.z - w.z); if (q > 24) { const e = (Math.atan2(-(b.z - w.z), b.x - w.x) - w.a) % (Math.PI * 2); w.a += (e > Math.PI ? e - Math.PI * 2 : e < -Math.PI ? e + Math.PI * 2 : e) * Math.min(1, dt); w.x += (b.x - w.x) * (1 - 24 / q); w.z += (b.z - w.z) * (1 - 24 / q); } if (d < 8) { b.s = 'back'; w.tow = 0; w.safe = 1; w.t = 0; m.saved = (m.saved || 0) + 1; G.money(pay(.035), 'lifeboat', 'Salvage'); G.EV.push(['rescue', 1]); } }
  else if (b.s == 'back') { if (helm(b, ...SLIP, 20, dt) < 3) { b.s = 'in'; b.a = Math.PI / 2; } }
  if (w?.safe && (w.t += dt) > 70) { w.v = Math.min(8, (w.v || 0) + dt); helm(w, 1200, -760, 9, dt); if (w.x > 1100) m.wreck = null; } }

/* ---- what each one is doing, in words ---- */
const mins = s => s < 50 ? 'under a minute' : `about ${Math.round(s / 60) || 1} minute${Math.round(s / 60) > 1 ? 's' : ''}`;
export function afloat() { const m = me(), L = []; if (!m) return L; const pl = S().pl;
  if (pl.ferry) m.ferry.forEach((v, i) => { const w = line(v.k), there = v.k == 'isle' ? 'the island' : 'the city', [x, z, a] = pose(v, w); L.push({ id: 'ferry' + i, m: 'ferry', n: ferryName(i), x, z, a, v: v.s, t: v.wait > 0 ? v.d < 1 ? `At our landing. She leaves for ${there} soon.` : `At ${there}, taking people on.` : v.dir > 0 ? `On her way to ${there}.` : `Bringing ${v.n} ${v.n == 1 ? 'person' : 'people'} over, here in ${mins(v.d / 14)}.` }); });
  if (pl.wharf && m.barge) { const v = m.barge, w = line('barge'), [x, z, a] = pose(v, w); L.push({ id: 'barge', m: 'barge', n: 'The barge', x, z, a, v: v.s, load: v.n / HOLD, g: v.g, t: v.d >= w.L ? 'At the old docks, waiting until you’re short of something.' : v.d <= 0 ? v.n ? `At the wharf, with ${v.n} loads of ${GOODS[v.g].n.toLowerCase()} left to lift out.` : v.low ? 'Empty, and waiting for the tide to drop so she fits under the bridge.' : 'Empty, and about to leave.' : v.low ? 'Waiting for the tide to drop so she fits under the bridge.' : v.dir < 0 ? `Bringing ${v.n} loads of ${GOODS[v.g].n.toLowerCase()}, here in ${mins(v.d / 11)}.` : 'Going back to the old docks for more.' }); }
  if (pl.pilot && m.pilot) { const b = m.pilot; L.push({ id: 'pilot', m: 'pilot', n: 'The pilot', ...{ x: b.x, z: b.z, a: b.a, v: b.v }, t: b.f ? b.on ? `Showing ${b.f} the way in.` : `Going out to meet ${b.f}.` : 'Waiting at the island for the next ship.' }); }
  if (m.dig) { const b = m.dig; L.push({ id: 'dredger', m: 'dredge', n: b.own ? 'Your dredger' : 'The river board’s dredger', x: b.x, z: b.z, a: b.a, v: b.v, work: b.s == 'dig', load: b.n, t: b.s == 'dig' ? 'Scooping mud and gravel off the bottom.' : b.s == 'tip' ? 'Taking gravel to the heap.' : b.s == 'off' ? 'Finished here, and off up the river.' : 'Moving to the next shallow place.' }); }
  if (m.life) { const b = m.life; L.push({ id: 'lifeboat', m: 'lifeboat', n: 'The lifeboat', x: b.x, z: b.z, a: b.a, v: b.v, in: b.s == 'in', t: b.s == 'in' ? 'In her house, ready to go.' : b.s == 'out' ? 'Going to a ship in trouble.' : b.s == 'tow' ? 'Towing her in behind the island.' : 'On her way home.' }); }
  if (m.wreck) { const w = m.wreck; L.push({ id: 'wreck', m: 'wreck', n: 'A coaster', x: w.x, z: w.z, a: w.a, v: w.v || 0, hue: w.hue, tow: w.tow, bad: !w.safe, t: w.safe ? 'Safe behind the island until it blows over.' : w.tow ? 'Being towed in.' : 'Her engine has stopped, and it’s blowing hard.' }); }
  return L; }
const was = G.hooks.status; G.hooks.status = k => { const m = me(), L = m && afloat(), t = id => L.find(o => o.id == id)?.t || ''; return !m ? was(k) : k == 'ferry' ? L.filter(o => o.m == 'ferry').map(o => `${o.n}: ${o.t}`).join(' ') : k == 'wharf' ? `${t('barge')} ${sum(m.stack) ? `${sum(m.stack)} loads on the quay, waiting for the porters.` : ''}` : k == 'pilot' ? t('pilot') : k == 'dredge' ? `${t('dredger')} ${m.silt < .15 ? 'The channel is clear.' : m.silt < .5 ? 'There’s some mud in the channel.' : 'The channel is badly silted.'}` : k == 'lifeboat' ? `${t('lifeboat')}${m.saved ? ` ${m.saved} ship${m.saved > 1 ? 's' : ''} saved so far.` : ''}` : was(k); };
export const silted = () => me()?.silt || 0;
G.systems.push({ id: 'wide', fresh: () => ({ ferry: [], barge: null, stack: {}, pilot: null, dig: null, silt: 0, life: null, wreck: null }), step(dt, m) { if (yard != S()) { yard = S(); bigAt = -9; for (const g of day.splice(0)) drop(g); for (const g of porters) { show(g, false); g.g = null; } } ferries(m, dt); stroll(dt, m); barge(m, dt); pilot(m, dt); dredge(m, dt); rescue(m, dt); } });
